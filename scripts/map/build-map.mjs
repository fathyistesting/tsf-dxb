#!/usr/bin/env node
/* ==========================================================================
   TSF DXB — true-to-geography map builder
   --------------------------------------------------------------------------
   Reads scripts/map/geo.json (trimmed OpenStreetMap extract, ODbL) and
   regenerates the inline <svg class="map"> inside index.html between the
   MAP:START / MAP:END markers. Never hand-edit the geometry in index.html —
   change this file or geo.json and re-run:

       node scripts/map/build-map.mjs

   The projection is equirectangular around the frame centre with a cosine
   correction for latitude, so distances are true to scale at this latitude:
       x = (lon - lon0) * 111320 * cos(lat0) * S   (+ centre)
       y = (lat0 - lat) * 110540 * S               (+ centre)
   North is up. The map is never mirrored in RTL.
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..", "..");
const geo = JSON.parse(fs.readFileSync(path.join(here, "geo.json"), "utf8"));

const F = geo.frame;
const VBW = F.vbw;
const VBH = F.vbh;
const S = VBW / F.w_m; // px per metre
const KX = 111320 * Math.cos((F.lat0 * Math.PI) / 180);
const KY = 110540;

const xy = (lat, lon) => [
  +(VBW / 2 + (lon - F.lon0) * KX * S).toFixed(1),
  +(VBH / 2 - (lat - F.lat0) * KY * S).toFixed(1),
];
const pts = (ring) => ring.map(([lat, lon]) => xy(lat, lon));
const polyD = (ring) =>
  "M" + pts(ring).map(([x, y]) => `${x} ${y}`).join("L") + "Z";
const lineD = (line) =>
  "M" + line.map(([lat, lon]) => xy(lat, lon).join(" ")).join("L");
const multiLineD = (lines) => lines.map(lineD).join("");
const multiPolyD = (rings) => rings.map(polyD).join("");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const fmt = (n) => (Math.round(n * 10) / 10).toString();

/* ---------- anchors ---------- */
const pin = xy(...geo.pin);
const gate = xy(...geo.carEntrance);
const toll = xy(...geo.tollBooth);
const parkingC = xy(...geo.mainParking);

/* walking suggestion: main parking -> park road -> past the toll booth -> beach -> pin */
const routeLL = [
  [25.3172, 55.3469],
  [25.3173, 55.3475],
  [25.31742, 55.34835],
  [25.31758, 55.34915],
  [25.31772, 55.34972],
  [25.3180, 55.35018],
  [25.31838, 55.3505],
  geo.pin,
];
const routeD =
  "M" + routeLL.map(([la, lo]) => xy(la, lo).join(" ")).join("L");

const TITLE_EN = "True-to-scale map of Sadaf Beach and Beach 4 at Al Mamzar Beach Park, Dubai";
const TITLE_AR = "خريطة بمقياس حقيقي لشاطئ الصدف والشاطئ 4 في حديقة شاطئ الممزر، دبي";
const DESC_EN = "Map of the Al Mamzar Beach Park peninsula in Dubai: Sadaf Beach faces the Arabian Gulf on the east, the park and its lagoon lie to the west, parking sits inside the park, and the car entrance is on the south side. The TSF DXB meeting pin marks Beach 4 on Sadaf Beach.";
const DESC_AR = "خريطة لشبه جزيرة حديقة شاطئ الممزر في دبي: يطلّ شاطئ الصدف على الخليج العربي شرقاً، وتمتدّ الحديقة وبحيرتها غرباً، وتقع المواقف داخل الحديقة، ومدخل السيارات من الجهة الجنوبية. يشير دبوس TSF DXB إلى الشاطئ 4 على شاطئ الصدف.";

/* ---------- build SVG ---------- */
const o = [];
const add = (s) => o.push(s);

const roadFill = { primary: 5, secondary: 4.4, tertiary: 3.6, residential: 2.6, unclassified: 2.6, service: 2.2, living_street: 2.2, pedestrian: 2.6 };
const roadCasing = { primary: 8.4, secondary: 7.4, tertiary: 6.4, residential: 4.6, unclassified: 4.6, service: 4, living_street: 4, pedestrian: 4.4 };
const atW = (cls, table) => table[cls] || table.unclassified;

