const axios = require("axios");

const mahmud = async () => {
  const base = await axios.get("https://raw.githubusercontent.com/mahmudx7/exe/main/baseApiUrl.json");
  return base.data.mahmud;
};

module.exports = {
  config: {
    name: "remini",
    version: "1.7",
    author: "MahMUD",
    countDown: 10,
    role: 0,
    category: "image",
    description: "Enhance or restore image quality using Remini AI.",
    guide: {
      en: "{pn} [url] or reply with image"
    }
  },

  onStart: async function ({ message, event, args }) {
    
    const obfuscatedAuthor = String.fromCharCode(77, 97, 104, 77, 85, 68); 
    if (module.exports.config.author !== obfuscatedAuthor) {
      return api.sendMessage("لا يحق لك تغيير اسم المطور.", event.threadID, event.messageID);
    }
    const startTime = Date.now();
    let imgUrl;

    if (event.messageReply?.attachments?.[0]?.type === "photo") {
      imgUrl = event.messageReply.attachments[0].url;
    }

    else if (args[0]) {
      imgUrl = args.join(" ");
    }

    if (!imgUrl) {
      return message.reply("رد على صورة أو أرسل رابطها");
    }
  
    const waitMsg = await message.reply("جارٍ تحسين الصورة... انتظر <😘");
    message.reaction("😘", event.messageID);

    try {
      
      const apiUrl = `${await mahmud()}/api/remini?imgUrl=${encodeURIComponent(imgUrl)}`;

      const res = await axios.get(apiUrl, { responseType: "stream" });
      if (waitMsg?.messageID) message.unsend(waitMsg.messageID);

      message.reaction("✅", event.messageID);

      const processTime = ((Date.now() - startTime) / 1000).toFixed(2);

      message.reply({
        body: `✅ | تفضل صورتك المحسنة`,
        attachment: res.data
      });

    } catch (error) {
  
      if (waitMsg?.messageID) message.unsend(waitMsg.messageID);

      message.reaction("❎", event.messageID);
      message.reply(`🥹خطأ، تواصل مع المشرف.`);
    }
  }
};
