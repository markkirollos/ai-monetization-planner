/* market-data.js
 * Market reference data for creator monetization in Egypt and the Gulf.
 * All numbers are rough, EDITABLE heuristics (last reviewed Nov 2026).
 * They are not live market data. Tune them here; the engine reads only this file.
 */
(function (root) {
  "use strict";
  var MARKET_DATA = {
    reviewed: "2026-11",
    tiers: [
      ["nano", 1000, 10000],
      ["micro", 10000, 50000],
      ["mid", 50000, 250000],
      ["macro", 250000, 1000000],
      ["mega", 1000000, Infinity]
    ],
    // Sponsored-post price ranges (low, high) in EGP, Egypt-based audience, per platform & tier.
    sponsoredPostEGP: {
      instagram: { nano: [1500, 6000], micro: [6000, 20000], mid: [20000, 60000], macro: [60000, 180000], mega: [180000, 500000] },
      tiktok:    { nano: [1000, 4500], micro: [4500, 15000], mid: [15000, 45000], macro: [45000, 120000], mega: [120000, 350000] },
      youtube:   { nano: [3000, 9000], micro: [9000, 30000], mid: [30000, 90000], macro: [90000, 250000], mega: [250000, 700000] },
      facebook:  { nano: [800, 3500],  micro: [3500, 12000], mid: [12000, 35000], macro: [35000, 90000],  mega: [90000, 250000] },
      x:         { nano: [500, 2000],  micro: [2000, 8000],  mid: [8000, 25000],  macro: [25000, 70000],  mega: [70000, 180000] }
    },
    gulfSponsorMultiplier: [2.5, 4.0],   // Gulf brands pay ~2.5-4x Egypt rates
    ugcVideoEGP: [1000, 4000],           // per short video, Egypt brands
    ugcVideoUSDGulf: [80, 250],          // per short video, Gulf brands
    youtubeCPMUSD: { EG: [0.5, 1.5], GULF: [4.0, 8.0], MIXED: [1.5, 4.0] },
    affiliate: {
      monthlyReachRate: 0.35,
      ctr: 0.02,
      conversion: 0.03,
      commissionEGP: [80, 250],
      commissionUSDGulf: [5, 15]
    },
    digitalProduct: { priceEGP: [250, 900], buyerRate: [0.001, 0.003] },
    services: { hourEGP: [500, 2000], hourUSDGulf: [30, 90] },
    course: { priceEGP: [1500, 6000], priceUSDGulf: [100, 400], buyerRate: [0.0005, 0.002] },
    youtubePartner: { subs: 1000, watchHours: 4000 },
    tiktokCreatorRewards: { followers: 10000, views30d: 100000 },
    tiktokLiveGifts: { followers: 1000 },
    nicheFit: {
      food:      { sponsorships: 1.2, ugc: 1.3, affiliate: 1.0, digital_products: 1.1, services: 0.8, youtube_ads: 1.1, courses: 0.9, live_gifts: 0.9 },
      travel:    { sponsorships: 1.2, ugc: 1.1, affiliate: 1.2, digital_products: 0.9, services: 0.7, youtube_ads: 1.2, courses: 0.8, live_gifts: 1.0 },
      tech:      { sponsorships: 1.1, ugc: 1.0, affiliate: 1.3, digital_products: 1.1, services: 1.1, youtube_ads: 1.2, courses: 1.2, live_gifts: 0.7 },
      beauty:    { sponsorships: 1.3, ugc: 1.3, affiliate: 1.2, digital_products: 0.9, services: 0.9, youtube_ads: 1.0, courses: 1.0, live_gifts: 0.8 },
      education: { sponsorships: 0.9, ugc: 0.8, affiliate: 1.0, digital_products: 1.3, services: 1.2, youtube_ads: 1.1, courses: 1.4, live_gifts: 0.6 },
      finance:   { sponsorships: 1.1, ugc: 0.8, affiliate: 1.2, digital_products: 1.2, services: 1.3, youtube_ads: 1.3, courses: 1.3, live_gifts: 0.6 },
      fitness:   { sponsorships: 1.1, ugc: 1.1, affiliate: 1.2, digital_products: 1.2, services: 1.1, youtube_ads: 1.0, courses: 1.1, live_gifts: 0.7 },
      comedy:    { sponsorships: 1.0, ugc: 0.9, affiliate: 0.7, digital_products: 0.6, services: 0.6, youtube_ads: 1.2, courses: 0.5, live_gifts: 1.2 },
      lifestyle: { sponsorships: 1.2, ugc: 1.2, affiliate: 1.0, digital_products: 0.9, services: 0.8, youtube_ads: 1.0, courses: 0.8, live_gifts: 0.9 },
      gaming:    { sponsorships: 0.9, ugc: 0.8, affiliate: 1.0, digital_products: 0.7, services: 0.6, youtube_ads: 1.1, courses: 0.7, live_gifts: 1.1 }
    },
    fxNote: "1 USD ≈ 48 EGP (heuristic, Nov 2026). Edit if rates move.",
    usdToEgp: 48
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = MARKET_DATA; }
  else { root.MARKET_DATA = MARKET_DATA; }
})(typeof self !== "undefined" ? self : this);