add(`<svg class="map" viewBox="0 0 ${VBW} ${VBH}" role="img" aria-labelledby="mapTitle mapDesc">`);
add(`  <title id="mapTitle" data-en="${esc(TITLE_EN)}" data-ar="${esc(TITLE_AR)}">${esc(TITLE_EN)}</title>`);
add(`  <desc id="mapDesc" data-en="${esc(DESC_EN)}" data-ar="${esc(DESC_AR)}">${esc(DESC_EN)}</desc>`);
add(`  <defs>`);
add(`    <linearGradient id="mapWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A6772"/><stop offset=".5" stop-color="#0D4550"/><stop offset="1" stop-color="#072B35"/></linearGradient>`);
add(`    <linearGradient id="mapLand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DBCCB1"/><stop offset="1" stop-color="#C9B899"/></linearGradient>`);
add(`    <linearGradient id="mapPark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9DDB6"/><stop offset="1" stop-color="#A6C699"/></linearGradient>`);
add(`    <linearGradient id="mapSandG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8EACB"/><stop offset="1" stop-color="#EBD5A7"/></linearGradient>`);
add(`  </defs>`);

/* water */
add(`  <rect width="${VBW}" height="${VBH}" fill="url(#mapWater)"/>`);
add(`  <!-- open water: Arabian Gulf (east) and the lagoon (west) -->`);
add(`  <g class="map-waves" fill="none" stroke="#9BD4C8" stroke-width="1.5" stroke-linecap="round">`);
[
  "M596 126q11-7 22 0t22 0t22 0",
  "M636 170q11-7 22 0t22 0t22 0",
  "M604 214q11-7 22 0t22 0",
  "M680 92q11-7 22 0t22 0",
  "M566 540q11-7 22 0t22 0",
  "M628 604q11-7 22 0t22 0",
  "M690 590q11-7 22 0t22 0",
  "M746 614q11-7 22 0t22 0",
  "M640 380q11-7 22 0t22 0",
  "M34 312q11-7 22 0t22 0",
  "M60 356q11-7 22 0t22 0t22 0",
  "M24 408q11-7 22 0t22 0",
  "M120 52q11-7 22 0t22 0",
].forEach((d) => add(`    <path d="${d}"/>`));
add(`  </g>`);

/* land */
add(`  <!-- land (true coastline, clipped to the frame; see scripts/map/geo.json) -->`);
add(`  <g class="map-land">`);
add(`    <path d="${polyD(geo.land)}" fill="url(#mapLand)" stroke="#F8F1E6" stroke-opacity=".38" stroke-width="2.4" stroke-linejoin="round"/>`);
geo.islands.forEach((r) => add(`    <path d="${polyD(r)}" fill="url(#mapLand)" stroke="#F8F1E6" stroke-opacity=".38" stroke-width="2.4" stroke-linejoin="round"/>`));
add(`  </g>`);

/* park + gardens + pitches */
add(`  <!-- Al Mamzar Beach Park -->`);
add(`  <g class="map-park">`);
geo.park
  .filter((p) => String(p.name || "").includes("الممزر"))
  .forEach((p) => add(`    <path d="${polyD(p.ring)}" fill="url(#mapPark)" stroke="#5E8562" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"/>`));
add(`  </g>`);
if (geo.garden.length) {
  add(`  <path class="map-gardens" d="${multiPolyD(geo.garden)}" fill="#7FA877" fill-opacity=".42" fill-rule="evenodd"/>`);
}
if (geo.pitch.length) {
  add(`  <path class="map-pitches" d="${multiPolyD(geo.pitch.map((p) => p.ring))}" fill="#E9B98A" fill-opacity=".8" stroke="#B58C63" stroke-width=".6"/>`);
}

/* beaches */
add(`  <!-- beaches -->`);
add(`  <g class="map-beaches">`);
geo.beach.forEach((b) => add(`    <path d="${polyD(b.ring)}" fill="url(#mapSandG)" stroke="#D2B583" stroke-width="1" stroke-linejoin="round"/>`));
add(`  </g>`);

/* piers */
if (geo.piers.length) {
  add(`  <g class="map-piers" fill="none" stroke="#F3E6CF" stroke-width="1.8" stroke-linecap="round" opacity=".85">`);
  geo.piers.forEach((l) => add(`    <path d="${lineD(l)}"/>`));
  add(`  </g>`);
}

/* buildings */
add(`  <!-- buildings (context only) -->`);
add(`  <path class="map-buildings" d="${multiPolyD(geo.building)}" fill="#A8957A" fill-opacity=".55" fill-rule="evenodd"/>`);

