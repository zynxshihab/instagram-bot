// scripts/cmds/sing.js
// Command: /sing <song name>
// Description: Downloads audio from YouTube and sends it as a voice message

const ytSearch = require("yt-search");
const ytdl = require("@distube/ytdl-core");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

module.exports = {
  config: {
    name: "sing",
    version: "1.0.0",
    author: "YourName",
    countDown: 10,
    role: 0,
    shortDescription: "Send a song as a voice message from YouTube",
    longDescription: "Search YouTube for a song, download the audio, convert it to m4a, and send it as an Instagram voice message.",
    category: "media",
    guide: "{prefix}sing <song name>"
  },

  onStart: async function ({ api, event, args, message }) {
    const query = args.join(" ").trim();
    const threadID = event.threadID;

    if (!query) {
      return message.reply("Please provide a song name. Example: /sing Shape of You");
    }

    const tempDir = path.join(__dirname, "..", "..", "temp");
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

    const timestamp = Date.now();
    const rawFile = path.join(tempDir, `raw_${timestamp}.webm`);
    const voiceFile = path.join(tempDir, `voice_${timestamp}.m4a`);

    try {
      // 1. Search YouTube
      const searchResult = await ytSearch(query);
      const video = searchResult.videos && searchResult.videos[0];

      if (!video) {
        return message.reply("No results found on YouTube. Try another song name.");
      }

      await message.reply(`Found: ${video.title}\nDownloading audio, please wait...`);

      // 2. Download audio stream from YouTube
      const audioStream = ytdl(video.url, {
        filter: "audioonly",
        quality: "highestaudio"
      });

      await new Promise((resolve, reject) => {
        const writeStream = fs.createWriteStream(rawFile);
        audioStream.pipe(writeStream);
        writeStream.on("finish", resolve);
        writeStream.on("error", reject);
        audioStream.on("error", reject);
      });

      // 3. Convert audio to .m4a (AAC mono) using ffmpeg for Instagram voice compatibility
      await new Promise((resolve, reject) => {
        const ffmpeg = spawn("ffmpeg", [
          "-y",
          "-i", rawFile,
          "-c:a", "aac",
          "-b:a", "64k",
          "-ac", "1",
          "-ar", "44100",
          voiceFile
        ]);

        let stderr = "";
        ffmpeg.stderr.on("data", (data) => {
          stderr += data.toString();
        });

        ffmpeg.on("close", (code) => {
          if (code === 0) resolve();
          else reject(new Error(`ffmpeg exited with code ${code}: ${stderr}`));
        });

        ffmpeg.on("error", reject);
      });

      // 4. Send the voice message
      if (typeof api.sendVoice === "function") {
        await api.sendVoice(threadID, voiceFile);
      } else if (typeof api.sendMessage === "function") {
        // Fallback if the bot does not have a dedicated sendVoice method
        await api.sendMessage(
          {
            body: video.title,
            attachment: fs.createReadStream(voiceFile)
          },
          threadID
        );
      } else {
        throw new Error("No supported send method found on api (sendVoice/sendMessage).");
      }

      // 5. React on success
      if (typeof api.setMessageReaction === "function") {
        api.setMessageReaction("✅", event.messageID, () => {}, true);
      }
    } catch (error) {
      console.error("[sing] Error:", error);

      if (typeof api.setMessageReaction === "function") {
        api.setMessageReaction("❌", event.messageID, () => {}, true);
      }

      message.reply(`Failed to send voice message: ${error.message}`);
    } finally {
      // 6. Clean up temporary files
      try {
        if (fs.existsSync(rawFile)) fs.unlinkSync(rawFile);
        if (fs.existsSync(voiceFile)) fs.unlinkSync(voiceFile);
      } catch (cleanupError) {
        console.error("[sing] Cleanup error:", cleanupError);
      }
    }
  }
};
