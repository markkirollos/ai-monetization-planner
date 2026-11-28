/* dev/generate-demo.js — regenerates demo-output/ from sample/sample-profile.json.
 * Developer utility only; the tool itself (index.html) needs no node and no terminal.
 * Usage: node dev/generate-demo.js
 */
var fs = require("fs");
var path = require("path");
var engine = require(path.join(__dirname, "..", "engine.js"));
var render = require(path.join(__dirname, "..", "render.js"));

var profile = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "sample", "sample-profile.json"), "utf8"));
var plan = engine.buildPlan(profile);
var outDir = path.join(__dirname, "..", "demo-output");
fs.writeFileSync(path.join(outDir, "demo-plan.html"), render.renderPlanHTML(plan), "utf8");
fs.writeFileSync(path.join(outDir, "tracker.csv"), "﻿" + render.renderTrackerCSV(plan), "utf8");
console.log("demo output regenerated:", plan.paths.length, "paths,", plan.weeks.flat().length, "tracker actions");
