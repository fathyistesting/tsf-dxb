// Interaction / regression suite — drives a running site through Chrome DevTools Protocol.
// Needs: local server (npm run serve) + headless Chrome with --remote-debugging-port=9333
//   CDP_PORT=9333 BASE_URL=http://127.0.0.1:4173 node scripts/qa/interactions.mjs
// NOTE: assertions mention copy (titles, headings). Update them when the hero copy changes.
import { newPage, CDP_PORT, BASE_URL as BASE } from "./cdp.mjs";

const page = await newPage(CDP_PORT, "about:blank");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, extra = "") => { results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`); };

await page.viewport(1440, 1000);
await page.send("Emulation.setFocusEmulationEnabled", { enabled: true });
await page.send("Browser.grantPermissions", { origin: BASE, permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"] });
await page.goto(BASE + "/", 2200);
await page.eval(`localStorage.clear()`);
await page.goto(BASE + "/", 2200);

// 1. Initial English state
check("initial EN lang/dir", await page.eval(`document.documentElement.lang === "en" && document.documentElement.dir === "ltr"`));
const enCopy = await page.eval(`({
  title: document.title,
  hero: document.querySelector(".hero__title").textContent.replace(/\\s+/g, " ").trim(),
  roots: document.getElementById("roots-title").textContent.replace(/\\s+/g, " ").trim(),
  open: document.getElementById("roots-open-title").textContent,
  mapPin: document.querySelector(".map-pin-label").textContent,
  credit: document.querySelector(".find__credit, .map-credit, figcaption") ? document.body.textContent.includes("OpenStreetMap contributors") : false,
  borrow: /borrow/i.test(document.body.textContent),
  boards: document.body.textContent.includes("Our own boards")
})`);
check("EN hero + roots + open-door + map copy", enCopy.title.includes("Rooted in faith, risen from the sea") && enCopy.hero === "Rooted in faith, risen from the sea." && enCopy.roots === "Muslim first. Arab to the core." && enCopy.open === "Nobody here is a guest." && enCopy.mapPin === "Beach 4 · we meet here" && enCopy.credit && enCopy.boards && !enCopy.borrow, JSON.stringify(enCopy));

// 2. Language toggle AR + back
await page.eval(`document.querySelector('.site-header [data-lang="ar"]').click()`);
await sleep(300);
check("AR switch sets lang/dir/storage/title", await page.eval(`document.documentElement.lang === "ar" && document.documentElement.dir === "rtl" && localStorage.getItem("tsf-dxb-lang") === "ar" && document.title.includes("جذورنا الإيمان، والبحر أصلنا")`));
const arCopy = await page.eval(`({
  hero: document.querySelector(".hero__title").textContent.replace(/\\s+/g, " ").trim(),
  roots: document.getElementById("roots-title").textContent.replace(/\\s+/g, " ").trim(),
  open: document.getElementById("roots-open-title").textContent,
  mapPin: document.querySelector(".map-pin-label").textContent,
  credit: document.body.textContent.includes("مساهمو OpenStreetMap"),
  borrow: /borrow/i.test(document.body.textContent)
})`);
check("AR hero + roots + open-door + map copy", arCopy.hero === "جذورنا الإيمان، والبحر أصلنا." && arCopy.roots === "مسلمون أولاً. وعربٌ إلى النخاع." && arCopy.open === "ما أحدٌ عندنا بضيف." && arCopy.mapPin === "الشاطئ 4 · نقطة اللقاء" && arCopy.credit && !arCopy.borrow, JSON.stringify(arCopy));
check("AR pressed states", await page.eval(`[...document.querySelectorAll('.lang-switch__btn[data-lang="ar"]')].every(b => b.getAttribute("aria-pressed") === "true")`));
const arIcs = await page.eval(`(() => {
  window.__dl = {};
  const orig = URL.createObjectURL;
  if (!window.__origCreate) window.__origCreate = orig;
  URL.createObjectURL = (blob) => { window.__dl.blob = blob; return window.__origCreate.call(URL, blob); };
  HTMLAnchorElement.prototype.click = function(){ if (this.download) { window.__dl.name = this.download; return; } };
  document.querySelector("[data-add-calendar]").click();
  return window.__dl.name;
})()`);
check("ICS download filename", arIcs === "tsf-dxb-weekend-paddle.ics", arIcs);
await sleep(300);
const arIcsText = await page.eval(`window.__dl.blob.text()`);
const icsInfo = (() => {
  const enc = new TextEncoder();
  const lines = arIcsText.split("\r\n");
  const max = Math.max(...lines.map((l) => enc.encode(l).length));
  return { ok: max <= 75 && arIcsText.startsWith("BEGIN:VCALENDAR\r\n") && arIcsText.includes("RRULE:FREQ=WEEKLY;BYDAY=SA,SU") && arIcsText.includes("SUMMARY:"), lines: lines.length, max };
})();
check("ICS CRLF + folded lines <=75 octets", icsInfo.ok, `lines=${icsInfo.lines} max=${icsInfo.max} bytes`);
if (process.env.QA_VERBOSE) console.log("--- AR ICS ---\n" + arIcsText.replace(/\r\n/g, "\n") + "--- END ---");
const toastTxt = await page.eval(`(() => { const t = document.getElementById("toast"); return { text: t.textContent, vis: t.classList.contains("is-visible") }; })()`);
check("toast shows AR calendar message", toastTxt.vis && toastTxt.text.includes("تم تنزيل ملف التقويم"), JSON.stringify(toastTxt));

await page.eval(`document.querySelector('.site-header [data-lang="en"]').click()`);
await sleep(300);
check("EN switch back", await page.eval(`document.documentElement.lang === "en" && document.documentElement.dir === "ltr" && localStorage.getItem("tsf-dxb-lang") === "en" && document.title.startsWith("TSF DXB —")`));

// 3. Motion toggle
const m0 = await page.eval(`({ paused: document.documentElement.classList.contains("motion-paused"), pressed: document.getElementById("motion-toggle").getAttribute("aria-pressed"), label: document.querySelector("#motion-toggle .motion-toggle__label").textContent })`);
await page.eval(`document.getElementById("motion-toggle").click()`); await sleep(150);
const m1 = await page.eval(`({ paused: document.documentElement.classList.contains("motion-paused"), pressed: document.getElementById("motion-toggle").getAttribute("aria-pressed"), label: document.querySelector("#motion-toggle .motion-toggle__label").textContent, stored: localStorage.getItem("tsf-dxb-motion-paused") })`);
await page.eval(`document.getElementById("motion-toggle").click()`); await sleep(150);
const m2 = await page.eval(`({ paused: document.documentElement.classList.contains("motion-paused"), pressed: document.getElementById("motion-toggle").getAttribute("aria-pressed"), label: document.querySelector("#motion-toggle .motion-toggle__label").textContent, stored: localStorage.getItem("tsf-dxb-motion-paused") })`);
check("motion toggle off→on", m0.paused === false && m1.paused === true && m1.pressed === "true" && m1.label === "Resume motion" && m1.stored === "1", JSON.stringify(m1));
check("motion toggle on→off", m2.paused === false && m2.pressed === "false" && m2.label === "Pause motion" && m2.stored === "0", JSON.stringify(m2));

// motion persists across reload
await page.eval(`document.getElementById("motion-toggle").click()`); await sleep(100);
await page.goto(BASE + "/", 1800);
check("paused motion persists after reload", await page.eval(`document.documentElement.classList.contains("motion-paused") && document.getElementById("motion-toggle").getAttribute("aria-pressed") === "true" && document.querySelector("#motion-toggle .motion-toggle__label").textContent === "Resume motion"`));
await page.eval(`document.getElementById("motion-toggle").click()`);

// 4. Countdown
const cd = await page.eval(`({ date: document.getElementById("next-paddle-date").textContent, count: document.getElementById("countdown").textContent })`);
check("countdown text populated", /6:00 AM/.test(cd.date) && /^in /.test(cd.count), JSON.stringify(cd));

// 5. Copy coordinates
await page.eval(`document.getElementById("copy-coords").scrollIntoView({block:"center", behavior:"instant"})`); await sleep(500);
await page.eval(`document.getElementById("copy-coords").click()`); await sleep(500);
let clip = "";
try { clip = await page.eval(`navigator.clipboard.readText()`); } catch (e) { clip = "READ_ERR:" + e.message.slice(0, 80); }
const copyToast = await page.eval(`document.getElementById("toast").textContent`);
check("copy coords → clipboard + toast", clip === "25.318781, 55.35075" && copyToast === "Coordinates copied to clipboard.", JSON.stringify({ clip, copyToast }));

// 6. Scroll progress + active nav
await page.eval(`document.querySelector("#weekends").scrollIntoView({block:"start", behavior:"instant"})`); await sleep(500);
const sc = await page.eval(`({ prog: getComputedStyle(document.getElementById("site-header")).getPropertyValue("--progress").trim(), scrolled: document.getElementById("site-header").classList.contains("is-scrolled"), active: [...document.querySelectorAll(".site-nav a.is-active")].map(a => a.getAttribute("href")) })`);
check("scroll progress + active nav + scrolled header", parseFloat(sc.prog) > 0.1 && sc.scrolled && sc.active.includes("#weekends"), JSON.stringify(sc));

// 7. Internal anchors resolve
const anchors = await page.eval(`(() => { const bad = []; document.querySelectorAll('a[href^="#"]').forEach(a => { const h = a.getAttribute("href"); if (h.length > 1 && !document.querySelector(h)) bad.push(h); }); return { count: document.querySelectorAll('a[href^="#"]').length, bad }; })()`);
check("all internal anchors resolve", anchors.bad.length === 0, JSON.stringify(anchors));

// 8. Local resource availability
const res = await page.eval(`(async () => {
  const urls = new Set();
  document.querySelectorAll("link[href], script[src], img[src], source[srcset]").forEach(el => { const u = el.getAttribute("href") || el.getAttribute("src") || el.getAttribute("srcset"); if (u && !/^https?:|^data:/.test(u)) urls.add(new URL(u, location.href).href); });
  const out = {};
  await Promise.all([...urls].map(async (u) => { try { const r = await fetch(u, { method: "GET" }); out[u.replace(location.origin + "/", "")] = r.status; } catch (e) { out[u] = "ERR"; } }));
  return out;
})()`);
const badRes = Object.entries(res).filter(([, s]) => s !== 200);
check("all linked local resources return 200", badRes.length === 0, JSON.stringify(badRes) + " checked=" + Object.keys(res).length);

// 9. Mobile menu
await page.viewport(390, 844, true, 2);
await page.eval(`window.scrollTo({ top: 0, behavior: "instant" })`); await sleep(250);
await page.eval(`document.querySelector("[data-menu-open]").click()`); await sleep(350);
check("mobile menu opens (dialog modal + lock + aria)", await page.eval(`document.getElementById("mobile-menu").open && document.body.classList.contains("menu-open") && document.querySelector("[data-menu-open]").getAttribute("aria-expanded") === "true"`));
check("mobile menu no horizontal overflow", await page.eval(`document.documentElement.scrollWidth <= document.documentElement.clientWidth`));
await page.eval(`document.querySelector('#mobile-menu a[href="#story"]').click()`); await sleep(400);
check("menu closes on link click", await page.eval(`!document.getElementById("mobile-menu").open && !document.body.classList.contains("menu-open")`));
await page.eval(`document.querySelector("[data-menu-open]").click()`); await sleep(300);
await page.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
await page.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
await sleep(350);
check("menu closes on Escape", await page.eval(`!document.getElementById("mobile-menu").open && !document.body.classList.contains("menu-open")`));
await page.eval(`document.querySelector("[data-menu-open]").click()`); await sleep(300);
await page.viewport(1200, 900, false, 1); await sleep(400);
check("menu closes when resized to desktop", await page.eval(`!document.getElementById("mobile-menu").open && !document.body.classList.contains("menu-open")`));

// 10. Arabic mobile overflow
await page.viewport(390, 844, true, 2);
await page.eval(`document.querySelector('.site-header [data-lang="ar"]').click()`).catch(() => {});
await sleep(400);
const arOverflow = await page.eval(`(() => {
  const out = []; const vw = document.documentElement.clientWidth;
  document.querySelectorAll("body *").forEach(el => {
    if (el.closest("svg") || el.closest(".ticker")) return;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width > 0 && cs.position !== "fixed" && (r.right > vw + 1 || r.left < -1)) out.push(el.tagName + "." + (el.className.baseVal ?? el.className).toString().slice(0, 40) + " L=" + Math.round(r.left) + " R=" + Math.round(r.right));
  });
  return { sw: document.documentElement.scrollWidth, cw: vw, out: out.slice(0, 12) };
})()`);
check("AR mobile no overflow", arOverflow.sw <= arOverflow.cw, JSON.stringify(arOverflow));
await page.eval(`document.querySelector('.site-header [data-lang="en"]').click()`).catch(() => {});

console.log(results.join("\n"));
const failed = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
console.log("LOGS:", page.logs.length ? "\n" + page.logs.join("\n") : "(none)");
await page.close();
process.exit(failed ? 1 : 0);
