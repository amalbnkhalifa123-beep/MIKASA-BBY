const axios = require("axios");
const fs = require("fs");
const path = require("path");

const SERVERS = {
  SG: "sg",
  BD: "bd",
  RU: "ru",
  ID: "id",
  TW: "tw",
  US: "us",
  VN: "vn",
  TH: "th",
  ME: "me",
  PK: "pk",
  CIS: "cis",
  BR: "br",
  IND: "ind"
};

const PET_NAMES = {
  1300000041: "Falco",
  1300000042: "Ottero",
  1300000043: "Mr. Waggor",
  1300000044: "Poring",
  1300000045: "Detective Panda",
  1300000046: "Night Panther",
  1300000047: "Beaston",
  1300000048: "Rockie",
  1300000049: "Moony",
  1300000050: "Dreki",
  1300000051: "Arvon"
};

function unix(ts) {
  if (!ts) return "N/A";
  return new Date(Number(ts) * 1000).toLocaleString("en-IN", {
    timeZone: "Africa/Tunis"
  });
}

function cleanEnum(v) {
  if (!v || typeof v !== "string") return "N/A";
  return v
    .replace(
      /(GENDER|LANGUAGE|TIMEACTIVE|MODEPREFER|RANKSHOW|REWARDSTATE|EXTERNALICONSTATUS|EXTERNALICONSHOWTYPE)/g,
      ""
    )
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, c => c.toUpperCase());
}

function creditStatus(score) {
  if (typeof score !== "number") return "Unknown";
  if (score >= 90) return "ممتاز 🟢";
  if (score >= 70) return "جيد 🟡";
  if (score >= 50) return "متوسط 🟠";
  return "منخفض 🔴";
}

