const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs-extra");

module.exports = {
 config: {
 name: "cutout",
 aliases: ["cutbg"],
 version: "1.1",
 role: 0,
 author: "saif",
 category: "utility",
 cooldowns: 15,
 countDown: 5,
 guide: {
 en: "cutout [reply to image or provide image URL] - remove background using Cutout Pro API"
 }
 },
 
 onStart: async ({ api, event, args }) => {
 try {
 let imageUrl;
 
 // Case 1: User replied to an image
 if (event.messageReply && event.messageReply.attachments[0]?.type === "photo") {
 imageUrl = event.messageReply.attachments[0].url;
 } 
 // Case 2: User provided URL as argument
 else if (args[0] && args[0].match(/^https?:\/\/.+\.(jpe?g|png|gif|bmp)$/i)) {
 imageUrl = args[0];
 } 
 // No valid image source found
 else {
 return api.sendMessage("⚠️ رد على صورة أو أرسل رابطها لإزالة الخلفية.", event.threadID);
 }

 // Download the image
 const imageResponse = await axios.get(imageUrl, { 
 responseType: "arraybuffer",
 headers: {
 "DNT": 1,
 "Accept-Language": "en-US,en;q=0.9"
 }
 });
 
 // Prepare form data
 const formData = new FormData();
 formData.append("file", imageResponse.data, {
 filename: "image.jpg",
 contentType: "image/jpeg"
 });
 
 // Call Cutout Pro API
 const response = await axios({
 method: "post",
 url: "https://www.cutout.pro/api/v1/matting?mattingType=6",
 data: formData,
 headers: {
 "APIKEY": "db95b47632c54582b5bb24271de428bc",
 ...formData.getHeaders()
 },
 responseType: "stream",
 timeout: 30000
 });
 
 // Send result
 api.sendMessage({
 body: "✅ تمت إزالة الخلفية!",
 attachment: response.data
 }, event.threadID, event.messageID);
 
 } catch (e) {
 console.error("Cutout Pro Error:", e);
 let errorMessage = "⚠️ حدث خطأ أثناء معالجة الصورة.";
 
 if (e.response?.status === 429) {
 errorMessage = "⚠️ تجاوزت حد الطلبات، حاول لاحقًا.";
 } else if (e.code === "ECONNABORTED") {
 errorMessage = "⚠️ استغرق الطلب وقتًا طويلًا، جرب صورة أصغر.";
 }
 
 api.sendMessage(errorMessage, event.threadID);
 }
 }
};
