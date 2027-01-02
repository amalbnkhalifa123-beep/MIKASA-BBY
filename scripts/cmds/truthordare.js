const fs = require('fs');

module.exports = {
  config: {
    name: "TorD",
    version: "1.0",
    author: "SiAM",
    countDown: 5,
    role: 0,
    shortDescription: "This command allows \n| users to play the Truth or Dare game.",
    longDescription: "This command enables users to play the classic Truth or Dare game. They can choose either 'Truth' or 'Dare' and receive a randomly selected question or challenge.",
    category: "game",
    guide: {
      en: "To play the Truth or Dare game, use the command '{pn} truth' for a truth question or '{pn} dare' for a dare challenge."
    }
  },

  onStart: async function ({ api, args, message }) {
    
    const [arg1] = args;

    if (!arg1) {
      message.reply("إذا أردت لعب صراحة أو تحدي، حدد 'صراحة' أو 'تحدي'.");
      return;
    }

    if (arg1.toLowerCase() === 'truth') {
      const truthQuestions = JSON.parse(fs.readFileSync(`${__dirname}/assist_json/TRUTHQN.json`));
      const randomIndex = Math.floor(Math.random() * truthQuestions.length);
      const randomQuestion = truthQuestions[randomIndex];

      message.reply(`سؤال الصراحة: ${randomQuestion}`);
    } else if (arg1.toLowerCase() === 'dare') {
      const dareChallenges = JSON.parse(fs.readFileSync(`${__dirname}/assist_json/DAREQN.json`));
      const randomIndex = Math.floor(Math.random() * dareChallenges.length);
      const randomChallenge = dareChallenges[randomIndex];

      message.reply(`تحديك: ${randomChallenge}`);
    } else {
      message.reply("إدخال غير صالح. استخدم 'صراحة' لسؤال أو 'تحدي' لتحدٍ.");
    }
  }
};
