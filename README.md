# مخطّط الربح من المحتوى (AI Monetization Planner)

**النسخة الشغالة أونلاين:** [markkirollos.github.io/ai-monetization-planner](https://markkirollos.github.io/ai-monetization-planner/) — نفس الأداة في المتصفح من غير تنزيل.


أداة بتحوّل بروفايل أي كريتور أو براند — النيتش، الجمهور، اللغة، المنصات، عدد المتابعين — لخطة ربح واضحة وقابلة للتنفيذ:

- **مسارات الربح الواقعية** للبروفايل ده (إعلانات مموّلة، UGC، أفلييت، منتجات رقمية، خدمات، يوتيوب أدسنس، كورسات، هدايا لايف) مرتبة حسب الملاءمة.
- **الحسبة بالأرقام:** تسعير تقريبي ودخل شهري متوقع لكل مسار، بمتوسطات سوق **مصر والخليج**.
- **خطة أول 30 يوم** بخطوات وتواريخ جاهزة.
- **ملف متابعة CSV** تفتحه في Excel أو Google Sheets وتكمل عليه.

شغالة **أوفلاين 100%**: مفيش سيرفر، مفيش حسابات، مفيش API مدفوع. بياناتك مبتسيبش جهازك.

![الأداة شغالة](screenshots/app.png)

## طريقة التشغيل (من غير أي برامج)

مش محتاج تسطب أي حاجة. الأداة ملف ويب بيفتح في المتصفح.

**الخطوة 1:** فك ضغط الفولدر وافتحه.

![الخطوة 1](guide/step1.png)

**الخطوة 2:** دبل كليك على `index.html`. (أو `start-windows.bat` لو ويندوز، `start-mac.command` لو ماك — نفس النتيجة.)

![الخطوة 2](guide/step2.png)

**الخطوة 3:** الأداة هتفتح في المتصفح. املا البيانات واضغط «ولّد الخطة» — أو اضغط «جرّب مثال جاهز» تشوف شغلها فورًا.

![الخطوة 3](guide/step3.png)

> مفيش أي أوامر ولا تيرمنال. لو ويندوز سألك عن فتح الملف، اختار المتصفح (Chrome / Edge / Firefox).

## بتطلع إيه؟

1. **صفحة خطة HTML** كاملة (تتنزل من زرار «نزّل الخطة»): ملخص البروفايل، مسارات الربح مرتبة، محتاج إيه عشان تبدأ كل مسار، والحسبة ورا كل رقم.
2. **tracker.csv**: كل خطوات الخطة + أهداف الدخل الشهرية، بأعمدة status و actual_amount تملاهم كل أسبوع.

مثال متولد فعليًا من الأداة موجود في [`demo-output/demo-plan.html`](demo-output/demo-plan.html) و [`demo-output/tracker.csv`](demo-output/tracker.csv) (مدخلاته في [`sample/sample-profile.json`](sample/sample-profile.json)).

![جزء من خطة متولدة](screenshots/demo.png)

## إزاي بتفكر؟

- قواعد ثابتة + تمبلتس، مفيهاش ذكاء اصطناعي إجباري. الأرقام جاية من متوسطات سوق تقريبية متجمعة في `market-data.js` — **عدّلها براحتك** لو عندك أرقام أدق لسوقك.
- كل مسار ليه شروط أهلية (مثلاً: يوتيوب أدسنس محتاج 1000 مشترك + 4000 ساعة مشاهدة)، ودرجة ملاءمة بتحسب من النيتش وحجم الجمهور ونوع المحتوى.
- ترتيب المسارات بيوازن بين حجم الدخل المتوقع، سرعة أول فلوس، ومجهود البداية.

### خطوة LLM اختيارية (مش مطلوبة)

عايز صياغة أشيك لأي قسم؟ `llm-hook.js` فيه hook موثق توصله بأي موديل عندك. الأداة شغالة بالكامل من غيره، ومفيش مفاتيح أو حسابات جاية مع الكود. **بصراحة:** الـ hook ده نقطة توصيل مش متوصلة بالمحرك حاليًا (الخطة بتتولد بالقواعد بس) — لو عايز تستخدمه لازم توصله بنفسك.

## حدود الأمانة

- الأرقام **تقديرات إرشادية** مش وعود بأرباح. السوق بيتحرك، والأسعار الحقيقية بتتحدد في التفاوض.
- مفيش جلب لبيانات حية (الأداة أوفلاين) — لو عايز أرقام أحدث، عدّل `market-data.js`.
- ده demo منتج شغال للاستخدام الشخصي، مش بديل عن استشارة مالية.

## للمطورين (اختياري)

إعادة توليد ملفات الديمو من السامبل: `node dev/generate-demo.js` — مش مطلوب لتشغيل الأداة نفسها.

## الرخصة

MIT — استخدم، عدّل، وانشر براحتك. انظر [LICENSE](LICENSE).

---

# AI Monetization Planner (English)

Turn a creator or brand profile — niche, audience, language, platforms, follower counts — into a concrete monetization plan:

- **Ranked, realistic revenue paths** for that profile (sponsorships, UGC, affiliate, digital products, services, YouTube AdSense, courses, live gifts), each with eligibility rules and what it needs to start.
- **Rough pricing and revenue math** per path, based on **Egypt & Gulf** market heuristics.
- **A 30-day first-move plan** with dated actions.
- **A CSV tracker** to keep using in Excel or Google Sheets.

**Fully offline:** no server, no accounts, no paid API. Your data never leaves your device.

## Run it (no setup)

1. Unzip the folder.
2. Double-click `index.html` (or `start-windows.bat` on Windows, `start-mac.command` on macOS).
3. Fill the form and hit «ولّد الخطة» (Generate), or click «جرّب مثال جاهز» to run the sample profile instantly.

No terminal, no installs — it is a plain web page.

See [`demo-output/demo-plan.html`](demo-output/demo-plan.html) for an actual generated plan (input: [`sample/sample-profile.json`](sample/sample-profile.json)).

## How it works

Fixed rules + templates, no mandatory AI. Every number comes from editable heuristics in `market-data.js` (reviewed Nov 2026). Each path has eligibility gates (e.g. YouTube Partner Program thresholds) and a fit score from niche, audience size and content formats. Ranking balances expected revenue, speed to first cash and startup effort.

An **optional, off-by-default LLM hook** lives in `llm-hook.js` for prose polish. The tool is complete without it. **Honest note:** the hook is an unconnected stub; the engine does not call it today. You would need to wire it in yourself.

## Honest limits

- Numbers are **rough estimates**, not income promises.
- No live data fetching; update `market-data.js` when rates move.
- A working personal-use demo, not financial advice.

## License

MIT — see [LICENSE](LICENSE).