/* parking */
add(`  <!-- parking inside the park -->`);
add(`  <g class="map-parking">`);
geo.parking.forEach((p) => add(`    <path d="${polyD(p.ring)}" fill="#F9EED9" stroke="#A98F69" stroke-width="1.3" stroke-linejoin="round"/>`));
add(`  </g>`);

/* footways */
if (geo.footways.length) {
  add(`  <!-- footpaths inside the park -->`);
  add(`  <path class="map-footways" d="${multiLineD(geo.footways)}" fill="none" stroke="#48664B" stroke-width="1.05" stroke-dasharray="1 3.4" stroke-linecap="round" opacity=".66"/>`);
}

/* minor roads */
add(`  <!-- roads: park lanes and neighbourhood streets -->`);
add(`  <g class="map-roads-minor" fill="none" stroke-linecap="round" stroke-linejoin="round">`);
const minorOrder = ["service", "living_street", "pedestrian", "unclassified", "residential"];
minorOrder.forEach((cls) => {
  const lines = geo.roadsMinor.filter((r) => r.cls === cls).map((r) => r.line);
  if (!lines.length) return;
  add(`    <path d="${multiLineD(lines)}" stroke="#A08A6B" stroke-width="${atW(cls, roadCasing) + 1.8}" opacity=".85"/>`);
});
minorOrder.forEach((cls) => {
  const lines = geo.roadsMinor.filter((r) => r.cls === cls).map((r) => r.line);
  if (!lines.length) return;
  add(`    <path d="${multiLineD(lines)}" stroke="#F7ECD6" stroke-width="${atW(cls, roadFill)}"/>`);
});
add(`  </g>`);

/* major roads */
add(`  <!-- roads: Al Khaleej St / Al Mamzar Beach St / Corniche Rd -->`);
add(`  <g class="map-roads-major" fill="none" stroke-linecap="round" stroke-linejoin="round">`);
const majorOrder = ["tertiary", "secondary", "primary"];
majorOrder.forEach((cls) => {
  const lines = geo.roadsMajor.filter((r) => r.cls === cls).map((r) => r.line);
  if (!lines.length) return;
  add(`    <path d="${multiLineD(lines)}" stroke="#8C7658" stroke-width="${atW(cls, roadCasing) + 2}" opacity=".9"/>`);
});
majorOrder.forEach((cls) => {
  const lines = geo.roadsMajor.filter((r) => r.cls === cls).map((r) => r.line);
  if (!lines.length) return;
  add(`    <path d="${multiLineD(lines)}" stroke="#FCF2DF" stroke-width="${atW(cls, roadFill)}"/>`);
});
majorOrder.forEach((cls) => {
  const lines = geo.roadsMajor.filter((r) => r.cls === cls).map((r) => r.line);
  if (!lines.length) return;
  add(`    <path d="${multiLineD(lines)}" stroke="#E2A44C" stroke-width="${cls === "tertiary" ? 1 : 1.3}" stroke-dasharray="7 8" opacity=".9"/>`);
});
add(`  </g>`);

/* walking route */
add(`  <!-- suggested walk: main parking -> past the toll booth -> Beach 4 -->`);
add(`  <g class="map-route">`);
add(`    <path d="${routeD}" fill="none" stroke="#F8F1E6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`);
add(`    <path d="${routeD}" fill="none" stroke="#FF6B45" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 9.4"/>`);
add(`  </g>`);
add(`  <text class="map-route-label" x="346" y="438" text-anchor="middle" data-en="Walk to Beach 4" data-ar="سيراً إلى الشاطئ 4">Walk to Beach 4</text>`);

/* car entrance gate icon */
add(`  <!-- car entrance from the south -->`);
add(`  <g class="map-gate" transform="translate(${gate[0]} ${gate[1]})">`);
add(`    <circle r="17" fill="#071C24" stroke="#FF6B45" stroke-width="3"/>`);
add(`    <path d="M-8 3.2v-3.4l2.6-5a2 2 0 0 1 1.9-1.3h7a2 2 0 0 1 1.9 1.3l2.6 5v3.4a1 1 0 0 1-1 1h-1.2a1 1 0 0 1-1-1v-1H-6.8v1a1 1 0 0 1-1 1H-7a1 1 0 0 1-1-1Zm3.3-4.6h9.4l-1.5-3H-3.2Z" fill="#F8F1E6"/>`);
add(`    <circle cx="-4.4" cy="1.2" r="1.3" fill="#FF6B45"/><circle cx="4.4" cy="1.2" r="1.3" fill="#FF6B45"/>`);
add(`  </g>`);

