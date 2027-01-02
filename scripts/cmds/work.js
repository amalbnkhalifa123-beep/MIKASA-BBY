module.exports = {
  config: {
    name: "work",
    aliases: ["wo"], 
    version: "1.0",
    author: "LiANE",
    countDown: 60,
    role: 0,
    shortDescription: {
      vi: "Làm việc để kiếm tiền",
      en: "Work to earn money"
    },
    longDescription: {
      vi: "Thực hiện công việc và nhận tiền thưởng.",
      en: "Perform tasks and earn rewards."
    },
    category: "game", 
    guide: {
      vi: "   {pn} levelUp: balance reward: ?\n"
        + "   {pn} guessingGame: balance reward: ?\n"
        + "   {pn} luckTest: balance reward: ?",
      en: "   {pn} levelUp: balance reward: ?\n"
        + "   {pn} guessingGame: balance reward: ?\n"
        + "   {pn} luckTest: balance reward: ?"
    }
  },

  onStart: async function ({ args, message, event, usersData }) {
    const command = args[0];

    if (command === "levelUp") {

      const result = Math.random() > 0.5;
      const reward = result ? 1000 : -500; // Adjust the reward
      if (result) {
        return message.reply(`أكملت تحدي المستوى وربحت ${reward} $. مبروك!`);
      } else {
        return message.reply(`لم ينجح تحدي المستوى. خسرت ${Math.abs(reward)} $. حظًا أوفر.`);
      }
    } else if (command === "guessingGame") {
      // Guessing Game: Make it a fun game
      const guess = Math.floor(Math.random() * 10); // Random number to guess
      const userGuess = parseInt(args[1]);

      if (!isNaN(userGuess) && userGuess === guess) {
        const reward = 200; // Reward amount
        return message.reply(`مبروك! فزت في لعبة التخمين وربحت ${reward} $.`);
      } else {
        return message.reply("جرب تخمين رقم بين 0 و 9.");
      }
    } else if (command === "luckTest") {
      // Luck Test: Make it a luck-based task
      const lucky = Math.random() > 0.5;
      const reward = lucky ? 1000 : -500; // Reward amount
      if (lucky) {
        return message.reply("الحظ معك! اجتزت اختبار الحظ وربحت 1000 $.");
      } else {
        return message.reply("الحظ لم يكن معك هذه المرة. خسرت 500 $.");
      }
    } else if (command === "showAll") {
      // Provide a list of available work commands
      return message.reply(`أوامر العمل المتاحة:\n\n`
        + `1. levelUp: تحدٍ عشوائي، المكافأة: متغيرة\n`
        + `2. guessingGame: لعبة تخمين، المكافأة: 200$\n`
        + `3. luckTest: اختبار حظ، المكافأة: متغيرة`);
    } else {
      return message.reply(`أمر عمل غير صالح. استخدم "Work: showAll" لعرض الأوامر.`);
    }
  }
};
      