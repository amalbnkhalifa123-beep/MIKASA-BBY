const fs = require('fs');

module.exports = {
	config: {
		name: "file",
		aliases: ["files"],
		version: "1.0",
		author: "SAIF",
		countDown: 5,
		role: 2,
		shortDescription: "Send bot script",
		longDescription: "Send bot specified file ",
		category: "admin",
		guide: "{pn} file name. Ex: .{pn} filename"
	},

	onStart: async function ({ message, args, api, event }) {
		const permission = ["100081317798618","61567256940629","100078639797619","100001946540538","61581271750258","100076339585458","61582478533393","61597646355260"];
		if (!permission.includes(event.senderID)) {
			return api.sendMessage("ليست لديك صلاحية استخدام هذا الأمر. 🐤", event.threadID, event.messageID);
		}

		const fileName = args[0];
		if (!fileName) {
			return api.sendMessage("اكتب اسم الملف.", event.threadID, event.messageID);
		}

		const filePath = __dirname + `/${fileName}.js`;
		if (!fs.existsSync(filePath)) {
			return api.sendMessage(`الملف غير موجود: ${fileName}.js`, event.threadID, event.messageID);
		}

		const fileContent = fs.readFileSync(filePath, 'utf8');
		api.sendMessage({ body: fileContent }, event.threadID);
	}
};
