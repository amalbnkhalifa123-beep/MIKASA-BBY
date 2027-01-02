const cron = require('node-cron');

module.exports = {
 config: {
 name: "wisdom",
 version: "2.0",
 author: "Chitron Bhattacharjee",
 role: 0, // Admin-only
 description: "Hourly wisdom with time, motivation & growth tips",
 category: "utility",
 guide: { en: "{prefix}wisdom [start/stop]" }
 },

 onStart: async function({ api, event, args }) {
 const action = args[0]?.toLowerCase();
 const threadID = event.threadID;

 // Wisdom database
 const wisdomBank = {
 motivation: [
 "🚀 إمكانياتك لا تنتهي - خذ خطوة صغيرة اليوم",
 "🔥 العقبات طرق فرعية نحو الاتجاه الصحيح",
 "✨ العالم يحتاج مواهبك - لا تطفئ نورك"
 ],
 solitude: [
 "🌿 في الخلوة يزهر الإبداع - استمتع بصحبة نفسك",
 "🧘 جرب 5 دقائق بعيدًا عن الشاشات هذه الساعة",
 "🌌 في الصمت نسمع أعمق حقائقنا"
 ],
 aura: [
 "💎 طاقتك تسبقك - انشر اللطف اليوم",
 "🌸 الأماكن النظيفة تجذب الطاقة الإيجابية - رتب ركنًا",
 "🔮 تكلم برفق - الكلمات تصنع الواقع"
 ],
 gratitude: [
 "🙏 اذكر 3 نعم تشكر عليها الآن",
 "🌻 قدّر شيئًا بسيطًا تغفل عنه عادة",
 "💖 اشكر في قلبك من ساعدك هذا الأسبوع"
 ],
 personality: [
 "🦋 جرب ردًا جديدًا على ما يستفزك",
 "🎭 انتبه حين ترضي الناس على حساب نفسك - كن صادقًا",
 "🌱 النمو يحدث خارج منطقة الراحة"
 ]
 };

 if (action === "start") {
 if (this.timeIntervals && this.timeIntervals[threadID]) {
 return api.sendMessage("⏳ حكمة كل ساعة تعمل هنا بالفعل!", threadID);
 }

 // Schedule hourly messages
 const task = cron.schedule('0 * * * *', () => {
				const now = new Date();
// Tunisia local time
					const timeString = now.toLocaleTimeString('en-GB', { timeZone: 'Africa/Tunis', hour: '2-digit', minute: '2-digit' });
					const dateString = now.toLocaleDateString('en-GB', { timeZone: 'Africa/Tunis', weekday: 'long', month: 'long', day: 'numeric' });
 // Select random wisdom
 const category = Object.keys(wisdomBank)[Math.floor(Math.random() * Object.keys(wisdomBank).length)];
 const message = wisdomBank[category][Math.floor(Math.random() * wisdomBank[category].length)];

 api.sendMessage({
 body: `⏰ الوقت : ${timeString} | ${dateString}\n` +
 `━━━━━━━━━━━━━━\n` +
 `✨ حكمة الساعة ✨\n` +
 `▸ ${message}\n\n` +
 `💎 الفئة: ${this.capitalizeFirstLetter(category)}\n` +
 `🌻 توكيد: "${this.generateAffirmation()}"`,
 mentions: [{
 tag: "@Community",
 id: event.senderID
 }]
 }, threadID);
 });

 // Store the interval reference
 if (!this.timeIntervals) this.timeIntervals = {};
 this.timeIntervals[threadID] = task;

 api.sendMessage("🌿 تم تفعيل حكمة كل ساعة!\nستصلك كل ساعة رسائل فيها:\n• الوقت والتاريخ\n• عبارات تحفيزية\n• نصائح للنمو\n• طاقة إيجابية\n• تذكير بالامتنان", threadID);

 } else if (action === "stop") {
 if (!this.timeIntervals || !this.timeIntervals[threadID]) {
 return api.sendMessage("❌ لا توجد حكمة مفعلة في هذه المحادثة!", threadID);
 }

 this.timeIntervals[threadID].stop();
 delete this.timeIntervals[threadID];
 api.sendMessage("🕊️ تم إيقاف حكمة الساعة. استخدم '{prefix}حكمة start' للاستئناف.", threadID);

 } else {
 api.sendMessage("✍️ الاستخدام:\n• {prefix}حكمة start - بدء حكمة كل ساعة\n• {prefix}حكمة stop - إيقافها", threadID);
 }
 },

 // Helper methods
 capitalizeFirstLetter: function(string) {
 return string.charAt(0).toUpperCase() + string.slice(1);
 },

 generateAffirmation: function() {
 const affirmations = [
 "أجذب الطاقة الإيجابية بسهولة",
 "تحدياتي فرص متنكرة",
 "أزداد حكمة مع كل تجربة",
 "وجودي يمنح الآخرين الهدوء",
 "أنا من يصنع مصيري"
 ];
 return affirmations[Math.floor(Math.random() * affirmations.length)];
 },

 onChat: async function({ event, api }) {
 // Clean up if bot is removed
 if (event.logMessageType === "log:unsubscribe" && 
 event.logMessageData.leftParticipantFbId === api.getCurrentUserID()) {
 if (this.timeIntervals && this.timeIntervals[event.threadID]) {
 this.timeIntervals[event.threadID].stop();
 delete this.timeIntervals[event.threadID];
 }
 }
 }
};
