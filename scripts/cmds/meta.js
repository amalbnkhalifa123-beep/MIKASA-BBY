const axios = require('axios');
const API_ENDPOINT = 'https://metakexbyneokex.fly.dev/chat';

module.exports = {
  config: {
    name: "aimeta",
    version: "1",
    role: 0,
    author: "Neoaz",
    description: "Chat with Meta Ai",
    category: "ai",
    usages: "[message] or reply to the bot's message.",
    cooldowns: 5
  },

  onStart: async function({ message, args, event }) {
    const userMessage = args.join(" ");

    if (!userMessage) {
      return message.reply("اكتب رسالة لبدء الدردشة مع الذكاء الاصطناعي.");
    }

    const senderID = event.senderID;
    const sessionID = `chat-${senderID}`;

    try {
      const fullResponse = await axios.post(API_ENDPOINT, { 
          message: userMessage, 
          new_conversation: true, 
          cookies: {} 
      }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000 
      });
      
      const aiMessage = fullResponse.data.message;

      if (typeof aiMessage === 'string' && aiMessage.trim().length > 0) {
          await message.reply(aiMessage, (err, info) => {
              if (info) {
                  global.GoatBot.onReply.set(info.messageID, {
                      commandName: this.config.name,
                      author: senderID,
                      messageID: info.messageID,
                      sessionID: sessionID 
                  });
              }
          });
      } else {
          await message.reply("رد الذكاء الاصطناعي برسالة فارغة، حاول مجددًا.");
      }

    } catch (error) {
      let errorMsg = "خطأ غير معروف أثناء الاتصال بالذكاء الاصطناعي.";
      
      if (error.response) {
          errorMsg = `خطأ في الخدمة: الحالة ${error.response.status}. قد يكون الخادم غير متاح.`;
      } else if (error.code === 'ECONNABORTED') {
          errorMsg = "انتهت المهلة، تأخر الرد كثيرًا.";
      }

      await message.reply(`❌ فشل الأمر\n\nالخطأ: ${errorMsg}`);
    }
  },

  onReply: async function ({ message, event, Reply }) {
    const userID = event.senderID;
    const query = event.body?.trim();
    
    if (userID !== Reply.author || !query) return;

    global.GoatBot.onReply.delete(Reply.messageID);

    const sessionID = Reply.sessionID || `chat-${userID}`;

    try {
      const fullResponse = await axios.post(API_ENDPOINT, { 
          message: query, 
          new_conversation: false, 
          cookies: {} 
      }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 15000 
      });
      
      const aiMessage = fullResponse.data.message;

      if (typeof aiMessage === 'string' && aiMessage.trim().length > 0) {
          await message.reply(aiMessage, (err, info) => {
              if (info) {
                  global.GoatBot.onReply.set(info.messageID, {
                      commandName: this.config.name,
                      author: userID,
                      messageID: info.messageID,
                      sessionID: sessionID 
                  });
              }
          });
      } else {
          await message.reply("رد الذكاء الاصطناعي برسالة فارغة، حاول مجددًا.");
      }

    } catch (error) {
      let errorMsg = "خطأ غير معروف أثناء الاتصال بالذكاء الاصطناعي.";
      
      if (error.response) {
          errorMsg = `خطأ في الخدمة: الحالة ${error.response.status}. قد يكون الخادم غير متاح.`;
      } else if (error.code === 'ECONNABORTED') {
          errorMsg = "انتهت المهلة، تأخر الرد كثيرًا.";
      }

      await message.reply(`❌ فشل الأمر\n\nالخطأ: ${errorMsg}`);
    }
  }
};
