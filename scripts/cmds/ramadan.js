const axios = require("axios");
const { getStreamFromURL } = global.utils;

module.exports = {
  config: {
    name: "ramadan",
    version: "1.0",
    author: "SiAM",
    countDown: 5,
    role: 0,
    shortDescription: "",
    longDescription: "This command provides Ramadan timings information for a given city.",
    category: "Religion",
    guide: { en:"{pn} district/state "},
  },

  onStart: async function ({ api, args, message, event}) {
    try {
      if (args.length === 0) {
        message.reply("اكتب اسم مدينة أو ولاية.");
        return;
      }

      const botName = "ميكاسا بيبي"; // add your bot name to show it in canvas image';

      const cityName = args.join(" ");
      message.reaction("⏰", event.messageID);
      const apiUrl = `https://connect-foxapi.onrender.com/tools/ramadan?city=${encodeURIComponent(cityName)}&botName=${encodeURIComponent(botName)}`;
      const response = await axios.get(apiUrl);

      if (!response.data.city) {
        message.reply("المدينة غير موجودة. تحقق من الإملاء (اكتب المدينة أو الولاية وليس اسم الدولة)");
        return;
      }

      const {
        city,
        hijriDate,
        localTime,
        today,
        tomorrow,
        canvas_img
      } = response.data;

      const ramadanInfo = "🌙 أوقات رمضان 🕌\n" +
        "❏ المدينة: " + city + "\n" +
        "❏ التاريخ: " + today.date + "\n" +
        "❏ التاريخ الهجري: " + hijriDate + "\n" +
        "❏ الوقت الآن: " + localTime + "\n\n" +
        "Today's:\n" +
        "❏ السحور: " + today.sahr + "\n" +
        "❏ الإفطار: " + today.iftar + "\n\n" +
        "غدًا:\n" +
        "❏ التاريخ: " + tomorrow.date + "\n" +
        "❏ السحور: " + tomorrow.sahr + "\n" +
        "❏ الإفطار: " + tomorrow.iftar + "\n\n" +
        "❏ ملاحظة: احتياط دقيقة في السحور (-1) والإفطار (+1)";

      const stream = await getStreamFromURL(canvas_img);

      message.reply({
        body: ramadanInfo,
        attachment: stream
      });
      await message.reaction("✅", event.messageID);



    } catch (error) {
      console.error(error);
      message.reply("المدينة غير موجودة. تحقق من الإملاء (اكتب المدينة أو الولاية وليس اسم الدولة)");
    }
  }
};