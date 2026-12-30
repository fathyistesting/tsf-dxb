#!/usr/bin/env node
/**
 * TSF DXB — dependency-free content & security self-check.
 * Run with: node scripts/verify.mjs   (Node 18+; no npm install needed)
 *
 * It parses the shipped files as text (no browser, no packages) and fails
 * loudly if copy parity, inline-code rules, CSP, links or assets drift.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const notes = [];
const fail = (msg) => failures.push(msg);
const note = (msg) => notes.push(msg);
const read = (rel) => readFileSync(join(ROOT, rel), "utf8");

const html = read("index.html");
const css = read("assets/css/styles.css");
const appJs = read("assets/js/app.js");
const bootJs = read("assets/js/boot.js");

/* ---------- 1. Bilingual attribute parity ---------- */
const PAIRS = [
  ["data-en", "data-ar"],
  ["data-en-aria-label", "data-ar-aria-label"],
  ["data-en-alt", "data-ar-alt"]
];
const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
const tagRe = /<([a-zA-Z][\w:-]*)((?:\s+[^<>]*?)?)\/?>/g;
let pairCount = 0;
let tag;
while ((tag = tagRe.exec(html))) {
  const [full, name, rawAttrs] = tag;
  if (name === "!doctype" || name.startsWith("!")) continue;
  const attrs = {};
  let m;
  attrRe.lastIndex = 0;
  while ((m = attrRe.exec(rawAttrs))) {
    if (!m[1]) continue;
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  for (const [en, ar] of PAIRS) {
    const hasEn = Object.prototype.hasOwnProperty.call(attrs, en);
    const hasAr = Object.prototype.hasOwnProperty.call(attrs, ar);
    if (hasEn !== hasAr) fail(`Unpaired translation on <${name}>: has ${hasEn ? en : ar} but not its twin. Snippet: ${full.slice(0, 90)}`);
    if (hasEn && hasAr) {
      pairCount += 1;
      if (!attrs[ar].trim()) fail(`Empty ${ar} on <${name}>: ${full.slice(0, 90)}`);
    }
  }
  for (const a of Object.keys(attrs)) {
    if (a === "style") fail(`Inline style attribute found on <${name}> — keep styles in styles.css.`);
    if (/^on[a-z]+$/.test(a)) fail(`Inline event handler ${a} found on <${name}> — move it to app.js.`);
  }
  if (name === "script") {
    const type = (attrs.type || "").toLowerCase();
    const isJsonLd = type === "application/ld+json";
    if (!attrs.src && !isJsonLd) fail("Inline executable <script> found — CSP only allows 'self'.");
    if (attrs.src && /^https?:|^\/\//.test(attrs.src)) fail(`Third-party script blocked by policy: ${attrs.src}`);
  }
  if (name === "iframe") fail("An <iframe> was found — the site is intentionally iframe-free.");
}
if (pairCount < 150) fail(`Expected a fully bilingual page, only found ${pairCount} translation pairs.`);

/* Visible English/initial text nodes are covered by data-en; make sure every
   element carrying data-en actually shows the same text as its initial text. */
const drift = [];
const textTagRe = /<([a-zA-Z][\w-]*)(\s[^<>]*?)?\sdata-en="([^"]*)"[^<>]*>([^<]*)<\/\1>/g;
let tt;
while ((tt = textTagRe.exec(html))) {
  const [, , , en, shown] = tt;
  const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  if (decode(en) !== decode(shown.trim())) drift.push(shown.trim().slice(0, 50) + "  ≠  " + decode(en).slice(0, 50));
}
if (drift.length) fail(`Initial text differs from data-en on ${drift.length} element(s):\n    - ${drift.join("\n    - ")}`);

/* ---------- 2. Security headers in the document ---------- */
const cspMatch = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
if (!cspMatch) {
  fail("Missing Content-Security-Policy meta tag.");
} else {
  const csp = cspMatch[1];
  for (const directive of ["default-src 'self'", "script-src 'self'", "style-src 'self'", "img-src 'self'", "font-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'none'", "frame-src 'none'"]) {
    if (!csp.includes(directive)) fail(`CSP is missing: ${directive}`);
  }
  if (/unsafe-inline|unsafe-eval|\*/.test(csp)) fail("CSP contains unsafe-inline, unsafe-eval or a wildcard.");
  if (/script-src[^;]*https?:/.test(csp)) fail("CSP script-src permits remote scripts.");
}
if (!/<meta name="referrer" content="strict-origin-when-cross-origin">/.test(html)) fail("Missing strict referrer policy meta.");

