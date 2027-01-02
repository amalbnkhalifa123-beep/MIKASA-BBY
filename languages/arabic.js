// Arabic command names and sub-commands. English names keep working.
const names = require("./aliases.ar.json");
const subCommands = require("./subcommands.ar.json");

function normalize(word) {
	return word.toLowerCase()
		.replace(/[\u064B-\u0652\u0640]/g, "")
		.replace(/[أإآ]/g, "ا")
		.replace(/ة/g, "ه")
		.replace(/ى/g, "ي");
}

const byArabicName = new Map(Object.entries(names).map(([name, ar]) => [normalize(ar), name]));
const bySubCommand = new Map(Object.entries(subCommands).map(([ar, en]) => [normalize(ar), [].concat(en)]));

function findCommandName(word) {
	return byArabicName.get(normalize(word));
}

function arabicName(commandName) {
	return names[commandName] || commandName;
}

// Replaces an Arabic sub-command (first two args) with the English word the
// command's own source compares against, so free text is left alone.
function translateArgs(args, command) {
	if (!args.length)
		return args;
	const source = command.onStart.arSource
		?? (command.onStart.arSource = require("fs").readFileSync(command.location, "utf-8"));
	for (let i = 0; i < Math.min(args.length, 2); i++) {
		const candidates = bySubCommand.get(normalize(args[i]));
		const found = candidates?.find(en => new RegExp(`["'\`]${en}["'\`]`).test(source));
		if (found)
			args[i] = found;
	}
	return args;
}

module.exports = { findCommandName, arabicName, translateArgs, normalize };
