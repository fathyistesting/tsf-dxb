#!/usr/bin/env node
/* ==========================================================================
   Sync the hand-authored hero illustration into index.html.
   Source of truth: assets/images/hero-dawn.svg
   Target: index.html, between the HERO-ART:START / HERO-ART:END markers.
   The SVG uses presentation attributes only (no <style>, no style=""), so it
   stays inside the page's strict CSP.
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..");
const src = path.join(repo, "assets/images/hero-dawn.svg");
const indexPath = path.join(repo, "index.html");

const raw = fs.readFileSync(src, "utf8").trim();
const start = raw.indexOf("<svg");
if (start === -1) throw new Error("hero-dawn.svg has no <svg> root");
let svg = raw.slice(start);
// The hero art sits inside an aria-hidden container: drop the standalone a11y
// bits and their ids so nothing is announced twice or duplicated.
svg = svg
  .replace(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" /, '<svg class="hero__svg" xmlns="http://www.w3.org/2000/svg" ')
  .replace(/\s+role="img"\s+aria-labelledby="[^"]*"/, "")
  .replace(/\s*<title[^>]*>[\s\S]*?<\/title>/, "")
  .replace(/\s*<desc[^>]*>[\s\S]*?<\/desc>/, "");
if (!svg.startsWith('<svg class="hero__svg"')) throw new Error("hero-dawn.svg root element changed unexpectedly");

const START = "<!-- HERO-ART:START -->";
const END = "<!-- HERO-ART:END -->";
let html = fs.readFileSync(indexPath, "utf8");
const a = html.indexOf(START);
const b = html.indexOf(END);
if (a === -1 || b === -1 || b < a) throw new Error("index.html is missing the HERO-ART markers");
const indent = "        ";
const body = svg.split("\n").map((l) => indent + l).join("\n");
if (process.argv.includes("--check")) {
  const current = html.slice(a + START.length + 1, b).replace(/\n {6}$/, "");
  if (current !== body) {
    console.error("hero: OUT OF SYNC — run `node scripts/inline-hero.mjs` to re-inline assets/images/hero-dawn.svg.");
    process.exit(1);
  }
  console.log(`hero: in sync (${(svg.length / 1024).toFixed(1)} KB inline SVG matches assets/images/hero-dawn.svg)`);
  process.exit(0);
}
html = html.slice(0, a + START.length) + "\n" + body + "\n      " + html.slice(b);
fs.writeFileSync(indexPath, html);
console.log(`hero: inlined ${(svg.length / 1024).toFixed(1)} KB into index.html`);