/* compass + scale */
add(`  <!-- compass (north is up — never mirrored in RTL) -->`);
add(`  <g class="map-compass-rose" transform="translate(56 58)">`);
add(`    <circle r="30" fill="#071C24" fill-opacity=".86" stroke="#F8F1E6" stroke-opacity=".32"/>`);
add(`    <path d="M0-18 7.5 6 0 1.5-7.5 6Z" fill="#FF6B45"/>`);
add(`    <text y="22" text-anchor="middle" class="map-compass" data-en="N" data-ar="ش">N</text>`);
add(`  </g>`);
add(`  <!-- scale bar: 200 m -->`);
add(`  <g class="map-scale" transform="translate(32 604)">`);
const barW = +(200 * S).toFixed(1);
add(`    <rect x="-14" y="-27" width="${fmt(barW + 34)}" height="38" rx="11" fill="#071C24" fill-opacity=".82" stroke="#F8F1E6" stroke-opacity=".22"/>`);
add(`    <path d="M0 0H${barW}M0-5V4M${fmt(barW / 2)}-3.5V4M${barW}-5V4" fill="none" stroke="#F8F1E6" stroke-width="2" stroke-linecap="round"/>`);
add(`    <text x="0" y="-9" class="map-scale-text" text-anchor="start">0</text>`);
add(`    <text x="${barW}" y="-9" class="map-scale-text map-scale-text--max" text-anchor="end" data-en="200 m" data-ar="٢٠٠ م">200 m</text>`);
add(`  </g>`);

/* labels */
add(`  <!-- place labels -->`);
add(`  <text class="map-label map-label--park" x="296" y="188" text-anchor="middle" data-en="Al Mamzar Beach Park" data-ar="حديقة شاطئ الممزر">Al Mamzar Beach Park</text>`);
add(`  <text class="map-label map-label--place" x="770" y="52" text-anchor="end" data-en="Sharjah" data-ar="الشارقة">Sharjah</text>`);
add(`  <text class="map-water-label" x="600" y="44" text-anchor="middle" data-en="ARABIAN GULF" data-ar="الخليج العربي">ARABIAN GULF</text>`);
add(`  <g class="map-label-sadaf">`);
add(`    <text class="map-label map-label--beach" x="392" y="306" text-anchor="end" data-en="Sadaf Beach" data-ar="شاطئ الصدف">Sadaf Beach</text>`);
add(`    <path d="M398 311 420 321" fill="none" stroke="#0B2A33" stroke-width="1.6" stroke-linecap="round"/>`);
add(`    <circle cx="421" cy="321.5" r="3" fill="#FF6B45" stroke="#0B2A33" stroke-width="1.2"/>`);
add(`  </g>`);
add(`  <g class="map-label-parking">`);
add(`    <text class="map-label map-label--small" x="${fmt(parkingC[0] - 4)}" y="${fmt(parkingC[1] + 6)}" text-anchor="middle" data-en="Parking" data-ar="مواقف">Parking</text>`);
add(`  </g>`);
add(`  <g class="map-callout map-callout--gate" transform="translate(${fmt(gate[0])} ${fmt(gate[1] + 32)})">`);
add(`    <rect x="-70" y="-2" width="140" height="32" rx="16" fill="#071C24" fill-opacity=".95" stroke="#FF6B45" stroke-opacity=".65" stroke-width="1.4"/>`);
add(`    <text x="0" y="20" text-anchor="middle" class="map-callout-text" data-en="Car entrance" data-ar="مدخل السيارات">Car entrance</text>`);
add(`  </g>`);

