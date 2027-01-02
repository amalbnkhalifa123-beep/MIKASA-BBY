module.exports = {
  config: {
    name: "vaggo",
    aliases: ["bhobisshot", "fate"],
    version: "3.0",
    author: "Chitron Bhattacharjee + saif",
    role: 0,
    category: "fun",
    shortDescription: { en: "🔮 ব্যক্তিগত ভাগ্য গণনা সিস্টেম" },
    longDescription: { en: "ব্যক্তির ভবিষ্যদ্বাণী (মৃত্যু, প্রেম, সন্তান ইত্যাদি)" },
    guide: { en: "vaggo [tag/reply/random/self]" }
  },

  onStart: async function ({ api, event, args, usersData }) {
    try {
      // ================= BALANCE SYSTEM =================
      const COST = 500;
      const sender = event.senderID;

      let u = await usersData.get(sender);
      let balance = u.money || 0;

      if (balance < COST) {
        return api.sendMessage(
          `❌ هذا الأمر يحتاج ${COST} عملة!\n💰 رصيدك: ${balance} عملة`,
          event.threadID,
          event.messageID
        );
      }

      await usersData.set(sender, { money: balance - COST });
      const remaining = balance - COST;

      // ================= TARGET LOGIC =================
      let targetID = null;
      let targetName = null;

      // Tag
      if (Object.keys(event.mentions)[0]) {
        targetID = Object.keys(event.mentions)[0];
        targetName = event.mentions[targetID];
      }

      // Reply
      else if (event.type === "message_reply") {
        targetID = event.messageReply.senderID;
        let info = await api.getUserInfo(targetID);
        targetName = info[targetID].name;
      }

      // Random
      else if (["r", "rnd", "random"].includes(args[0]?.toLowerCase())) {
        const info = await api.getThreadInfo(event.threadID);
        let list = info.participantIDs.filter(id => id !== sender && id !== api.getCurrentUserID());
        targetID = list[Math.floor(Math.random() * list.length)];
        let inf = await api.getUserInfo(targetID);
        targetName = inf[targetID].name;
      }

      // Default self
      else {
        targetID = sender;
        let inf = await api.getUserInfo(targetID);
        targetName = inf[targetID].name;
      }

      // ================= ORIGINAL VAGGO LOGIC =================
      const seed = targetID.split("").reduce((a, b) => a + b.charCodeAt(0), 0);
      const random = (min, max) => Math.floor(((seed * 999999) % (max - min + 1)) + min);

      // =========== তোমার আসল prediction text — একটুও পরিবর্তন করা হয়নি ===========

      const predictions = {
        death: [
          `⚰️ ${targetName}، ستموت في عمر ${random(30, 90)}…`,
          `⚰️ ${targetName}، سيكون موتك هادئًا جدًا… وحدك…`,
          `⚰️ ${targetName}، لن يكون بجانبك عند موتك إلا شخص واحد…`
        ],

        love: [
          `💖 ${targetName}، ستقع في الحب في عمر ${random(15, 35)}!`,
          `💘 شريكك المستقبلي يكبرك/يصغرك بـ ${random(1, 12)} سنة`,
          `💞 سيكون حبك سامًا جدًا… لكنك لن تقدر على تركه.`
        ],

        children: [
          `👶 ${targetName}، سيكون عندك ${random(0, 5)} أطفال`,
          `🍼 سيأتي طفلك الأول في عمر ${random(20, 40)}`,
          `👼 أحد أطفالك سيتعبك كثيرًا…`
        ],

        fortune: [
          `💸 ${targetName}، ستكسب في حياتك ${random(1, 200)} مليونًا`,
          `💰 الغنى ليس في حظك… لكن السلام سيكون`,
          `📉 ستتعرض لخسارة مالية كبيرة مرة في حياتك`
        ],

        health: [
          `💊 ${targetName}، ستمرض مرضًا شديدًا ${random(1, 10)} مرات`,
          `🤒 خصوصًا مشاكل ${["القلب", "الكبد", "الكلى", "الصداع النصفي"][random(0, 3)]}`,
          `🏥 ستدخل المستشفى ${random(1, 5)} مرات`
        ]
      };

      const finalMsg =
        `🔮 *تحليل مستقبل ${targetName}:* 🔮\n\n` +
        `الموت: ${predictions.death[random(0, predictions.death.length - 1)]}\n\n` +
        `الحب: ${predictions.love[random(0, predictions.love.length - 1)]}\n\n` +
        `الأطفال: ${predictions.children[random(0, predictions.children.length - 1)]}\n\n` +
        `المال: ${predictions.fortune[random(0, predictions.fortune.length - 1)]}\n\n` +
        `الصحة: ${predictions.health[random(0, predictions.health.length - 1)]}\n\n` +
        `💸 *خُصم ${COST} عملة*\n💳 *الرصيد المتبقي:* ${remaining} عملة`;

      // ================= SEND MESSAGE =================
      return api.sendMessage(finalMsg, event.threadID);

    } catch (err) {
      console.log(err);
      return api.sendMessage("❌ خطأ!", event.threadID);
    }
  }
};
