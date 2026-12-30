// Screenshot tour of every section in EN or AR, desktop or mobile.
//   node scripts/qa/screens.mjs --lang=en --width=1440 --height=1000 --out=/tmp/tsf-shots
//   node scripts/qa/screens.mjs --lang=ar --mobile --out=/tmp/tsf-shots-ar
//   node scripts/qa/screens.mjs --lang=en --width=390 --height=844 --mobile --menu --out=/tmp/tsf-shots-m
// Also records CSP violations (securitypolicyviolation) and console logs.
import { mkdirSync } from "node:fs";
import { newPage, CDP_PORT, BASE_URL as BASE } from "./cdp.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? "1"]; }));
const lang = args.lang || "en";
const W = Number(args.width || (lang === "ar" ? 1440 : 1440));
const H = Number(args.height || (args.mobile !== undefined ? 844 : 1000));
const mobile = args.mobile !== undefined || W < 700;
const out = args.out || "/tmp/tsf-shots";
mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const page = await newPage(CDP_PORT, "about:blank");
await page.send("Page.addScriptToEvaluateOnNewDocument", {
  source: `window.__csp = []; document.addEventListener("securitypolicyviolation", e => window.__csp.push(e.violatedDirective + " :: " + e.blockedURI + " :: " + (e.sourceFile || "")));`
});
await page.viewport(W, H, mobile, mobile ? 2 : 1);
await page.goto(BASE + "/", 1800);
await page.eval(`localStorage.clear()`);
if (lang === "ar") await page.eval(`localStorage.setItem("tsf-dxb-lang", "ar")`);
await page.goto(BASE + "/", 2600);
if (lang === "ar") { await sleep(600); }
await sleep(900);
const prefix = `${lang}${mobile ? "-m" : ""}`;
await page.shot(`${out}/${prefix}-hero.png`);

const targets = [
  ["roots", "#roots", mobile ? 64 : 70],
  ["story", "#story", mobile ? 64 : 70],
  ["stats", ".stats", mobile ? 64 : 100],
  ["morning", "#morning", mobile ? 64 : 70],
  ["moments", ".moments", mobile ? 64 : 250],
  ["weekends", "#weekends", mobile ? 64 : 70],
  ["schedule", ".schedule", 90],
  ["programs", ".programs", 90],
  ["extras", ".weekends__extras", 90],
  ["find", "#find-us", mobile ? 64 : 70],
  ["map", ".map-card", 90],
  ["rules", "#rules", mobile ? 64 : 70],
  ["closing", ".rules__closing", 90],
  ["join", "#join", 0],
];
for (const [name, sel, off] of targets) {
  const y = await page.eval(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); return el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - ${off}) : null; })()`);
  if (y === null) { console.log("skip (missing):", sel); continue; }
  await page.eval(`window.scrollTo({ top: ${y}, behavior: "instant" })`);
  await sleep(1300);
  await page.shot(`${out}/${prefix}-${name}.png`);
}
await page.eval(`window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })`);
await sleep(900);
await page.shot(`${out}/${prefix}-footer.png`);
if (args.menu !== undefined) {
  await page.eval(`window.scrollTo({ top: 0, behavior: "instant" })`);
  await sleep(400);
  await page.eval(`document.querySelector("[data-menu-open]").click()`);
  await sleep(700);
  await page.shot(`${out}/${prefix}-menu.png`);
  await page.eval(`document.querySelector("[data-menu-close]").click()`);
}
console.log("saved to", out);
console.log("overflow:", await page.eval(`document.documentElement.scrollWidth + "/" + document.documentElement.clientWidth`));
console.log("CSP violations:", JSON.stringify(await page.eval(`window.__csp`)));
console.log("LOGS:", page.logs.length ? "\n" + page.logs.join("\n") : "(none)");
await page.close();
process.exit(0);
