// Contrast audit: measures every visible text element on paper/sand/card surfaces
// against its composited background in EN and AR. Hero/CTA/header/dialog (over art)
// are excluded and have to be checked visually.
//   CDP_PORT=9333 BASE_URL=http://127.0.0.1:4173 node scripts/qa/contrast.mjs
import { newPage, CDP_PORT, BASE_URL as BASE } from "./cdp.mjs";

const page = await newPage(CDP_PORT, "about:blank");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await page.viewport(1440, 1000);
await page.goto(BASE + "/", 2200);
await page.eval(`localStorage.clear()`);
await page.goto(BASE + "/", 2200);

const audit = async () => {
  await page.eval(`window.scrollTo(0, document.body.scrollHeight)`);
  await sleep(1200);
  await page.eval(`window.scrollTo(0, 0)`);
  await sleep(800);
  return await page.eval(`(() => {
    const parse = (c) => { const m = c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
    const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
    const bgOf = (el) => {
      let node = el, layers = [];
      while (node && node.nodeType === 1) {
        const c = parse(getComputedStyle(node).backgroundColor);
        if (c && c.a > 0) { layers.push(c); if (c.a >= 0.999) break; }
        node = node.parentElement;
      }
      let base = { r: 248, g: 241, b: 230, a: 1 };
      for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
      return base;
    };
    const out = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    let n;
    while ((n = walker.nextNode())) {
      const t = n.textContent.trim();
      if (!t) continue;
      const el = n.parentElement;
      if (!el || seen.has(el)) continue; seen.add(el);
      if (el.closest("[aria-hidden='true']") || el.closest(".ticker") || el.closest("svg") || el.closest(".hero") || el.closest(".cta") || el.closest(".site-header") || el.closest("dialog")) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      const fg = parse(cs.color); if (!fg) continue;
      const bg = bgOf(el);
      const fgOver = fg.a < 1 ? blend(fg, bg) : fg;
      const cr = ratio(fgOver, bg);
      const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight, 10) || 400;
      const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
      const need = large ? 3 : 4.5;
      if (cr < need) out.push({ tag: el.tagName + "." + String(el.className).slice(0, 28), text: t.slice(0, 34), cr: +cr.toFixed(2), need, fs: +fs.toFixed(1), fw, color: cs.color, bg: "rgb(" + [bg.r, bg.g, bg.b].map(Math.round).join(",") + ")" });
    }
    return out;
  })()`);
};

const en = await audit();
console.log("EN low-contrast text elements (" + en.length + "):");
for (const x of en) console.log(JSON.stringify(x));
await page.eval(`document.querySelector('.site-header [data-lang="ar"]').click()`);
await sleep(700);
const ar = await audit();
console.log("AR low-contrast text elements (" + ar.length + "):");
for (const x of ar) console.log(JSON.stringify(x));
await page.close();
process.exit(en.length + ar.length ? 1 : 0);
