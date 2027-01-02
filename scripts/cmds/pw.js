const fs = require("fs-extra");
const path = require("path");

const DATA_FILE = path.join(__dirname, "pw_data.json");

module.exports = {
  config: {
    name: "pw",
    aliases: ["autopropose"],
    version: "7.1",
    author: "Senpai",
    countDown: 3,
    role: 2,
    shortDescription: "Auto propose system",
    longDescription: "",
    category: "love",
    guide: "{pn} on/off/status (reply/tag/uid supported)"
  },

  loadData() {
    if (!fs.existsSync(DATA_FILE))
      fs.writeJsonSync(DATA_FILE, {});
    return fs.readJsonSync(DATA_FILE);
  },

  saveData(data) {
    fs.writeJsonSync(DATA_FILE, data, { spaces: 2 });
  },

  // =====================================================
  // ON / OFF / STATUS
  // =====================================================
  async onStart({ event, api, args, usersData }) {
    const threadID = event.threadID;
    const messageID = event.messageID;
    const data = this.loadData();

    if (!data[threadID]) data[threadID] = {};
    if (!Array.isArray(data[threadID].targets)) data[threadID].targets = [];

    const list = data[threadID].targets;
    const sub = (args[0] || "").toLowerCase();

    // STATUS
    if (sub === "status") {
      if (list.length === 0)
        return api.sendMessage("لا يوجد PW شغال على أحد في هذه المجموعة.", threadID, messageID);

      let msg = "الـ PW الشغال حاليًا:\n\n";
      for (let i = 0; i < list.length; i++) {
        let name = await usersData.getName(list[i]);
        msg += `${i + 1}. ${name} (${list[i]})\n`;
      }
      return api.sendMessage(msg, threadID, messageID);
    }

    // ON
    if (sub === "on") {
      let targetID = null;

      if (event.messageReply)
        targetID = event.messageReply.senderID;

      if (event.mentions && Object.keys(event.mentions).length > 0)
        targetID = Object.keys(event.mentions)[0];

      if (!targetID && args[1] && /^\d+$/.test(args[1]))
        targetID = args[1];

      if (!targetID)
        return api.sendMessage("حاول مجددًا بالرد أو المنشن أو المعرف.", threadID, messageID);

      if (!list.includes(targetID))
        list.push(targetID);

      this.saveData(data);

      const name = await usersData.getName(targetID);
      return api.sendMessage(
        `تم تشغيل الغزل التلقائي.\nالهدف: ${name}`,
        threadID,
        messageID
      );
    }

    // OFF → Global PW OFF
    if (sub === "off") {
      if (list.length === 0)
        return api.sendMessage("لا يوجد PW مفعل على أحد هنا.", threadID, messageID);

      let msg = "رد برقم من تريد إيقاف الـ PW عنه:\n\n";
      for (let i = 0; i < list.length; i++) {
        let n = await usersData.getName(list[i]);
        msg += `${i + 1}. ${n}\n`;
      }

      return api.sendMessage(msg, threadID, (err, info) => {
        global.GoatBot.onReply.set(info.messageID, {
          commandName: this.config.name,
          threadID,
          messageID: info.messageID,
          author: event.senderID,
          type: "off-global"
        });
      });
    }

    return api.sendMessage("استخدم pw on/off/status", threadID, messageID);
  },

  // =====================================================
  // GLOBAL OFF HANDLER
  // =====================================================
  async onReply({ event, api, usersData, Reply }) {
    if (Reply.type !== "off-global") return;

    if (event.senderID !== Reply.author)
      return;

    const data = this.loadData();
    const threadID = Reply.threadID;
    const list = data[threadID].targets;

    const choice = parseInt(event.body.trim());

    if (!choice || choice < 1 || choice > list.length)
      return api.sendMessage("رقم خاطئ.", threadID, event.messageID);

    const targetID = list[choice - 1];
    const name = await usersData.getName(targetID);

    // GLOBAL OFF → সব গ্রুপ থেকে ওই user PW OFF
    for (const tID in data) {
      if (Array.isArray(data[tID].targets)) {
        data[tID].targets = data[tID].targets.filter(uid => uid !== targetID);
      }
    }

    this.saveData(data);

    return api.sendMessage(
      `تم إيقاف PW الخاص بـ ${name} في كل المجموعات.`,
      threadID,
      event.messageID
    );
  },

  // =====================================================
  // AUTO TRIGGER
  // =====================================================
  async onChat({ event, api, usersData }) {
    const threadID = event.threadID;
    const senderID = event.senderID;

    const data = this.loadData();

    if (!data[threadID]) return;
    if (!Array.isArray(data[threadID].targets)) return;
    const list = data[threadID].targets;

    if (!list.includes(senderID)) return;

    const targetName = await usersData.getName(senderID);

    const reacts = ["❤️","💛","🖤","🤎","💜","💚","💝","🧡","💖"];
    const reactPick = reacts[Math.floor(Math.random() * reacts.length)];

    api.setMessageReaction(reactPick, event.messageID, () => {}, true);

    // 40+ CAPTIONS
    const captions = [
      `${targetName}، العالم ناقص من دونك.`,
      `${targetName}، حين أنظر في عينيك أشعر أنك بيتي.`,
      `${targetName}، قلبي يلين كلما فكرت فيك.`,
      `${targetName}، معك تختفي كل مخاوفي.`,
      `${targetName}، أنت أصدق جزء في مشاعري.`,
      `${targetName}، لا أقدر أفكر في غيرك.`,
      `${targetName}، خوفي من فقدانك هو نقطة ضعفي.`,
      `${targetName}، معك تصير الحياة أجمل.`,
      `${targetName}، ابتسامتك سلام يومي.`,
      `${targetName}، لو أردت أغير حياتي كلها.`,
      `${targetName}، لا شيء يكتمل من دونك.`,
      `${targetName}، حين أفكر فيك أشعر أن كل شيء سيكون بخير.`,
      `${targetName}، أنت عندي اسم آخر للمشاعر.`,
      `${targetName}، قلبي عالق عندك.`,
      `${targetName}، أحاول ألا أفكر فيك ولا أقدر.`,
      `${targetName}، معك يبدو العالم مختلفًا.`,
      `${targetName}، صوتك أحب صوت إلي.`,
      `${targetName}، أريد مكانًا صغيرًا عندك… صغير لكنه حقيقي.`,
      `${targetName}، كلما اقتربت أكثر تغيرت.`,
      `${targetName}، قلبي يلين لأجلك كل يوم.`,
      `${targetName}، لا تدري كم أحبك.`,
      `${targetName}، مجرد سماع اسمك يحسن مزاجي.`,
      `${targetName}، معك أنسى كل حزن.`,
      `${targetName}، أنت من أريد… اليوم وغدًا ودائمًا.`,
      `${targetName}، وجودك هو سلام حياتي.`,
      `${targetName}، قلبي يتغير لأجلك كل يوم قليلًا.`,
      `${targetName}، بجانبك يصير كل شيء أسهل.`,
      `${targetName}، قلبي يعود إليك مرة بعد مرة.`,
      `${targetName}، من دونك لا يعجبني شيء.`,
      `${targetName}، أنت أجمل حاجة في حياتي.`,
      `${targetName}، حضورك يغير أجوائي كلها.`,
      `${targetName}، رسالة واحدة منك تعدل مزاجي.`,
      `${targetName}، حين تضحك يخف العالم.`,
      `${targetName}، من دونك كل شيء فارغ.`,
      `${targetName}، اليوم ناقص من دونك.`,
      `${targetName}، أنت من يهدئ قلبي.`,
      `${targetName}، أبتسم كلما تذكرتك.`,
      `${targetName}، حين أراك أقول: نعم، هذا لي!`,
      `${targetName}، أنت أحب عاداتي.`,
      `${targetName}، إذا نلتك نلت كل شيء.`
    ];

    const pick = captions[Math.floor(Math.random() * captions.length)];

    api.sendMessage(pick, threadID, event.messageID);
  }
};
