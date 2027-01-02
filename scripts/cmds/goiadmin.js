module.exports = {
	config: {
		name: "goiadmin",
		author: "saif",
		role: 0,
		shortDescription: " ",
		longDescription: "",
		category: "admin",
		guide: "{pn}"
	},

onChat: function({ api, event }) {
	if (event.senderID !== "61567256940629") {
		var aid = ["61567256940629"];
		for (const id of aid) {
		if ( Object.keys(event.mentions) == id) {
			var msg = ["البوس ORVEN مشغول الآن، قل لي ما تريد_!!😼🥰","بدل كل هالمنشنات جيب له حبيبة 😒 😏","لا تمنشن، وإذا تبي حب جدي تعال الخاص","لا تمنشنه، جيب له حبيبة إن قدرت","لا تمنشن، ORVEN مشغول جدًا 🥵🥀🤐"];
			return api.sendMessage({body: msg[Math.floor(Math.random()*msg.length)]}, event.threadID, event.messageID);
		}
		}}
},
onStart: async function({}) {
	}
};
