# TSF DXB — Team Supboard Forever

The new home of **Dubai’s free sunrise paddle & kayak brotherhood** at Sadaf Beach, Al Mamzar. A hand-built, bilingual (English / العربية), zero-dependency static website with an original editorial “dawn dispatch” look: a paddler on the first light over Al Mamzar, screen-print posters, an illustrated map built on real OpenStreetMap geography, and just enough motion to feel like the water is breathing.

> **Rooted in faith, risen from the sea.**
> Muslim first. Arab to the core. Nobody here is a guest.
> A brotherhood wide enough for everyone — many of our members are not Muslim, and some are not Arab.
> Every Saturday & Sunday, 6:00 AM (arrive by 5:45 AM) · Sadaf Beach, Beach 4 · Al Mamzar Beach Park, Dubai.

---

## Why this rebuild is different

The previous site and repository were compromised, so nothing from them is loaded, trusted or bundled here. **The only asset carried over is the TSF DXB club logo.** Every other piece — copy, design, illustrations, map, motion, code, fonts, icons — is new for this project.

| | |
|---|---|
| **Stack** | Hand-written HTML, CSS and vanilla JS. No framework, no bundler, no `node_modules`, no runtime dependencies. |
| **Weight** | ~1 MB for the whole published site (fonts, logo, illustrations, 404 and social image included) — no framework, no polyfills, six self-hosted WOFF2 files, four original SVG scenes plus a tiling khatam pattern. |
| **Identity** | Proudly Muslim first, then Arab — Fajr-to-sunrise rhythm, gratitude, brotherhood and generosity; Gulf pearl-diving, dhows, gahwa and dates, sadu, poetry — and explicitly welcoming: many members are not Muslim or not Arab, and they are family from the first morning. |
| **Bilingual** | Full English + Arabic, with proper `dir="rtl"`, Arabic typography (no faux italics), mirrored hero/CTA art, hand-tuned RTL map labels and bidi-safe numbers, phones and handles. |
| **Resilient** | Progressive enhancement throughout. Without JavaScript the page still reads in English, shows every section and links out to WhatsApp/Maps/Instagram; only the live countdown, language switch, motion toggle, toasts and modal menu need JS. |
| **Private by default** | Zero cookies, zero analytics, zero third-party scripts, iframes, pixels or web-font CDNs. Only `localStorage` keys: `tsf-dxb-lang` and `tsf-dxb-motion-paused`. |
| **Locked down** | Strict CSP via `<meta>`, no inline styles or executable inline scripts in `index.html`, external links use `rel="noopener noreferrer"`, release workflow actions pinned to full commit SHAs. See [`SECURITY.md`](SECURITY.md). |

---

## What’s on the page

1. **Hero — “Rooted in faith, risen from the sea.”** An animated, hand-authored sunrise scene (inline SVG: sun rising through the skyline of dome and minarets, a paddler in thobe and ghutra on a coral board, dhows, khatam rosettes, glitter and ripples), the next-paddle dock with a live countdown to 6:00 AM Dubai time, an *Add to calendar* button and a motion toggle.
2. **Roots — “Muslim first. Arab to the core.”** The identity section: three pillars (Faith · Arab heritage · Brotherhood), an *open door* band — “Nobody here is a guest.” — and the club motto in Arabic «بالإيمان نبحر، وبالكرم نرسي، وبالأخوّة نبقى.» over a khatam star pattern.
3. **Story — “Dubai runs fast. The water doesn’t.”** Why TSF DXB exists, three short chapters, a pull-quote, a screen-print poster of an open oyster shell cradling a pearl before a coral sun, and the three big numbers: `50+` paddle buddies, `2` mornings every weekend, `AED 0` always.
4. **Morning — “A TSF morning, hour by hour.”** 5:45 arrival → 6:00 push-off → 7:00 gahwa and dates on the sand → occasional BBQs and sunsets, beside an illustrated poster of a dallah, three finjan cups and a dish of dates on a sadu-patterned cloth, with boards planted behind.
5. **Weekends — “Same water. Same time. Every weekend.”** The schedule card (Saturday + Sunday, 6:00 AM, Sadaf Beach, arrival note, RSVP + calendar), four program cards (Weekend Sunrise Paddle, Kayak Explore, Community Float, monthly Big Community Meetup), typical 6 AM conditions (clearly labelled *not a live forecast*) and a “no board, no problem” card.
6. **Find us — “The fun starts at first light.”** A full illustrated SVG map built from real OpenStreetMap geometry (east-facing Sadaf Beach, the park peninsula, Al Khan lagoon, Arabian Gulf, roads, parking, car entrance, dashed walking route, pin at the true coordinates), Google Maps and copy-coordinates actions, and the four practical details (address, parking, meeting point, pro tip).
7. **Rules — “Three rules. No fine print.”** Respect the ocean · Look out for each other · Good vibes only, with “paddle smart” side notes and a closing quote.
8. **Join — “Ready to paddle with us this weekend?”** Panoramic dawn scene (mosque skyline, dhows and seven paddlers), WhatsApp CTA, calendar button and the place/time line.
9. **Footer** — explore links, WhatsApp/Instagram/address, good-to-know, back to top. Plus a bilingual **404 page** (`404.html`) that finds its way home at any path depth.

