# বেস ইমেজ হিসেবে Node.js 20 ব্যবহার করা হচ্ছে
FROM node:20-bullseye

# সার্ভারের ওয়ার্কিং ডিরেক্টরি সেট করা
WORKDIR /app

# Canvas এবং অন্যান্য নেটিভ মডিউলের জন্য প্রয়োজনীয় সিস্টেম লাইব্রেরি ইনস্টল করা
RUN apt-get update && apt-get install -y \
    build-essential \
    libcairo2-dev \
    libpango1.0-dev \
    libjpeg-dev \
    libgif-dev \
    librsvg2-dev \
    python3 \
    && rm -rf /var/lib/apt/lists/*

# প্যাকেজ ফাইল কপি করা
COPY package*.json ./

# npm ডিপেন্ডেন্সি ইনস্টল করা
RUN npm install

# বাকি সব সোর্স কোড কপি করা
COPY . .

# বট চালু করার কমান্ড
CMD ["node", "index.js"]