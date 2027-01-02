const math = require("mathjs");

module.exports = {
 config: {
 name: "calc",
 version: "2.1",
 author: "Saif",
 countDown: 5,
 role: 0,
 shortDescription: {
 en: "Scientific calculator with step-by-step solution"
 },
 description: {
 en: "Evaluate math expressions with scientific functions and show step-by-step results"
 },
 category: "utility",
 guide: {
 en: "+calc [expression]\nSupports: +, -, *, /, %, ^, sqrt(), sin(), cos(), log(), etc.\nExample: +calc sin(30 deg) + sqrt(16)"
 }
 },

 onStart: async function ({ message, args }) {
 const expression = args.join(" ");
 if (!expression)
 return message.reply("❌ اكتب عملية حسابية.\n📌 مثال: !احسب sin(30 deg) + sqrt(16)");

 try {
 const steps = [];
 const scope = {};
 const simplified = math.simplify(expression, scope);
 const finalResult = simplified.evaluate(scope);

 steps.push("📐 الآلة الحاسبة");
 steps.push("━━━━━━━━━━━━━━━━━━━━");
 steps.push(`📥 العملية:\n➤ ${expression}`);

 if (simplified.toString() !== expression) {
 steps.push(`🧮 المبسطة:\n➤ ${simplified.toString()}`);
 }

 steps.push(`✅ النتيجة:\n➤ ${finalResult}`);
 steps.push("━━━━━━━━━━━━━━━━━━━━");
 steps.push("🤖 بواسطة ORVEN 🎀");

 message.reply(steps.join("\n\n"));
 } catch (err) {
 message.reply("❌ عملية غير صالحة، راجع الصيغة.");
 }
 }
};
