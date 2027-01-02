module.exports.config = {
  name: "spamkick",
  version: "1.2.0",
  role: 1, 
  author: "Saif",
  usePrefix: true,
  description: { 
      en: "طرد المزعجين تلقائيًا (المشرفون محميون)."
  },
  category: "box chat",
  guide: { en:"[on/off]"},
  countDown: 5
};

module.exports.onChat = async ({ api, event, usersData, commandName }) => {
  const { senderID, threadID } = event;
  if (!global.antispam) global.antispam = new Map();

  const threadInfo = global.antispam.has(threadID) ? global.antispam.get(threadID) : { users: {} };

  if (!(senderID in threadInfo.users)) {
    threadInfo.users[senderID] = { count: 1, time: Date.now() };
  } else {
    threadInfo.users[senderID].count++;
    const timePassed = Date.now() - threadInfo.users[senderID].time;
    const messages = threadInfo.users[senderID].count;
    const timeLimit = 80000; 
    const messageLimit = 5; 

    if (messages > messageLimit && timePassed < timeLimit) {
      // বটের এডমিন বাদ দাও
      if (global.GoatBot.config.adminBot.includes(senderID)) return;

      // গ্রুপ অ্যাডমিন বাদ দাও
      const info = await api.getThreadInfo(threadID);
      let adminIDs = [];
      if (Array.isArray(info.adminIDs)) {
        // কখনও adminIDs = ["123","456"] আবার কখনও [{id:"123"}] হতে পারে
        adminIDs = info.adminIDs.map(a => (typeof a === "object" ? a.id : a));
      }
      if (adminIDs.includes(senderID)) return;

      // কিক করা হচ্ছে
      api.removeUserFromGroup(senderID, threadID, async (err) => {
        if (err) return console.error(err);

        api.sendMessage({
          body: `تم طرد ${await usersData.getName(senderID)} بسبب الإزعاج.\nالمعرف: ${senderID}\nتفاعل مع هذه الرسالة لإعادته.`
        }, threadID, (error, infoMsg) => {
          if (!error) {
            global.GoatBot.onReaction.set(infoMsg.messageID, { 
              commandName, 
              uid: senderID,
              messageID: infoMsg.messageID
            });
          }
        });
      });

      threadInfo.users[senderID] = { count: 1, time: Date.now() };
    } else if (timePassed > timeLimit) {
      threadInfo.users[senderID] = { count: 1, time: Date.now() };
    }
  }

  global.antispam.set(threadID, threadInfo);
};

module.exports.onReaction = async ({ api, event, Reaction, threadsData, usersData , role }) => {
  const { uid, messageID } = Reaction;
  const { adminIDs, approvalMode } = await threadsData.get(event.threadID);
  const botID = api.getCurrentUserID();
  if (role < 1) return;
  var msg = "";

  try {
    await api.addUserToGroup(uid, event.threadID);

    const admins = adminIDs.map(a => (typeof a === "object" ? a.id : a));
    if (approvalMode === true && !admins.includes(botID)){
      msg += `تمت إضافة ${await usersData.getName(uid)} إلى قائمة الموافقة.`;
      await api.unsendMessage(messageID);
    }
    else{
      msg += `تمت إضافة ${await usersData.getName(uid)} إلى المجموعة.`;
      await api.unsendMessage(messageID);
    }
  }
  catch (err) {
    msg += `تعذرت إضافة ${await usersData.getName(uid)} إلى المجموعة.`;
  }
  console.log(msg);
};

module.exports.onStart = async ({ api, event, args }) => {
  switch ((args[0] || "").toLowerCase()) {
    case "on":
      if (!global.antispam) global.antispam = new Map();
      global.antispam.set(event.threadID, { users: {} });
      api.sendMessage("✅ تم تشغيل طرد المزعجين في هذه المجموعة.", event.threadID, event.messageID);
      break;
    case "off":
      if (global.antispam && global.antispam.has(event.threadID)) {
        global.antispam.delete(event.threadID);
        api.sendMessage("❌ تم إيقاف طرد المزعجين في هذه المجموعة.", event.threadID, event.messageID);
      } else {
        api.sendMessage("⚠️ طرد المزعجين غير مفعل في هذه المجموعة.", event.threadID, event.messageID);
      }
      break;
    default:
      api.sendMessage("استخدم:\n- 'on' أو 'تشغيل' للتفعيل\n- 'off' أو 'ايقاف' للإيقاف.", event.threadID, event.messageID);
  }
};
