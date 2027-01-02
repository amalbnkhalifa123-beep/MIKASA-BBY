const DIG = require("discord-image-generation");
const fs = require("fs-extra");

module.exports = {
  config: {
    name: "jail",
    version: "1.8",
    author: "Saif",
    countDown: 5,
    role: 0,
    shortDescription: "Jail image",
    longDescription: "Jail image with anime style",
    category: "fun",
    guide: {
      en: "{pn} [@tag | r | rnd | random]"
    }
  },

  langs: {
    vi: {
      noTag: "Bạn phải tag người bạn muốn tù"
    },
    en: {
      noTag: "Tag, reply, or use r/rnd/random ~ nyaaa!"
    }
  },

  onStart: async function ({ event, message, usersData, args, getLang, api }) {
    const COST = 500;
    const sender = event.senderID;

    // Balance check
    let data = await usersData.get(sender);
    let money = data.money || 0;
    if (money < COST)
      return message.reply(`💸 تحتاج **${COST} عملة** يا باكا!\nرصيدك: ${money}`);
    await usersData.set(sender, { ...data, money: money - COST });
    const remaining = money - COST;

    // Determine target
    const mention = Object.keys(event.mentions);
    let target;

    if (args[0] && ["r", "rnd", "random"].includes(args[0].toLowerCase())) {
      const thread = await api.getThreadInfo(event.threadID);
      const all = thread.participantIDs.filter(id => id != sender && id != api.getCurrentUserID());
      target = all[Math.floor(Math.random() * all.length)];
    } else if (mention.length > 0) {
      target = mention[0];
    } else if (event.type === "message_reply") {
      target = event.messageReply.senderID;
    } else return message.reply(getLang("noTag"));

    if (target === sender) return message.reply("آرا آرا~ لا يمكنك سجن نفسك يا باكا (>///<)");

    // Names
    const info1 = await api.getUserInfo([sender]);
    const name1 = info1[sender].name;

    const info2 = await api.getUserInfo([target]);
    const name2 = info2[target].name;

    // Countdown 3 → 2 → 1
    let msg = await message.reply("⏳ السجن بعد 3…");
    await wait(1000); await api.editMessage("⏳ السجن بعد 2…", msg.messageID);
    await wait(1000); await api.editMessage("⏳ السجن بعد 1…", msg.messageID);
    await wait(1000); await api.editMessage("🚨 جارٍ السجن الآن… السينباي لاحظ! ✨", msg.messageID);

    // Create jail image
    const avatarURL2 = await usersData.getAvatarUrl(target);
    const img = await new DIG.Jail().getImage(avatarURL2);
    const pathSave = `${__dirname}/tmp/${target}_Jail.png`;
    fs.writeFileSync(pathSave, Buffer.from(img));

    // Anime random lines
    const animeLines = [
      `نياا~ ${name1} سجن ${name2}! ✨`,
      `باكا! ${name1} أمسك ${name2} 💥`,
      `${name2} لم يستطع الهرب من ${name1} 😼`,
      `آرا آرا… ${name1} قبض على ${name2} 💫`,
      `${name1} استخدم تقنية الأصفاد على ${name2}! ⚡`
    ];
    const line = animeLines[Math.floor(Math.random() * animeLines.length)];

    // Final message with image
    message.reply({
      body: `${line}\n\n💸 المخصوم: ${COST}\n💳 المتبقي: ${remaining}`,
      attachment: fs.createReadStream(pathSave)
    }, () => fs.unlinkSync(pathSave));
  }
};

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
