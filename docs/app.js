/* app.js — wires the form to the engine. Everything runs locally in the browser. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var last = null;

  var SAMPLE = {
    name: "Sample Kitchen",
    niche: "food",
    market: "MIXED",
    gulfShare: 0.35,
    language: "ar",
    platforms: { instagram: 28000, tiktok: 65000, youtube: 4500, facebook: 12000, x: 0 },
    postsPerWeek: 4,
    formats: ["reels", "stories", "video"]
  };

  function readProfile() {
    var formats = [];
    ["reels", "video", "carousel", "stories", "live"].forEach(function (f) {
      if ($("f_" + f).checked) formats.push(f);
    });
    return {
      name: $("name").value.trim() || "حسابي",
      niche: $("niche").value,
      market: $("market").value,
      gulfShare: parseFloat($("gulfShare").value),
      language: $("language").value,
      platforms: {
        instagram: Math.max(0, parseInt($("p_instagram").value, 10) || 0),
        tiktok: Math.max(0, parseInt($("p_tiktok").value, 10) || 0),
        youtube: Math.max(0, parseInt($("p_youtube").value, 10) || 0),
        facebook: Math.max(0, parseInt($("p_facebook").value, 10) || 0),
        x: Math.max(0, parseInt($("p_x").value, 10) || 0)
      },
      postsPerWeek: Math.max(1, parseInt($("ppw").value, 10) || 1),
      formats: formats,
      startDate: $("startDate").value || undefined
    };
  }

  function loadSample() {
    $("name").value = SAMPLE.name;
    $("niche").value = SAMPLE.niche;
    $("market").value = SAMPLE.market;
    $("market").dispatchEvent(new Event("change"));
    $("gulfShare").value = String(SAMPLE.gulfShare);
    $("language").value = SAMPLE.language;
    $("p_instagram").value = SAMPLE.platforms.instagram;
    $("p_tiktok").value = SAMPLE.platforms.tiktok;
    $("p_youtube").value = SAMPLE.platforms.youtube;
    $("p_facebook").value = SAMPLE.platforms.facebook;
    $("p_x").value = SAMPLE.platforms.x;
    $("ppw").value = SAMPLE.postsPerWeek;
    ["reels", "video", "carousel", "stories", "live"].forEach(function (f) {
      $("f_" + f).checked = SAMPLE.formats.indexOf(f) >= 0;
    });
    $("go").click();
  }

  function download(filename, text, mime) {
    var blob = new Blob(["﻿" + text], { type: mime + ";charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  $("market").addEventListener("change", function () {
    $("gulfShareWrap").style.display = this.value === "MIXED" ? "block" : "none";
  });

  $("startDate").valueAsDate = new Date();

  $("go").addEventListener("click", function () {
    var p = readProfile();
    var total = MonetizeEngine.totalFollowers(p);
    var err = $("err");
    if (total < 500) {
      err.style.display = "block";
      err.textContent = "مجموع المتابعين قليل جدًا. الأداة بتشتغل من 500 متابع فأكثر — لو أقل، ابدأ بمسار الخدمات والـ UGC يدويًا.";
      return;
    }
    err.style.display = "none";
    var plan = MonetizeEngine.buildPlan(p);
    var html = MonetizeRender.renderPlanHTML(plan);
    var csv = MonetizeRender.renderTrackerCSV(plan);
    last = { plan: plan, html: html, csv: csv, name: p.name };
    $("preview").srcdoc = html;
    $("result").style.display = "block";
    $("result").scrollIntoView({ behavior: "smooth" });
  });

  $("dlPlan").addEventListener("click", function () {
    if (last) download("monetization-plan-" + last.name.replace(/\s+/g, "-") + ".html", last.html, "text/html");
  });
  $("dlCsv").addEventListener("click", function () {
    if (last) download("tracker-" + last.name.replace(/\s+/g, "-") + ".csv", last.csv, "text/csv");
  });
  $("sample").addEventListener("click", loadSample);
})();

/* Dev/demo helper: open index.html#demo to auto-run the sample profile. */
window.addEventListener("load", function () {
  if (location.hash === "#demo") {
    var b = document.getElementById("sample");
    if (b) b.click();
  }
});
