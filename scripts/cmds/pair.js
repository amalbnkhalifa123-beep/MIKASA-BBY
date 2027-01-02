const axios = require("axios");
const fs = require("fs-extra");

module.exports = {
  config: {
    name: "pair",
    countDown: 10,
    role: 0,
    shortDescription: {
      en: "Get to know your partner",
    },
    longDescription: {
      en: "Know your destiny and know who you will complete your life with",
    },
    category: "love",
    guide: {
      en: "{pn}",
    },
  },

  onStart: async function ({ api, event, usersData, message }) {
    const COST = 500;
    const senderID = event.senderID;

    // ---- Check balance ----
    let user = await usersData.get(senderID);
    let balance = user?.money || 0;
    if (balance < COST) return message.reply(`🌸 سينباي… تحتاج **${COST} عملة** لاستخدام هذا الأمر!\n💰 رصيدك: ${balance} عملة`);

    // Deduct coins
    await usersData.set(senderID, { ...user, money: balance - COST });
    const remaining = balance - COST;

    const { loadImage, createCanvas } = require("canvas");
    const pathImg = __dirname + "/assets/background.png";
    const pathAvt1 = __dirname + "/assets/any.png";
    const pathAvt2 = __dirname + "/assets/avatar.png";

    const id1 = senderID;
    let name1;
    try {
      name1 = await usersData.getName(id1);
      if (!name1) throw new Error("بلا اسم");
    } catch {
      const info = await api.getUserInfo(id1);
      name1 = info?.[id1]?.name || "Unknown";
    }

    const threadInfo = await api.getThreadInfo(event.threadID);
    const all = threadInfo.userInfo;

    let gender1;
    for (let u of all) if (u.id == id1) gender1 = u.gender;

    const botID = api.getCurrentUserID();
    let candidates = [];

    for (let u of all) {
      if (u.id !== id1 && u.id !== botID) {
        if (gender1 === "MALE" && u.gender === "FEMALE") candidates.push(u.id);
        else if (gender1 === "FEMALE" && u.gender === "MALE") candidates.push(u.id);
        else if (!gender1) candidates.push(u.id);
      }
    }

    if (candidates.length === 0)
      return api.sendMessage("❌ لم أجد شريكًا مناسبًا.", event.threadID, event.messageID);

    const id2 = candidates[Math.floor(Math.random() * candidates.length)];

    let name2;
    try {
      name2 = await usersData.getName(id2);
      if (!name2) throw new Error("بلا اسم");
    } catch {
      const info = await api.getUserInfo(id2);
      name2 = info?.[id2]?.name || "Unknown";
    }

    // Pair percentage
    const rand1 = Math.floor(Math.random() * 100) + 1;
    const crazyValues = ["0", "-1", "99,99", "-99", "-100", "101", "0,01"];
    const rand2 = crazyValues[Math.floor(Math.random() * crazyValues.length)];
    const resultPool = [rand1, rand1, rand1, rand2, rand1, rand1, rand1, rand1, rand1];
    const percentage = resultPool[Math.floor(Math.random() * resultPool.length)];

    // Random note
    const loveNotes = [
      "قصة حبكما بدأت للتو، وهي جميلة. 🌹",
      "القدر اختاركما لتكونا معًا. 💞",
      "قلباكما وجدا مرآتهما في بعض. 💖",
      "روحان وطريق واحد. ✨",
      "الحب يجد طريقه، وقد وجده الآن. 🔗",
      "حبكما يلمع كالنجوم في الليل. 🌟",
      "الكون تآمر ليجمعكما. 🌌",
      "الحب ليس عشوائيًا، إنه أنتما. 💘",
      "نبضتان بإيقاع واحد. 🫀",
      "معًا تصنعان كمالًا ساحرًا. ✨"
    ];
    const note = loveNotes[Math.floor(Math.random() * loveNotes.length)];

    // Get avatars
    const avt1 = (
      await axios.get(
        `https://graph.facebook.com/${id1}/picture?width=720&height=720&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`,
        { responseType: "arraybuffer" }
      )
    ).data;
    fs.writeFileSync(pathAvt1, Buffer.from(avt1));

    const avt2 = (
      await axios.get(
        `https://graph.facebook.com/${id2}/picture?width=720&height=720&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`,
        { responseType: "arraybuffer" }
      )
    ).data;
    fs.writeFileSync(pathAvt2, Buffer.from(avt2));

    // Get background and load image to get size
    const bgBuffer = (await axios.get("https://i.ibb.co/RBRLmRt/Pics-Art-05-14-10-47-00.jpg", { responseType: "arraybuffer" })).data;
    fs.writeFileSync(pathImg, Buffer.from(bgBuffer));

    const bgImage = await loadImage(pathImg);

    const canvas = createCanvas(bgImage.width, bgImage.height);
    const ctx = canvas.getContext("2d");

    ctx.drawImage(bgImage, 0, 0, bgImage.width, bgImage.height);
    ctx.drawImage(await loadImage(pathAvt1), 111, 175, 330, 330);
    ctx.drawImage(await loadImage(pathAvt2), 1018, 173, 330, 330);

    // Write canvas to file AFTER drawing everything
    fs.writeFileSync(pathImg, canvas.toBuffer());

    // Delete avatar images ASAP (not the background)
    fs.removeSync(pathAvt1);
    fs.removeSync(pathAvt2);

    // Prepare mention tags exactly matching the text in body
    const mention1 = { tag: `@${name1}`, id: id1 };
    const mention2 = { tag: `@${name2}`, id: id2 };

    const bodyText =
      `💞 تنبيه ثنائي الحب 💞\n\n` +
      `💑 مبروك ${mention1.tag} و ${mention2.tag}\n` +
      `💌 ${note}\n` +
      `🔗 نسبة الحب: ${percentage}% 💖\n\n` +
      `💸 المخصوم: ${COST}\n💰 الرصيد المتبقي: ${remaining}`;

    // Send message with attachment
    return api.sendMessage(
      {
        body: bodyText,
        mentions: [mention1, mention2],
        attachment: fs.createReadStream(pathImg),
      },
      event.threadID,
      () => {
        fs.unlinkSync(pathImg);
      },
      event.messageID
    );
  },
};
