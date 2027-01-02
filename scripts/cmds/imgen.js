const axios = require('axios');
const fs = require('fs-extra'); 
const path = require('path');

const API_ENDPOINT = "https://dev.oculux.xyz/api/imagen3"; 

module.exports = {
  config: {
    name: "imagen",
    aliases: ["img", "generate"],
    version: "1.1", 
    author: "NeoKEX",
    countDown: 15,
    role: 0,
    longDescription: "Generate a new image using the Imagen3 model.",
    category: "image",
    guide: {
      en: "{pn} <prompt>"
    }
  },

  onStart: async function({ message, args, event }) {
    
    let prompt = args.join(" ");

    if (!prompt || !/^[\x00-\x7F]*$/.test(prompt)) {
        return message.reply("❌ أدخل وصفًا بالإنجليزية لتوليد صورة.");
    }

    message.reaction("⏳", event.messageID);
    let tempFilePath; 

    try {
      const fullApiUrl = `${API_ENDPOINT}?prompt=${encodeURIComponent(prompt.trim())}`;
      
      // 1. Request the API, expecting the raw image data (stream) directly.
      const imageDownloadResponse = await axios.get(fullApiUrl, {
          responseType: 'stream',
          timeout: 45000 // Increased timeout for generation
      });

      // Check if the response status is not 200 (OK)
      if (imageDownloadResponse.status !== 200) {
           throw new Error(`فشل الطلب برمز الحالة ${imageDownloadResponse.status}.`);
      }
      
      const cacheDir = path.join(__dirname, 'cache');
      if (!fs.existsSync(cacheDir)) {
          await fs.mkdirp(cacheDir); 
      }
      
      tempFilePath = path.join(cacheDir, `imagen3_output_${Date.now()}.png`);
      
      const writer = fs.createWriteStream(tempFilePath);
      imageDownloadResponse.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on("finish", resolve);
        writer.on("error", (err) => {
          writer.close();
          reject(err);
        });
      });

      message.reaction("✅", event.messageID);
      await message.reply({
        body: `تم توليد الصورة ✨`,
        attachment: fs.createReadStream(tempFilePath)
      });

    } catch (error) {
      message.reaction("❌", event.messageID);
      
      let errorMessage = "حدث خطأ أثناء توليد الصورة.";
      if (error.response) {
         if (error.response.status === 404) {
             errorMessage = "الخدمة غير موجودة (404).";
         } else {
             errorMessage = `خطأ HTTP: ${error.response.status}`;
         }
      } else if (error.code === 'ETIMEDOUT') {
         errorMessage = `انتهت مهلة التوليد. جرب وصفًا أبسط.`;
      } else if (error.message) {
         errorMessage = `${error.message}`;
      } else {
         errorMessage = `خطأ غير معروف.`;
      }

      console.error("Imagen3 Command Error:", error);
      message.reply(`❌ ${errorMessage}`);
    } finally {
      if (tempFilePath && fs.existsSync(tempFilePath)) {
          await fs.unlink(tempFilePath); 
      }
    }
  }
};