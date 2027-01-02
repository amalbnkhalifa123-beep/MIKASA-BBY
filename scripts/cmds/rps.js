module.exports = {
 config: {
 name: "rps",
 version: "1.0",
 author: "Loid",
 shortDescription: "Play rock-paper-scissors game with the bot.",
 category: "fun",
 guide: "{prefix}rps <rock|paper|scissors>"
 },
 onStart: async function ({ message, args }) {
 const choices = ["rock", "paper", "scissors"];
 const userChoice = args[0];
 if (!userChoice || !choices.includes(userChoice.toLowerCase())) {
 return message.reply("اختر حجر أو ورقة أو مقص!");
 }

 const botChoice = choices[Math.floor(Math.random() * choices.length)];

 message.reply(`اخترت ${userChoice}. وأنا اخترت ${botChoice}.`);

 if (userChoice.toLowerCase() === botChoice) {
 message.reply("تعادل! ⚖️");
 } else if (
 (userChoice.toLowerCase() === "rock" && botChoice === "scissors") ||
 (userChoice.toLowerCase() === "paper" && botChoice === "rock") ||
 (userChoice.toLowerCase() === "scissors" && botChoice === "paper")
 ) {
 message.reply("مبروك! فزت!");
 } else {
 message.reply("أنا فزت! حظًا أوفر المرة القادمة!");
 }
 },
};module.exports = {
 config: {
 name: "rps",
 version: "1.0",
 author: "Your name",
 shortDescription: "Play rock-paper-scissors game with the bot using emoji.",
 category: "fun",
 guide: "{prefix}rps <✊|✋|✌️>"
 },
 onStart: async function ({ message, args }) {
 const choices = ["✊", "✋", "✌️"];
 const userChoice = args[0];
 if (!userChoice || !choices.includes(userChoice)) {
 return message.reply("اختر ✊ أو ✋ أو ✌️!");
 }

 const botChoice = choices[Math.floor(Math.random() * choices.length)];

 message.reply(`اخترت ${userChoice}. وأنا اخترت ${botChoice}.`);

 if (userChoice === botChoice) {
 message.reply("تعادل! ⚖️");
 } else if (
 (userChoice === "✊" && botChoice === "✌️") ||
 (userChoice === "✋" && botChoice === "✊") ||
 (userChoice === "✌️" && botChoice === "✋")
 ) {
 message.reply("╔════ஜ۩۞۩ஜ════╗\n\nCongratulations! You won! 🎉\n\n╚════ஜ۩۞۩ஜ════╝");
 } else {
 message.reply("╔════ஜ۩۞۩ஜ═══╗\n\nI win! Better luck next time! 😎\n\n╚════ஜ۩۞۩ஜ═══╝");
 }
 },
};
