// Bold small caps font map
const boldFont = (text) => {
  const map = {
    A:"𝐀",B:"𝐁",C:"𝐂",D:"𝐃",E:"𝐄",F:"𝐅",G:"𝐆",H:"𝐇",I:"𝐈",J:"𝐉",
    K:"𝐊",L:"𝐋",M:"𝐌",N:"𝐍",O:"𝐎",P:"𝐏",Q:"𝐐",R:"𝐑",S:"𝐒",T:"𝐓",
    U:"𝐔",V:"𝐕",W:"𝐖",X:"𝐗",Y:"𝐘",Z:"𝐙",
    a:"𝐚",b:"𝐛",c:"𝐜",d:"𝐝",e:"𝐞",f:"𝐟",g:"𝐠",h:"𝐡",i:"𝐢",j:"𝐣",
    k:"𝐤",l:"𝐥",m:"𝐦",n:"𝐧",o:"𝐨",p:"𝐩",q:"𝐪",r:"𝐫",s:"𝐬",t:"𝐭",
    u:"𝐮",v:"𝐯",w:"𝐰",x:"𝐱",y:"𝐲",z:"𝐳",
    0:"𝟎",1:"𝟏",2:"𝟐",3:"𝟑",4:"𝟒",5:"𝟓",6:"𝟔",7:"𝟕",8:"𝟖",9:"𝟗"
  };
  return text.split("").map(c => map[c] || c).join("");
};

const commandsAr = require("../../languages/commands.ar.json");
const categoriesAr = require("../../languages/categories.ar.json");
const categoryTitle = (name) => categoriesAr[name.toLowerCase()] || name.toUpperCase();

const arabic = require("../../languages/arabic");

const { getPrefix } = global.utils;
const { commands, aliases } = global.GoatBot;

module.exports = {
  config: {
    name: "help",
    version: "1.21",
    author: "Saif",
    countDown: 5,
    role: 0,
    shortDescription: { en: "عرض الأوامر أو تفاصيلها." },
    longDescription: { en: "عرض جميع الأوامر حسب الأقسام أو تفاصيل أمر محدد." },
    category: "box chat",
    guide: { en: "{pn} [اسم الأمر]" },
    priority: 1,
  },

  onStart: async function ({ message, args, event, threadsData, role }) {
    const { threadID } = event;
    const prefix = getPrefix(threadID);

    const botInfo = {
      developer: "ORVEN",
      botVersion: "2.5.1",
      lastUpdate: "02/2026"
    };

    if (!args || args.length === 0) {
      const categories = {};
      let msg = "";

      // Header
      msg += `╭───✦ قائمة الأوامر ✦───╮\n`;
      msg += `│ البادئة الحالية: ${prefix}\n`;
      msg += `│ إصدار البوت: ${botInfo.botVersion}\n`;
      msg += "╰────────────────────╯\n\n";

      // Categorize commands
      for (const [name, value] of commands) {
        if (value.config.role > 1 && role < value.config.role) continue;
        const category = value.config.category || "Uncategorized";
        if (!categories[category]) categories[category] = [];
        categories[category].push(name);
      }

      // Build category boxes (bold category names)
      for (const categoryName of Object.keys(categories).sort()) {
        if (categoryName === "info") continue;
        const cmds = categories[categoryName].sort();
        msg += `╭─  ${categoryTitle(categoryName)}  ─╮\n`;
        for (let i = 0; i < cmds.length; i += 3) {
          const row = cmds.slice(i, i + 3).map(x => `⭔ ${arabic.arabicName(x)}`).join("   ");
          msg += `│ ${row}\n`;
        }
        msg += "╰────────────────────╯\n\n";
      }

      // Footer / status
      const totalCommands = commands.size || 0;
      msg += `╭─────✰[ إحصائيات البوت ]\n`;
      msg += `│ عدد الأوامر: [${totalCommands}]\n`;
      msg += `│ الاستخدام: ${prefix}أوامر [اسم الأمر]\n`;
      msg += `│ آخر تحديث: ${botInfo.lastUpdate}\n`;
      msg += "╰────────────✰\n\n";

      msg += `╭───✦ معلومات المطور ✦───╮\n`;
      msg += `│ المطور: ${botInfo.developer}\n`;
      msg += "╰────────────✰\n\n";

      msg += `╭───✦ نصائح سريعة ✦───╮\n`;
      msg += `│ • اكتب ${prefix}أوامر [اسم الأمر] لعرض التفاصيل\n`;
      msg += `│ • البوت يتحدّث بشكل دوري\n`;
      msg += "╰────────────✰";

      // Send message and schedule unsend (2 minutes = 120000 ms)
      const sentMessage = await message.reply(msg);
      
      setTimeout(async () => {
        try {
          await message.unsend(sentMessage.messageID);
        } catch (err) {
          // Silently fail if unsend doesn't work
        }
      }, 120000);
      
      return;
    }

    // ─── Specific command info ───
    const commandName = args[0].toLowerCase();
    const command = commands.get(commandName) || commands.get(aliases.get(commandName)) || commands.get(arabic.findCommandName(commandName));
    if (!command) return message.reply(`⚠️ الأمر "${commandName}" غير موجود.`);

    const c = command.config;
    const ar = commandsAr[c.name] || {};
    const desc = ar.d || c.longDescription?.en || "لا يوجد وصف.";
    const rawGuide = ar.g || c.guide?.en;
    const guide = typeof rawGuide === "string"
      ? rawGuide.replace(/{pn}|{p}{n}/g, `${prefix}${arabic.arabicName(c.name)}`).replace(/{p}|{prefix}/g, prefix).replace(/{n}/g, arabic.arabicName(c.name))
      : "لا يوجد دليل استخدام.";
    const roleText = convertRole(c.role);

    // Command info box with bot version
    const response = [
      `╭───✦ معلومات الأمر ✦───╮`,
      `│ الاسم: ${arabic.arabicName(c.name)} (${c.name})`,
      "├── معلومات",
      `│ الوصف: ${desc}`,
      `│ المطور: ${botInfo.developer}`,
      `│ طريقة الاستخدام:\n${guide}`,
      "├── التفاصيل",
      `│ الإصدار: ${c.version || "1.0"}`,
      `│ الصلاحية: ${roleText}`,
      `│ إصدار البوت: ${botInfo.botVersion}`,
      "╰────────────✦"
    ].join("\n");

    // Send message and schedule unsend (2 minutes = 120000 ms)
    const sentMessage = await message.reply(response);
    
    setTimeout(async () => {
      try {
        await message.unsend(sentMessage.messageID);
      } catch (err) {
        // Silently fail if unsend doesn't work
      }
    }, 120000);
  },
};

function convertRole(role) {
  switch (role) {
    case 0: return "0 (جميع المستخدمين)";
    case 1: return "1 (مشرفو المجموعة)";
    case 2: return "2 (مشرفو البوت)";
    default: return "غير معروف";
  }
}
