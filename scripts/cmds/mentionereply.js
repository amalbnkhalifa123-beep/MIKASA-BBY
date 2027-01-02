module.exports = {
  config: {
    name: "mentionreply",
    version: "1.4.0",
    permission: 0,
    credits: " Saif",
    description: "Auto reply when specific users are mentioned",
    prefix: false,
    category: "utility",
    usages: "",
    cooldowns: 3
  },

  onStart: async function () {
    // Required for proper installation
  },

  onChat: async function({ api, event }) {
    const targetUIDs = ["61572249173718", "100081317798618", "100078639797619"];

    // ✨ Replies in italic small-caps bold style
    const replies = [
      "البوس مشغول — لا تمنشنه",
      "البوس نايم — خليك هادي",
      " البوس مشغول",
      "البوس ما يرد على منشنات المستوى المنخفض",
      "البوس في مهمة سرية — لا تزعجه",
      "لا تمنشن البوس مرة ثانية — إنه يراقب",
      "البوس يفكر في الكون — اتركه"
    ];

    if (!event.mentions || Object.keys(event.mentions).length === 0) return;

    for (const uid of targetUIDs) {
      if (Object.keys(event.mentions).includes(uid)) {
        const randomReply = replies[Math.floor(Math.random() * replies.length)];
        return api.sendMessage(randomReply, event.threadID, event.messageID);
      }
    }
  }
};