### Little things worth noticing

- **Countdown** — computes the next Saturday or Sunday 06:00 in Dubai (fixed UTC+4, no DST) from the visitor’s own clock; ticks every 30 s; says “Starting soon” in the final minute.
- **Calendar (.ics)** — weekly recurring event (`RRULE:FREQ=WEEKLY;BYDAY=SA,SU`), 06:00–09:00 Dubai time with `GEO`, location, a 45-minute reminder, RFC 5545 line folding by **UTF-8 octet count** (so the Arabic calendar is valid too), localised in the active language. File: `tsf-dxb-weekend-paddle.ics`.
- **Copy coordinates** — `navigator.clipboard` on secure contexts with a `textarea`/`execCommand` fallback and a toast either way.
- **Motion toggle** — `#motion-toggle` flips `html.motion-paused`, persists the choice, swaps its label/icon, and respects `prefers-reduced-motion` on first visit.
- **Mobile menu** — native `<dialog>` with `showModal()`, body scroll lock, backdrop/Escape/link-close and auto-close above 1020 px.
- **Language switch** — updates every text node, `aria-label`, `alt`, `<title>`, description, Open Graph/Twitter tags and `og:locale`. Choice survives reloads (restored before first paint by `boot.js`).
- **Scroll craft** — scroll progress bar, `is-scrolled` header, active nav link, reveal-on-scroll via the individual `translate` property so hover transforms never fight it.

---

## Club facts (single source of truth)

