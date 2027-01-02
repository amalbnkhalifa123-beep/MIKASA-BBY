const fs = require("fs");

// Math Bold Italic Font Mapping
const formatText = (text) => {
  const map = {
    'a': '𝒂', 'b': '𝒃', 'c': '𝒄', 'd': '𝒅', 'e': '𝒆', 'f': '𝒇', 'g': '𝒈', 'h': '𝒉', 'i': '𝒊', 'j': '𝒋',
    'k': '𝒌', 'l': '𝒍', 'm': '𝒎', 'n': '𝒏', 'o': '𝒐', 'p': '𝒑', 'q': '𝒒', 'r': '𝒓', 's': '𝒔', 't': '𝒕',
    'u': '𝒖', 'v': '𝒗', 'w': '𝒘', 'x': '𝒙', 'y': '𝒚', 'z': '𝒛',
    'A': '𝑨', 'B': '𝑩', 'C': '𝑪', 'D': '𝑫', 'E': '𝑬', 'F': '𝑭', 'G': '𝑮', 'H': '𝑯', 'I': '𝑰', 'J': '𝑱',
    'K': '𝑲', 'L': '𝑳', 'M': '𝑴', 'N': '𝑵', 'O': '𝑶', 'P': '𝑷', 'Q': '𝑸', 'R': '𝑹', 'S': '𝑺', 'T': '𝑻',
    'U': '𝑼', 'V': '𝑽', 'W': '𝑾', 'X': '𝑿', 'Y': '𝒀', 'Z': '𝒁',
    '0': '𝟎', '1': '𝟏', '2': '𝟐', '3': '𝟑', '4': '𝟒', '5': '𝟓', '6': '𝟔', '7': '𝟕', '8': '𝟖', '9': '𝟗',
    '!': '!', '?': '?', '.': '.', ',': ',', ':': ':', ';': ';', '-': '-', '_': '_', '(': '(', ')': ')',
    '[': '[', ']': ']', '{': '{', '}': '}', '<': '<', '>': '>', '/': '/', '\\': '\\', '|': '|', '@': '@',
    '#': '#', '$': '$', '%': '%', '^': '^', '&': '&', '*': '*', '+': '+', '=': '=', '~': '~', '`': '`',
    '"': '"', "'": "'", ' ': ' '
  };
  
  return text.split('').map(char => map[char] || char).join('');
};

module.exports = {
  config: {
    name: "pending",
    aliases: ["pen", "pend", "pe"],
    version: "2.2",
    author: formatText("♡ SAIF ♡"),
    countDown: 5,
    role: 1,
    shortDescription: formatText("Handle pending requests"),
    longDescription: formatText("Approve or reject pending users/groups"),
    category: "utility"
  },

  onReply: async function ({ message, api, event, Reply }) {
    const { author, pending, messageID } = Reply;
    if (String(event.senderID) !== String(author)) return;

    const { body, threadID } = event;

    if (["c", "الغاء", "إلغاء"].includes(body.trim().toLowerCase())) {
      try {
        await api.unsendMessage(messageID);
        await api.sendMessage(formatText("❌ تم إلغاء العملية! 🐇"), threadID);
      } catch {
        return;
      }
      return;
    }

    const indexes = body.split(/\s+/).map(Number);

    if (isNaN(indexes[0])) {
      try {
        await api.editMessage(
          formatText("⚠ إدخال غير صالح! حاول مجددًا 🦋"),
          messageID
        );
      } catch {
        await api.sendMessage(formatText("⚠ إدخال غير صالح! حاول مجددًا 🦋"), threadID);
      }
      return;
    }

    let count = 0;
    let processingMsg = formatText("⏳ جارٍ تنفيذ طلبك... 🐇");

    try {
      // Edit original message to show processing
      await api.editMessage(processingMsg, messageID);
    } catch {
      // If edit fails, send new message
      processingMsg = await api.sendMessage(processingMsg, threadID);
    }

    for (const idx of indexes) {
      if (idx <= 0 || idx > pending.length) continue;
      const group = pending[idx - 1];

      try {
        await api.sendMessage(
          formatText("✅ تمت الموافقة على المجموعة! 🐇💌\n✨ استمتعوا بالمغامرة! 🦄"),
          group.threadID
        );

        await api.changeNickname(
          formatText(`${global.GoatBot.config.nickNameBot || "ORVEN"}`),
          group.threadID,
          api.getCurrentUserID()
        );

        count++;
      } catch {
        count++;
      }
    }

    for (const idx of indexes.sort((a, b) => b - a)) {
      if (idx > 0 && idx <= pending.length) {
        pending.splice(idx - 1, 1);
      }
    }

    // Edit the processing message with result
    const resultMsg = formatText(`🎉 تمت الموافقة على ${count} مجموعة/مستخدم! 🐇💖`);
    try {
      await api.editMessage(resultMsg, messageID);
    } catch {
      await api.sendMessage(resultMsg, threadID);
    }
  },

  onStart: async function ({ api, event, args, usersData }) {
    const { threadID, messageID } = event;
    const adminBot = global.GoatBot.config.adminBot;

    if (!adminBot.includes(event.senderID)) {
      return api.sendMessage(formatText("⚠ ليست لديك صلاحية يا باكا! 🐇"), threadID, messageID);
    }

    try {
      const spam = (await api.getThreadList(100, null, ["OTHER"])) || [];
      const pending = (await api.getThreadList(100, null, ["PENDING"])) || [];
      const allList = [...spam, ...pending];

      if (allList.length === 0) {
        return api.sendMessage(
          formatText("📭 قائمة الانتظار\n\n") +
          formatText("لا توجد طلبات معلقة! 🥹\n") +
          formatText("كل شيء نظيف! 🎀"),
          threadID, messageID
        );
      }

      let msg = formatText("📭 قائمة الانتظار\n\n");
      let index = 1;
      
      for (const single of allList) {
        const name = single.name || (await usersData.getName(single.threadID)) || formatText("Unknown");
        const type = single.isGroup ? formatText("👥 مجموعة") : formatText("👤 مستخدم");
        msg += formatText(`[${index}] ${type} - ${name}\n`);
        index++;
      }

      msg += formatText(`\n🎀 المجموع: ${allList.length} معلق\n`);
      msg += formatText(`✨ رد بالأرقام للموافقة 🐇\n`);
      msg += formatText(`❌ رد بـ "الغاء" للإلغاء 💌`);

      const sentMsg = await api.sendMessage(
        msg,
        threadID,
        (error, info) => {
          if (error) return;
          global.GoatBot.onReply.set(info.messageID, {
            commandName: this.config.name,
            messageID: info.messageID,
            author: event.senderID,
            pending: allList,
          });
        },
        messageID
      );

      // যদি API-তে editMessage সুপোর্ট করে
      setTimeout(async () => {
        try {
          // Update message with some animation or status
          const updatedMsg = msg + formatText(`\n\n🕐 آخر تحديث: الآن`);
          await api.editMessage(updatedMsg, sentMsg.messageID);
        } catch (error) {
          console.error("Failed to edit message:", error);
        }
      }, 1000);

    } catch (error) {
      console.error("Pending Error:", error);
      return api.sendMessage(
        formatText("❌ خطأ\n\n") +
        formatText("تعذر جلب قائمة الانتظار!\n") +
        formatText("حاول لاحقًا."), 
        threadID, 
        messageID
      );
    }
  },
};
