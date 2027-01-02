const fs = require("fs");
const path = require("path");
const axios = require("axios");

module.exports = {
  config: {
    name: "sdxl",
    aliases: ["sdgen", "sdg"],
    author: "redwan",
    version: "1.0",
    cooldowns: 20,
    role: 0,
    shortDescription: "Generate an image using the SDXL model based on a prompt.",
    longDescription: "Generates an image using the SDXL model with the provided prompt.",
    category: "image",
    guide: "{p}sdxl <prompt>",
  },
  onStart: async function ({ message, args, api, event }) {
    const obfuscatedAuthor = String.fromCharCode(114, 101, 100, 119, 97, 110);
    if (this.config.author !== obfuscatedAuthor) {
      return api.sendMessage("لا يحق لك تغيير اسم المطور.", event.threadID, event.messageID);
    }

    const prompt = args.join(" ");
    if (!prompt) {
      return api.sendMessage("❌ | يجب كتابة وصف.", event.threadID);
    }

    api.sendMessage("🔄 | جارٍ توليد صورتك، انتظر...", event.threadID, event.messageID);

    try {
      const sdxlApiUrl = `http://65.109.80.126:20511/api/sdxl?prompt=${encodeURIComponent(prompt)}`;
      const response = await axios.get(sdxlApiUrl, {
        responseType: "arraybuffer",
      });

      const cacheFolderPath = path.join(__dirname, "cache");
      if (!fs.existsSync(cacheFolderPath)) {
        fs.mkdirSync(cacheFolderPath);
      }
      const imagePath = path.join(cacheFolderPath, `${Date.now()}_generated_image.png`);
      fs.writeFileSync(imagePath, Buffer.from(response.data, "binary"));

      const stream = fs.createReadStream(imagePath);
      message.reply({
        body: `✅ | تفضل الصورة المولدة لـ: "${prompt}"`,
        attachment: stream,
      }, () => {
        fs.unlinkSync(imagePath);
      });

    } catch (error) {
      console.error("Error:", error);
      message.reply("❌ | حدث خطأ أثناء توليد الصورة، حاول لاحقًا.");
    }
  }
};
