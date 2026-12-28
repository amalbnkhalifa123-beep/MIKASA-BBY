module.exports = {
  config: {
    name: "owner",
    author: "Tokodori", 
    role: 0,
    shortDescription: "عرض معلومات المطور.",
    longDescription: "عرض معلومات المطور.",
    category: "information",
    guide: "{pn}"
  },

  onStart: async function ({ api, event }) {
    const message = `╭──────『 المطور 』──────⦿\n` +
                    `├‣ الاسم: ORVEN\n` +
                    `╰────────────╼⦿`;

    return api.sendMessage(message, event.threadID, event.messageID);
  },
};
