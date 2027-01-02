const axios = require("axios");

const baseApiUrl = async () => {
  const base = await axios.get(
    `https://raw.githubusercontent.com/Mostakim0978/D1PT0/refs/heads/main/baseApiUrl.json`
  );
  return base.data.api;
};

(module.exports.config = {
  name: "catbox",
  aliases: ["cat","cb"],
  version: "1.6.9",
  author: "Nazrul",
  role: 0,
  category: "media",
  Description: "تحويل mp4/mp3/صورة إلى رابط",
  countdown: 5,
  guide: {
    en: "رد على فيديو أو صوت أو صورة لرفعه إلى catbox"
  }
},

module.exports.onStart = async ({ api, event }) => {
  try {
   const allUrl = event.messageReply?.attachments[0]?.url; 
   if (!allUrl) {
        return api.sendMessage("❌ رد على مرفق لرفعه..!", event.threadID, event.messageID);
      };
   const msg = await api.sendMessage("✨ جارٍ رفع المرفق.. انتظر ✨", event.threadID);

   const { data } = await axios.get(`${await baseApiUrl()}/catbox?url=${encodeURIComponent(allUrl)}`);

  await api.unsendMessage(msg.messageID);

     api.sendMessage(`✅ هذا رابطك ✨\n\n`+ data.url , event.threadID, event.messageID);
        
  } catch (e) {
    api.sendMessage("❌ خطأ أثناء رفع المرفق.", event.threadID);
  }
  });
