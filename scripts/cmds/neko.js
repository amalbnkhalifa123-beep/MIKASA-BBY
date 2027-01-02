const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

module.exports = {
  config: {
    name: "neko",
    version: "1.1",
    author: "Saif",
    countDown: 5,
    role: 0,
    shortDescription: { en: "Send a cute neko girl image 💸" },
    longDescription: { en: "Sends a random cute neko girl image from API with coins system" },
    category: "fun",
    guide: { en: "+neko" }
  },

  onStart: async function({ message, usersData, event }) {
    const COST = 500;
    const senderID = event.senderID;

    // 1️⃣ Money check
    const userData = await usersData.get(senderID) || {};
    const money = userData.money || 0;
    if (money < COST) return message.reply(`💸 باكا! تحتاج ${COST} عملة للحصول على صورة نيكو 😅\nرصيدك: ${money}`);

    // Deduct coins
    await usersData.set(senderID, { ...userData, money: money - COST });
    const remaining = money - COST;

    try {
      // 2️⃣ Fetch neko image
      const res = await axios.get("https://api.waifu.pics/sfw/neko");
      if (!res.data || !res.data.url) throw new Error("تعذر جلب صورة النيكو");

      const imgUrl = res.data.url;

      // 3️⃣ Save to temp file
      const tmpDir = path.join(__dirname, "cache");
      if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
      const filePath = path.join(tmpDir, `neko_${Date.now()}.jpg`);
      const imgData = await axios.get(imgUrl, { responseType: "arraybuffer" });
      fs.writeFileSync(filePath, Buffer.from(imgData.data));

      // 4️⃣ Anime-style text lines
      const animeLines = [
        `نياا~ ظهر نيكو لطيف! 😸`,
        `باكا! صرفت ${money} عملة على هذا النيكو 💥`,
        `آرا آرا~ استمتع بالنيكو! 🐱`,
        `السينباي لاحظ طلبك 💫`,
        `نيا~ انظر إلى هذا النيكو! 💌`
      ];
      const finalLine = animeLines[Math.floor(Math.random() * animeLines.length)];

      // 5️⃣ Send message
      await message.reply({
        body: `${finalLine}\n💳 المخصوم: ${COST}\n💰 المتبقي: ${remaining}`,
        attachment: fs.createReadStream(filePath)
      }, () => fs.unlinkSync(filePath));

    } catch (err) {
      console.error("NEKO CMD ERROR:", err.stack || err.message);
      message.reply("عفوًا! خطأ في جلب النيكو 😅");
    }
  }
};
