const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('canvas');

const cacheDir = path.join(__dirname, 'cache');
if (!fs.existsSync(cacheDir)) {
 fs.mkdirSync(cacheDir);
}

const shipImageUrl = 'https://i.ibb.co/pX8rTWZ/download-27-removebg-preview.png'; 

function animeText(text) {
 // Simple cute font mapping for lowercase letters + some emoji decorations
 const fontMap = {
 a: "𝓪", b: "𝓫", c: "𝓬", d: "𝓭", e: "𝓮", f: "𝓯", g: "𝓰", h: "𝓱",
 i: "𝓲", j: "𝓳", k: "𝓴", l: "𝓵", m: "𝓶", n: "𝓷", o: "𝓸", p: "𝓹",
 q: "𝓺", r: "𝓻", s: "𝓼", t: "𝓽", u: "𝓾", v: "𝓿", w: "𝔀", x: "𝔁",
 y: "𝔂", z: "𝔃",
 A: "𝓐", B: "𝓑", C: "𝓒", D: "𝓓", E: "𝓔", F: "𝓕", G: "𝓖", H: "𝓗",
 I: "𝓘", J: "𝓙", K: "𝓚", L: "𝓛", M: "𝓜", N: "𝓝", O: "𝓞", P: "𝓟",
 Q: "𝓠", R: "𝓡", S: "𝓢", T: "𝓣", U: "𝓤", V: "𝓥", W: "𝓦", X: "𝓧",
 Y: "𝓨", Z: "𝓩",
 };
 return text.split('').map(c => fontMap[c] || c).join('');
}

module.exports = {
 config: {
 name: "goingmerry",
 aliases: ["gm"],
 version: "1.0",
 author: "Chitron Bhattacharjee",
 role: 0,
 shortDescription: animeText("Play the classic going merry game! 🎮"),
 longDescription: animeText("Try to find all three going merry ships hidden in the 9-grid board with 6 guesses! 🚢✨"),
 category: "game",
 guide: {
 en: "{p}gm - Start the game and find all the ships! 🛳️"
 }
 },

 onStart: async function ({ api, message, event, usersData, args }) {
 try {
 const senderID = event.senderID;
 const userData = await usersData.get(senderID);

 const betAmount = 500;
 if (userData.money < betAmount) {
 return message.reply(animeText("❌ تحتاج 500 عملة للعب! اشحن رصيدك~ 💸"));
 }

 const board = Array(9).fill(false);
 const shipPositions = generateShipPositions(3);
 shipPositions.forEach(pos => board[pos] = true);

 const initialImage = await createBoardImage(board, []);
 const imagePath = await saveImageToCache(initialImage);
 const sentMessage = await message.reply({ 
 body: animeText("🎉 هيا نبدأ! اعثر على سفن ميري الثلاث في 9 خانات! لديك 6 محاولات! 🚢✨"),
 attachment: fs.createReadStream(imagePath)
 });

 global.GoatBot.onReply.set(sentMessage.messageID, {
 commandName: "goingmerry",
 uid: senderID,
 board,
 guesses: [],
 remainingGuesses: 6,
 shipCount: 3,
 imagePath,
 betAmount
 });

 } catch (error) {
 console.error("Error in command:", error);
 message.reply(animeText("💔 حدث خطأ... حاول مجددًا~ ❌"));
 }
 },

 onReply: async function ({ api, message, event, usersData, args }) {
 const replyData = global.GoatBot.onReply.get(event.messageReply.messageID);
 if (!replyData || replyData.uid !== event.senderID) return;

 const { commandName, uid, board, guesses, remainingGuesses, shipCount, imagePath, betAmount } = replyData;
 if (commandName !== "goingmerry") return;

 const userData = await usersData.get(uid);

 const guess = parseInt(args[0]);
 if (isNaN(guess) || guess < 1 || guess > 9 || guesses.includes(guess)) {
 return message.reply(animeText("❌ أدخل تخمينًا صحيحًا غير مستخدم بين 1 و 9~"));
 }

 const newGuesses = [...guesses, guess];
 const newRemainingGuesses = remainingGuesses - 1;
 const hit = board[guess - 1];
 const newShipCount = hit ? shipCount - 1 : shipCount;

 if (hit) {
 await message.reply(animeText("💥 أصبت سفينة ميري! قوة كازوكو! ⚡"));
 } else {
 await message.reply(animeText("🌊 أخطأت! كازوكو هرب~ 💨"));
 }

 if (newShipCount === 0) {
 await usersData.set(uid, { money: userData.money + 10000 });
 global.GoatBot.onReply.delete(event.messageReply.messageID);
 return message.reply(animeText("🎊 مبروك! وجدت كل السفن وربحت 10,000 عملة! ✨💰"));
 }

 if (newRemainingGuesses === 0 && newShipCount > 0) {
 await usersData.set(uid, { money: userData.money - betAmount });
 global.GoatBot.onReply.delete(event.messageReply.messageID);
 return message.reply(animeText("💔 انتهت اللعبة! نفدت محاولاتك. ادفع 500 عملة... حظًا أوفر! ❌"));
 }

 const updatedImage = await createBoardImage(board, newGuesses);
 const updatedImagePath = await saveImageToCache(updatedImage);
 const sentMessage = await message.reply({ attachment: fs.createReadStream(updatedImagePath) });

 global.GoatBot.onReply.set(sentMessage.messageID, {
 commandName: "goingmerry",
 uid,
 board,
 guesses: newGuesses,
 remainingGuesses: newRemainingGuesses,
 shipCount: newShipCount,
 imagePath: updatedImagePath,
 betAmount
 });
 }
};

function generateShipPositions(shipCount) {
 const positions = [];
 while (positions.length < shipCount) {
 const randomPos = Math.floor(Math.random() * 9);
 if (!positions.includes(randomPos)) positions.push(randomPos);
 }
 return positions;
}

async function createBoardImage(board, guesses) {
 const canvas = createCanvas(300, 300);
 const ctx = canvas.getContext('2d');

 ctx.fillStyle = '#87CEEB'; // cute sky blue background
 ctx.fillRect(0, 0, canvas.width, canvas.height);

 const gridSize = 100;
 const shipImage = await loadImage(shipImageUrl);

 board.forEach((isShip, index) => {
 const x = (index % 3) * gridSize;
 const y = Math.floor(index / 3) * gridSize;
 ctx.strokeStyle = '#fff0f5'; // pale pink lines
 ctx.lineWidth = 3;
 ctx.strokeRect(x, y, gridSize, gridSize);

 if (guesses.includes(index + 1)) {
 ctx.fillStyle = isShip ? '#ff6961' : '#c0c0c0'; // red or gray
 ctx.fillRect(x, y, gridSize, gridSize);
 if (isShip) ctx.drawImage(shipImage, x + 10, y + 10, gridSize - 20, gridSize - 20);
 }
 });

 return canvas.toBuffer();
}

async function saveImageToCache(imageBuffer) {
 const imagePath = path.join(cacheDir, `goingmerry_${Date.now()}.png`);
 await fs.promises.writeFile(imagePath, imageBuffer);
 return imagePath;
}
