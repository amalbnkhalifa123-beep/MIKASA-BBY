const os = require("os");

module.exports = {
  config: {
    name: "uptime2",
    aliases: ["upt2", "stats", "up2"],
    version: "7.1",
    author: "ORVEN",
    role: 0,
    category: "utility",
    shortDescription: {
      en: "Elite System Diagnostics"
    },
    guide: {
      en: "{p}uptime2"
    }
  },

  onStart: async function ({ api, event, usersData, threadsData }) {
    try {
      const pingStart = Date.now();
      api.setMessageReaction("☄️", event.messageID, () => {}, true);

      const makeBar = (percent) => {
        const filled = Math.floor(percent / 10);
        const empty = 10 - filled;
        return "▬▬".repeat(filled) + "▭▭".repeat(empty);
      };

      const makeFrame = (percent, icon) => {
        return `✨ جارٍ تحليل النظام... ${icon}\n\n` +
               `┏━━━━━━━━━━━━━━━━━━━━┓\n` +
               `   ${makeBar(percent)} ${percent}%\n` +
               `┗━━━━━━━━━━━━━━━━━━━━┛\n` +
               `انتظر لحظة...`;
      };

      const icons = ["☄️", "🪐", "🎀", "💫"];
      const steps = [15, 45, 75, 100];

      // Baby, here is where we use event.messageID to ensure it replies to the sender
      const loadingMsg = await api.sendMessage(makeFrame(0, "📡"), event.threadID, event.messageID);

      for (let i = 0; i < steps.length; i++) {
        await new Promise(r => setTimeout(r, 500));
        await api.editMessage(makeFrame(steps[i], icons[i]), loadingMsg.messageID);
      }

      const allUsers = await usersData.getAll();
      const rawThreads = await threadsData.getAll();
      const groups = rawThreads.filter(t => t.isGroup);
      const activeGroups = groups.filter(t => t.memberCount > 1);

      const ping = Date.now() - pingStart;

      const totalSeconds = Math.floor(process.uptime());
      const d = Math.floor(totalSeconds / 86400);
      const h = Math.floor((totalSeconds % 86400) / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;

      const totalRam = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
      const freeRam = (os.freemem() / 1024 / 1024 / 1024).toFixed(2);
      const usedRam = (totalRam - freeRam).toFixed(2);
      const ramPercent = ((usedRam / totalRam) * 100).toFixed(1);

      const cpus = os.cpus();
      const cpuModel = cpus[0]?.model?.trim() || "معالج غير معروف";
      const cpuCores = cpus.length;
      const cpuSpeed = (cpus[0]?.speed / 1000).toFixed(2);

      const cpuUsage = process.cpuUsage();
      const cpuPercent = ((cpuUsage.user + cpuUsage.system) / 1e6 / process.uptime() * 100).toFixed(1);

      const memUsage = process.memoryUsage();
      const heapUsed = (memUsage.heapUsed / 1024 / 1024).toFixed(2);
      const heapTotal = (memUsage.heapTotal / 1024 / 1024).toFixed(2);
      const rss = (memUsage.rss / 1024 / 1024).toFixed(2);
      const external = (memUsage.external / 1024 / 1024).toFixed(2);

      const platform = os.platform();
      const osType = os.type();
      const osRelease = os.release();
      const arch = os.arch();
      const hostname = os.hostname();
      const nodeVersion = process.version;

      const loadAvg = os.loadavg().map(v => v.toFixed(2));

      const nets = os.networkInterfaces();
      let ipAddress = "N/A";
      for (const iface of Object.values(nets)) {
        for (const addr of iface) {
          if (addr.family === "IPv4" && !addr.internal) {
            ipAddress = addr.address;
            break;
          }
        }
        if (ipAddress !== "N/A") break;
      }

      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Tunis" }));
      const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "2-digit", year: "numeric" });
      const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

      const finalStats =
        `👑 ━━ تقرير النظام ━━ 👑\n\n` +
        `╔══ ⏱ وقت التشغيل ══╗\n` +
        `⏳ مدة التشغيل : ${d} يوم ${h} ساعة ${m} دقيقة ${s} ثانية\n` +
        `📡 البينغ     : ${ping}ms\n` +
        `📅 التاريخ    : ${dateStr}\n` +
        `⏰ الوقت      : ${timeStr}\n\n` +
        `╔══ 🧠 الذاكرة ══╗\n` +
        `🔋 الرام      : ${usedRam}GB / ${totalRam}GB (${ramPercent}%)\n` +
        `🟢 الرام الحر : ${freeRam}GB\n` +
        `📦 الكومة     : ${heapUsed}MB / ${heapTotal}MB\n` +
        `💾 RSS        : ${rss}MB\n` +
        `🔌 خارجي      : ${external}MB\n\n` +
        `╔══ ⚙️ المعالج ══╗\n` +
        `🖥 الطراز     : ${cpuModel}\n` +
        `🔢 الأنوية    : ${cpuCores} @ ${cpuSpeed}GHz\n` +
        `📊 استهلاك المعالج : ${cpuPercent}%\n` +
        `📈 متوسط الحمل : ${loadAvg[0]} | ${loadAvg[1]} | ${loadAvg[2]}\n\n` +
        `╔══ 🖥 النظام ══╗\n` +
        `🐧 النظام     : ${osType} ${osRelease}\n` +
        `🔧 المنصة     : ${platform} (${arch})\n` +
        `🏠 المضيف     : ${hostname}\n` +
        `🌐 IP         : ${ipAddress}\n` +
        `💚 Node.js    : ${nodeVersion}\n\n` +
        `╔══ 👥 إحصائيات البوت ══╗\n` +
        `👥 المستخدمون : ${allUsers.length}\n` +
        `💬 المجموعات  : ${groups.length}\n` +
        `✅ المجموعات النشطة : ${activeGroups.length}\n\n` +
        `👤 المطور : ORVEN\n` +
        `━━━━━━━━━━━━━━━━━━━━━━`;

      await new Promise(r => setTimeout(r, 400));
      await api.editMessage(finalStats, loadingMsg.messageID);
      api.setMessageReaction("🎀", event.messageID, () => {}, true);

    } catch (err) {
      console.error(err);
      api.sendMessage("❌ خطأ: تعذر جلب معلومات النظام!", event.threadID, event.messageID);
    }
  }
};