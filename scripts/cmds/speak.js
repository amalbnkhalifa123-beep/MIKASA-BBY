const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

const models = {
 "1": { name: "Joey", desc: "🧑 صوت رجل (إنجليزية أمريكية)" },
 "2": { name: "Amy", desc: "👩 صوت امرأة (إنجليزية بريطانية)" },
 "3": { name: "Brian", desc: "🧔‍♂️ صوت رجل (إنجليزية بريطانية)" },
 "4": { name: "Mizuki", desc: "👧 صوت امرأة (يابانية)" }
};

module.exports = {
 config: {
 name: "speak",
 version: "1.0",
 author: "Chitron Bhattacharjee",
 countDown: 5,
 role: 0,
 shortDescription: { en: "Text-to-speech using voice models" },
 longDescription: { en: "Generate speech from text using selected voice models (no API key needed)" },
 category: "media",
 guide: {
 en: `+speak Hello world
+speak Hello there -m2
+speak -m (list voice models)`
 }
 },

 onStart: async function ({ message, args, event }) {
 const input = args.join(" ");
 if (!input) return message.reply("❗ اكتب نصًا. مثال: `+speak Hello world`");

 if (input.toLowerCase() === "-m") {
 const listMsg = `
🎤 نماذج الصوت المتاحة:

🔢 -m1: Joey 
🧑 صوت رجل (إنجليزية أمريكية)

🔢 -m2: Amy 
👩 صوت امرأة (إنجليزية بريطانية)

🔢 -m3: Brian 
🧔‍♂️ صوت رجل (إنجليزية بريطانية)

🔢 -m4: Mizuki 
👧 صوت امرأة (يابانية)

📝 مثال: +speak Hello there -m2
 `.trim();
 return message.reply(listMsg);
 }

 // Extract model
 const modelMatch = input.match(/-m(\d+)/);
 const modelNum = modelMatch ? modelMatch[1] : "1";
 const voice = models[modelNum]?.name;
 if (!voice) return message.reply("❌ رقم نموذج غير صالح. استخدم `+speak -m` لعرض القائمة.");

 // Remove -m flag from message
 const content = input.replace(`-m${modelNum}`, "").trim();
 if (!content) return message.reply("❗ النص فارغ بعد حذف رقم النموذج.");

 try {
 const res = await axios.post("https://ttsmp3.com/makemp3_new.php", new URLSearchParams({
 msg: content,
 lang: voice,
 source: "ttsmp3"
 }).toString(), {
 headers: {
 "Content-Type": "application/x-www-form-urlencoded"
 }
 });

 if (!res.data || !res.data.URL) return message.reply("⚠️ تعذر توليد الصوت.");

 const fileName = `tts_${Date.now()}.mp3`;
 const filePath = path.join(__dirname, "cache", fileName);

 const audioRes = await axios.get(res.data.URL, { responseType: "stream" });
 await fs.ensureDir(path.dirname(filePath));
 const writer = fs.createWriteStream(filePath);

 audioRes.data.pipe(writer);
 writer.on("finish", () => {
 message.reply({
 body: `🗣️ *${content}*\n🎤 الصوت: ${voice}`,
 attachment: fs.createReadStream(filePath)
 });
 });

 } catch (err) {
 console.error(err);
 return message.reply("❌ حدث خطأ أثناء توليد الكلام.");
 }
 }
};
