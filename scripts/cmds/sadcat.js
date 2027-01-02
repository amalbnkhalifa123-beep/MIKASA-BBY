const axios = require("axios");
const fs = require("fs");
const path = require("path");

module.exports = {
  config: {
    name: "sadcat",
    version: "4.5",
    author: "Saif",
    countDown: 3,
    role: 0,
    shortDescription: "Generate a sad cat meme with coins",
    category: "fun",
  },

  onStart: async function ({ api, event, args, usersData }) {
    try {
      const COST = 500; // coin cost
      const sender = event.senderID;

      // --- Balance Check ---
      let user = await usersData.get(sender);
      let balance = user.money || 0;

      if (balance < COST) {
        return api.sendMessage(
          `😿 سينباي… صنع القط الحزين يحتاج **${COST} عملة**!  
💰 رصيدك: ${balance} عملة`,
          event.threadID,
          event.messageID
        );
      }

      if (!args[0]) {
        return api.sendMessage("❌ باكا! اكتب نصًا نياا~", event.threadID);
      }

      const text = encodeURIComponent(args.join(" "));

      // Deduct coins
      await usersData.set(sender, { ...user, money: balance - COST });
      const remaining = balance - COST;

      // Anime reactions
      const senderName = await usersData.getName(sender);
      const animeReplies = [
        `😿 ${senderName} صنع قطًا حزينًا... آرا آرا~`,
        `💔 ${senderName} يشعر بالعاطفة... تفضل القط الحزين!`,
        `نياا~ 😭 ${senderName} استدعى الحزن!`,
        `باكا! 😿 ${senderName} أبكى القط...`,
        `أووو~ أحدهم حزين… تفضل قطك 💙`,
        `${senderName} استخدم الحزن! كان فعالًا جدًا 😭`
      ];

      const chosen = animeReplies[Math.floor(Math.random() * animeReplies.length)];

      // Process image
      const res = await axios.get(
        `https://api.popcat.xyz/v2/sadcat?text=${text}`,
        { responseType: "arraybuffer" }
      );

      const savePath = path.join(__dirname, "tmp");
      if (!fs.existsSync(savePath)) fs.mkdirSync(savePath);

      const filePath = path.join(savePath, `sadcat_${Date.now()}.jpg`);
      fs.writeFileSync(filePath, res.data);

      // Send message
      api.sendMessage(
        {
          body: `${chosen}\n\n💸 خُصم ${COST} عملة!\n💳 المتبقي: ${remaining} عملة`,
          attachment: fs.createReadStream(filePath)
        },
        event.threadID,
        () => fs.unlinkSync(filePath)
      );

    } catch (err) {
      console.log(err);
      api.sendMessage("❌ أووو~ صار خلل في القط الحزين (>_<)", event.threadID);
    }
  }
};
