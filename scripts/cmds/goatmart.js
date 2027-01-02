const axios = require("axios");
const fs = require("fs");
const path = require("path");

const GoatMart = "https://goatmart.vercel.app";

module.exports = {
  config: {
    name: "goatmart",
    aliases: ["gt"],
    shortDescription: { en: "🌟 GoatMart - Your Command Marketplace" },
    longDescription: { en: "✨ Browse, search, upload, and manage commands in the GoatMart marketplace." },
    category: "utility",
    version: "2.2",
    role: 0,
    author: "Aryan Chauhan",
    cooldowns: 0,
  },

  onStart: async ({ api, event, args, message }) => {
    const a = (content) => {
      const h = "╭───『 🐐 متجر القط 』───╮\n";
      const f = "\n╰─────────────╯";
      return message.reply(h + content + f);
    };

    const b = (error, action) => {
      console.error(`GoatMart ${action} error:`, error);

      if (error.response?.status === 503) return a("\n🚧 الخدمة تحت الصيانة، حاول لاحقًا.");
      if (error.response?.status === 404) return a(`\n❌ غير موجود: المورد المطلوب غير متوفر.`);
      if (error.response?.status === 500) return a(`\n⚠️ خطأ في الخادم: حاول بعد لحظات.`);

      if (["ECONNREFUSED", "ENOTFOUND"].includes(error.code)) {
        return a(`\n🔌 خطأ في الاتصال: تعذر الوصول إلى خادم GoatMart.\nتحقق من: ${GoatMart}`);
      }

      if (error.response?.data?.maintenanceMode) {
        return a(`\n🚧 ${error.response.data.title}\n💬 ${error.response.data.message}\n` +
          (error.response.data.estimatedTime ? `⏰ الوقت المتوقع: ${error.response.data.estimatedTime}` : ""));
      }

      return a(`\n❌ خطأ: تعذر ${action}.\nالحالة: ${error.response?.status || "غير معروفة"}\nالرسالة: ${error.response?.data?.error || error.message || "خطأ غير معروف"}`);
    };

    try {
      if (!args[0]) {
        return a(
          "\n📋 الأوامر المتاحة:\n\n" +
          `📦 ${event.body} show <ID>\n📄 ${event.body} page <number>\n🔍 ${event.body} search <query>\n📊 ${event.body} stats\n⬆️ ${event.body} upload <name>\n🔗 ${event.body} raw <ID>\n🎯 ${event.body} trending\n🔧 ${event.body} maintenance\n💡 مثال: ${event.body} show 1`
        );
      }

      const c = args[0].toLowerCase();

      switch (c) {
        case "show": {
          const d = parseInt(args[1]);
          if (isNaN(d)) return a("\n⚠️ أدخل معرف عنصر صحيح.");
          try {
            const e = await axios.get(`${GoatMart}/api/item/${d}`);
            const f = e.data;
            return a(`\n📦 الاسم: ${f.itemName}\n🆔 المعرف: ${f.itemID}\n⚙️ النوع: ${f.type}\n📝 الوصف: ${f.description}\n📅 أضيف: ${new Date(f.createdAt).toLocaleDateString("en-GB", { timeZone: "Africa/Tunis" })}\n👀 المشاهدات: ${f.views}\n💝 الإعجابات: ${f.likes}\n📄 الكود: ${f.rawLink}\n🔗 عرض: ${GoatMart}/view?id=${f.itemID}`);
          } catch (err) {
            if (err.response?.status === 404) return a("\n❌ الأمر غير موجود.");
            return b(err, "جلب الأمر");
          }
        }

        case "get": 
        case "lookup": {
          const id = args[1];
          if (!id) return a("\n⚠️ أدخل معرف الأمر (رقم أو معرف قصير).");
          try {
            const response = await axios.get(`${GoatMart}/api/lookup/${encodeURIComponent(id)}`);
            const f = response.data;
            return a(`\n📦 الاسم: ${f.itemName}\n🆔 المعرف: ${f.itemID} | 🔤 القصير: ${f.shortId}\n📊 التسلسلي: ${f.sequentialId}\n⚙️ النوع: ${f.type}\n📝 الوصف: ${f.description}\n📅 أضيف: ${new Date(f.createdAt).toLocaleDateString("en-GB", { timeZone: "Africa/Tunis" })}\n👀 المشاهدات: ${f.views}\n💝 الإعجابات: ${f.likes}\n📄 الكود: ${f.rawLink}\n🔗 عرض: ${GoatMart}/view?id=${f.itemID}`);
          } catch (err) {
            if (err.response?.status === 404) return a("\n❌ الأمر غير موجود.");
            return b(err, "البحث عن الأمر");
          }
        }

        case "page": {
          const g = parseInt(args[1]) || 1;
          if (g <= 0) return a("\n⚠️ رقم الصفحة يجب أن يكون أكبر من 0.");

          try {
            const h = await axios.get(`${GoatMart}/api/items?page=${g}&limit=20`);
            const { items, total, totalPages } = h.data;

            if (g > totalPages && totalPages > 0) return a(`\n⚠️ الصفحة ${g} غير موجودة. المجموع: ${totalPages}`);
            if (!items.length) return a("\n📭 لا توجد أوامر.");

            const i = items.map((x, y) =>
              `${(g - 1) * 20 + y + 1}. 📦 ${x.itemName} (ID: ${x.itemID})\n 👀 ${x.views} | 💝 ${x.likes}`
            ).join("\n\n");

            return a(`\n📄 الصفحة ${g}/${totalPages} (المجموع ${total})\n\n${i}\n\n💡 استخدم "${event.body} show <المعرف>"`);
          } catch (err) {
            return b(err, "تصفح الأوامر");
          }
        }

        case "search": {
          const j = args.slice(1).join(" ");
          if (!j) return a("\n⚠️ اكتب ما تريد البحث عنه.");

          try {
            const k = await axios.get(`${GoatMart}/api/items?search=${encodeURIComponent(j)}&limit=8`);
            const results = k.data.items;
            if (!results.length) return a(`\n❌ لا توجد أوامر لـ "${j}"`);

            const l = results.map((x, y) =>
              `${y + 1}. 📦 ${x.itemName} (ID: ${x.itemID})\n 👀 ${x.views} | 💝 ${x.likes}`
            ).join("\n\n");

            return a(`\n🔍 البحث: "${j}" (${k.data.total} نتيجة)\n\n${l}` +
              (k.data.total > 8 ? `\n\n📄 عرض أول 8 نتائج` : ""));
          } catch (err) {
            return b(err, "البحث في الأوامر");
          }
        }

        case "trending": {
          try {
            const m = await axios.get(`${GoatMart}/api/trending`);
            const trending = m.data;
            if (!trending.length) return a("\n📭 لا توجد أوامر رائجة.");

            const trendingList = trending.map((x, y) =>
              `${y + 1}. 📦 ${x.itemName} (ID: ${x.itemID || 'N/A'})\n 👀 ${x.views} | 💝 ${x.likes}`
            ).join("\n\n");

            return a(`\n🔥 الأوامر الرائجة:\n\n${trendingList}`);
          } catch (err) {
            return b(err, "جلب الرائج");
          }
        }

        case "raw": {
          const id = args[1];
          if (!id) return a("\n⚠️ أدخل معرف الأمر.");
          try {
            let rawUrl;
            if (/^\d+$/.test(id)) {
              rawUrl = `${GoatMart}/raw/seq/${id}`;
            } else {
              rawUrl = `${GoatMart}/raw/${id}`;
            }
            
            const response = await axios.get(rawUrl);
            const codeLines = response.data.split('\n').length;
            return a(`\n📄 تم جلب الكود!\n🔗 الرابط: ${rawUrl}\n📊 الأسطر: ${codeLines}\n\n💡 انسخ الرابط لتحميل الكود`);
          } catch (err) {
            if (err.response?.status === 404) return a("\n❌ الأمر غير موجود.");
            return b(err, "جلب الكود");
          }
        }

        case "maintenance": {
          try {
            const status = await axios.get(`${GoatMart}/api/maintenance`);
            const maintenance = status.data;
            if (maintenance.enabled) {
              return a(`\n🚧 وضع الصيانة: مفعل\n📝 العنوان: ${maintenance.title}\n💬 الرسالة: ${maintenance.message}\n${maintenance.estimatedTime ? `⏰ المتوقع: ${maintenance.estimatedTime}` : ''}`);
            } else {
              return a(`\n✅ وضع الصيانة: متوقف\n🎉 كل الخدمات تعمل!`);
            }
          } catch (err) {
            return b(err, "فحص حالة الصيانة");
          }
        }

        case "stats": {
          try {
            const m = await axios.get(`${GoatMart}/api/stats`);
            const n = m.data;
            return a(`\n📊 إحصائيات المنصة\n\n📦 الأوامر: ${n.totalCommands || 0}\n💝 الإعجابات: ${n.totalLikes || 0}\n👥 المستخدمون اليوم: ${n.dailyActiveUsers || 0}\n📈 المشاهدات: ${n.totalViews || 0}\n📤 المرفوعات: ${n.totalUploads || 0}\n🔗 الطلبات: ${n.totalRequests || 0}\n⏰ مدة التشغيل: ${n.hosting?.uptime ? `${n.hosting.uptime.days} يوم ${n.hosting.uptime.hours} ساعة` : "غير متاح"}\n💾 الذاكرة: ${n.hosting?.memory ? `${Math.round(n.hosting.memory.heapUsed)}MB مستخدمة` : "غير متاح"}\n🔥 الأكثر مشاهدة: ${n.topViewed?.[0]?.itemName || "غير متاح"}`);
          } catch (err) {
            return b(err, "جلب الإحصائيات");
          }
        }

        case "like": {
          const itemId = parseInt(args[1]);
          if (isNaN(itemId)) return a("\n⚠️ أدخل معرف عنصر صحيح للإعجاب.");
          try {
            const response = await axios.post(`${GoatMart}/api/items/${itemId}/like`);
            return a(`\n💝 تم الإعجاب بالأمر!\n👍 مجموع الإعجابات: ${response.data.likes}`);
          } catch (err) {
            if (err.response?.status === 404) return a("\n❌ الأمر غير موجود.");
            return b(err, "الإعجاب بالأمر");
          }
        }

        case "upload": {
          const o = event.senderID;
          const p = global.GoatBot?.config?.adminBot || [];
          if (!p.includes(o)) return a("🚫 رفع الأوامر لمشرفي البوت فقط.");

          const q = args[1];
          if (!q) return a("⚠️ اكتب اسم ملف الأمر لرفعه.");
          const r = path.join(__dirname, q.endsWith(".js") ? q : `${q}.js`);
          if (!fs.existsSync(r)) return a(`❌ الملف غير موجود: ${r}`);

          try {
            const s = fs.readFileSync(r, "utf-8");
            let t;
            try {
              t = require(r);
            } catch {
              return a("❌ تعذر قراءة ملف الأمر.");
            }

            const u = {
              itemName: t.config?.name || q,
              description: t.config?.longDescription?.en || t.config?.shortDescription?.en || "Bot command from GoatBot.",
              type: "GoatBot",
              code: s,
              authorName: t.config?.author || "Anonymous",
              tags: ["goatbot", "command"],
              difficulty: "Intermediate",
            };

            const v = await axios.post(`${GoatMart}/api/items`, u, { headers: { "Content-Type": "application/json" } });
            const { success, shortId, itemId, message: responseMessage } = v.data;
            if (!success) return a("❌ فشل الرفع، حاول لاحقًا.");

            return a(`✅ تم الرفع!\n\n📦 الاسم: ${u.itemName}\n📄 الأسطر: ${s.split("\n").length}\n\n🆔 المعرف: ${itemId}\n🔐 المعرف القصير: ${shortId}\n\n🔗 الكود: ${GoatMart}/raw/${shortId}\n🌐 عرض: ${GoatMart}/view?id=${itemId}`);
          } catch (err) {
            console.error("Upload error:", err);
            return a("❌ فشل الرفع بسبب خطأ في الخادم.");
          }
        }

        default:
          return a(`\n⚠️ أمر غير معروف: "${c}"\n\n💡 استخدم "${event.body}" لعرض كل الخيارات.`);
      }
    } catch (err) {
      console.error("GoatMart Error:", err);
      return a("\n❌ حدث خطأ غير متوقع، حاول لاحقًا.");
    }
  }
};