/* ---------- 3. Links: external safety + internal anchors ---------- */
const extBlank = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)].map((x) => x[0]);
for (const a of extBlank) {
  if (!/rel="noopener noreferrer"/.test(a)) fail(`target="_blank" link without rel="noopener noreferrer": ${a.slice(0, 120)}`);
  if (!/href="https:\/\//.test(a)) fail(`External link is not HTTPS: ${a.slice(0, 120)}`);
}
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]));
for (const m of html.matchAll(/<a\b[^>]*href="#([^"]+)"/g)) {
  if (!ids.has(m[1])) fail(`Internal link points to missing id "#${m[1]}".`);
}
const dupIds = [...html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]).filter((v, i, a) => a.indexOf(v) !== i);
if (dupIds.length) fail(`Duplicate id(s): ${[...new Set(dupIds)].join(", ")}`);

/* ---------- 4. Local assets exist (HTML, CSS, manifest) ---------- */
const localRef = (ref) => {
  if (!ref) return null;
  const v = ref.trim();
  if (!v || v.startsWith("#") || v.startsWith("data:") || /^(https?:|mailto:|tel:)/.test(v)) return null;
  return v.split(/[?#]/)[0];
};
const referenced = new Set();
for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
  const r = localRef(m[1]);
  if (r) referenced.add(r);
}
for (const m of html.matchAll(/<meta\s+(?:property|name)="(?:og:image|twitter:image)"\s+content="([^"]+)"/g)) {
  const r = localRef(m[1]);
  if (r) referenced.add(r);
}
for (const m of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
  const r = localRef(m[2]);
  if (r) referenced.add(normalize(join("assets/css", r)));
}
const manifest = JSON.parse(read("site.webmanifest"));
for (const icon of manifest.icons || []) {
  const r = localRef(icon.src);
  if (r) referenced.add(r);
}
for (const ref of referenced) {
  const abs = join(ROOT, ref);
  if (!existsSync(abs) || statSync(abs).size === 0) fail(`Referenced local asset is missing or empty: ${ref}`);
}
note(`${referenced.size} local asset references resolved.`);

/* Every <use href="#id"> must exist in the inline sprite */
for (const m of html.matchAll(/<use href="#([^"]+)"/g)) {
  if (!ids.has(m[1])) fail(`SVG <use> references missing symbol #${m[1]}.`);
}

/* ---------- 5. Font integrity ---------- */
const sumsPath = "assets/fonts/SHA256SUMS.txt";
if (!existsSync(join(ROOT, sumsPath))) {
  fail("Missing assets/fonts/SHA256SUMS.txt");
} else {
  const lines = read(sumsPath).split("\n").map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const m = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/);
    if (!m) continue;
    const file = join("assets/fonts", m[2].trim());
    if (!existsSync(join(ROOT, file))) { fail(`Font listed in SHA256SUMS is missing: ${file}`); continue; }
    const digest = createHash("sha256").update(readFileSync(join(ROOT, file))).digest("hex");
    if (digest !== m[1]) fail(`Font checksum mismatch: ${file}`);
  }
  note(`${lines.length} font checksums verified.`);
}