/* pin */
add(`  <!-- TSF DXB meeting point: 25.318781, 55.35075 -->`);
add(`  <g class="map-pin" transform="translate(${pin[0]} ${pin[1]})">`);
add(`    <circle r="10" fill="#FF6B45" fill-opacity=".22" class="map-pin-pulse ambient"/>`);
add(`    <circle r="20" fill="none" stroke="#FF6B45" stroke-width="2.6" class="map-pin-pulse ambient"/>`);
add(`    <circle r="36" fill="none" stroke="#FF6B45" stroke-width="1.4" opacity=".7" class="map-pin-pulse map-pin-pulse--late ambient"/>`);
add(`    <ellipse cx="0" cy="1.5" rx="11" ry="4" fill="#03131A" opacity=".45"/>`);
add(`    <path d="M0 0C-4-9-18-13-18-27A18 18 0 1 1 18-27C18-13 4-9 0 0Z" fill="#FF6B45" stroke="#071C24" stroke-width="3" stroke-linejoin="round"/>`);
add(`    <circle cy="-27" r="7" fill="#F8F1E6"/>`);
add(`    <circle cy="-27" r="3" fill="#071C24"/>`);
add(`  </g>`);
add(`  <g class="map-callout map-callout--pin" transform="translate(${fmt(pin[0] + 30)} ${fmt(pin[1] - 72)})">`);
add(`    <rect width="224" height="44" rx="22" fill="#071C24" fill-opacity=".95" stroke="#9BD4C8" stroke-opacity=".4" stroke-width="1.4"/>`);
add(`    <circle cx="23" cy="22" r="10" fill="#FF6B45"/><circle cx="23" cy="22" r="4" fill="#071C24"/>`);
add(`    <text x="132" y="28" text-anchor="middle" class="map-pin-label" data-en="Beach 4 · we meet here" data-ar="الشاطئ 4 · نقطة اللقاء">Beach 4 · we meet here</text>`);
add(`  </g>`);
add(`</svg>`);

const svg = o.join("\n");

/* ---------- inject into index.html ---------- */
const indexPath = path.join(repo, "index.html");
const START = "<!-- MAP:START -->";
const END = "<!-- MAP:END -->";
let html = fs.readFileSync(indexPath, "utf8");
const a = html.indexOf(START);
const b = html.indexOf(END);
if (a === -1 || b === -1 || b < a) {
  console.error("index.html is missing the MAP:START / MAP:END markers");
  process.exit(1);
}
const indent = "              ";
const indented = svg
  .split("\n")
  .map((l) => indent + l)
  .join("\n");
if (process.argv.includes("--check")) {
  const current = html.slice(a + START.length + 1, b).replace(/\n {12}$/, "");
  if (current !== indented) {
    console.error("map: OUT OF SYNC — run `node scripts/map/build-map.mjs` to regenerate the inline map.");
    process.exit(1);
  }
  console.log(`map: in sync (${(svg.length / 1024).toFixed(1)} KB inline SVG matches scripts/map/geo.json)`);
  process.exit(0);
}
html = html.slice(0, a + START.length) + "\n" + indented + "\n            " + html.slice(b);
fs.writeFileSync(indexPath, html);
console.log(`map: injected ${(svg.length / 1024).toFixed(1)} KB inline SVG into index.html`);

/* ---------- optional standalone preview ---------- */
const prevArg = process.argv.find((a) => a.startsWith("--preview="));
if (prevArg) {
  const out = prevArg.slice("--preview=".length);
  const css = `
  text{font-family:"Avenir Next","Helvetica Neue",Arial,sans-serif}
  .map-waves{opacity:.2}
  .map-water-label{font-size:13px;font-weight:700;letter-spacing:.26em;fill:#9BD4C8;opacity:.92}
  .map-label{font-size:16px;font-weight:700;fill:#0B2A33;letter-spacing:.01em;paint-order:stroke;stroke:#F8F1E6;stroke-opacity:.55;stroke-width:3px;stroke-linejoin:round}
  .map-label--park{font-size:15.5px}
  .map-label--place{font-size:13px;letter-spacing:.2em;text-transform:uppercase;fill:#3B3324;stroke-opacity:.3}
  .map-label--beach{font-size:14.5px}
  .map-label--small{font-size:12.5px}
  .map-compass{font-size:11px;font-weight:700;fill:#F8F1E6}
  .map-scale-text{font-size:10.5px;font-weight:700;fill:#F8F1E6;letter-spacing:.02em}
  .map-route-label{font-size:11.5px;font-weight:700;fill:#B53812;paint-order:stroke;stroke:#F8F1E6;stroke-opacity:.85;stroke-width:3.4px}
  .map-callout-text{font-size:14px;font-weight:700;fill:#F8F1E6}
  .map-pin-label{font-size:15px;font-weight:600;fill:#F8F1E6}
  .map-pin-pulse{transform-box:fill-box;transform-origin:center;animation:pinPulse 3.4s ease-out infinite}
  .map-pin-pulse--late{animation-delay:1.5s}
  @keyframes pinPulse{0%{transform:scale(.45);opacity:.95}70%,100%{transform:scale(1.6);opacity:0}}
  `;
  const standalone = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VBW} ${VBH}" width="${VBW}" height="${VBH}"><style>${css}</style>${svg}</svg>`;
  fs.writeFileSync(out, standalone);
  console.log("map: preview written to", out);
}
