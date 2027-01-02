const quotes = [
 {
 anime: "Naruto",
 character: "ناروتو أوزوماكي",
 quote: "لن أهرب ولن أتراجع عن كلمتي أبدًا! هذا هو طريقي كنينجا!"
 },
 {
 anime: "ون بيس",
 character: "Monkey D. Luffy",
 quote: "لا أريد أن أسيطر على شيء، أكثر الناس حرية في هذا المحيط هو ملك القراصنة!"
 },
 {
 anime: "هجوم العمالقة",
 character: "ليفاي أكرمان",
 quote: "تخلَّ عن أحلامك ومت."
 },
 {
 anime: "مذكرة الموت",
 character: "L",
 quote: "أنا العدالة!"
 },
 {
 anime: "قاتل الشياطين",
 character: "تانجيرو كامادو",
 quote: "شد على أسنانك وانظر للأمام!"
 },
 {
 anime: "جوجوتسو كايسن",
 character: "غوجو ساتورو",
 quote: "بين السماء والأرض، أنا وحدي المبجل."
 },
 {
 anime: "منتقمو طوكيو",
 character: "Mikey",
 quote: "إن كنت ضعيفًا، فكن أقوى!"
 },
 {
 anime: "رجل المنشار",
 character: "Denji",
 quote: "I want to touch some boobs before I die!"
 },
 {
 anime: "Hunter x Hunter",
 character: "Hisoka",
 quote: "لست شريرًا، أنا مجنون قليلًا فقط."
 },
 {
 anime: "Bleach",
 character: "إيتشيغو كوروساكي",
 quote: "لا يهمني المستقبل، سأحمي ما أمامي الآن!"
 },
 {
 anime: "الخيميائي المعدني",
 character: "روي موستانغ",
 quote: "الدرس بلا ألم لا معنى له."
 },
 {
 anime: "أكاديمية بطلي",
 character: "أول مايت",
 quote: "كل شيء بخير الآن، لماذا؟ لأنني هنا!"
 },
 {
 anime: "دراغون بول زد",
 character: "Vegeta",
 quote: "القوة تأتي استجابة للحاجة لا للرغبة."
 },
 {
 anime: "كود غياس",
 character: "Lelouch",
 quote: "لا يحق القتل إلا لمن هو مستعد أن يُقتل."
 },
 {
 anime: "Steins;Gate",
 character: "أوكابي رينتارو",
 quote: "المنظمة تراقبنا!"
 },
 {
 anime: "إيفانجيليون",
 character: "شينجي إيكاري",
 quote: "يجب ألا أهرب."
 },
 {
 anime: "كاوبوي بيبوب",
 character: "سبايك سبيغل",
 quote: "ما يحدث يحدث."
 },
 {
 anime: "ملحمة فينلاند",
 character: "Thorfinn",
 quote: "ليس لي أعداء."
 },
 {
 anime: "البرسيم الأسود",
 character: "Asta",
 quote: "لم أنتهِ بعد!"
 },
 {
 anime: "هايكيو!!",
 character: "هيناتا شويو",
 quote: "الموهبة شيء تجعله يزهر!"
 },
 {
 anime: "كاغويا ساما: الحب حرب",
 character: "كاغويا شينوميا",
 quote: "يا للطافة."
 },
 {
 anime: "Re:Zero",
 character: "سوبارو ناتسكي",
 quote: "أنا أحب إيميليا."
 },
 {
 anime: "سورد آرت أونلاين",
 character: "Kirito",
 quote: "هذا عالمي."
 },
 {
 anime: "فيري تيل",
 character: "ناتسو دراغنيل",
 quote: "لا نموت من أجل أصدقائنا، بل نعيش لأجلهم!"
 },
 {
 anime: "التوائم الخمسة",
 character: "ناكانو إيتسكي",
 quote: "لن أسامحك أبدًا!"
 },
 {
 anime: "دكتور ستون",
 character: "سينكو إيشيغامي",
 quote: "تحمّسوا!"
 },
 {
 anime: "موب سايكو 100",
 character: "Mob",
 quote: "لست مميزًا."
 },
 {
 anime: "ون بنش مان",
 character: "Saitama",
 quote: "أنا بطل للتسلية فقط."
 },
 {
 anime: "مغامرات جوجو العجيبة",
 character: "ديو براندو",
 quote: "WRYYYYYY!"
 },
 {
 anime: "Konosuba",
 character: "كازوما ساتو",
 quote: "هذا الأسوأ!"
 },
 {
 anime: "Overlord",
 character: "آينز أول غاون",
 quote: "كما هو متوقع من آينز ساما!"
 },
 {
 anime: "لا لعبة لا حياة",
 character: "Sora",
 quote: "الفراغ لا يخسر أبدًا!"
 },
 {
 anime: "صعود بطل الدرع",
 character: "ناوفومي إيواتاني",
 quote: "أكره هذا العالم."
 },
 {
 anime: "ذلك الوقت الذي تجسدت فيه كسلايم",
 character: "ريمورو تيمبست",
 quote: "لست سلايمًا شريرًا!"
 },
 {
 anime: "أرض الميعاد",
 character: "Emma",
 quote: "سنهرب معًا!"
 },
 {
 anime: "Dororo",
 character: "Hyakkimaru",
 quote: "أعيدوا لي جسدي!"
 },
 {
 anime: "ديفلمان",
 character: "أكيرا فودو",
 quote: "البشر هم الشياطين الحقيقيون!"
 },
 {
 anime: "Berserk",
 character: "Guts",
 quote: "سأواصل الكفاح حتى أموت!"
 },
 {
 anime: "هيلسينغ",
 character: "Alucard",
 quote: "جئت لأمتص دمك!"
 },
 {
 anime: "Parasyte",
 character: "شينيتشي إيزومي",
 quote: "البشر هم الطفيليات الحقيقية."
 },
 {
 anime: "Psycho-Pass",
 character: "شينيا كوغامي",
 quote: "ستنتصر العدالة!"
 },
 {
 anime: "شبح في الصدفة",
 character: "موتوكو كوساناغي",
 quote: "I'm a cyborg."
 },
 {
 anime: "Akira",
 character: "تيتسو شيما",
 quote: "أنا تيتسو!"
 },
 {
 anime: "إيفانجيليون",
 character: "ري أيانامي",
 quote: "أنا لست دمية."
 },
 {
 anime: "Clannad",
 character: "تومويا أوكازاكي",
 quote: "أكره هذه المدينة."
 },
 {
 anime: "آنجل بيتس!",
 character: "Otonashi",
 quote: "يجب أن أجد معنى حياتي."
 },
 {
 anime: "Anohana",
 character: "Menma",
 quote: "I'm here!"
 },
 {
 anime: "كذبتك في أبريل",
 character: "كاوري ميازونو",
 quote: "أريد أن أتألق!"
 },
 {
 anime: "فيوليت إيفرغاردن",
 character: "فيوليت إيفرغاردن",
 quote: "ماذا تعني «أحبك»؟"
 },
 {
 anime: "صوت صامت",
 character: "شويا إيشيدا",
 quote: "أريد أن أعيش كما ينبغي."
 },
 {
 anime: "طقس معك",
 character: "هوداكا موريشيما",
 quote: "أريد أن أرى الشمس!"
 },
 {
 anime: "اسمك",
 character: "تاكي تاتشيبانا",
 quote: "أشعر أنني أبحث دائمًا عن شخص ما."
 },
 {
 anime: "المخطوفة",
 character: "تشيهيرو أوغينو",
 quote: "يجب أن أنقذ والديّ!"
 },
 {
 anime: "قلعة هاول المتحركة",
 character: "Howl",
 quote: "لا معنى للحياة إن لم أكن جميلًا."
 },
 {
 anime: "الأميرة مونونوكي",
 character: "San",
 quote: "أنا لست بشرية!"
 },
 {
 anime: "قبر اليراعات",
 character: "Seita",
 quote: "سأحمي أختي!"
 },
 {
 anime: "بيرفكت بلو",
 character: "ميما كيريغوي",
 quote: "من أنا؟"
 },
 {
 anime: "Paprika",
 character: "Paprika",
 quote: "الأحلام تتحقق!"
 }
];

