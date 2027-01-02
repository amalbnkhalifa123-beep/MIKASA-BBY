const axios = require("axios");

async function getStreamFromURL(url) {
  const response = await axios.get(url, { responseType: "stream" });
  return response.data;
}

const mahmud = async () => {
  const base = await axios.get("https://raw.githubusercontent.com/mahmudx7/HINATA/main/baseApiUrl.json");
  return base.data.mahmud;
};

/**
* @author MahMUD
* @author: do not delete it
*/

module.exports = {
  config: {
    name: "anisar",
    aliases: ["animesr"],
    version: "1.7",
    author: "MahMUD",
    countDown: 10,
    role: 0,
    category: "anime",
    guide: {
      en: "{pn} <anime name>"
    } 
  },

  onStart: async function ({ api, event, args }) {
    const obfuscatedAuthor = String.fromCharCode(77, 97, 104, 77, 85, 68);
    if (module.exports.config.author !== obfuscatedAuthor) {
      return api.sendMessage(
        "❌ | لا يحق لك تغيير اسم المطور.",
        event.threadID,
        event.messageID
      );
    }

    const keyword = args.join(" ");
    if (!keyword) {
      return api.sendMessage(
        "❌ اكتب كلمة البحث.\nمثال: {p}انمي_سار goku",
        event.threadID,
        event.messageID
      );
    }

    try {
      const apiUrl = await mahmud();
      const response = await axios.get(`${apiUrl}/api/tiktok?keyword=${encodeURIComponent(keyword)}`);
      const videos = response.data.videos;

      if (!videos || videos.length === 0) {
        return api.sendMessage(
          `❌ لا توجد فيديوهات أنمي لـ: ${keyword}`,
          event.threadID,
          event.messageID
        );
      }

      const selectedVideo = videos[0];
      const videoUrl = selectedVideo.play;

      if (!videoUrl) {
        return api.sendMessage("⚠️ خطأ: الفيديو غير موجود.", event.threadID, event.messageID);
      }

      const videoStream = await getStreamFromURL(videoUrl);
      await api.sendMessage(
        {
          body: `تفضل فيديو الأنمي 😘>`,
          attachment: videoStream,
        },
        event.threadID,
        event.messageID
      );
    } catch (error) {
      console.error(error);
      api.sendMessage(
        "🥹 حدث خطأ، تواصل مع ORVEN",
        event.threadID,
        event.messageID
      );
    }
  }
};