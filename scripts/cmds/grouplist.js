module.exports = {
  config: {
    name: "grouplist",
    aliases: ["gl", "groups", "mygroups"],
    version: "2.0.0",
    author: "♡—͟͞͞𝐓𝐀𝐌𝐈𝐌⸙",
    role: 2,
    description: "Show all groups where the bot is present",
    category: "admin",
    usage: "grouplist",
    countDown: 3
  },

  onStart: async function ({ api, event }) {
    try {

      const botID = api.getCurrentUserID();
      const threadList = await api.getThreadList(200, null, ["INBOX"]);

      const groups = threadList.filter(thread =>
        thread.isGroup &&
        Array.isArray(thread.participantIDs) &&
        thread.participantIDs.includes(botID)
      );

      if (!groups.length) {
        return api.sendMessage(
          "❌ لا توجد مجموعات للبوت",
          event.threadID,
          event.messageID
        );
      }

      let msg =
`╭─〔 🤖 قائمة مجموعات البوت 〕─╮
│ 📊 عدد المجموعات: ${groups.length}
╰────────────────╯

`;

      let groupMap = [];

      groups.forEach((group, i) => {
        msg += `「 ${i + 1} 」➤ المجموعة: ${group.name || "بلا اسم"}\n`;
        groupMap.push({
          index: i + 1,
          threadID: group.threadID
        });
      });

      msg += `\n💬 رد برقم لعرض معلومات المجموعة`;

      api.sendMessage(
        msg,
        event.threadID,
        (err, info) => {

          if (err) return;

          global.GoatBot.onReply.set(info.messageID, {
            commandName: "grouplist",
            author: event.senderID,
            groupMap,
            editMsgID: info.messageID
          });

        },
        event.messageID
      );

    } catch (err) {

      api.sendMessage(
        "❌ تعذر تحميل قائمة المجموعات",
        event.threadID,
        event.messageID
      );

    }
  },

  onReply: async function ({ api, event, Reply }) {

    try {

      if (event.senderID !== Reply.author) return;

      const num = parseInt(event.body);
      if (isNaN(num)) return;

      const target = Reply.groupMap.find(g => g.index === num);
      if (!target) return;

      const info = await api.getThreadInfo(target.threadID);

      const admins = info.adminIDs.map(admin => {
        const user = info.userInfo.find(u => u.id == admin.id);
        return user ? `• ${user.name}` : "• غير معروف";
      }).join("\n");

      const members = info.userInfo
        .slice(0, 15)
        .map((user, i) => `${i + 1}. ${user.name}`)
        .join("\n");

      const more =
        info.userInfo.length > 15
          ? `\n…و ${info.userInfo.length - 15} عضو آخر`
          : "";

      const text =
`╭─〔 📊 معلومات المجموعة 〕─╮

📛 الاسم: ${info.threadName}
🆔 المعرف: ${info.threadID}

👥 عدد الأعضاء: ${info.participantIDs.length}

👑 المشرفون:
${admins || "• لا يوجد"}

👥 الأعضاء (عينة)
${members}${more}

📌 وضع الموافقة: ${info.approvalMode ? "مفعل" : "متوقف"}

🖼️ صورة المجموعة: ${info.imageSrc ? "متوفرة" : "لا توجد"}

🤖 حالة البوت: نشط

╰────────────────╯`;

      api.editMessage(text, Reply.editMsgID);

      if (info.imageSrc) {

        api.sendMessage(
          {
            body: "🖼️ صورة المجموعة",
            attachment: await global.utils.getStreamFromURL(info.imageSrc)
          },
          event.threadID,
          null,
          event.messageID
        );

      }

    } catch (err) {

      api.sendMessage(
        "❌ تعذر جلب معلومات المجموعة",
        event.threadID,
        event.messageID
      );

    }
  }
};