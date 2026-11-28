/* render.js — renders the plan as a self-contained HTML page and a CSV tracker.
 * Runs in the browser and under node.
 */
(function (root) {
  "use strict";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function money(n, cur) {
    return Math.round(n).toLocaleString("en-US") + " " + cur;
  }
  function fmtDate(iso) {
    return iso.slice(0, 10);
  }

  var CSS = ""
    + "*{box-sizing:border-box;margin:0;padding:0}"
    + "body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;background:#f4f5f7;color:#1c2333;direction:rtl;line-height:1.7}"
    + ".page{max-width:960px;margin:0 auto;padding:32px 20px 64px}"
    + "header{background:linear-gradient(135deg,#14213d,#274690);color:#fff;border-radius:18px;padding:28px 32px;margin-bottom:24px}"
    + "header h1{font-size:26px;margin-bottom:6px}"
    + "header .sub{opacity:.85;font-size:14px}"
    + ".chips{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}"
    + ".chip{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:6px 16px;font-size:13px}"
    + ".chip b{font-size:16px;display:block}"
    + "h2{font-size:20px;margin:34px 0 14px;color:#14213d;border-right:4px solid #fca311;padding-right:12px}"
    + ".path{background:#fff;border:1px solid #e3e6ee;border-radius:14px;padding:20px 22px;margin-bottom:16px;box-shadow:0 1px 3px rgba(20,33,61,.06)}"
    + ".path .rank{display:inline-block;background:#fca311;color:#14213d;font-weight:700;border-radius:8px;padding:2px 10px;font-size:13px;margin-left:8px}"
    + ".path h3{font-size:17px;display:inline}"
    + ".path .en{color:#7a8199;font-size:13px;font-weight:400;margin-right:6px}"
    + ".rev{font-size:22px;font-weight:700;color:#0d8a4f;margin:10px 0 2px}"
    + ".bar{height:8px;background:#eef0f5;border-radius:99px;overflow:hidden;margin:8px 0 12px;max-width:420px}"
    + ".bar i{display:block;height:100%;background:linear-gradient(90deg,#0d8a4f,#46c78c);border-radius:99px}"
    + ".meta{font-size:12px;color:#7a8199;margin-bottom:10px}"
    + ".cols{display:grid;grid-template-columns:1fr 1fr;gap:18px}"
    + "@media(max-width:720px){.cols{grid-template-columns:1fr}}"
    + ".box h4{font-size:14px;color:#274690;margin-bottom:8px}"
    + ".box ul{padding-right:18px;font-size:14px}"
    + ".box li{margin-bottom:5px}"
    + ".math{background:#f8f9fc;border-radius:10px;padding:10px 14px;font-size:13px;color:#444d66}"
    + ".math li{list-style:none;padding-right:0}"
    + ".math li:before{content:'← ';color:#fca311;font-weight:700}"
    + ".gated{opacity:.65}"
    + ".gated .rev{color:#a0a6b8}"
    + "table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden;font-size:14px}"
    + "th{background:#14213d;color:#fff;padding:10px 12px;text-align:right;font-size:13px}"
    + "td{padding:10px 12px;border-bottom:1px solid #eef0f5;vertical-align:top}"
    + "tr:last-child td{border-bottom:none}"
    + ".week{background:#fff;border:1px solid #e3e6ee;border-radius:14px;padding:16px 20px;margin-bottom:14px}"
    + ".week h3{color:#274690;font-size:16px;margin-bottom:10px}"
    + ".week li{margin-bottom:8px;font-size:14px}"
    + ".week .tag{display:inline-block;background:#eef0f5;border-radius:6px;padding:0 8px;font-size:12px;color:#274690;margin-left:6px}"
    + ".week .date{color:#a0a6b8;font-size:12px}"
    + "footer{margin-top:40px;font-size:12px;color:#7a8199;text-align:center;line-height:2}"
    + ".ltr{direction:ltr;text-align:left}";

  function renderPathCard(p, i, maxHigh) {
    var pct = Math.min(100, Math.max(4, Math.round(100 * (p.currency === "USD" ? p.monthly[1] * ((typeof self !== "undefined" && self.MARKET_DATA ? self.MARKET_DATA.usdToEgp : 48)) : p.monthly[1]) / maxHigh)));
    var reqs = p.requirements.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("");
    var math = p.math.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    var eff = { low: "مجهود بداية قليل", medium: "مجهود متوسط", high: "مجهود عالي" }[p.meta.effort];
    return '<div class="path' + (p.gated ? " gated" : "") + '">'
      + '<span class="rank">#' + (i + 1) + "</span><h3>" + esc(p.meta.ar) + '</h3><span class="en">' + esc(p.meta.en) + "</span>"
      + '<div class="rev">' + (p.gated ? "غير مفعّل بعد" : money(p.monthly[0], p.currency) + " - " + money(p.monthly[1], p.currency) + " / شهر") + "</div>"
      + '<div class="bar"><i style="width:' + pct + '%"></i></div>'
      + '<div class="meta">' + eff + " · أول فلوس متوقعة بعد ~" + p.meta.weeks + (p.meta.weeks > 2 ? " أسابيع" : " أسبوع/أسبوعين") + "</div>"
      + '<div class="cols"><div class="box"><h4>محتاج إيه عشان تبدأ</h4><ul>' + reqs + "</ul></div>"
      + '<div class="box"><h4>الحسبة</h4><ul class="math">' + math + "</ul></div></div></div>";
  }

  function renderPlanHTML(plan) {
    var pr = plan.profile;
    var total = 0, k, platRows = [];
    for (k in pr.platforms) { total += Number(pr.platforms[k]) || 0; platRows.push([k, pr.platforms[k]]); }
    platRows.sort(function (a, b) { return b[1] - a[1]; });
    var marketLabel = { EG: "مصر", GULF: "الخليج", MIXED: "مصر + الخليج" }[pr.market] || pr.market;
    var maxHigh = 1;
    plan.paths.forEach(function (p) { var egp = p.currency === "USD" ? p.monthly[1] * ((typeof self !== "undefined" && self.MARKET_DATA ? self.MARKET_DATA.usdToEgp : 48)) : p.monthly[1]; if (egp > maxHigh) maxHigh = egp; });

    var cards = plan.paths.map(function (p, i) { return renderPathCard(p, i, maxHigh); }).join("\n");

    var weeksHtml = plan.weeks.map(function (w, i) {
      var items = w.map(function (a) {
        return '<li><span class="tag">' + esc(a.stream) + "</span>" + esc(a.action) + ' <span class="date">(' + a.day + ")</span></li>";
      }).join("");
      return '<div class="week"><h3>الأسبوع ' + (i + 1) + "</h3><ul>" + items + "</ul></div>";
    }).join("\n");

    var platTable = platRows.map(function (r) {
      return "<tr><td>" + esc(r[0]) + "</td><td>" + Number(r[1]).toLocaleString("en-US") + "</td></tr>";
    }).join("");

    return "<!DOCTYPE html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n"
      + '<meta name="viewport" content="width=device-width,initial-scale=1">\n'
      + "<title>خطة الربح من المحتوى — " + esc(pr.name) + "</title>\n<style>" + CSS + "</style>\n</head>\n<body>\n<div class=\"page\">\n"
      + "<header><h1>خطة الربح من المحتوى</h1>"
      + '<div class="sub">' + esc(pr.name) + " · نيتش: " + esc(NICHE_LABELS[pr.niche] || pr.niche) + " · السوق: " + esc(marketLabel) + " · اتولدت " + fmtDate(plan.generatedAt) + "</div>"
      + '<div class="chips">'
      + '<div class="chip">إجمالي المتابعين<b>' + total.toLocaleString("en-US") + "</b></div>"
      + '<div class="chip">عدد المنصات<b>' + platRows.length + "</b></div>"
      + '<div class="chip">بوست / أسبوع<b>' + esc(pr.postsPerWeek) + "</b></div>"
      + '<div class="chip">مسارات الربح المتاحة<b>' + plan.paths.length + "</b></div>"
      + "</div></header>\n"
      + "<h2>مسارات الربح مرتبة حسب الملاءمة</h2>\n" + cards + "\n"
      + "<h2>أرقام منصاتك</h2>\n<table><tr><th>المنصة</th><th>المتابعون</th></tr>" + platTable + "</table>\n"
      + "<h2>خطة أول 30 يوم</h2>\n" + weeksHtml + "\n"
      + "<h2>إزاي تتابع التقدم</h2>\n"
      + '<div class="week">افتح ملف <b>tracker.csv</b> اللي اتولد مع الخطة في Excel أو Google Sheets. كل خطوة من الخطة موجودة فيه بعمود status — غيّره لـ done لما تخلصها، وسجّل الفلوس الفعلية في عمود actual_amount. في آخر الشهر قارن الفعلي بالمستهدف وحدد مسار الشهر الجاي.</div>\n'
      + "<footer>" + esc(plan.disclaimer) + "<br>" + esc(plan.fxNote)
      + '<br><span class="ltr">Generated by AI Monetization Planner — rule-based, offline, no data leaves your device.</span></footer>\n'
      + "</div>\n</body>\n</html>\n";
  }

  function csvCell(s) {
    s = String(s);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function renderTrackerCSV(plan) {
    var rows = [["week", "revenue_stream", "action", "target_date", "status", "target_amount", "currency", "actual_amount", "notes"]];
    plan.weeks.forEach(function (w, i) {
      w.forEach(function (a) {
        var target = "";
        rows.push(["week " + (i + 1), a.stream, a.action, a.day, "todo", target, "", "", ""]);
      });
    });
    // revenue targets per top path
    plan.top.forEach(function (p) {
      rows.push(["month 1", p.meta.ar, "هدف الدخل الشهري من هذا المسار", "", "todo", Math.round(p.monthly[0]), p.currency, "", "المستهدف الأدنى من الخطة"]);
    });
    return rows.map(function (r) { return r.map(csvCell).join(","); }).join("\n") + "\n";
  }

  var NICHE_LABELS = {
    food: "أكل ووصفات", travel: "سفر ورحلات", tech: "تكنولوجيا", beauty: "جمال وعناية",
    education: "تعليم", finance: "فلوس وبيزنس", fitness: "فتنس وصحة", comedy: "كوميديا",
    lifestyle: "لايف ستايل", gaming: "جيمينج"
  };

  var api = { renderPlanHTML: renderPlanHTML, renderTrackerCSV: renderTrackerCSV, NICHE_LABELS: NICHE_LABELS };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.MonetizeRender = api; }
})(typeof self !== "undefined" ? self : this);
