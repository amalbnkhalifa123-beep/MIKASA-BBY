const fs = require("fs-extra");
const path = require("path");
const https = require("https");

module.exports = {
  config: {
    name: "bear",
    version: "1.0",
    author: "Saif",
    countDown: 10,
    role: 0,
    shortDescription: { en: "Random bear image" },
    longDescription: { en: "Sends a random bear image" },
    category: "fun",
    guide: { en: "+bear" }
  },

  onStart: async function({ message }) {
    const imgUrl = "https://placebear.com/600/600";
    const filePath = path.join(__dirname, "cache/bear.jpg");
    const file = fs.createWriteStream(filePath);

    https.get(imgUrl, res => {
      res.pipe(file);
      file.on("finish", () => {
        message.reply({
          body: "🐻 صورة دب عشوائية",
          attachment: fs.createReadStream(filePath)
        });
      });
    }).on("error", () => {
      message.reply("❌ تعذر جلب صورة الدب.");
    });
  }
};