| Fact | Value |
|---|---|
| Who | TSF DXB — Team Supboard Forever, a free, passion-driven SUP & kayak club; Muslim first, Arab to the core, open to all |
| When | Every **Saturday & Sunday**, paddle at **6:00 AM** — arrive by **5:45 AM** |
| Where | **Sadaf Beach, Beach 4, Al Mamzar Beach Park, Dubai** — enter via the car entrance, not the main gate |
| Parking | Inside the park, small entry fee |
| Exact spot | Confirmed in the WhatsApp group the evening before |
| Coordinates | `25.318781, 55.35075` → [Google Maps](https://www.google.com/maps/search/?api=1&query=25.318781,55.35075) |
| WhatsApp | [+971 56 943 1688](https://wa.me/971569431688) |
| Instagram | [@tsf_dxb](https://www.instagram.com/tsf_dxb/) |
| Typical 6 AM | 8–14 km/h breeze, calm/glassy water, 26–32 °C — *typical, not a live forecast* |
| Cost / joining | No membership, no fees, no booking. Club-owned boards & kayaks provided. 50+ members. |
| Rules | Respect the ocean · Look out for each other · Good vibes only |

These values are asserted by `scripts/verify.mjs` so they cannot silently drift.

---

## Project structure

```text
tsf-dxb/
├── index.html                  # Single page: markup, inline hero SVG, icon sprite, SVG map, JSON-LD
├── 404.html                    # Self-contained bilingual 404 with path-aware home link
├── site.webmanifest            # PWA metadata (name, colours, icons)
├── robots.txt                  # Allow all
├── .nojekyll                   # Serve files as-is on GitHub Pages
├── package.json                # Zero dependencies; only convenience scripts
├── assets/
│   ├── css/styles.css          # Design tokens, layout, components, RTL & motion rules
│   ├── js/boot.js              # Pre-paint: .js flag, stored language + motion
│   ├── js/app.js               # Language, menu, scroll, reveal, motion, countdown, ICS, toast, copy
│   ├── fonts/                  # 6 self-hosted WOFF2 + OFL licences + SHA256SUMS.txt
│   ├── images/                 # hero-dawn.svg, story-poster.svg, community-morning.svg,
│   │                           # cta-panorama.svg, khatam-tile.svg, grain.png, og-cover.jpg
│   └── logo/                   # TSF DXB logo: 320px, apple-touch-icon 180px, favicon 64px
├── scripts/
│   ├── verify.mjs              # Dependency-free integrity check (also run in CI)
│   ├── inline-hero.mjs         # Injects assets/images/hero-dawn.svg into index.html (--check)
│   ├── map/
│   │   ├── build-map.mjs       # Projection + SVG builder for the real-geography map (--check, --preview)
│   │   └── geo.json            # Trimmed OpenStreetMap geometry + POIs (© OpenStreetMap contributors, ODbL)
│   └── qa/                     # Optional CDP browser QA: interactions, contrast, screenshots, OG frame
├── docs/
│   ├── continuation.md         # Live handoff + work log: read this first when picking the project up
│   ├── content-audit.md        # What came from the old site vs. what is new; copy parity
│   └── design-notes.md         # Art direction, tokens, motion, RTL and accessibility notes
├── .github/
│   ├── workflows/pages.yml     # Verify → stage → deploy to GitHub Pages (SHA-pinned actions)
│   └── dependabot.yml          # Monthly action updates
├── SECURITY.md
└── README.md
```

---

## Run it locally

No install step — there are no dependencies.

```bash
# Option A: Node convenience script (uses Python's static server)
npm run serve            # → http://127.0.0.1:4173/

# Option B: plain Python
python3 -m http.server 4173 --bind 127.0.0.1

# Option C: any static file server, e.g.
npx serve .
```

Then open <http://127.0.0.1:4173/>. A static server is recommended (the clipboard and calendar features behave most realistically over `http://127.0.0.1`), though opening `index.html` directly mostly works too.

### Self-check

```bash
npm run verify      # node scripts/verify.mjs — no install required
```

The check fails the build if:

- any `data-en` / `data-ar` / `data-en-aria-label` / `data-en-alt` attribute is unpaired or empty, or if the initial English text drifts from `data-en`;
- an inline `style`, inline event handler, inline executable script, `<iframe>`, third-party script or `http://` reference sneaks into `index.html`;
- the CSP loses a required directive or gains `unsafe-inline`, `unsafe-eval`, a wildcard or a remote script origin;
- a `target="_blank"` link lacks `rel="noopener noreferrer"`, or is not HTTPS;
- an internal anchor, `<use>` symbol, local asset, manifest icon or CSS `url()` reference is broken;
- a font checksum in `assets/fonts/SHA256SUMS.txt` no longer matches;
- a club fact (coordinates, WhatsApp, Instagram, times, place, assets) is missing, or a companion file / font / image is absent;
- identity copy or the key welcome line (“Nobody here is a guest.”) goes missing, or stale wording about club boards being lent out / the old tagline returns to a shipped file;
- the inline hero SVG or the inline map drifts out of sync with its generator (`node scripts/inline-hero.mjs --check`, `node scripts/map/build-map.mjs --check`), or the map loses its OpenStreetMap attribution;
- `package.json` ever grows a dependency.

---

## Editing guide

### Copy & translations

- Visible text lives in `index.html` as `<tag data-en="English" data-ar="العربية">English</tag>`. The initial text node must match `data-en` (the verifier enforces it).
- ARIA labels: `data-en-aria-label` / `data-ar-aria-label`. Image alts: `data-en-alt` / `data-ar-alt`.
- JS-generated strings (page title, meta description, countdown units, toasts, calendar title/description/alarm) live in the `STRINGS` dictionary at the top of `assets/js/app.js`.
- The HTML is authored **mobile-first in English** and switched at runtime by `applyLanguage()` in `app.js`.
- **Voice:** proud Muslim first, then Arab; warm, dignified, never tokenistic. The welcome is part of the hospitality, not a disclaimer — keep “Nobody here is a guest.” and the open-door paragraphs when editing, and never claim non-Muslim members are Muslim or invent numbers about them.
- Arabic typography: `.italic` display accents are disabled under `html[lang="ar"]`; display/heading elements fall back to the Alexandria stack; letter-spacing is reset. When adding new text, check both directions — see [docs/design-notes.md](docs/design-notes.md).

### Schedule, countdown & calendar

- Dubai is fixed UTC+4 (`DUBAI_OFFSET_MS` in `app.js`). Paddle start is 06:00 Dubai = 02:00 UTC on Saturday/Sunday. `getNextPaddle()` scans eight local days and always returns a strictly future slot.
- The `.ics` generator builds the next occurrence, then repeats weekly on `SA,SU` for 3 hours. Update titles/locations in `STRINGS` (both languages) if the meeting point ever changes.
- If the schedule ever moves, update it in **all** of: copy blocks, `getNextPaddle()`, `buildIcs()`, `formatPaddleDate()` suffix (`timeSuffix`), JSON-LD, `site.webmanifest` description, `404.html` and `scripts/verify.mjs` required facts.

### Design tokens

All colours, fonts, shadows, radii, easing and layout sizes are CSS custom properties at the top of `assets/css/styles.css` (`:root`). The palette:

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#071C24` | Night water, text, dark sections |
| `--teal` | `#0E4B4F` | Deep sea gradient |
| `--sea` | `#187B78` | Sea, accents |
| `--foam` | `#9BD4C8` | Foam highlights, dark-section secondary text |
| `--sand` | `#F2E5D1` | Sand surfaces |
| `--paper` | `#F8F1E6` | Page paper |
| `--coral` | `#FF6B45` | Energy, stamps, markers, fills and icons on dark |
| `--coral-deep` | `#B53812` | Small orange text on light surfaces (kickers, numbers, the stat “+”) — AA-safe |
| `--marigold` | `#FFCB7C` | Sunrise light, primary CTA |
| `--red` | `#C92B2B` | Small accents only |

### Art, icons & map

- Illustrations are original SVG files in `assets/images/` and inline SVG in `index.html`.
  - `assets/images/hero-dawn.svg` is the **source of truth** for the hero scene. Edit it, then run `node scripts/inline-hero.mjs` to re-inline it between `<!-- HERO-ART:START -->` and `<!-- HERO-ART:END -->` (never hand-edit the inline copy; `--check` verifies sync).
  - `story-poster.svg`, `community-morning.svg` and `cta-panorama.svg` are referenced as `<img>`/CSS art; `khatam-tile.svg` is the repeating 8-point star lattice behind the Roots section.
  - The illustrated map is generated: `scripts/map/geo.json` → `node scripts/map/build-map.mjs` injects the SVG between `<!-- MAP:START -->` and `<!-- MAP:END -->`; `--check` verifies sync and `--preview=out.svg` writes a standalone file. Never hand-edit map geometry. Geography is never mirrored in RTL — labels re-anchor instead.
- All UI icons come from one inline `<symbol>` sprite at the top of `<body>` (`#i-whatsapp`, `#i-arrow-right`, `#i-crescent`, `#i-shell`, `#i-khatam`, …). Reference them with `<svg class="icon" aria-hidden="true"><use href="#i-name"/></svg>`.
- `og-cover.jpg` (1200×630) is a frame of the live hero at 1200×630 with the motion toggle and dock hidden. Re-shoot it if the hero changes.

---

## Deploying to GitHub Pages

The site is ready for **GitHub Pages via GitHub Actions** (and works on any static host).

1. Create a new repository and push this folder to the `main` branch.
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main` (or run the “Deploy to GitHub Pages” workflow manually). The workflow:
   - checks out with `persist-credentials: false`;
   - runs `node scripts/verify.mjs`;
   - checks whether Pages is switched on for the repository — if it isn’t, the run stays green and skips deployment with a notice (so private repositories on the Free plan, which cannot serve Pages, never show a red build);
   - otherwise runs `actions/configure-pages`, stages only the public files (`index.html`, `404.html`, `robots.txt`, `site.webmanifest`, `.nojekyll`, `assets/`) into `_site/`, uploads the artifact and deploys with `actions/deploy-pages`.
4. Every action is pinned to a full commit SHA with its release tag in a comment. Dependabot opens a monthly PR when newer releases exist. Re-verify SHAs before merging.

> **Private repositories:** GitHub Pages for a private repository needs GitHub Pro, Team or Enterprise. On the Free plan, either keep the repository private (the workflow still verifies every push) or make it public when you are ready to go live, enable Pages with Source = GitHub Actions, and re-run the workflow.

All URLs are **relative**, so the site works at a user page (`https://user.github.io/`), a project page (`https://user.github.io/tsf-dxb/`) or a custom domain without changes. `404.html` detects deep 404 paths and repairs its own logo/home links.

**Subpath note for `og:image`:** Open Graph crawlers prefer absolute URLs. Most platforms resolve relative `og:image` values against the page URL, but for the most reliable social cards, add absolute `og:image` / `og:url` tags once the final domain is known.

### Other hosts

Netlify, Cloudflare Pages, Vercel, S3 + CloudFront, nginx — upload the repository root as static files. If the host supports custom headers, mirror the CSP from `index.html` as a real HTTP header and add `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` and `Permissions-Policy` (see `SECURITY.md`).

---

## Accessibility & performance

- Semantic landmarks (`header`, `nav`, `main`, sections with labelled headings, `footer`), skip link, visible `:focus-visible` rings, 44 px+ touch targets, `aria-current`/`aria-pressed`/`aria-expanded` states.
- Full keyboard support: native `<dialog>` menu, buttons for language, motion, copy and calendar, no keyboard traps.
- `prefers-reduced-motion: reduce` disables ambient SVG motion, marquee, entrances and smooth scrolling; the in-page motion toggle offers the same without changing OS settings.
- Colour contrast was chosen for AA on both dark and paper surfaces; the palette is tested at 390 px, 768 px, 1024 px, 1200 px and 1440 px widths.
- Self-hosted fonts with `font-display: swap`, preload for the two primary Latin faces, inline SVG art (no image requests for the hero, map or icon sprite), `width`/`height` on raster-free `<img>` illustrations, lazy-loading below the fold, and zero render-blocking scripts (`boot.js` is tiny, `app.js` is deferred).

## Browser support

Evergreen Chrome, Edge, Firefox and Safari (desktop + iOS/Android). Uses `:has()`-free CSS, `dialog`, `IntersectionObserver`, `Intl.DateTimeFormat`, `Blob`, CSS nesting-free rules and logical properties. On browsers without `<dialog>` the mobile menu falls back to a plain anchor list (still in the DOM).

## Content, assets & credits

- **Logo** — TSF DXB club mark (the only asset reused from the old site), re-encoded to `assets/logo/tsf-dxb-logo.png` (320 px), `apple-touch-icon.png` (180 px) and `favicon.png` (64 px).
- **Illustrations** — originally authored SVG scenes for this rebuild: `hero-dawn.svg`, `story-poster.svg`, `community-morning.svg`, `cta-panorama.svg`, `khatam-tile.svg`, plus the inline illustrated map and icon sprite. *(Automated image generation was unavailable at build time; these were drawn by hand instead — which also keeps them tiny, sharp and CSP-friendly.)*
- **Map data** — © OpenStreetMap contributors, available under the Open Database License (ODbL). Only derived, trimmed geometry lives in `scripts/map/geo.json`.
- **Typefaces** — self-hosted via Fontsource WOFF2 builds, licences in `assets/fonts/OFL-*.txt`:
  - **Fraunces** 6.0.2 (normal + italic) — display serif
  - **Instrument Sans** 6.0.0 (normal + italic) — UI/body
  - **Alexandria** 6.0.1 (Arabic + Latin) — Arabic display & body
- **Copy** — club facts carried over from the original TSF DXB site; all wording rewritten, expanded and localised for this rebuild. Arabic lines were edited to read naturally in MSA with a light Khaleeji warmth.
- **Content provenance** is documented in [`docs/content-audit.md`](docs/content-audit.md); the visual system in [`docs/design-notes.md`](docs/design-notes.md).

## Known limits

- No backend — RSVPs happen on WhatsApp, as they always have. No forms, no account, no database.
- The countdown and calendar use the visitor’s device clock (in Dubai time); a wildly wrong clock will show a skewed countdown.
- Conditions (8–14 km/h, 26–32 °C) are typical values and labelled as such — no live weather feed by design.
- `og:image` is relative until a production domain is chosen.
- The Arabic preference is applied before paint for layout (`lang`, `dir`), but visible text swaps when deferred `app.js` runs; on very slow devices a brief English flash is possible on first load in Arabic mode.
- `404.html` carries its own small inline style/script block (self-contained by necessity) under its own restrictive CSP; `index.html` has none.

---

Made with care in Dubai. **Always free. Always welcoming.**
