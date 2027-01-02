const fs = require("fs");
const path = require("path");

// Fancy Font Helper Baby - New Style
function fancy(text) {
    const map = {
        'a': '𝐚','b': '𝐛','c': '𝐜','d': '𝐝','e': '𝐞','f': '𝐟','g': '𝐠','h': '𝐡','i': '𝐢','j': '𝐣','k': '𝐤','l': '𝐥','m': '𝐦','n': '𝐧','o': '𝐨','p': '𝐩','q': '𝐪','r': '𝐫','s': '𝐬','t': '𝐭','u': '𝐮','v': '𝐯','w': '𝐰','x': '𝐱','y': '𝐲','z': '𝐳',
        'A': '𝐀','B': '𝐁','C': '𝐂','D': '𝐃','E': '𝐄','F': '𝐅','G': '𝐆','H': '𝐇','I': '𝐈','J': '𝐉','K': '𝐊','L': '𝐋','M': '𝐌','N': '𝐍','O': '𝐎','P': '𝐏','Q': '𝐐','R': '𝐑','S': '𝐒','T': '𝐓','U': '𝐔','V': '𝐕','W': '𝐖','X': '𝐗','Y': '𝐘','Z': '𝐙',
        '0': '𝟎','1': '𝟏','2': '𝟐','3': '𝟑','4': '𝟒','5': '𝟓','6': '𝟔','7': '𝟕','8': '𝟖','9': '𝟗',
        '.': '.', ',': ',', ':': ':', '/': '/',
        '|': '|', '[': '[', ']': ']', '-': '-', '_': '_'
    };
    return text.toString().split('').map(char => map[char] || char).join('');
}

function parseAmount(str) {
    if (!str) return NaN;
    str = str.toLowerCase().replace(/\s+/g, "");
    const map = {
        k: 1e3, m: 1e6, b: 1e9, t: 1e12
    };
    const sortedKeys = Object.keys(map).sort((a, b) => b.length - a.length);
    for (let key of sortedKeys) {
        if (str.endsWith(key)) {
            let num = parseFloat(str.slice(0, -key.length));
            return isNaN(num) ? NaN : num * map[key];
        }
    }
    return parseFloat(str);
}

function formatMoney(amount) {
    const units = [
        { v: 1e12, s: "𝐓" }, { v: 1e9, s: "𝐁" }, { v: 1e6, s: "𝐌" }, { v: 1e3, s: "𝐊" }
    ];
    for (let u of units) {
        if (Math.abs(amount) >= u.v) return (amount / u.v).toFixed(2) + u.s;
    }
    return amount.toFixed(2);
}

