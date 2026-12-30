# QA scripts (optional, not shipped)

Small dependency-free Chrome DevTools Protocol helpers used during development. They are **not** part of the published site (the Pages workflow only copies `index.html`, `404.html`, `robots.txt`, `site.webmanifest`, `.nojekyll` and `assets/`).

## Setup

```bash
# 1. serve the site
npm run serve                       # http://127.0.0.1:4173

# 2. start headless Chrome with a debugging port (once)
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --disable-gpu --hide-scrollbars --no-first-run \
  --remote-debugging-port=9333 --user-data-dir=/tmp/chrome-tsf-qa about:blank &
```

Environment overrides: `CDP_PORT` (default `9333`), `BASE_URL` (default `http://127.0.0.1:4173`).

## Scripts

| Script | What it does |
|---|---|
| `node scripts/qa/interactions.mjs` | 21-check regression suite: language switch, Arabic `.ics` (folding ≤ 75 octets), motion toggle + persistence, countdown, clipboard + toast, scroll progress/active nav, anchors, local resources, mobile menu, AR mobile overflow. Exits non-zero on failure. `QA_VERBOSE=1` prints the Arabic ICS. |
| `node scripts/qa/contrast.mjs` | Measures every visible text element on paper/sand/card surfaces against its composited background in EN and AR. Zero findings = no WCAG AA failures outside the art-backed hero/CTA/header (check those visually). |
| `node scripts/qa/screens.mjs --lang=en --out=/tmp/tsf-shots` | Screenshot tour of every section (desktop 1440×1000). Also reports CSS overflow (`scrollWidth/clientWidth`), CSP violations (`securitypolicyviolation`) and console logs. |
| `node scripts/qa/screens.mjs --lang=ar --out=/tmp/tsf-shots-ar` | Same tour in Arabic (RTL). |
| `node scripts/qa/screens.mjs --lang=en --width=390 --height=844 --mobile --menu --out=/tmp/tsf-shots-m` | Mobile tour incl. the menu dialog. |
| `node scripts/qa/og.mjs --out=/tmp/tsf-qa` | Renders the 1200×630 Open Graph frame → `og-raw.png`; convert with `sips -s format jpeg -s formatOptions 82 /tmp/tsf-qa/og-raw.png --out assets/images/og-cover.jpg`. |

> `interactions.mjs` asserts copy fragments (document titles, Arabic hero line). Update those assertions whenever the hero title or page title changes.
