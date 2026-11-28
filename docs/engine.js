/* engine.js — core monetization-plan logic. Runs in the browser and under node.
 * No external calls, no paid API. Deterministic rules + templates.
 * Optional LLM polish: see llm-hook.js (off by default, not required).
 */
(function (root) {
  "use strict";
  var MD = (typeof module !== "undefined" && module.exports) ? require("./market-data.js") : root.MARKET_DATA;

  var PATH_META = {
    sponsorships:     { ar: "إعلانات مموّلة (بوستات/ريلز مدفوعة)", en: "Brand sponsorships", effort: "medium", weeks: 3 },
    ugc:              { ar: "محتوى UGC للبراندات (من غير ما تحتاج جمهور)", en: "UGC for brands", effort: "low", weeks: 1 },
    affiliate:        { ar: "أفلييت / تسويق بالعمولة", en: "Affiliate marketing", effort: "low", weeks: 2 },
    digital_products: { ar: "منتجات رقمية (تمبلتس / بريسيتس / غايد)", en: "Digital products", effort: "medium", weeks: 3 },
    services:         { ar: "خدمات واستشارات مدفوعة", en: "Paid services & consulting", effort: "low", weeks: 1 },
    youtube_ads:      { ar: "أرباح إعلانات يوتيوب", en: "YouTube AdSense", effort: "high", weeks: 8 },
    courses:          { ar: "كورس أو ورشة أونلاين", en: "Online course / workshop", effort: "high", weeks: 6 },
    live_gifts:       { ar: "هدايا اللايف (تيك توك لايف)", en: "TikTok LIVE gifts", effort: "low", weeks: 1 }
  };

  function tierFor(n) {
    for (var i = 0; i < MD.tiers.length; i++) {
      if (n >= MD.tiers[i][1] && n < MD.tiers[i][2]) return MD.tiers[i][0];
    }
    return n < 1000 ? "starter" : "mega";
  }
  function fmt(n, cur) {
    return Math.round(n).toLocaleString("en-US") + " " + cur;
  }
  function egpRange(range, mult) {
    var m = mult || [1, 1];
    return [range[0] * m[0], range[1] * m[1]];
  }
  function nicheFit(niche, path) {
    var row = MD.nicheFit[niche];
    return (row && row[path] != null) ? row[path] : 1.0;
  }
  function totalFollowers(p) {
    var t = 0, k;
    for (k in p.platforms) t += Number(p.platforms[k]) || 0;
    return t;
  }
  function bestPlatform(p) {
    var best = null, n = 0, k;
    for (k in p.platforms) {
      if ((Number(p.platforms[k]) || 0) > n) { n = Number(p.platforms[k]); best = k; }
    }
    return { name: best, followers: n };
  }
  function marketMult(profile) {
    if (profile.market === "GULF") return MD.gulfSponsorMultiplier;
    if (profile.market === "MIXED") {
      var g = profile.gulfShare || 0.3;
      return [1 + (MD.gulfSponsorMultiplier[0] - 1) * g, 1 + (MD.gulfSponsorMultiplier[1] - 1) * g];
    }
    return [1, 1];
  }

  function buildPaths(profile) {
    var paths = [];
    var bp = bestPlatform(profile);
    var mult = marketMult(profile);
    var isGulf = profile.market === "GULF";
    var total = totalFollowers(profile);

    // 1. Sponsorships — needs >= 3k on the best platform.
    if (bp.followers >= 3000) {
      var tier = tierFor(bp.followers);
      var rate = MD.sponsoredPostEGP[bp.name][tier];
      var ranged = egpRange(rate, mult);
      var dealsPerMonth = [1, Math.max(2, Math.round(profile.postsPerWeek * 0.5))];
      var low = ranged[0] * dealsPerMonth[0], high = ranged[1] * dealsPerMonth[1];
      paths.push({
        id: "sponsorships",
        monthly: [low, high], currency: "EGP",
        fit: nicheFit(profile.niche, "sponsorships") * Math.min(1.5, bp.followers / 20000 + 0.4),
        requirements: [
          "ميديا كيت فيه أرقامك وديموجرافيا الجمهور (صفحة واحدة تكفي)",
          "ريت كارد واضح: سعر الريلز / البوست / الاستوري",
          "ليستة 20-30 براند في نيتشك + إيميل/واتساب مسؤول التسويق"
        ],
        math: [
          "أكبر منصة: " + bp.name + " (" + bp.followers.toLocaleString("en-US") + " متابع — شريحة " + tier + ")",
          "سعر البوست المموّل التقريبي: " + fmt(ranged[0], "EGP") + " - " + fmt(ranged[1], "EGP") + (mult[0] > 1 ? " (بعد معامل الخليج)" : " (سوق مصري)"),
          "لو قفلت " + dealsPerMonth[0] + "-" + dealsPerMonth[1] + " إعلان في الشهر ← " + fmt(low, "EGP") + " - " + fmt(high, "EGP")
        ]
      });
    }

    // 2. UGC — always eligible.
    var ugcRange = isGulf ? null : egpRange(MD.ugcVideoEGP, profile.market === "MIXED" ? [1, mult[1] * 0.6] : [1, 1]);
    var videos = [2, 6];
    var ugcLow, ugcHigh, ugcCur, ugcMath;
    if (isGulf) {
      ugcLow = MD.ugcVideoUSDGulf[0] * videos[0]; ugcHigh = MD.ugcVideoUSDGulf[1] * videos[1]; ugcCur = "USD";
      ugcMath = "سعر الفيديو التقريبي: $" + MD.ugcVideoUSDGulf[0] + " - $" + MD.ugcVideoUSDGulf[1] + " للبراند الخليجي";
    } else {
      ugcLow = ugcRange[0] * videos[0]; ugcHigh = ugcRange[1] * videos[1]; ugcCur = "EGP";
      ugcMath = "سعر الفيديو التقريبي: " + fmt(ugcRange[0], "EGP") + " - " + fmt(ugcRange[1], "EGP");
    }
    paths.push({
      id: "ugc",
      monthly: [ugcLow, ugcHigh], currency: ugcCur,
      fit: nicheFit(profile.niche, "ugc") * (profile.formats.indexOf("reels") >= 0 || profile.formats.indexOf("video") >= 0 ? 1.2 : 0.8),
      requirements: [
        "بورتفوليو 3-5 فيديوهات سامبل (ممكن تصوّرهم من غير عميل)",
        "حساب على منصات فريلانس أو التواصل المباشر مع وكالات",
        "عرض واضح: X فيديو + حقوق استخدام Y شهر"
      ],
      math: [
        ugcMath,
        "مش محتاج متابعين خالص — البراند بيشتري المحتوى مش الوصول",
        videos[0] + "-" + videos[1] + " فيديو في الشهر ← " + fmt(ugcLow, ugcCur) + " - " + fmt(ugcHigh, ugcCur)
      ]
    });

    // 3. Affiliate — always eligible, scales with total audience.
    var a = MD.affiliate;
    var reach = total * a.monthlyReachRate;
    var buyers = [reach * a.ctr * a.conversion * 0.7, reach * a.ctr * a.conversion * 1.3];
    var comm = isGulf ? a.commissionUSDGulf : a.commissionEGP;
    var aCur = isGulf ? "USD" : "EGP";
    if (total >= 2000) {
      paths.push({
        id: "affiliate",
        monthly: [buyers[0] * comm[0], buyers[1] * comm[1]], currency: aCur,
        fit: nicheFit(profile.niche, "affiliate") * 0.9,
        requirements: [
          "حساب في برنامج أفلييت مناسب (أمازون / نون / برامج خليجية)",
          "لينك تراكينج واحد في البايو + لينكات تحت المحتوى",
          "محتوى ريفيو/مقارنات حقيقي مش إعلان مباشر"
        ],
        math: [
          "وصول شهري مفترض: " + Math.round(reach).toLocaleString("en-US") + " شخص من جمهورك",
          "نقرات ← مبيعات: حوالي " + Math.round(buyers[0]) + " - " + Math.round(buyers[1]) + " عملية شراء",
          "عمولة متوسطة " + comm[0] + " - " + comm[1] + " " + aCur + " للعملية"
        ]
      });
    }

    // 4. Digital products — needs >= 5k total and a teachable niche.
    if (total >= 5000) {
      var d = MD.digitalProduct;
      var dLow = total * d.buyerRate[0] * d.priceEGP[0];
      var dHigh = total * d.buyerRate[1] * d.priceEGP[1];
      if (isGulf) { dLow /= MD.usdToEgp / 1; dHigh /= MD.usdToEgp / 1; }
      paths.push({
        id: "digital_products",
        monthly: [dLow, dHigh], currency: isGulf ? "USD" : "EGP",
        fit: nicheFit(profile.niche, "digital_products") * 0.95,
        requirements: [
          "منتج واحد بسيط يحل مشكلة محددة لجمهورك (تمبلت / جدول / غايد PDF)",
          "صفحة بيع بسيطة (Gumroad / Payhip / لينك دفع مباشر)",
          "3-5 بوستات بتشرح المشكلة قبل ما تبيع الحل"
        ],
        math: [
          "سعر مقترح: " + fmt(isGulf ? d.priceEGP[0] / MD.usdToEgp : d.priceEGP[0], isGulf ? "USD" : "EGP") + " - " + fmt(isGulf ? d.priceEGP[1] / MD.usdToEgp : d.priceEGP[1], isGulf ? "USD" : "EGP") + " للمنتج",
          "لو 0.1%-0.5% بس من جمهورك اشتروا في أول شهر ← " + Math.round(total * d.buyerRate[0]) + " - " + Math.round(total * d.buyerRate[1]) + " مشتري",
          "← " + fmt(dLow, isGulf ? "USD" : "EGP") + " - " + fmt(dHigh, isGulf ? "USD" : "EGP")
        ]
      });
    }

    // 5. Services — always eligible, fastest cash for skilled creators.
    var s = MD.services;
    var hours = [4, 12];
    var sLow, sHigh, sCur;
    if (isGulf) { sLow = s.hourUSDGulf[0] * hours[0]; sHigh = s.hourUSDGulf[1] * hours[1]; sCur = "USD"; }
    else { sLow = s.hourEGP[0] * hours[0]; sHigh = s.hourEGP[1] * hours[1]; sCur = "EGP"; }
    paths.push({
      id: "services",
      monthly: [sLow, sHigh], currency: sCur,
      fit: nicheFit(profile.niche, "services"),
      requirements: [
        "عرض واحد محدد: سيشن استشارة / مراجعة حساب / إدارة محتوى",
        "بايو فيه \"للحجز: ...\" ولاندنج بسيطة أو فورم",
        "أول 2-3 عملاء بسعر تأسيسي مقابل تقييم وشهادة"
      ],
      math: [
        "سعر الساعة التقريبي: " + (isGulf ? "$" + s.hourUSDGulf[0] + " - $" + s.hourUSDGulf[1] : fmt(s.hourEGP[0], "EGP") + " - " + fmt(s.hourEGP[1], "EGP")),
        hours[0] + "-" + hours[1] + " ساعة مدفوعة في الشهر ← " + fmt(sLow, sCur) + " - " + fmt(sHigh, sCur),
        "أسرع مسار يجيب فلوس — بيبيع وقتك ومهارتك مش وصولك"
      ]
    });

    // 6. YouTube ads — gated by YPP thresholds.
    var yt = Number(profile.platforms.youtube) || 0;
    if (yt > 0) {
      var eligible = yt >= MD.youtubePartner.subs;
      var cpm = MD.youtubeCPMUSD[profile.market] || MD.youtubeCPMUSD.MIXED;
      var monthlyViews = yt * 2; // heuristic: 2 views per sub per month for an active channel
      var yLow = monthlyViews / 1000 * cpm[0], yHigh = monthlyViews / 1000 * cpm[1];
      paths.push({
        id: "youtube_ads",
        monthly: eligible ? [yLow, yHigh] : [0, 0], currency: "USD",
        gated: !eligible,
        fit: nicheFit(profile.niche, "youtube_ads") * (eligible ? 1 : 0.3),
        requirements: eligible ? [
          "تفعيل الربح من YouTube Studio",
          "فيديوهات 8 دقائق+ عشان إعلانات الميد رول",
          "محتوى evergreen بييجيله مشاهدات بعد النشر"
        ] : [
          "لسه محتاج " + (MD.youtubePartner.subs - yt).toLocaleString("en-US") + " مشترك + 4000 ساعة مشاهدة عشان تفعّل الربح",
          "ركّز على فيديوهات طويلة نسبيًا بتجيب watch time",
          "اعتبره هدف 3-6 شهور مش مصدر دخل فوري"
        ],
        math: eligible ? [
          "تنبيه: الحساب ده بيفترض إنك محقق شرط الـ 4000 ساعة مشاهدة (أو شرط الشورتس) — اتأكد من YouTube Studio",
          "مشاهدات شهرية مفترضة: ~" + Math.round(monthlyViews).toLocaleString("en-US"),
          "CPM لسوقك: $" + cpm[0] + " - $" + cpm[1],
          "← $" + Math.round(yLow) + " - $" + Math.round(yHigh) + " في الشهر"
        ] : [
          "القناة تحت حد برنامج الشركاء (" + MD.youtubePartner.subs + " مشترك)",
          "لما توصل: CPM متوقع $" + cpm[0] + " - $" + cpm[1] + " لجمهورك"
        ]
      });
    }

    // 7. Courses — needs >= 10k engaged.
    if (total >= 10000) {
      var c = MD.course;
      var buyersC = [total * c.buyerRate[0], total * c.buyerRate[1]];
      var price = isGulf ? c.priceUSDGulf : c.priceEGP;
      var cCur = isGulf ? "USD" : "EGP";
      paths.push({
        id: "courses",
        monthly: [buyersC[0] * price[0] / 2, buyersC[1] * price[1] / 2], currency: cCur, // launched every ~2 months
        fit: nicheFit(profile.niche, "courses") * 0.9,
        requirements: [
          "موضوع واحد جمهورك بيسألك فيه كتير",
          "كورس قصير مسجل (2-4 ساعات) أو ورشة لايف",
          "إطلاق أول لجمهورك بس بسعر خاص مقابل تقييمات من العملاء الأوائل"
        ],
        math: [
          "سعر مقترح: " + (cCur === "USD" ? "$" + price[0] + " - $" + price[1] : fmt(price[0], cCur) + " - " + fmt(price[1], cCur)),
          "0.05%-0.2% من الجمهور يشتروا ← " + Math.round(buyersC[0]) + " - " + Math.round(buyersC[1]) + " مشتري للإطلاقة",
          "مقسّم على شهرين (دورة إطلاق) ← " + fmt(buyersC[0] * price[0] / 2, cCur) + " - " + fmt(buyersC[1] * price[1] / 2, cCur)
        ]
      });
    }

    // 8. TikTok LIVE gifts — needs 1k on TikTok.
    var tt = Number(profile.platforms.tiktok) || 0;
    if (tt >= MD.tiktokLiveGifts.followers) {
      var gLow = tt * 0.0005 * 2, gHigh = tt * 0.002 * 5; // very rough: gifters x avg gift value in USD
      paths.push({
        id: "live_gifts",
        monthly: [gLow, gHigh], currency: "USD",
        fit: nicheFit(profile.niche, "live_gifts") * (profile.formats.indexOf("live") >= 0 ? 1.3 : 0.7),
        requirements: [
          "لايف ثابت 2-3 مرات أسبوعيًا في ميعاد معلن",
          "فورمات لايف تفاعلي: أسئلة، تحديات، شروحات مباشرة",
          "شكر المهديين بالاسم — بيزوّد الإهداء"
        ],
        math: [
          "تقدير تقريبي جدًا: " + Math.round(gLow) + " - " + Math.round(gHigh) + " دولار في الشهر",
          "بيشتغل أحسن مع جمهور بيتفاعل في الكومنتات أصلًا"
        ]
      });
    }

    return paths;
  }

  function scorePath(path) {
    var effortW = { low: 1.0, medium: 0.8, high: 0.6 }[PATH_META[path.id].effort];
    var rev = Math.log10(path.monthly[1] + 10);
    var cashW = 1 / PATH_META[path.id].weeks;
    return path.fit * (0.6 * rev + 0.4 * cashW * 4) * effortW;
  }

  function buildThirtyDayPlan(profile, topPaths, startDate) {
    var weeks = [[], [], [], []];
    var ids = topPaths.map(function (p) { return p.id; });
    function d(offset) {
      var dt = new Date(startDate.getTime() + offset * 86400000);
      return dt.toISOString().slice(0, 10);
    }
    // Week 1: foundations
    weeks[0].push({ stream: "أساسيات", action: "اعمل ميديا كيت من صفحة واحدة: أرقامك، نيتشك، جمهورك، أسعارك المبدئية", day: d(2) });
    weeks[0].push({ stream: "أساسيات", action: "حدد عرضك التجاري في سطر واحد: أنا بساعد [مين] يحقق [إيه] عن طريق [إيه]", day: d(1) });
    if (ids.indexOf("ugc") >= 0) weeks[0].push({ stream: "UGC", action: "صوّر 3 فيديوهات سامبل لمنتجات موجودة في بيتك — دي بورتفوليوك", day: d(6) });
    if (ids.indexOf("services") >= 0) weeks[0].push({ stream: "خدمات", action: "اكتب عرض الخدمة (سيشن/مراجعة) وانشره في البايو والبوستات المثبتة", day: d(4) });
    // Week 2: outreach & setup
    if (ids.indexOf("sponsorships") >= 0) weeks[1].push({ stream: "إعلانات", action: "جهز ليستة 20 براند في نيتشك وابعت لأول 10 رسالة تقديم + الميديا كيت", day: d(10) });
    if (ids.indexOf("ugc") >= 0) weeks[1].push({ stream: "UGC", action: "سجّل على منصتين فريلانس وابعت عروض UGC لـ 10 براندات/وكالات", day: d(11) });
    if (ids.indexOf("affiliate") >= 0) weeks[1].push({ stream: "أفلييت", action: "سجّل في برنامج أفلييت مناسب وحط اللينك في البايو + أول محتوى ريفيو", day: d(12) });
    if (ids.indexOf("digital_products") >= 0) weeks[1].push({ stream: "منتج رقمي", action: "حدد فكرة المنتج من أكتر سؤال بيتكرر في الدي إم/الكومنتات", day: d(9) });
    // Week 3: first money moves
    if (ids.indexOf("sponsorships") >= 0) weeks[2].push({ stream: "إعلانات", action: "تابع الردود وتفاوض على أول إعلان مدفوع — متنزلش عن ريتك الأدنى", day: d(18) });
    if (ids.indexOf("ugc") >= 0) weeks[2].push({ stream: "UGC", action: "سلّم أول فيديو UGC مدفوع واطلب تقييم مكتوب من العميل", day: d(19) });
    if (ids.indexOf("digital_products") >= 0) weeks[2].push({ stream: "منتج رقمي", action: "اصنع النسخة الأولى من المنتج وانزل 3 بوستات تشويق", day: d(20) });
    if (ids.indexOf("courses") >= 0) weeks[2].push({ stream: "كورس", action: "اعمل استبيان لجمهورك: إيه الموضوع اللي تدفع فيه؟ وحدد عنوان الكورس", day: d(17) });
    // Week 4: review & double down
    weeks[3].push({ stream: "مراجعة", action: "راجع أرقام الشهر في ملف التراكر: إيه اللي اشتغل؟ إيه اللي متعطل؟", day: d(25) });
    weeks[3].push({ stream: "مراجعة", action: "ضاعف المسار اللي جاب أول فلوس واقطع اللي مالوش مردود", day: d(27) });
    if (ids.indexOf("digital_products") >= 0) weeks[3].push({ stream: "منتج رقمي", action: "إطلاق رسمي للمنتج بسعر خاص لمدة 72 ساعة", day: d(28) });
    if (ids.indexOf("sponsorships") >= 0) weeks[3].push({ stream: "إعلانات", action: "ابعت للي ردّوا وما اشتروش عرض \"باقة أول تعاون\" بخصم محدود", day: d(29) });
    return weeks;
  }

  function buildPlan(profile) {
    var paths = buildPaths(profile);
    paths.forEach(function (p) {
      p.meta = PATH_META[p.id];
      p.score = scorePath(p);
    });
    paths.sort(function (a, b) { return b.score - a.score; });
    var start = profile.startDate ? new Date(profile.startDate) : new Date();
    if (isNaN(start.getTime())) start = new Date();
    var top = paths.slice(0, 4);
    return {
      profile: profile,
      generatedAt: new Date().toISOString(),
      paths: paths,
      top: top,
      weeks: buildThirtyDayPlan(profile, top, start),
      fxNote: MD.fxNote,
      disclaimer: "الأرقام تقديرات إرشادية مبنية على متوسطات سوق مصر والخليج (قابلة للتعديل في market-data.js) — مش وعود بأرباح."
    };
  }

  var api = { buildPlan: buildPlan, tierFor: tierFor, totalFollowers: totalFollowers, bestPlatform: bestPlatform };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.MonetizeEngine = api; }
})(typeof self !== "undefined" ? self : this);