const designs = [
 (a, c, q) => `🌸 اقتباس أنمي 🌸\n\n"${q}"\n\n—— ${c} (${a})`,
 (a, c, q) => `✧･ﾟ: *✧･ﾟ:* *:･ﾟ✧*:･ﾟ✧\n\n"${q}"\n\n~ ${c} | ${a} ✧･ﾟ: *✧･ﾟ:*`,
 (a, c, q) => `『 ${a} 』\n\n"${q}"\n\n- ${c}`,
 (a, c, q) => `╔═══ ∘◦ ✾ ◦∘ ═══╗\n\n "${q}"\n\n╚═══ ∘◦ ❂ ◦∘ ═══╝\n\n — ${c} (${a})`,
 (a, c, q) => `♡₊˚ 🎀 ⋅ ༉‧₊˚.\n"${q}"\n⋅ ༉‧₊˚. 🎀 ˚₊♡\n\n— ${c}・❥・${a}`,
 (a, c, q) => `┌─── ∘◦ ❁ ◦∘ ───┐\n\n ✎ "${q}"\n\n└─── ∘◦ ❀ ◦∘ ───┘\n\n ✧ ${c} » ${a} ✧`,
 (a, c, q) => `⋆⋅☆⋅⋆ ⋆⋅☆⋅⋆ ⋆⋅☆⋅⋆\n\n"${q}"\n\n⋆⋅☆⋅⋆ ${c} ⋅☆⋅ ${a} ⋆⋅☆⋅⋆`,
 (a, c, q) => `▁ ▂ ▄ ▅ ▆ ▇ █\n\n ✦ "${q}" ✦\n\n█ ▇ ▆ ▅ ▄ ▂ ▁\n\n — ${c} [${a}]`,
 (a, c, q) => `◤━━━━━━━━━━━━◥\n\n ✧ ${q} ✧\n\n◣━━━━━━━━━━━━◢\n\n ${c} ≛ ${a}`,
 (a, c, q) => `╭────────────╮\n\n ❝ ${q} ❞\n\n╰────────────╯\n\n ↳ ${c}, ${a}`
];

module.exports = {
 config: {
 name: "animequote",
 aliases: ['animeq', 'aq', 'quote'],
 author: "Chitron Bhattacharjee",
 version: "3.0",
 shortDescription: "Get aesthetic anime quotes",
 longDescription: "Get 59+ popular anime quotes with 10+ random stylish designs",
 category: "information",
 guide: { en: "Just type {pn}" }
 },

 onStart: async function ({ message }) {
 try {
 const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
 const randomDesign = designs[Math.floor(Math.random() * designs.length)];
 
 const formatted = randomDesign(
 randomQuote.anime,
 randomQuote.character,
 randomQuote.quote
 );

 return message.reply(formatted);
 } catch (error) {
 console.error(error);
 return message.reply("🌸 حدث خطأ أثناء جلب الاقتباس!");
 }
 }
};