/* ---------- 6. Club facts that must never drift ---------- */
const required = [
  "25.318781", "55.35075", "wa.me/971569431688", "instagram.com/tsf_dxb/",
  "Sadaf Beach", "Al Mamzar", "5:45", "6:00", "Team Supboard Forever",
  "assets/logo/tsf-dxb-logo.png", "assets/images/og-cover.jpg",
  // identity & welcome (Muslim first, Arab heritage, open door)
  "Rooted in faith,", "Muslim first.", "Arab to the core.",
  "Nobody here is a guest.", "Many of our brothers are not Muslim.",
  "Muslim or not, Arab or not",
  // real map
  'id="mapTitle"', 'id="mapDesc"', "OpenStreetMap contributors",
  "<!-- MAP:START -->", "<!-- MAP:END -->",
  "<!-- HERO-ART:START -->", "<!-- HERO-ART:END -->"
];
for (const fact of required) {
  if (!html.includes(fact)) fail(`Required club fact/asset missing from index.html: ${fact}`);
}
const htmlNoSvgNs = html.split('xmlns="http://www.w3.org/2000/svg"').join("");
for (const bad of ["http://", "fonts.googleapis", "fonts.gstatic", "google-analytics", "googletagmanager", "cdn.", "unpkg", "jsdelivr"]) {
  if (htmlNoSvgNs.includes(bad)) fail(`Disallowed external or insecure reference in index.html: ${bad}`);
}
if (!/(?:var|const|let) DUBAI_OFFSET_MS = 4 \* 60 \* 60 \* 1000;/.test(appJs)) fail("Dubai UTC+4 offset constant is missing.");
if (!/RRULE:FREQ=WEEKLY;BYDAY=SA,SU/.test(appJs)) fail("Weekly Sat/Sun recurrence rule missing from calendar generator.");
if (!/TRIGGER:-PT45M/.test(appJs)) fail("45-minute calendar reminder missing.");
if (!/tsf-dxb-lang/.test(bootJs) || !/tsf-dxb-motion-paused/.test(bootJs)) fail("boot.js no longer restores language/motion preferences.");

/* ---------- 6b. Identity & welcome copy guards ---------- */
// The club owns its boards. Wording about "borrowed" boards and the old
// "find your tribe" tagline must never come back into shipped copy.
const shipped = [
  ["index.html", html],
  ["assets/js/app.js", appJs],
  ["404.html", read("404.html")],
  ["site.webmanifest", read("site.webmanifest")],
  ["README.md", read("README.md")]
];
for (const [file, text] of shipped) {
  if (/borrow/i.test(text)) fail(`Forbidden word "borrow" (case-insensitive) found in shipped file ${file}.`);
  if (/two boards/i.test(text)) fail(`Stale "two boards" wording found in ${file}.`);
  if (/find your tribe/i.test(text)) fail(`Old "find your tribe" tagline found in ${file}.`);
}
if (!/OpenStreetMap contributors/.test(html)) fail("Map attribution to OpenStreetMap contributors is missing.");
if (!/class="map"/.test(html)) fail("The inline geographic map is missing from index.html.");
const mapStart = html.indexOf("<!-- MAP:START -->");
const mapEnd = html.indexOf("<!-- MAP:END -->");
if (mapStart === -1 || mapEnd === -1 || mapEnd < mapStart) fail("Map markers missing or out of order in index.html.");
const heroStart = html.indexOf("<!-- HERO-ART:START -->");
const heroEnd = html.indexOf("<!-- HERO-ART:END -->");
if (heroStart === -1 || heroEnd === -1 || heroEnd < heroStart) fail("Hero art markers missing or out of order in index.html.");
// Generated blocks must stay in sync with their hand-authored sources.
for (const [label, script] of [["hero art", "scripts/inline-hero.mjs"], ["map", "scripts/map/build-map.mjs"]]) {
  try {
    execFileSync(process.execPath, [join(ROOT, script), "--check"], { stdio: "pipe" });
    note(`${label} inline SVG is in sync with its source.`);
  } catch (err) {
    fail(`${label} is out of sync with its source — run: node ${script}`);
  }
}

/* ---------- 7. Companion files ---------- */
for (const f of ["404.html", "robots.txt", ".nojekyll", "site.webmanifest", "README.md", "SECURITY.md", "package.json"]) {
  if (!existsSync(join(ROOT, f))) fail(`Missing companion file: ${f}`);
}
if (existsSync(join(ROOT, "package.json"))) {
  const pkg = JSON.parse(read("package.json"));
  if (Object.keys(pkg.dependencies || {}).length || Object.keys(pkg.devDependencies || {}).length) {
    fail("package.json declares dependencies — the site is meant to stay dependency-free.");
  }
}

/* ---------- Report ---------- */
console.log(`TSF DXB verify — ${pairCount} bilingual pairs checked, ${ids.size} ids, ${referenced.size} assets.`);
for (const n of notes) console.log(`  · ${n}`);
if (failures.length) {
  console.error(`\n✗ ${failures.length} problem(s) found:\n`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("\n✓ All checks passed.");
