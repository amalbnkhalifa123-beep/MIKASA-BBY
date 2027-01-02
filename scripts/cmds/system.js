const si = require('systeminformation');
const request = require("request");
const fs = require("fs-extra");

module.exports = {
  config: {
    name: "system",
    aliases: ["sys", "sys2"],
    version: "1.0",
    author: "",
    countDown: 5,
    role: 0,
    shortDescription: "Show system information",
    category: "utility",
    guide: "{pn}"
  },

  formatBytes(bytes) {
    const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    while (bytes >= 1024 && i < units.length - 1) {
      bytes /= 1024;
      i++;
    }
    return `${bytes.toFixed(1)} ${units[i]}`;
  },

  onStart: async function ({ api, event }) {
    const timeStart = Date.now();

    try {
      const cpuData = await si.cpu();
      const cpuTemp = await si.cpuTemperature();
      const loadData = await si.currentLoad();
      const diskInfo = await si.diskLayout();
      const memLayout = await si.memLayout();
      const mem = await si.mem();
      const os = await si.osInfo();

      let uptime = process.uptime();
      const hours = String(Math.floor(uptime / 3600)).padStart(2, "0");
      const minutes = String(Math.floor((uptime % 3600) / 60)).padStart(2, "0");
      const seconds = String(Math.floor(uptime % 60)).padStart(2, "0");

      const msg =
`معلومات النظام

المعالج
• الطراز: ${cpuData.manufacturer} ${cpuData.brand}
• السرعة: ${cpuData.speed} GHz
• الأنوية: ${cpuData.cores}
• الأنوية الفعلية: ${cpuData.physicalCores}
• الحرارة: ${cpuTemp.main} °C
• الحمل: ${loadData.currentLoad.toFixed(1)} %

الذاكرة
• حجم الشريحة: ${this.formatBytes(memLayout[0].size)}
• النوع: ${memLayout[0].type}
• الإجمالي: ${this.formatBytes(mem.total)}
• المتاح: ${this.formatBytes(mem.available)}

القرص
• الاسم: ${diskInfo[0].name}
• الحجم: ${this.formatBytes(diskInfo[0].size)}
• النوع: ${diskInfo[0].type}

نظام التشغيل
• المنصة: ${os.platform}
• الإصدار: ${os.build}

مدة التشغيل: ${hours}:${minutes}:${seconds}
البينغ: ${Date.now() - timeStart} ms`;

      const images = [
        "https://i.imgur.com/u1WkhXi.jpg",
        "https://i.imgur.com/zuUMUDp.jpg",
        "https://i.imgur.com/skHrcq9.jpg",
        "https://i.imgur.com/TE9tH8w.jpg",
        "https://i.imgur.com/on9p0FK.jpg",
        "https://i.imgur.com/mriBW5m.jpg",
        "https://i.imgur.com/ju7CyHo.jpg",
        "https://i.imgur.com/KJunp2s.jpg",
        "https://i.imgur.com/6knPOgd.jpg",
        "https://i.imgur.com/Nxcbwxk.jpg",
        "https://i.imgur.com/FgtghTN.jpg",
      ];

      const imgPath = __dirname + "/cache/system.jpg";

      request(encodeURI(images[Math.floor(Math.random() * images.length)]))
        .pipe(fs.createWriteStream(imgPath))
        .on("close", () => {
          api.sendMessage(
            {
              body: msg,
              attachment: fs.createReadStream(imgPath)
            },
            event.threadID,
            () => fs.unlinkSync(imgPath),
            event.messageID
          );
        });

    } catch (err) {
      console.error(err);
      api.sendMessage("حدث خطأ أثناء جمع معلومات النظام.", event.threadID);
    }
  }
};
