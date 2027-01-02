const moment = require("moment-timezone");
const axios = require("axios");

module.exports.config = {
  name: 'autotime',
  version: "2.0.0",
  role: 0,
  author: "SAIF",
  description: "إرسال رسالة تلقائية كل ساعة مع وسائط اختيارية",
  category: "utility",
  countDown: 3
};

module.exports.onLoad = async ({ api }) => {

  const times = {
    "12:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 12:00 منتصف الليل 🌙 نم، من تنتظره ليس لك 😊😅 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/h8s2ik.mp4"
    },
    "01:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 01:00 ليلًا 🌙 أشياء كثيرة تحدث في هذه المدينة والنوم لا يأتي 🥺 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/vyh3si.mp4"
    },
    "02:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 02:00 ليلًا «تعبت من التظاهر بأنني بخير، لكن يجب أن أستمر» 🥀💤 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/2p8ucs.mp4"
    },
    "03:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 03:00 ليلًا، وقت الهدوء والسكينة 🌙 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/447e0x.mp4"
    },
    "04:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 04:00 فجرًا، اقترب أذان الفجر ⏳🕌 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/r0jcur.mp4"
    },
    "05:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 05:00 صباحًا، صباح الخير يا حلوين 😝💝🌅 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/y9ras1.mp4"
    },
    "06:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 06:00 صباحًا، ابدأ يومك بابتسامة 😊 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/ejhper.mp4"
    },
    "07:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 07:00 صباحًا، تناول فطورك 🍞☕ ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/pmqlvl.mp4"
    },
    "08:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 08:00 صباحًا، ركز في عملك 💪 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/0zwaxn.mp4"
    },
    "09:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 09:00 صباحًا 🖤 «ليس كل شيء يُقال، بعض المشاعر تبقى صامتة في القلب» 🖤 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/8z86qj.mp4"
    },
    "10:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 10:00 صباحًا «علمني إهمالك أن الرحيل بصمت أكبر عقاب» ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/3we4k1.mp4"
    },
    "11:00:00 AM": {
      message: " ──── •🖤• ──── الساعة الآن 11:00 صباحًا، الناس تقترب لحاجتها، وبلا حاجة لا يتذكرك أحد 🐤💝 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/eay6ox.mp4"
    },
    "12:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 12:00 ظهرًا، سيؤذن قريبًا، لا تنسَ الصلاة ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/y9ras1.mp4"
    },
    "01:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 01:00 ظهرًا، خذ قسطًا من الراحة بعد الصلاة 😴 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/6oi5hz.mp4"
    },
    "02:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 02:00 ظهرًا، ابدأ أعمال ما بعد الظهر 💼 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/od7gza.mp4"
    },
    "03:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 03:00 عصرًا «لا أحد يفهم القصة خلف الصورة، يرون الابتسامة ويظنون أن كل شيء بخير» ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/l4guu5.mp4"
    },
    "04:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 04:00 عصرًا، لو كان بقربك لكان العصر أجمل، أليس كذلك؟ ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/fph5p1.mp4"
    },
    "05:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 05:00 مساءً، هل صليت العصر؟ 🌆 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/tqazjc.mp4"
    },
    "06:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 06:00 مساءً، اقترب أذان المغرب، لا تنسَ الصلاة 🕌 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/6wwmni.mp4"
    },
    "07:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 07:00 مساءً 😌 «الحب بلا احترام لا معنى له» ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/vw1vbl.mp4"
    },
    "08:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 08:00 مساءً، اقضِ وقتًا مع عائلتك 🏠 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/ie8ss5.mp4"
    },
    "09:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 09:00 مساءً «تعبت من التظاهر بأنني بخير، لكن يجب أن أستمر» 🥀 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/zfuv4z.mp4"
    },
    "10:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 10:00 مساءً، الوحدة جميلة 🫶💝 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/vp6cie.mp4"
    },
    "11:00:00 PM": {
      message: " ──── •🖤• ──── الساعة الآن 11:00 مساءً، نم يا مشاغب 😾👋🏻 ──── •🖤• ──── \n𝐎𝐑𝐕𝐄𝐍 💝",
      video: "https://files.catbox.moe/qx9wq6.mp4"
    }
  };

  const sendLoop = async () => {
    const now = moment().tz("Africa/Tunis").format("hh:mm:ss A");
    const data = times[now];

    if (data) {
      const allThreads = global.db.allThreadData.map(t => t.threadID);

      for (const thread of allThreads) {
        try {
          let msg = { body: data.message };

          if (data.video && data.video.trim() !== "") {
            const res = await axios.get(data.video, { responseType: "stream" });
            msg.attachment = res.data;
          }

          await api.sendMessage(msg, thread);
        } catch (err) {
          console.error(`Error sending message to ${thread}:`, err);
        }
      }
    }

    const nextMinute = moment().add(1, 'minute').startOf('minute');
    const delay = nextMinute.diff(moment());
    setTimeout(sendLoop, delay);
  };

  sendLoop();
};

module.exports.onStart = () => {};
