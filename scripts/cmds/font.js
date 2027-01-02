const axios = require('axios');
const baseApiUrl = async () => {
  const base = await axios.get(
    `https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json`,
  );
  return base.data.api;
};
module.exports.config = {
    name: 'font',
    aliases: ['style'],
    version: '1.0',
    role: 2,
    countDowns: 5,
    author: 'dipto',
    description: "يحول النص إلى خطوط مختلفة",
    category: 'utility',
    guide: { en: '[numder] [text]' }
  },
module.exports.onStart = async function ({ message,args}) {
  const t = encodeURIComponent(args.slice(1).join(" "));
  const number = args[0];
 if(args[0] === 'list'){
      const response = await axios.get(`${await baseApiUrl()}/font?list=all`);
      const result = response.data;
      await message.reply(result); 
   return
    } else if (!t || isNaN(number)) {
      return message.reply("أمر غير صالح. الاستخدام: خط <رقم> <نص> ");
 }
    try {
      const response = await axios.get(`${await baseApiUrl()}/font?message=${t}&number=${number}`);
      const result = response.data;
      await message.reply(result.data);
    } catch (error) {
      console.error('Error:', error);
      message.reply("حدث خطأ أثناء معالجة طلبك.");
    }
  };
