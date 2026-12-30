// Captures the 1200x630 Open Graph frame of the hero (motion paused, toggle + dock hidden).
//   node scripts/qa/og.mjs --out=/tmp/tsf-qa
// Then: sips -s format jpeg -s formatOptions 82 /tmp/tsf-qa/og-raw.png --out assets/images/og-cover.jpg
import { mkdirSync } from "node:fs";
import { newPage, CDP_PORT, BASE_URL as BASE } from "./cdp.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? "1"]; }));
const out = args.out || "/tmp/tsf-qa";
mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const page = await newPage(CDP_PORT, "about:blank");
await page.viewport(1200, 630, false, 1);
await page.goto(BASE + "/", 2000);
await page.eval(`localStorage.clear(); localStorage.setItem("tsf-dxb-motion-paused", "1");`);
await page.goto(BASE + "/", 3200);
await page.eval(`document.fonts && document.fonts.ready`);
await page.eval(`document.querySelector(".motion-toggle").style.visibility = "hidden"; document.querySelector(".hero__dock").style.visibility = "hidden";`);
await sleep(300);
const info = await page.eval(`(() => { const d = document.getElementById("next-paddle-date"); const r = d.getBoundingClientRect(); return { date: d.textContent, top: Math.round(r.top), h: Math.round(innerHeight), dock: Math.round(document.querySelector(".hero__dock").getBoundingClientRect().bottom) }; })()`);
console.log(JSON.stringify(info));
await page.shot(`${out}/og-raw.png`);
await page.close();
process.exit(0);
