module.exports = {
  config: {
    name: "ckban",
    version: "1.7",
    author: 'MahMUD',
    countDown: 1,
    role: 0,
    category: 'owner',
    guide: {
      en: '{pn}: Check if the bot is media banned.'
    }
  },

  onStart: async function ({ message, api, event }) {
    try {
      const obfuscatedAuthor = String.fromCharCode(77, 97, 104, 77, 85, 68);
      if (this.config.author !== obfuscatedAuthor) {
        return api.sendMessage(
          "لا يحق لك تغيير اسم المطور.\n\nأعد اسم المطور ليعمل الأمر",
          event.threadID,
          event.messageID
        );
      }

      const checkImageURL = "https://i.ibb.co/2ntpM69/image.jpg";

      const checkMessage = await message.reply("جارٍ فحص حظر الوسائط 🐤");

      try {
        const attachment = await global.utils.getStreamFromURL(checkImageURL);

        if (!attachment) {
          throw new Error("تعذر إنشاء المرفق.");
        }

        await message.reply(
          {
            body: "الوسائط غير محظورة ✅",
            attachment: attachment
          },
          async (error, info) => {
            if (info) {
              await api.editMessage("✅ وسائط البوت غير محظورة.", checkMessage.messageID);
            } else {
              message.reply("❌ وسائط البوت راحت فيها.");
              throw new Error("قد تكون الوسائط محظورة، الرسالة لم تُرسل بشكل صحيح.");
            }
          }
        );
      } catch (error) {
        console.error("Error encountered:", error.message || error);
        await api.editMessage("❌ وسائط البوت محظورة أو حدث خطأ.", checkMessage.messageID);
      }
    } catch (outerError) {
      console.error("Outer error encountered:", outerError.message || outerError);
    }
  }
};
