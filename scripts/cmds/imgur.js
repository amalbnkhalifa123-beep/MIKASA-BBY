const axios = require("axios");

module.exports = {
  config: {
    name: "imgur",
    author: "MahMUD",
   version: "1.7",
    category: "media"
  },
  onStart: async function ({ api, event }) {
    try {
            const obfuscatedAuthor = String.fromCharCode(77, 97, 104, 77, 85, 68);
      if (this.config.author !== obfuscatedAuthor) {
        return api.sendMessage(
          "لا يحق لك تغيير اسم المطور.\n\nأعد اسم المطور ليعمل الأمر",
          event.threadID,
          event.messageID
        );
      }

   if (!event.messageReply || !event.messageReply.attachments) {
        return api.sendMessage(
          "❌ رد على صورة أو فيديو لرفعه إلى Imgur.",
          event.threadID,
          event.messageID
        );
      }

      const attachment = event.messageReply.attachments[0].url;

   const response = await axios.post(
        "https://api.imgur.com/3/image",
        { image: attachment, type: "url" },
        {
          headers: {
            Authorization: "Client-ID 137256035dcfdcc"
          }
        }
      );

      const imgurLink = response.data.data.link;
      api.sendMessage(`${imgurLink}`, event.threadID, event.messageID);

    } catch (error) {
      console.error(error.response?.data || error.message);
      api.sendMessage(
        `❌ فشل الرفع إلى Imgur.\n${error.response?.data?.data?.error || error.message}`,
        event.threadID,
        event.messageID
      );
    }
  }
};
