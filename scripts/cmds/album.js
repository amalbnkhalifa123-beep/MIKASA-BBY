const axios = require("axios");
const path = require("path");
const fs = require("fs");
const baseApiUrl = async () => {
  const base = await axios.get(
    `https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json`,
  );
  return base.data.api;
};

module.exports = {
  config: {
    name: "album",
    version: "1.0.0",
    role: 0,
    author: "Dipto", //Don't Change Author name.
    description: "Displays album options for selection.",
    category: "media",
    countDown: 5,
    guide: {
      en: "{p}{n} or add [cartoon/photo/lofi/sad/islamic/funny/horny/anime]",
    },
  },

  onStart: async function ({ api, event, args }) {
    if (!args[0]) {
      {
        api.setMessageReaction("😘", event.messageID, (err) => {}, true);
      }
      const albumOptions = [
        "فيديوهات مضحكة",
        "فيديوهات إسلامية",
        "فيديوهات حزينة",
        "فيديوهات أنمي",
        "فيديوهات كرتون",
        "فيديوهات LoFi",
        "فيديوهات للكبار",
        "فيديوهات ثنائية",
        "فيديوهات الزهور",
        "صور عشوائية",
      ];
      const message =
        "❤️‍🩹 اختر من القائمة <💝\n" +
        "✿━━━━━━━━━━━━━━━━━━━━━━━✿\n" +
        albumOptions
          .map((option, index) => `${index + 1}. ${option} 🐤`)
          .join("\n") +
        "\n✿━━━━━━━━━━━━━━━━━━━━━━━✿";

      await api.sendMessage(
        message,
        event.threadID,
        (error, info) => {
          global.GoatBot.onReply.set(info.messageID, {
            commandName: this.config.name,
            type: "reply",
            messageID: info.messageID,
            author: event.senderID,
            link: albumOptions,
          });
        },
        event.messageID,
      );
    } else if (args[0] === "2") {
      {
        api.setMessageReaction("😘", event.messageID, (err) => {}, true);
      }
      const albumOptions = [
        "فيديوهات جمالية",
        "قواعد سيغما",
        "فيديوهات كلمات الأغاني",
        "فيديوهات قطط",
        "فيديوهات +18",
        "فيديوهات Free Fire",
        "فيديوهات كرة القدم",
        "فيديوهات بنات",
        "فيديوهات أصدقاء",
      ];
      const message =
        "❤️‍🩹 اختر من القائمة <💝\n" +
        "✿━━━━━━━━━━━━━━━━━━━━━━━✿\n" +
        albumOptions
          .map((option, index) => `${index + 11}. ${option} 🐤`)
          .join("\n") +
        "\n✿━━━━━━━━━━━━━━━━━━━━━━━✿";

      await api.sendMessage(
        message,
        event.threadID,
        (error, info) => {
          global.GoatBot.onReply.set(info.messageID, {
            commandName: this.config.name,
            type: "reply",
            messageID: info.messageID,
            author: event.senderID,
            link: albumOptions,
          });
        },
        event.messageID,
      );
    }
    //------------Video Add--------------//
    const validCommands = [
      "cartoon",
      "photo",
      "lofi",
      "sad",
      "islamic",
      "funny",
      "horny",
      "anime",
      "love",
      "baby",
      "lyrics",
      "sigma",
      "photo",
      "aesthetic",
      "cat",
      "flower",
      "ff",
      "sex",
      "girl",
      "football",
      "friend",
    ];
    {
      api.setMessageReaction("👀", event.messageID, (err) => {}, true);
    }
    if (args[0] === "list") {
      try {
        const res = await axios.get(`${await baseApiUrl()}/album?list=dipto`);
        const data = res.data.data;
        const videoCount = data.match(/\d+/g).reduce((acc, num) => acc + parseInt(num), 0);
        api.sendMessage(
          `عدد الفيديوهات: ${videoCount}`,
          event.threadID,
          event.messageID,
        );
      } catch (error) {
        api.sendMessage(`${error}`, event.threadID, event.messageID);
      }
    }
    if (args[0] === "listAll" || args[0] === "listall") {
      try {
        const lRes = await axios.get(`${await baseApiUrl()}/album?list=dipto`);
        const data = lRes.data.data;
        const videoCount = data.match(/\d+/g).reduce((acc, num) => acc + parseInt(num), 0);
        api.sendMessage(
          `🖤 الفيديوهات المتوفرة في الألبوم 🩵\n\n${data}\n\nعدد الفيديوهات: ${videoCount}`,
          event.threadID,
          event.messageID,
        );
      } catch (error) {
        api.sendMessage(`${error}`, event.threadID, event.messageID);
      }
    }
    const d1 = args[1] ? args[1].toLowerCase() : "";
    if (!d1 || !validCommands.includes(d1)) return;
    if (!event.messageReply || !event.messageReply.attachments) return;
    const attachment = event.messageReply.attachments[0].url;
    const URL = attachment;
    let query;
    switch (d1) {
      case "cartoon":
        query = "addVideo";
        break;
      case "photo":
        query = "addPhoto";
        break;
      case "lofi":
        query = "addLofi";
        break;
      case "sad":
        query = "addSad";
        break;
      case "funny":
        query = "addFunny";
        break;
      case "islamic":
        query = "addIslamic";
        break;
      case "horny":
        query = "addHorny";
        break;
      case "anime":
        query = "addAnime";
        break;
      case "love":
        query = "addLove";
        break;
      case "lyrics":
        query = "addLyrics";
        break;
      case "flower":
        query = "addBaby";
        break;
      case "photo":
        query = "addPhoto";
        break;
      case "sigma":
        query = "addSigma";
        break;
      case "aesthetic":
        query = "addAesthetic";
        break;
      case "cat":
        query = "addCat";
        break;
      case "ff":
        query = "addFf";
        break;
      case "sex":
        query = "addSex";
        break;
      case "football":
        query = "addFootball";
        break;
      case "girl":
        query = "addGirl";
        break;
      case "friend":
        query = "addFriend";
        break;
      default:
        break;
    }
    try {
      const response = await axios.get(
        `${await baseApiUrl()}/drive?url=${encodeURIComponent(URL)}`,
      );
      let imgurLink = response.data.fileUrl;
      //imgurLink = args.join(" ");
      const fileExtension = `.mp4` //path.extname(imgurLink);
      let query2;
      if (
        fileExtension === ".jpg" ||
        fileExtension === ".jpeg" ||
        fileExtension === ".png"
      ) {
        query2 = "addPhoto";
      } else if (fileExtension === ".mp4") {
        query2 = query;
      } else {
        api.sendMessage(
          "صيغة ملف غير صالحة.",
          event.threadID,
          event.messageID,
        );
        return;
      }
      const svRes = await axios.get(
        `${await baseApiUrl()}/album?add=${query2}&url=${imgurLink}`,
      );
      const data = svRes.data;
      //   console.log(data);
      api.sendMessage(
        `✅ | ${data.data}\n\n🔰 | ${data.data2}\n🔥 | الرابط: ${imgurLink}`,
        event.threadID,
        event.messageID,
      );
    } catch (error) {
      console.error("Error:", error);
      api.sendMessage(
        `تعذر تحويل الصورة.\n${error}`,
        event.threadID,
        event.messageID,
      );
    }
  },
  onReply: async function ({ api, event, Reply }) {
    const admin = "100044327656712";
    api.unsendMessage(Reply.messageID);
    if (event.type == "message_reply") {
      const reply = parseInt(event.body);
      if (isNaN(reply)) {
        return api.sendMessage(
          "🔰 | رد برقم من 1 إلى 14",
          event.threadID,
          event.messageID,
        );
      }
      let query;
      let cp;
      if (reply === 1) {
        query = "funny";
        cp = "تفضل فيديو مضحك <🤣";
      } else if (reply === 2) {
        query = "islamic";
        cp = "تفضل فيديو إسلامي <😇";
      } else if (reply === 3) {
        query = "sad";
        cp = "تفضل فيديو حزين <🥺";
      } else if (reply === 4) {
        query = "anime";
        cp = "تفضل فيديو أنمي <😘";
      } else if (reply === 5) {
        query = "video";
        cp = "تفضل فيديو كرتون <😇";
      } else if (reply === 6) {
        query = "lofi";
        cp = "تفضل فيديو لوفي <😇";
      } else if (reply === 7 && event.senderID === admin) {
        query = "horny";
        cp = "𝗡𝗮𝘄 𝗕𝗮𝗯𝘆 𝗛𝗼𝗿𝗻𝘆 𝘃𝗶𝗱𝗲𝗼 <🥵";
      } else if (reply === 8) {
        query = "love";
        cp = "تفضل فيديو حب <😍";
      } else if (reply === 9) {
        query = "baby";
        cp = "تفضل فيديو طفل لطيف <🧑‍🍼";
      } else if (reply === 10) {
        query = "photo";
        cp = "تفضل صورة عشوائية <😙";
      } else if (reply === 11) {
        query = "aesthetic";
        cp = "تفضل فيديو جمالي <😙";
      } else if (reply === 12) {
        query = "sigma";
        cp = "تفضل فيديو سيجما <🐤";
      } else if (reply === 13) {
        query = "lyrics";
        cp = "تفضل فيديو كلمات <🥰";
      } else if (reply === 14) {
        query = "cat";
        cp = "تفضل فيديو قطط <😙";
      } else if (reply === 15 && event.senderID === admin) {
        query = "sex";
        cp = "𝗡𝗮𝘄 𝗕𝗮𝗯𝘆 𝗦𝗲𝘅 𝘃𝗶𝗱𝗲𝗼 <😙";
      } else if (reply === 16) {
        query = "ff";
        cp = "تفضل فيديو فري فاير <😙";
      } else if (reply === 17) {
        query = "football";
        cp = "تفضل فيديو كرة قدم<😙";
      } else if (reply === 18) {
        query = "girl";
        cp = "تفضل فيديو بنات<😙";
      } else if (reply === 19) {
        query = "friend";
        cp = "تفضل فيديو أصدقاء<😙";
      }
      try {
        const res = await axios.get(
          `${await baseApiUrl()}/album?type=${query}`,
        );
        const imgUrl = res.data.data;
        const ex = path.extname(imgUrl);
        const imgRes = await axios.get(imgUrl, { responseType: "arraybuffer" , headers: { 'User-Agent': 'Mozilla/5.0' } });
        const filename = __dirname + `/assets/dipto_${Date.now()}.mp4`;
        fs.writeFileSync(filename, Buffer.from(imgRes.data, "binary"));
        api.sendMessage(
          {
            body: `${cp}\n\nرابط التحميل: ${imgUrl}`,
            attachment: fs.createReadStream(filename),
          },
          event.threadID,
          () => fs.unlinkSync(filename),
          event.messageID,
        );
      } catch (error) {
        api.sendMessage(
          "حدث خطأ أثناء جلب الوسائط.",
          event.threadID,
          event.messageID,
        );
      }
    }
  },
};
