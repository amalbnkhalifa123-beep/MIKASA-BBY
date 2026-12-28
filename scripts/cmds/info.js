const fs = require('fs');
const moment = require('moment-timezone');

module.exports = {
  config: {
    name: "info",
    version: "1.0",
    author: "NTKhang",
    countDown: 20,
    role: 0,
    shortDescription: { vi: "", en: "" },
    longDescription: { vi: "", en: "" },
    category: "information",
    guide: { en: "" },
    envConfig: {}
  },

  onStart: async function ({ message }) {
    const authorName = "ORVEN";

    const now = moment().tz('Africa/Tunis');
    const date = now.format('DD/MM/YYYY');
    const time = now.format('h:mm:ss A');

    const uptime = process.uptime();
    const seconds = Math.floor(uptime % 60);
    const minutes = Math.floor((uptime / 60) % 60);
    const hours = Math.floor((uptime / (60 * 60)) % 24);
    const days = Math.floor(uptime / (60 * 60 * 24));
    const uptimeString = `${days} يوم ${hours} ساعة ${minutes} دقيقة ${seconds} ثانية`;

    message.reply({
      body: `=== معلومات البوت والمطور ===

اسم البوت : ${global.GoatBot.config.nickNameBot}
البادئة : ${global.GoatBot.config.prefix}
المطور : ${authorName}
التاريخ : ${date}
الوقت الحالي : ${time}
مدة التشغيل : ${uptimeString}
===============================`
    });
  },

  onChat: async function ({ event, message }) {
    if (event.body && event.body.toLowerCase() === "info") {
      this.onStart({ message });
    }
  }
};