module.exports = {
  config: {
    name: "ffinfo",
    aliases: ["ff"],
    version: "1.1",
    author: "Aryan Chauhan",
    role: 0,
    category: "information",
    guide: {
      en:
        "{pn} <uid> | <server>\n\n" +
        "Example:\n" +
        "{pn} 4349535401 | IND"
    }
  },

  onStart: async ({ api, event, args }) => {
    const input = args.join(" ");
    const [uidRaw, serverRaw] = input.split("|").map(t => t?.trim());

    const uid = uidRaw;
    const serverKey = serverRaw?.toUpperCase();

    if (!uid || !serverKey) {
      return api.sendMessage(
        `❌ السيرفر مطلوب!\n\n` +
        `✅ الاستخدام:\nff <uid> | <server>\n\n` +
        `🌍 السيرفرات المتاحة:\n${Object.keys(SERVERS).join(", ")}`,
        event.threadID,
        event.messageID
      );
    }

    if (!SERVERS[serverKey]) {
      return api.sendMessage(
        `❌ سيرفر غير صالح: ${serverKey}\n\n` +
        `🌍 السيرفرات الصحيحة:\n${Object.keys(SERVERS).join(", ")}`,
        event.threadID,
        event.messageID
      );
    }

    api.setMessageReaction("⏳", event.messageID, () => {}, true);

    try {
      const infoUrl =
        `https://ffapii.vercel.app/get_player_personal_show?server=${SERVERS[serverKey]}&uid=${uid}`;

      const { data } = await axios.get(infoUrl, { timeout: 15000 });

      if (!data?.basicinfo) {
        api.setMessageReaction("❌", event.messageID, () => {}, true);
        return api.sendMessage("❌ اللاعب غير موجود!", event.threadID, event.messageID);
      }

      const b = data.basicinfo;
      const pr = data.profileinfo || {};
      const p = data.petinfo || {};
      const s = data.socialinfo || {};
      const c = data.creditscoreinfo || {};
      const clan = data.clanbasicinfo || {};

      const petName = PET_NAMES[p.id] || "Unknown";

      const msg =
`🌍 السيرفر: ${serverKey}

━━━━━━━━━━━━━
👤 الحساب
• الاسم: ${b.nickname}
• المعرف: ${b.accountid}
• المنطقة: ${b.region}
• نوع الحساب: ${b.accounttype}
• المستوى: ${b.level}
• الخبرة: ${b.exp}
• الإعجابات: ❤️ ${b.liked}
• معرف اللقب: ${b.title}
• معرف البانر: ${b.bannerid}
• إطار الصورة: ${b.avatarframe}
• تاريخ الإنشاء: ${unix(b.createat)}
• آخر دخول: ${unix(b.lastloginat)}
• إصدار اللعبة: ${b.releaseversion}

━━━━━━━━━━━━━
🎖 الشارات
• عدد الشارات: ${b.badgecnt}
• معرف الشارة: ${b.badgeid}

━━━━━━━━━━━━━
🏆 الرتب
• رتبة BR: ${b.rank}
• نقاط BR: ${b.rankingpoints}
• أعلى رتبة BR: ${b.maxrank}
• رتبة CS: ${b.csrank}
• نقاط CS: ${b.csrankingpoints}
• أعلى رتبة CS: ${b.csmaxrank}
• معرف الموسم: ${b.seasonid}

━━━━━━━━━━━━━
🎯 بيانات متقدمة
• رتبة Hippo: ${b.hipporank}
• نقاط Hippo: ${b.hipporankingpoints}
• رتبة بطولة CS: ${b.cspeaktournamentrankpos}

━━━━━━━━━━━━━
🧬 الملف الشخصي
• معرف الشخصية: ${pr.avatarid}
• معرف صورة الرأس: ${b.headpic}
• عدد المهارات: ${pr.equipedskills?.length || 0}
• معرفات المهارات: ${pr.equipedskills?.join(", ") || "N/A"}
• عدد الملابس: ${pr.clothes?.length || 0}
• سلاح PvE: ${pr.pveprimaryweapon}

━━━━━━━━━━━━━
🐾 الحيوان الأليف
• الاسم: ${petName}
• المعرف: ${p.id || "N/A"}
• المستوى: ${p.level || "N/A"}
• الخبرة: ${p.exp || "N/A"}
• معرف المظهر: ${p.skinid || "N/A"}
• معرف المهارة: ${p.selectedskillid || "N/A"}
• مختار: ${p.isselected ? "Yes" : "No"}

━━━━━━━━━━━━━
🏰 العشيرة
• اسم العشيرة: ${clan.clanname || "ليس في عشيرة"}
• معرف العشيرة: ${clan.clanid || "N/A"}
• مستوى العشيرة: ${clan.clanlevel || "N/A"}

━━━━━━━━━━━━━
🌐 اجتماعي
• الجنس: ${cleanEnum(s.gender)}
• اللغة: ${cleanEnum(s.language)}
• وقت النشاط: ${cleanEnum(s.timeactive)}
• الوضع المفضل: ${cleanEnum(s.modeprefer)}
• عرض الرتبة: ${cleanEnum(s.rankshow)}

📝 التوقيع
${s.signature || "None"}

━━━━━━━━━━━━━
🛡 الأمان
• نقاط الثقة: ${c.creditscore || "N/A"}
• حالة الثقة: ${creditStatus(c.creditscore)}
• حالة المكافأة: ${cleanEnum(c.rewardstate)}
• نهاية الفترة: ${unix(c.periodicsummaryendtime)}
• حساب آمن: ${
  typeof c.creditscore === "number"
    ? c.creditscore >= 90 ? "Yes ✅" : "No ⚠️"
    : "Unknown"
}

━━━━━━━━━━━━━
📦 الظهور
• إظهار رتبة BR: ${b.showbrrank}
• إظهار رتبة CS: ${b.showcsrank}
• مظاهر الأسلحة المعروضة: ${b.weaponskinshows?.length || 0}
`;

      let attachment;
      try {
        const cacheDir = path.join(__dirname, "cache");
        if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir);

        const imgPath = path.join(cacheDir, `ff_${uid}.jpg`);
        const img = await axios.get(
          `https://profile.thug4ff.com/api/profile?uid=${uid}`,
          { responseType: "arraybuffer", timeout: 8000 }
        );

        fs.writeFileSync(imgPath, img.data);
        attachment = fs.createReadStream(imgPath);
      } catch (_) {}

      api.sendMessage(
        attachment ? { body: msg, attachment } : msg,
        event.threadID,
        () => attachment && fs.unlinkSync(attachment.path),
        event.messageID
      );

      api.setMessageReaction("✅", event.messageID, () => {}, true);

    } catch (e) {
      console.error(e);
      api.sendMessage("❌ تعذر جلب بيانات فري فاير.", event.threadID, event.messageID);
      api.setMessageReaction("❌", event.messageID, () => {}, true);
    }
  }
};