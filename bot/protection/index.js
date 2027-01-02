// Protection layers: duplicate guard, anti-flood, anti-spam, send scheduler and a
// universal error guard. Override any value under "protection" in config.json.

const DEFAULTS = {
	enable: true,
	duplicateWindowMs: 10 * 60 * 1000,
	flood: { maxCommands: 5, windowMs: 10000, blockMs: 60000 },
	spam: { maxRepeats: 3, windowMs: 30000 },
	send: { threadGapMs: 1000, globalGapMs: 300, maxQueuePerThread: 30, maxIdentical: 3, identicalWindowMs: 30000 }
};

const seen = new Map(); // key -> expiry
const users = new Map(); // senderID -> { commands: [], texts: [], blockedUntil }
const threads = new Map(); // threadID -> { next, pending, texts: [] }
let globalNext = 0;

function settings() {
	const custom = global.GoatBot?.config?.protection || {};
	return {
		...DEFAULTS,
		...custom,
		flood: { ...DEFAULTS.flood, ...custom.flood },
		spam: { ...DEFAULTS.spam, ...custom.spam },
		send: { ...DEFAULTS.send, ...custom.send }
	};
}

function warn(text, error) {
	const log = global.utils?.log;
	if (log?.warn) log.warn("PROTECTION", text, error || "");
	else console.warn("PROTECTION", text, error || "");
}

// Returns false when an incoming event must be ignored.
function allowEvent(api, event) {
	const cfg = settings();
	if (!cfg.enable || (event.type !== "message" && event.type !== "message_reply"))
		return true;
	const now = Date.now();

	// Duplicate guard: the same message delivered twice after a reconnect
	if (event.messageID) {
		const key = event.type + event.messageID;
		if (seen.get(key) > now) return false;
		seen.set(key, now + cfg.duplicateWindowMs);
	}

	// Anti-flood / anti-spam apply to commands only, so group moderation still sees normal chat
	const body = (event.body || "").trim();
	const prefix = global.utils?.getPrefix?.(event.threadID) || global.GoatBot?.config?.prefix || "!";
	const senderID = String(event.senderID);
	if (!body.startsWith(prefix) || (global.GoatBot?.config?.adminBot || []).includes(senderID))
		return true;

	const user = users.get(senderID) || { commands: [], texts: [], blockedUntil: 0 };
	users.set(senderID, user);
	if (user.blockedUntil > now) return false;

	user.commands = user.commands.filter(t => now - t < cfg.flood.windowMs);
	user.commands.push(now);
	if (user.commands.length > cfg.flood.maxCommands) {
		user.blockedUntil = now + cfg.flood.blockMs;
		user.commands = [];
		api.sendMessage(`⚠️ أوامر كثيرة بسرعة. انتظر ${Math.ceil(cfg.flood.blockMs / 1000)} ثانية.`, event.threadID, () => {}, event.messageID);
		return false;
	}

	user.texts = user.texts.filter(x => now - x.time < cfg.spam.windowMs);
	user.texts.push({ body, time: now });
	return user.texts.filter(x => x.body === body).length <= cfg.spam.maxRepeats;
}

// Paces outgoing messages and stops identical text being repeated in one thread.
function protectApi(api) {
	if (!api?.sendMessage || api.sendMessage.isProtected) return;
	const original = api.sendMessage;

	function sendMessage(msg, threadID, callback, replyToMessage, isGroup) {
		if (typeof callback === "string") {
			replyToMessage = callback;
			callback = undefined;
		}
		const cfg = settings();
		if (!cfg.enable || Array.isArray(threadID) || !["string", "number"].includes(typeof threadID))
			return original(msg, threadID, callback, replyToMessage, isGroup);

		return new Promise((resolve, reject) => {
			const done = (error, info) => {
				if (typeof callback !== "function")
					return error ? reject(error) : resolve(info);
				try {
					callback(error, info);
				}
				catch (err) {
					warn("send callback failed", err);
				}
				resolve(info);
			};

			const id = String(threadID);
			const now = Date.now();
			const thread = threads.get(id) || { next: 0, pending: 0, texts: [] };
			threads.set(id, thread);

			const text = typeof msg === "string" ? msg : (!msg?.attachment && msg?.body) || "";
			thread.texts = thread.texts.filter(x => now - x.time < cfg.send.identicalWindowMs);
			const repeated = text && thread.texts.filter(x => x.text === text).length >= cfg.send.maxIdentical;
			if (repeated || thread.pending >= cfg.send.maxQueuePerThread) {
				warn(`dropped a ${repeated ? "repeated" : "queued"} message in ${id}`);
				return done(null, { threadID: id, messageID: null, dropped: true });
			}
			if (text) thread.texts.push({ text, time: now });

			const slot = Math.max(now, thread.next);
			thread.next = slot + cfg.send.threadGapMs;
			thread.pending++;
			setTimeout(() => {
				const globalSlot = Math.max(Date.now(), globalNext);
				globalNext = globalSlot + cfg.send.globalGapMs;
				setTimeout(() => {
					thread.pending--;
					try {
						original(msg, threadID, done, replyToMessage, isGroup);
					}
					catch (err) {
						done(err);
					}
				}, globalSlot - Date.now());
			}, slot - now);
		});
	}

	sendMessage.isProtected = true;
	api.sendMessage = sendMessage;
}

// Universal guard: one failing event must not take the listener down.
function guardHandler(api, handler) {
	return async function (event) {
		try {
			protectApi(api);
			if (!allowEvent(api, event)) return;
			return await handler(event);
		}
		catch (err) {
			warn("event handler failed", err);
		}
	};
}

setInterval(() => {
	const now = Date.now();
	for (const [key, expiry] of seen)
		if (expiry <= now) seen.delete(key);
	for (const [id, user] of users)
		if (user.blockedUntil <= now && user.texts.every(x => now - x.time > 60000)) users.delete(id);
	for (const [id, thread] of threads)
		if (!thread.pending && now - thread.next > 60000) threads.delete(id);
}, 60000).unref();

module.exports = { allowEvent, protectApi, guardHandler };