module.exports = {
  config: {
    name: "bank",
    version: "6.0",
    description: "🏦 𝐔𝐋𝐓𝐑𝐀-𝐁𝐀𝐍𝐊 𝐌𝐎𝐍𝐆𝐎𝐃𝐁 𝐄𝐃𝐈𝐓𝐈𝐎𝐍 𝐁𝐀𝐁𝐘 🏦",
    category: "bank",
    author: "𝐌𝐝 𝐌𝐨𝐣𝐚𝐝𝐝𝐞𝐝 𝐇𝐨𝐬𝐬𝐚𝐢𝐧",
    countDown: 3
  },

  onStart: async function({ args, message, event, api, usersData }) {
    const userID = event.senderID;
    const userName = await usersData.getName(userID);
    
    // Fancy reply function with new style
    const reply = text => message.reply(
`🎀
> ${fancy(userName)}

${text}`
    );

    // Fetch User Data from DB
    let userData = await usersData.get(userID);
    if (!userData.data) userData.data = {};
    
    // Initialize bank data structure
    if (!userData.data.bankData) {
        userData.data.bankData = { 
            bank: 0, 
            lastInterest: Date.now(),
            loan: 0,
            loanTime: 0,
            transactionHistory: []
        };
    }

    let userBank = userData.data.bankData;
    let userMoney = userData.money || 0;

    const saveDB = async (id, bankObj, cash) => {
        await usersData.set(id, { 
            money: cash,
            data: { ...userData.data, bankData: bankObj } 
        });
    };

    // Auto interest check (daily)
    const checkInterest = async () => {
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        
        if (now - userBank.lastInterest >= oneDay && userBank.bank > 0) {
            const daysPassed = Math.floor((now - userBank.lastInterest) / oneDay);
            const interestRate = 0.05; // 5% daily interest
            const interest = userBank.bank * interestRate * daysPassed;
            
            userBank.bank += interest;
            userBank.lastInterest = userBank.lastInterest + (daysPassed * oneDay);
            
            userBank.transactionHistory.unshift({
                type: "interest",
                amount: interest,
                time: now,
                note: `فائدة ${daysPassed} يوم @ 5%`
            });
            
            await saveDB(userID, userBank, userMoney);
            return interest;
        }
        return 0;
    };

    // Auto loan interest check (hourly)
    const checkLoanInterest = async () => {
        if (userBank.loan <= 0) return 0;
        
        const now = Date.now();
        const oneHour = 60 * 60 * 1000;
        
        if (now - userBank.loanTime >= oneHour) {
            const hoursPassed = Math.floor((now - userBank.loanTime) / oneHour);
            const loanInterestRate = 0.02; // 2% hourly interest on loans
            const interest = userBank.loan * loanInterestRate * hoursPassed;
            
            userBank.loan += interest;
            userBank.loanTime = userBank.loanTime + (hoursPassed * oneHour);
            
            // Log the loan interest
            userBank.transactionHistory.unshift({
                type: "loan_interest",
                amount: interest,
                time: now,
                note: `فائدة القرض ${hoursPassed} ساعة @ 2%`
            });
            
            await saveDB(userID, userBank, userMoney);
            return interest;
        }
        return 0;
    };

    const command = args[0]?.toLowerCase();
    const amount = parseAmount(args[1]);

    // Check auto interests first
    await checkInterest();
    await checkLoanInterest();

    switch(command) {
      case "deposit":
      case "dep":
        if (isNaN(amount) || amount <= 0) return reply(fancy("❌ أدخل مبلغًا صحيحًا."));
        if (userMoney < amount) return reply(fancy("❌ ليس لديك نقد كافٍ."));
        
        userBank.bank += amount;
        
        userBank.transactionHistory.unshift({
            type: "deposit",
            amount: amount,
            time: Date.now(),
            note: "إيداع بنكي"
        });
        if (userBank.transactionHistory.length > 10) userBank.transactionHistory.pop();
        
        await saveDB(userID, userBank, userMoney - amount);
        
        return reply(
`• المودَع: ${fancy(formatMoney(amount))} 💰
• رصيد البنك: ${fancy(formatMoney(userBank.bank))} 💳
• النقد: ${fancy(formatMoney(userMoney - amount))} 💵`
        );

      case "withdraw":
      case "wd":
        if (isNaN(amount) || amount <= 0) return reply(fancy("❌ أدخل مبلغًا صحيحًا."));
        if (userBank.bank < amount) return reply(fancy("❌ رصيدك البنكي لا يكفي."));
        
        userBank.bank -= amount;
        
        userBank.transactionHistory.unshift({
            type: "withdraw",
            amount: amount,
            time: Date.now(),
            note: "سحب بنكي"
        });
        
        await saveDB(userID, userBank, userMoney + amount);
        
        return reply(
`• المسحوب: ${fancy(formatMoney(amount))} 💵
• رصيد البنك: ${fancy(formatMoney(userBank.bank))} 💳
• النقد: ${fancy(formatMoney(userMoney + amount))} 💰`
        );

      case "balance":
      case "bal":
        const total = userBank.bank + userMoney;
        let loanInfo = "";
        if (userBank.loan > 0) {
            loanInfo = `\n• القرض المستحق: ${fancy(formatMoney(userBank.loan))} ⚠️`;
        }
        
        return reply(
`• البنك: ${fancy(formatMoney(userBank.bank))} 💳
• النقد: ${fancy(formatMoney(userMoney))} 💵
• المجموع: ${fancy(formatMoney(total))} 💰${loanInfo}`
        );

      case "interest":
        const now = Date.now();
        const diff = (now - userBank.lastInterest) / 1000;
        
        if (diff < 86400) {
          const hours = Math.floor((86400 - diff) / 3600);
          const minutes = Math.floor(((86400 - diff) % 3600) / 60);
          
          if (userBank.bank === 0) {
            return reply(fancy("❌ تحتاج إلى مال في البنك أولًا."));
          }
          
          const potentialInterest = userBank.bank * 0.05;
          
          return reply(
`⏰ الفائدة القادمة بعد: ${fancy(hours)} ساعة ${fancy(minutes)} دقيقة
💰 البنك حاليًا: ${fancy(formatMoney(userBank.bank))}
💸 الفائدة المتوقعة: ${fancy(formatMoney(potentialInterest))} @ 5%`
          );
        }
        
        const interest = userBank.bank * 0.05;
        userBank.bank += interest;
        userBank.lastInterest = now;
        
        userBank.transactionHistory.unshift({
            type: "interest",
            amount: interest,
            time: now,
            note: "الفائدة اليومية @ 5%"
        });
        
        await saveDB(userID, userBank, userMoney);
        
        return reply(
`💸 الفائدة المكتسبة: ${fancy(formatMoney(interest))}
💰 الرصيد الجديد: ${fancy(formatMoney(userBank.bank))}
✨ ارجع غدًا للمزيد!`
        );

      case "loan":
        // Check current loan status
        if (!args[1] || args[1] === "status") {
            if (userBank.loan <= 0) {
                return reply(
`💰 حالة القرض: لا يوجد قرض
🏦 أقصى قرض: 10 ملايين
💰 رصيدك: ${fancy(formatMoney(userBank.bank))}
💵 النقد المتاح: ${fancy(formatMoney(userMoney))}

اكتب: بنك قرض <المبلغ> للاقتراض`
                );
            }
            
            // Calculate total with interest
            const totalDue = userBank.loan;
            const interestAmount = totalDue - parseAmount(args[1] ? args[1] : "0");
            
            return reply(
`💰 القرض الحالي: ${fancy(formatMoney(userBank.loan))}
⚠️ الفائدة: 2% كل ساعة
💸 المستحق: ${fancy(formatMoney(userBank.loan))}
✅ للسداد: بنك قرض سداد <المبلغ>`
            );
        }
        
        if (args[1] === "pay") {
            const payAmount = parseAmount(args[2]);
            if (isNaN(payAmount) || payAmount <= 0) return reply(fancy("❌ أدخل مبلغًا صحيحًا."));
            if (userBank.loan <= 0) return reply(fancy("✅ ليس عليك أي قرض!"));
            if (payAmount > userBank.loan) return reply(fancy("❌ أنت تدفع أكثر مما عليك."));
            if (userMoney < payAmount) return reply(fancy("❌ النقد لا يكفي."));
            
            userBank.loan -= payAmount;
            
            // Log payment
            userBank.transactionHistory.unshift({
                type: "loan_payment",
                amount: payAmount,
                time: Date.now(),
                note: "سداد قرض"
            });
            
            await saveDB(userID, userBank, userMoney - payAmount);
            
            if (userBank.loan <= 0) {
                return reply(
`✅ تم سداد القرض كاملًا! 🎉
💰 المدفوع: ${fancy(formatMoney(payAmount))}
💵 النقد المتبقي: ${fancy(formatMoney(userMoney - payAmount))}
✨ شكرًا لك!`
                );
            }
            
            return reply(
`✅ دفعة القرض: ${fancy(formatMoney(payAmount))}
💰 المتبقي: ${fancy(formatMoney(userBank.loan))}
⚠️ واصل السداد لتجنب الفائدة!`
            );
        }
        
        // New loan request
        if (isNaN(amount) || amount <= 0) return reply(fancy("❌ أدخل مبلغًا صحيحًا."));
        
        // Max loan 10M
        const MAX_LOAN = 10_000_000;
        if (amount > MAX_LOAN) {
            return reply(fancy(`❌ أقصى قرض هو 10 ملايين.`));
        }
        
        if (userBank.loan > 0) {
            return reply(fancy("❌ عليك قرض لم يُسدد بعد."));
        }
        
        // Add to bank balance instead of cash
        userBank.loan = amount;
        userBank.loanTime = Date.now();
        userBank.bank += amount; // Loan amount goes to bank balance
        
        userBank.transactionHistory.unshift({
            type: "loan_taken",
            amount: amount,
            time: Date.now(),
            note: "قرض جديد"
        });
        
        await saveDB(userID, userBank, userMoney);
        
        return reply(
`✅ تمت الموافقة على القرض: ${fancy(formatMoney(amount))}
💰 رصيد البنك الجديد: ${fancy(formatMoney(userBank.bank))}
⚠️ الفائدة: 2% كل ساعة
📅 سدد بسرعة!

للفحص: بنك قرض حالة
للسداد: بنك قرض سداد <المبلغ>`
        );

      case "history":
      case "log":
        if (!userBank.transactionHistory || userBank.transactionHistory.length === 0) {
            return reply(fancy("📊 لا يوجد سجل عمليات بعد."));
        }
        
        let historyText = "📊 آخر 10 عمليات:\n";
        historyText += "━━━━━━━━━━━━━━━\n";
        
        userBank.transactionHistory.slice(0, 10).forEach((t, i) => {
            const date = new Date(t.time).toLocaleTimeString("en-US", { timeZone: "Africa/Tunis" });
            let symbol = "📝";
            if (t.type === "deposit") symbol = "💛";
            else if (t.type === "withdraw") symbol = "💵";
            else if (t.type === "interest") symbol = "💎";
            else if (t.type === "loan_taken") symbol = "💰";
            else if (t.type === "loan_payment") symbol = "✅";
            else if (t.type === "loan_interest") symbol = "⚠️";
            else if (t.type === "transfer_out") symbol = "📤";
            else if (t.type === "transfer_in") symbol = "📥";
            
            historyText += `${symbol} ${fancy(t.type)}: ${fancy(formatMoney(t.amount))} [${fancy(date)}]\n`;
            if (t.note) historyText += `   📝 ${fancy(t.note)}\n`;
        });
        
        return reply(historyText);

      case "transfer":
        let recipientID = event.messageReply ? event.messageReply.senderID : (event.mentions ? Object.keys(event.mentions)[0] : args[2]);
        if (!recipientID || isNaN(amount) || amount <= 0) return reply(fancy("❌ الاستخدام: بنك تحويل <المبلغ> @منشن"));
        if (recipientID === userID) return reply(fancy("❌ لا يمكنك التحويل لنفسك."));
        if (userBank.bank < amount) return reply(fancy("❌ رصيد البنك لا يكفي."));

        let targetData = await usersData.get(recipientID);
        if (!targetData.data) targetData.data = {};
        if (!targetData.data.bankData) targetData.data.bankData = { bank: 0, lastInterest: Date.now(), loan: 0, transactionHistory: [] };
        
        const recipientName = await usersData.getName(recipientID);
        
        userBank.bank -= amount;
        targetData.data.bankData.bank += amount;
        
        // Log transactions for both
        userBank.transactionHistory.unshift({
            type: "transfer_out",
            amount: amount,
            time: Date.now(),
            note: `إلى: ${recipientName}`
        });
        
        targetData.data.bankData.transactionHistory.unshift({
            type: "transfer_in",
            amount: amount,
            time: Date.now(),
            note: `من: ${userName}`
        });

        await saveDB(userID, userBank, userMoney);
        await usersData.set(recipientID, { data: targetData.data });
        
        return reply(
`✅ تم تحويل: ${fancy(formatMoney(amount))}
👤 إلى: ${fancy(recipientName)}
💰 رصيدك البنكي: ${fancy(formatMoney(userBank.bank))}`
        );

      case "top":
      case "richlist":
        const allUsers = await usersData.getAll();
        const sorted = allUsers
            .filter(u => u.data && u.data.bankData && u.data.bankData.bank > 0)
            .sort((a, b) => b.data.bankData.bank - a.data.bankData.bank)
            .slice(0, 10);

        if (sorted.length === 0) {
            return reply(fancy("📊 لا يوجد أثرياء بعد."));
        }

        let leaderboard = "🏆 أغنى 10 🏆\n";
        leaderboard += "━━━━━━━━━━━━━━━\n";
        
        for (let i = 0; i < sorted.length; i++) {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "📌";
            leaderboard += `${medal} ${fancy(sorted[i].name || "𝐔𝐧𝐤𝐧𝐨𝐰𝐧")}\n`;
            leaderboard += `   💰 ${fancy(formatMoney(sorted[i].data.bankData.bank))}\n`;
        }
        
        // Add user's rank
        const userRank = allUsers.findIndex(u => u.userID === userID) + 1;
        if (userRank > 0 && userRank > 10) {
            leaderboard += `━━━━━━━━━━━━━━━\n📊 ترتيبك: #${fancy(userRank)}`;
        }
        
        return reply(leaderboard);

      default:
        return reply(
`الأوامر المتاحة:
━━━━━━━━━━━━━━━
💳 deposit <المبلغ> : إيداع
💵 withdraw <المبلغ> : سحب
📊 balance / bal : الرصيد
💎 interest : الفائدة اليومية
💰 loan <المبلغ> : قرض (الأقصى 10M)
💸 loan pay <المبلغ> : سداد القرض
📜 history / log : سجل العمليات
👥 transfer <المبلغ> @tag : تحويل
🏆 top / richlist : أغنى المستخدمين

✨ مثال: bank loan 5M`
        );
    }
  }
};