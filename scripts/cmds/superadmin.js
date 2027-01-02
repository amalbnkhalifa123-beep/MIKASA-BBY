const fs = require("fs-extra");
const { config } = global.GoatBot;
const { client } = global;

module.exports = {
	config: {
		name: "superadmin",
		aliases: ["sadmin", "spad", "owneronly"],
		version: "1.0",
		author: "Taseen",
		countDown: 5,
		role: 3,
		shortDescription: "Turn on/off SuperAdmin mode",
		longDescription: "",
		category: "owner",
		guide: "{pn} {{[on | off]}}"
	},

	onStart: function ({ args, message }) {
		if (args[0] == "on") {
			config.adminOnly = true;
			message.reply("البوت للمشرف الأعلى أو المالك فقط");
			fs.writeFileSync(client.dirConfig, JSON.stringify(config, null, 2));
		}
		else if (args[0] == "off") {
			config.adminOnly = false;
			message.reply("تم إيقاف وضع المشرف الأعلى");
			fs.writeFileSync(client.dirConfig, JSON.stringify(config, null, 2));
		}
		else
			return message.reply("اختر on أو off");
	}
};
