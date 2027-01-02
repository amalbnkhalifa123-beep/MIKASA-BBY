const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "gay",
    aliases: ["rainbow", "lgbt", "lesbian", "lsbn"],
    version: "2.2",
    author: "Saif",
    countDown: 3,
    role: 0,
    shortDescription: "Fancy anime-style gay / lesbian detector",
    category: "fun",
  },

  onStart: async function ({ api, event, args, usersData }) {
    try {
      const COST = 500;
      const sender = event.senderID;
      const messageID = event.messageID; // <-- reply target

      // ===== Balance Check =====
      const user = await usersData.get(sender);
      const balance = user?.money || 0;

      if (balance < COST) {
        return api.sendMessage(
          `🌸 سينباي… تحتاج ${COST} عملة!\n💰 رصيدك: ${balance}`,
          event.threadID,
          event.messageID
        );
      }

      await usersData.set(sender, { ...user, money: balance - COST });
      const remaining = balance - COST;

      // ===== Target Detect =====
      let target;
      let targetName;

      if (Object.keys(event.mentions)[0]) {
        target = Object.keys(event.mentions)[0];
        targetName = event.mentions[target];
      } 
      else if (event.type === "message_reply") {
        target = event.messageReply.senderID;
        targetName = await usersData.getName(target);
      } 
      else {
        const info = await api.getThreadInfo(event.threadID);
        const list = info.participantIDs.filter(
          id => id !== sender && id !== api.getCurrentUserID()
        );
        if (!list.length)
          return api.sendMessage("🌈 نياا~ لا يوجد أحد لفحصه!", event.threadID, messageID);

        target = list[Math.floor(Math.random() * list.length)];
        targetName = await usersData.getName(target);
      }

      if (target === sender)
        return api.sendMessage(
          "😳 آرا آرا~ لا يمكنك فحص نفسك!",
          event.threadID,
          messageID
        );

      // ===== Avatar URL =====
      const uid = target;
      const avatar = `https://graph.facebook.com/${uid}/picture?height=1500&width=1500&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`;

      // ===== Image API (SAFE) =====
      const apiUrl = `https://some-random-api.com/canvas/gay?avatar=${encodeURIComponent(avatar)}`;
      const img = (await axios.get(apiUrl, { responseType: "arraybuffer" })).data;

      // ===== Save Temp =====
      const tmp = path.join(__dirname, "tmp");
      if (!fs.existsSync(tmp)) fs.mkdirSync(tmp);

      const filePath = path.join(tmp, `${Date.now()}_gay.png`);
      fs.writeFileSync(filePath, Buffer.from(img));

      // ===== Fancy Reply =====
      const senderName = await usersData.getName(sender);
      const replies = [
        `🌈 نياا~ ${senderName} اكتشف أن ${targetName} قوس قزح كامل!`,
        `✨ آرا آرا~ ${targetName} يتلألأ اليوم!`,
        `💖 سوغوي~ ${targetName} عنده أجواء قوس قزح!`,
        `😼 باكا~ ${targetName} يشع بالحب!`
      ];

      const text = replies[Math.floor(Math.random() * replies.length)];

      // ===== Send AS REPLY =====
      await api.sendMessage(
        {
          body: `${text}\n\n💸 المخصوم: ${COST}\n💳 المتبقي: ${remaining}`,
          attachment: fs.createReadStream(filePath)
        },
        event.threadID,
        () => fs.unlinkSync(filePath),
        messageID // <--- reply to sender's message
      );

    } catch (err) {
      console.log(err);
      api.sendMessage(
        "💦 أووو~ حدث خطأ ما!",
        event.threadID,
        event.messageID
      );
    }
  },
};
