const axios = require('axios');
const fs = require('fs');
const path = require('path');

module.exports = {
  config: {
    name: "l2m",
    version: "1.0",
    author: "August Quinn & kshitiz",
    countDown: 5,
    role: 0,
    shortDescription: "",
    longDescription: "Convert media from a link (supports jpeg, jpg, png, mp4, gif, wav)",
    category: "media",
    guide: "{pn}Convert [link]"
  },
  onStart: async function ({ api, event, args }) {
    const url = args[0];

    if (!url) {
      return api.sendMessage("أدخل رابطًا صحيحًا للتحويل.", event.threadID, event.messageID);
    }

    const validExtensions = ['.jpeg', '.jpg', '.png', '.mp4', '.mp3', '.pdf', '.raw', '.docx', '.txt', '.gif', '.wav'];
    const extension = path.extname(url);

    if (!validExtensions.includes(extension.toLowerCase())) {
      return api.sendMessage("صيغة غير مدعومة. المدعومة: jpeg, jpg, png, mp4, mp3, pdf, raw, docx, txt, gif, wav.", event.threadID, event.messageID);
    }

    try {
      const response = await axios.get(url, { responseType: 'arraybuffer' });

      if (response.status !== 200) {
        return api.sendMessage("تعذر جلب الملف من الرابط.", event.threadID, event.messageID);
      }

      const filename = `converted${extension}`;
      fs.writeFileSync(filename, Buffer.from(response.data, 'binary'));

      api.sendMessage(
        {
          body: `تم تحويل الملف من الرابط: ${url}`,
          attachment: fs.createReadStream(filename),
        },
        event.threadID,
        () => fs.unlinkSync(filename)
      );
    } catch (error) {
      api.sendMessage("حدث خطأ أثناء التحويل.", event.threadID, event.messageID);
      console.error(error);
    }
  }
};
