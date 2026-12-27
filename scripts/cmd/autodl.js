// scripts/cmds/autodl.js
// Auto-detect media links and send audio as voice message.
// Ignores messages that do not contain a valid video link.

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const ytdl = require("ytdl-core");
const ytdlDistube = require("@distube/ytdl-core");
const autodl = require("maruf-autodl-lib");

module.exports = {
  config: {
    name: "autodl",
    version: "1.0.0",
    author: "YourName",
    countDown: 0,
    role: 0,
    shortDescription: "Auto-download video links as voice",
    longDescription: "Detects media links in chat, downloads the audio, and sends it as a voice message. Ignores links without video.",
    category: "media",
    guide: "{prefix}autodl (or just send a video link)"
  },

  onChat: async function ({ api, event, message }) {
    const text = event.body || "";
    const urls = extractUrls(text);

    if (urls.length === 0) return; // No link → ignore

    const threadID = event.threadID;
    const tempDir = path.join(__dirname, "..", "..", "temp");
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    for (const url of urls) {
      const result = await handleLink(url, tempDir);
      if (!result) continue; // No video or download failed → ignore

      try {
        // Send as voice message
        if (typeof api.sendVoice === "function") {
          await api.sendVoice(threadID, result.filePath);
        } else if (typeof api.sendMessage === "function") {
          await api.sendMessage(
            {
              body: result.title || "🎵",
              attachment: fs.createReadStream(result.filePath)
            },
            threadID
          );
        } else {
          throw new Error("No supported send method on api");
        }

        // React on success
        if (typeof api.setMessageReaction === "function") {
          api.setMessageReaction("✅", event.messageID, () => {}, true);
        }
      } catch (sendError) {
        console.error("[autodl] Send error:", sendError);
      } finally {
        // Clean up temp file
        try {
          if (fs.existsSync(result.filePath)) fs.unlinkSync(result.filePath);
        } catch (cleanupError) {
          console.error("[autodl] Cleanup error:", cleanupError);
        }
      }
    }
  }
};

// ===== Helper functions =====

/** Extract all URLs from text */
function extractUrls(text) {
  const urlRegex = /(https?:\/\/[^\s]+)/gi;
  return text.match(urlRegex) || [];
}

/**
 * Handle a single link.
 * Returns { filePath, title } on success, or null if no video.
 */
async function handleLink(url, tempDir) {
  const timestamp = Date.now();

  // ---------- YouTube ----------
  if (ytdl.validateURL(url)) {
    // validateURL returns false for non-YouTube links [reference:2]
    try {
      const info = await ytdl.getInfo(url);
      const title = info.videoDetails.title || "YouTube Audio";
      const rawFile = path.join(tempDir, `yt_raw_${timestamp}.webm`);
      const voiceFile = path.join(tempDir, `yt_voice_${timestamp}.m4a`);

      // Download audio-only stream
      const audioStream = ytdlDistube(url, {
        filter: "audioonly",
        quality: "highestaudio"
      });

      await streamToFile(audioStream, rawFile);

      // Convert to m4a (AAC mono) for Instagram voice compatibility
      await convertToM4a(rawFile, voiceFile);

      // Remove raw file
      try { fs.unlinkSync(rawFile); } catch (_) {}

      return { filePath: voiceFile, title };
    } catch (error) {
      console.error("[autodl] YouTube error:", error.message);
      return null; // Ignore if download fails
    }
  }

  // ---------- Other platforms (Facebook, TikTok, Instagram, etc.) ----------
  try {
    const data = await autodl(url);
    // The library may return a direct media URL or a download function.
    // Adjust based on the actual API of maruf-autodl-lib.
    // Example: data.videoUrl or data.audioUrl
    const mediaUrl = data.audioUrl || data.videoUrl;
    if (!mediaUrl) return null; // No video/audio found → ignore

    const ext = mediaUrl.includes(".mp4") ? "mp4" : "mp3";
    const filePath = path.join(tempDir, `autodl_${timestamp}.${ext}`);

    // Download the media URL to a file
    await downloadFile(mediaUrl, filePath);

    // If the file is not m4a, you may need to convert it with ffmpeg
    return { filePath, title: data.title || "Auto Download" };
  } catch (error) {
    console.error("[autodl] Non-YouTube error:", error.message);
    return null; // Ignore unsupported or invalid links
  }
}

/** Stream a readable stream to a file */
function streamToFile(stream, filePath) {
  return new Promise((resolve, reject) => {
    const writeStream = fs.createWriteStream(filePath);
    stream.pipe(writeStream);
    writeStream.on("finish", resolve);
    writeStream.on("error", reject);
    stream.on("error", reject);
  });
}

/** Convert audio to m4a using ffmpeg */
function convertToM4a(inputFile, outputFile) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn("ffmpeg", [
      "-y",
      "-i", inputFile,
      "-c:a", "aac",
      "-b:a", "64k",
      "-ac", "1",
      "-ar", "44100",
      outputFile
    ]);

    let stderr = "";
    ffmpeg.stderr.on("data", (d) => (stderr += d.toString()));

    ffmpeg.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${stderr}`));
    });

    ffmpeg.on("error", reject);
  });
}

/** Download a remote file via https */
function downloadFile(url, filePath) {
  const https = require("https");
  const http = require("http");
  const client = url.startsWith("https") ? https : http;

  return new Promise((resolve, reject) => {
    client.get(url, (res) => {
      if (res.statusCode !== 200) {
        return reject(new Error(`Download failed: ${res.statusCode}`));
      }
      const writeStream = fs.createWriteStream(filePath);
      res.pipe(writeStream);
      writeStream.on("finish", resolve);
      writeStream.on("error", reject);
    }).on("error", reject);
  });
}
