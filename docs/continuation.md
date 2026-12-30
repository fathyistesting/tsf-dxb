# Continuation & work log

> **For any agent (or human) picking this up:** read this file first. It records the current state, the brief being worked on, the plan, every decision, and what remains. Append to the **Progress log** at the bottom as you finish each step so the next person can continue from the exact point you stopped.

---

## 1. Current state (after the “Muslim & Arab identity + art/map overhaul” task, 2026-12-30)

| | |
|---|---|
| Repo | `https://github.com/fathyistesting/tsf-dxb` (**private**, default branch `main`) |
| Local folder | `/Users/home/Developer/tsf-dxb` |
| GitHub CLI | logged in as `fathyistesting` (scopes `repo`, `workflow`); other stored accounts are invalid/timeout — ignore them |
| Latest commit | `git log -1` — identity/art/map overhaul on top of `08ee79f` (baseline verified commits: `7bb7b78`, `5ac92ca`, `be72621`, `08ee79f`) |
| Hosting | Not deployed. Private repo on GitHub **Free** plan → Pages not available until repo is public or plan upgraded. Workflow probes Pages and skips deploy green until then. |
| Local preview | `python3 -m http.server 4173 --bind 127.0.0.1` from the repo root → http://127.0.0.1:4173/ (headless Chrome CDP on port 9333, profile `$TMP/chrome-cdp`) |
| Stack | Hand-written HTML/CSS/vanilla JS, **zero dependencies**, no build step. `package.json` only has convenience scripts. |
| Fonts | Self-hosted WOFF2 (Fraunces 6.0.2, Instrument Sans 6.0.0, Alexandria 6.0.1) with OFL licences + `assets/fonts/SHA256SUMS.txt` (verifier checks hashes) |
| Only reused old asset | TSF DXB club logo (`assets/logo/*.png`, re-encoded 320/180/64). Nothing else from the old/compromised repo. |
| Facts (do not drift) | Every Sat & Sun **6:00 AM**, arrive **5:45 AM**; **Sadaf Beach, Beach 4, Al Mamzar Beach Park, Dubai**, via car entrance; coords `25.318781, 55.35075`; WhatsApp `+971 56 943 1688` / `wa.me/971569431688`; Instagram `@tsf_dxb`; typical 6 AM 8–14 km/h, calm, 26–32 °C (not a live forecast); 50+ members; **club-owned** boards & kayaks provided (never “borrowed”); no fees / no membership / no booking; four gatherings (Sunrise Paddle, Kayak Explore, Community Float, Big Community Meetup) + BBQs/sunsets; three rules. |
| Identity (do not dilute) | Proud Muslim first, then Arab: “Rooted in faith, risen from the sea.”, Roots section “Muslim first. Arab to the core.”, Arabic creed «بالإيمان نبحر، وبالكرم نرسي، وبالأخوّة نبقى.», khatam stars, crescent, mosque skyline, dhows, oyster shell & pearl, dallah/finjan/sadu. **And explicitly welcoming:** “Nobody here is a guest.”; many members are not Muslim / not Arab and are family from the first morning; good manners = the door stays open. Keep both halves together — welcome is hospitality, not dilution. |
| Design concept (baseline) | “Dawn Dispatch” editorial screen-print travel journal. Ink `#071C24`, teal `#0E4B4F`, sea `#187B78`, foam `#9BD4C8`, sand `#F2E5D1`, paper `#F8F1E6`, coral `#FF6B45`, coral-deep `#B53812`, marigold `#FFCB7C`, red `#C92B2B`. |
| Bilingual | Inline `data-en` / `data-ar` (+ `-aria-label`, `-alt` twins; initial text = `data-en`), JS `applyLanguage()` in `app.js`, `localStorage` keys `tsf-dxb-lang`, `tsf-dxb-motion-paused`. Boot script applies lang/dir before paint. |
| Security | Strict CSP meta on `index.html` (no inline style/scripts; only inline `application/ld+json`), zero third-party requests, external links `rel="noopener noreferrer"`, workflow actions pinned to commit SHAs, Dependabot monthly. |
| Docs | `README.md`, `SECURITY.md`, `docs/content-audit.md`, `docs/design-notes.md`, this file. |

### Commands

```bash
cd /Users/home/Developer/tsf-dxb
npm run verify                         # node scripts/verify.mjs (no install needed) — must pass before every push
npm run serve                          # static server on 127.0.0.1:4173
node scripts/qa/interactions.mjs       # 21-check browser regression suite (needs server + headless Chrome on CDP 9333)
node scripts/qa/contrast.mjs           # WCAG AA text contrast audit (EN + AR)
node scripts/qa/screens.mjs --lang=en --out=/tmp/tsf-shots        # EN desktop screenshots
node scripts/qa/screens.mjs --lang=ar --out=/tmp/tsf-shots-ar     # AR desktop screenshots
node scripts/qa/screens.mjs --lang=en --width=390 --height=844 --mobile --menu --out=/tmp/tsf-shots-m
node scripts/qa/og.mjs --out=/tmp/tsf-qa   # then sips -s format jpeg -s formatOptions 82 /tmp/tsf-qa/og-raw.png --out assets/images/og-cover.jpg
```

Headless Chrome for the QA scripts (start once):

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
  --no-first-run --remote-debugging-port=9333 --user-data-dir=/tmp/chrome-tsf-qa about:blank &
```

`scripts/qa/README.md` documents each script. QA helpers are **not** shipped to Pages.

### Where things live

| File | Notes |
|---|---|
| `index.html` (~1273 lines) | Whole page. Order: head/meta/JSON-LD → body: icon sprite (`<symbol id="i-*">`, incl. `i-crescent`, `i-shell`, `i-khatam`) → mobile `<dialog id="mobile-menu">` → header → `main` (`#top` hero, ticker, `#roots`, `#story`, `#morning`, `#weekends`, `#find-us`, `#rules`, `#join`) → footer → toast → scripts `boot.js`, `app.js` (defer). Inline hero SVG sits between `<!-- HERO-ART:START/END -->` inside `#hero .hero__art`; inline map SVG sits between `<!-- MAP:START/END -->` inside `#find-us .map-card`. Never hand-edit either generated block. |
| `assets/css/styles.css` (~4068 lines) | Tokens at top (`:root`), reset, shared type (`.kicker`, `.section-head`), then section blocks in page order, then `html[lang="ar"]` / `html[dir="rtl"]` blocks, then media queries. `html.motion-paused` & `prefers-reduced-motion` pause `.ambient`. |
| `assets/js/boot.js` | Adds `.js`, restores language/motion from `localStorage` before paint. |
| `assets/js/app.js` (~568 lines; `STRINGS` carry the new titles/descriptions) | `STRINGS` (en/ar meta + JS strings + calendar strings), `applyLanguage`, ICS builder (`foldLine`, `utf8Length`, `buildIcs`, `getNextPaddle` with `DUBAI_OFFSET_MS = 4*60*60*1000`), motion toggle, dialog menu, countdown, copy coords, toast, scroll/reveal observers. No `innerHTML`. |
| `assets/images/` | `hero-dawn.svg` (source of truth for the inline hero), `story-poster.svg`, `community-morning.svg`, `cta-panorama.svg`, `khatam-tile.svg` (120×120 seamless 8-point star tile used by `.roots__pattern`), `grain.png`, `og-cover.jpg` (1200×630). |
| `scripts/inline-hero.mjs` | Inlines `assets/images/hero-dawn.svg` into `index.html` (keeps `<title>`/`<desc>`/`role` out, adds `class="hero__svg"`); `--check` verifies sync. |
| `scripts/map/` | `build-map.mjs` (real OSM projection + illustrated SVG, `--check`, `--preview=out.svg`) and `geo.json` (trimmed OSM geometry + POIs, © OpenStreetMap contributors ODbL). |
| `assets/logo/` | `tsf-dxb-logo.png` (320), `apple-touch-icon.png` (180), `favicon.png` (64). |
| `scripts/verify.mjs` | Guardrail check: bilingual pair parity, initial text === `data-en`, no inline styles/handlers/scripts, CSP directives, external link rel/HTTPS, anchors/ids, assets exist, font SHA-256, club facts + identity/welcome copy + map attribution present, forbidden stale wording (`borrow`/`two boards`/old tagline) absent from shipped files, hero & map `--check` sync, app.js constants, companion files, zero deps. **Update its `required` list when facts/assets change.** |
| `404.html` | Self-contained bilingual 404 (own inline style/script + own CSP). |
| `.github/workflows/pages.yml` | checkout → verify → probe Pages API (`pages: read`) → if enabled: configure-pages → stage `_site/` allow-list → upload artifact; deploy job needs Pages enabled. Actions pinned by SHA. |

---

## 2. The new brief (from the club, verbatim — 2026-12-30)

> no  borrowed boards , we are muslims and arabs , please make the website show how power we are
>
> please also fix the photos you make its looking not ok , it has alot of issues , also the map  need to be more accurate in the view please check the real photos of maps  , please do a great thing , that show how good we are as a muslims , then arabs
>
> please first document anything you did , so other agents can contuino from where you stop anytime

### What the club is asking for (interpretation — read together with §3 constraints)

1. **“No borrowed boards.”** Remove every suggestion that the club borrows boards. The single line `index.html:433` (“two borrowed boards”) must go. Elsewhere the copy says boards & kayaks are *provided by the club* — keep “Boards & kayaks provided” (club fact) but never “borrowed”. Add a guard in `scripts/verify.mjs` so the word “borrow” can never come back in shipped copy (allow “burden” etc. — match `borrow` only).
2. **Identity: proudly Muslim, then Arab.** The site should feel unmistakably Muslim and Arab — dignified, warm, strong — not generic “beach club” branding:
   - Foreground the club's faith and heritage: dawn (Fajr) timing, gratitude (*الحمد لله*), peace (*سلام*), brotherhood (*أخوّة*), generosity (*كرم*), hospitality (*أهلًا وسهلًا*).
   - Arab heritage of the Gulf: pearl diving (“Sadaf” = صدف, pearl oyster shell), dhow sailing, the sea as livelihood and blessing; Arab hospitality and poetry.
   - Visual language: Islamic geometric pattern (8-fold girih / khatam stars), crescent + dawn light, mosque skyline (minaret + dome) within the Dubai skyline, Arabic calligraphic display line(s) as design centrepieces, Arabic first in pairing/ordering where natural. Respectful, never tokenistic or mock-religious; no depictions of God's name, no misquoted Quran/hadith — if a religious phrase is used, only well-known authentic ones (e.g. الحمد لله, سبحان الله, الله أكبر, بسم الله) and in context. No new hard facts about the club.
   - Arabic should be first-class: refined MSA with Khaleeji warmth; make sure the Arabic version feels like the original, not a translation.
3. **Fix the illustrations (“photos”).** Current SVG scenes look crude: simplified flat human silhouettes (hero paddler with awkward raised arm; community poster with blobby figures, odd teal dress, clumsy boards), schematic skyline, little craft. They must be replaced/rebuilt with real artistic quality. Image-generation tool was failing with an empty-balance error at baseline — **try once** early; if it still fails, hand-author far better vector art (honest note stays in docs). Final art must: be original, self-hosted, CSP-compatible (`img-src 'self'`; inline SVG allowed), performant, and work in LTR + RTL.
4. **Accurate map.** Current map is invented geography (wrong coastline, blob lagoon, arbitrary parking/roads/Beach 4 pin). Rebuild using **real geography of Al Mamzar Beach Park** (OpenStreetMap data / real map references) so the water, park boundary, beaches, lagoon, roads, car entrance, parking, and the `25.318781, 55.35075` pin are where they actually are; keep the illustrated style, bilingual labels, RTL behaviour, Google Maps + copy-coords actions.
5. **Document first & continuously** (this file + log entries) and push so other agents can continue at any moment.

---

## 3. Non-negotiable constraints

- **Never** load/execute anything from the old compromised repo (isolated reference copy lives under `$TMP/paddle-old-src/…/translations.ts`; copy only, never execute). Only the club **logo** is reused from it.
- Zero runtime dependencies, no bundler, no npm packages. `package.json` stays dependency-free (verifier enforces).
- No inline `style=` / inline event handlers / inline executable scripts in `index.html`; strict CSP meta intact (only inline `application/ld+json`). `404.html` is the only exception (own tiny style/script + own CSP).
- No third-party requests, fonts, scripts, iframes, analytics, cookies. External links HTTPS + `rel="noopener noreferrer"`.
- Every visible string must have EN + AR (`data-en`/`data-ar`, initial text = `data-en`, twin `-aria-label`/`-alt`). JS strings in `STRINGS` (both languages). Update `scripts/verify.mjs` if thresholds change (currently `pairCount >= 150`; baseline 195).
- All club facts in §1 remain accurate; don't invent new facts (e.g., don't claim the club holds prayers, don't claim the club was founded in a specific year, don't claim specific member numbers beyond 50+). “After Fajr” framing is safe: at 6:00 AM Dubai time is after Fajr begins and before sunrise all year (sunrise ≈ 5:30–7:05).
- RTL: layout mirrors; art mirrors only when explicitly decided; map geography is **never** mirrored — labels are re-anchored instead. Numbers/phone/handle/coords wrapped with `bdi`/`dir="ltr"` where needed.
- Keep `prefers-reduced-motion` + motion toggle working for any new animation. Title/meta/OG/JSON-LD must stay consistent.
- After every batch: `npm run verify`, interactions, contrast, screenshots EN/AR desktop + mobile, re-shoot `og-cover.jpg` if hero changed, commit, push.

---

## 4. Plan for this task (checklist)

### Phase 0 — Handoff & tooling ✅
- [x] Copy QA tooling into `scripts/qa/` (cdp, interactions, contrast, screens, og) with `CDP_PORT`/`BASE_URL` env overrides + README
- [x] Write this continuation doc with baseline, brief, plan, commands
- [x] Commit & push so remote is always resumable

### Phase 1 — Research & diagnosis
- [x] Check if image generation works now (one attempt). **Result: still fails — “balance is empty” (OpenCode API billing). Do not retry; hand-author SVG.**
- [x] Study real geography of Al Mamzar Beach Park (OSM tiles/Overpass; web references) around `25.318781, 55.35075`; identify Sadaf Beach, Beach 4, lagoon, car entrance, parking, roads, borders (see §5b)
- [x] Create map projection script (lat/lon → SVG coords) so the new map is geographically faithful (generator `scripts/map/build-map.mjs`, data in `scripts/map/`)
- [x] Audit every copy mention of boards identity/heritage to edit

### Phase 2 — Identity & copy (EN + AR)
- [x] Remove “borrowed boards”; add verifier rule `no "borrow"` in `index.html` + `app.js` + 404/manifest/README
- [x] Rework hero: headline/kicker/lead/whisper to lead with faith + Arab pride + strength (keep conversion clarity, WhatsApp CTA, countdown dock)
- [x] Add a dedicated **identity section** `#roots` (“Muslim first. Arab to the core.”): three pillars (Faith · Arab heritage · Brotherhood), open-door band, Arabic creed + English rendering
- [x] Weave identity through existing sections (story chapters, morning timeline, schedule, rules, closing) without losing any club facts
- [x] Update `STRINGS` JS strings (title, meta, OG, calendar, toasts) to match; update JSON-LD description, manifest
- [x] Keep Arabic first-class (original MSA with warmth, no literal translation, Arabic creed as centrepiece, RTL map label re-anchoring) without breaking persistence keys
- [x] Add Islamic/Arab visual motifs: khatam-star tile, crescent + dawn, mosque skyline, dhows, shell/pearl, dallah/finjan, sadu cloth
- [x] Update `docs/content-audit.md` glossary + copy table; `docs/design-notes.md`; `README.md`

### Phase 3 — Art overhaul
- [x] Decide path: image gen unavailable (empty balance) → hand-authored SVG (generators kept outside repo in `$TMP/work/`)
- [x] New hero scene (paddler in thobe/ghutra on coral board, sun rising through mosque/majlis skyline, dhows, khatam rosettes); `hero-dawn.svg` → `inline-hero.mjs` → `index.html`; `og-cover.jpg` re-shot
- [x] Redo `story-poster.svg` (shell & pearl poster), `community-morning.svg` (dallah/finjan/dates/sadu still life), `cta-panorama.svg` (mosque skyline + 7 paddlers) — screen-print consistency
- [x] RTL decisions: hero/CTA mirror, map never mirrors (labels re-anchor); verified EN/AR at 390 and 1440 px
- [x] All art original and self-hosted; generation failure + OSM attribution documented in README/docs

### Phase 4 — Accurate illustrated map
- [x] Build SVG map from real OSM geometry (coast, park, beaches, lagoon, roads, car entrance, parking, paths), styled to match site
- [x] Pin at true `25.318781, 55.35075`; labels: Sadaf Beach, Beach 4, Al Mamzar Beach Park, car entrance, parking, Sharjah, Arabian Gulf; EN + AR with RTL label anchors (+ compass, scale bar, walking route)
- [x] Keep Google Maps + copy-coordinates actions; caption now “True to real geography · Map data © OpenStreetMap contributors” / AR twin
- [x] Mobile + desktop + AR overlap tests

### Phase 5 — QA, docs, push
- [x] `verify.mjs` extended (forbidden wording, identity/welcome copy, map attribution, hero/map `--check` sync, new assets), passing
- [x] interactions (copy assertions updated), contrast = 0, CSP = 0 violations, overflow none, mobile menu fine
- [x] Screenshot review EN/AR desktop + mobile for every section (hero, roots, story, morning, map, join, 404, OG card)
- [x] Update README/design-notes/content-audit/continuation; commit + push
- [x] Final report to user (repo private, nothing deployed)

---

## 5. Diagnosis snapshot (baseline)

- **Illustrations:** flat geometric SVG scenes. Weaknesses: crude human figures (stick-like arms, blobby hands/hair, the community poster's figures read as headless/crude), awkward hero paddler silhouette with raised straight arm, generic skyline, low detail depth. Rebuild with proper figure drawing (confident silhouette/illustration with real anatomy & clothing: ghutra/abaya optional), layered light, texture and Islamic/Arab motifs.
- **Map:** invented coastline (west-facing bay), blob lagoon, arbitrary pin. Real location check needed.
- **Copy:** 1 “borrowed boards” line. Zero mention of Islam, Arabs, Gulf heritage, pearl diving, Fajr. Brand tagline “Team Supboard Forever” (keep — it's the club name) + Arabic “فريق التجديف الدائم” (could be “فريق التجديف إلى الأبد” — review).
- **Images generation:** baseline: `tools.generate_image` returned empty-balance error; do not assume it is still broken — verify once.

---

## 5b. Real geography research (OSM, 2026-12-30)

Raw reference extract lives outside the repo in `$TMP/mapref/` (`geom.json`, `gates.json`, `land.json`, tiles z16–z18, debug renders in `$TMP/mapwork/`). Only derived, trimmed geometry goes into `scripts/map/` with OSM ODbL attribution (“© OpenStreetMap contributors”).

**What is actually there** (this corrects the old invented map, which had water to the west):

- **Sadaf Beach** (OSM `Al-Mamzar Park - Sadaf Beach (5)`, way 10573404) is an **east-facing** beach on the Arabian Gulf on the east side of the Al Mamzar Beach Park peninsula. Polygon bbox: lat `25.3176–25.3198`, lon `55.3500–55.3515` (about 200 m × 150 m). The club pin `25.318781, 55.35075` sits at its south-east waterline. Water is to the **east/south-east**; park is to the **west**.
- **Park**: `leisure=park` way 24504053, bbox lat `25.3159–25.3278`, lon `55.3447–55.3547` — a peninsula between the **Al Khan Lagoon** (`بحيرة الخان`, relation 10903284) on the west and the **Arabian Gulf** (`الخليج العربي`) on the east; lagoon channel/creek mouth crosses the south around lat `25.312–25.316`, lon `55.349–55.353`. South-west of the park (across Al Khaleej St) is Dubai mainland (Al Mamzar / Al Khan blocks).
- **Beaches inside the park**: Sadaf Beach (east, above) + Danah Beach (way 210558634) which wraps the north/west of the peninsula along the lagoon; the old map's “lagoon blob” is wrong — the lagoon is the large water body on the **west** side.
- **Car entrances** (OSM says “Vehicle entrance into the park”): outer vehicle gate `25.31603, 55.34868` (south, from the Al Khaleej St / Al Mamzar Beach St roundabout) and inner toll booth `25.31745, 55.34971` (on the park road just north of the gate, right at the south tip of the beach). For visitors by car, “Car entrance” = `25.31603, 55.34868`. Pedestrian entrance `25.31815, 55.34795` (not needed on the map).
- **Parking** (`amenity=parking`): main fan-shaped car park centred ~`25.3172, 55.3469` (ways 10574161/201129851/201129854/201129855/387681977/10574160/10574198) about 250–300 m west of the pin; another car park at `25.3215–25.3230, 55.3511–55.3520` north of Sadaf Beach. Arrival by car: gate → toll booth → main parking → walk east to the beach (~280 m).
- **Roads**: `Al Khaleej Street` (`شارع الخليج`, primary/secondary) runs SW–NE and feeds the park roundabout; inside the park only `service`/`unclassified` roads + footways; `Corniche Road Al Mamzar` (Sharjah) lies on the far east side beyond the frame. No public road crosses the beach.
- **Frame chosen for the map** (matches old card aspect ≈ 800×640): 1400 m × 1120 m centred `25.3190, 55.3498` → lat `25.31393–25.32407`, lon `55.34284–55.35676`, equal metres-per-unit with cos(lat) correction (`KX = 111320·cos(25.319°) ≈ 100 630 m/°`, `KY = 110 540 m/°`). The pin is at ≈ (575, 201) in an 800×640 viewBox. (Exact numbers are produced by the generator; do not hand-edit coordinates.)

**Map design intent**: illustrated but true-to-geography — east-facing Sadaf Beach with the pin at the waterline, real park/beach/lagoon/roads/parking shapes, marked car entrance + parking + a short dashed walking route to the pin, compass pointing up (north is up; no RTL mirroring of geography), labels EN/AR, caption “Map data © OpenStreetMap contributors”, plus the existing Google Maps + copy-coordinates actions.

## 5c. Follow-up request — welcoming non-Muslim members (2026-12-30, same day)

> “we have many members non muslims at the team , how can we edit the website to not to feel bad for them but at the same time show them our good manners”

**Approach — hospitality completes identity, it does not dilute it:**
- Keep “Muslim first. Arab to the core.” and the three pillars intact. Add the Arabian/Islamic duty of *karam* (generosity) and *adab* (good manners) as the reason the door is wide open.
- New **open-door band** in `#roots` (between pillars and creed): kicker “An open door”, heading **“Nobody here is a guest.”** (“ما أحدٌ عندنا بضيف.”), body: many brothers are not Muslim and many are not Arab; they carry boards, pour coffee and belong completely; faith taught good manners, and good manners mean the door stays open, the coffee stays poured and your seat is saved.
- **Pillar 1 (Faith):** “Good character is the only status that counts — and good character always makes room for everyone.”
- **Pillar 2 (Arab heritage):** “And the sea asks no one about faith or homeland — it carries whoever comes to it with respect.”
- **Pillar 3 (Brotherhood):** “Many in our crew are not Muslim, and many are not Arab — nobody here asks where you came from or how you pray; you are one of us from the first morning.”
- **Hero lead:** “…and a brotherhood wide enough for everyone… open to all.” **Whisper:** “Strong in faith. Open to all. At home on the sea.”
- **Roots lead:** “…and both are why the door is wide open.”
- **Rule 03:** “Every faith and every nationality shares the same fire and the same coffee.”
- **CTA lead:** “…Muslim or not, Arab or not, there is a board here with your name on it.”
- **Footer blurb + meta/OG/Twitter/JSON-LD/manifest/`app.js` STRINGS:** “…and a door wide open to everyone.”
- **Arabic** written as original hospitality phrasing, not translationese: «مسلمون أولاً، وعربٌ يجري البحر في عروقنا — وأخوّةٌ تتّسع للجميع.» / «ما أحدٌ عندنا بضيف.» / «والبحر لا يسأل أحداً عن دينه ولا عن بلده — بل يحمل كلَّ من يقصده باحترام.» / «مسلماً كنت أو لا، عربياً أو لا، فلك عندنا لوحٌ يحمل اسمك.»
- **Never:** invent member counts (“many” is deliberately qualitative), suggest non-Muslims must convert or pray, or add religious formulas the club didn’t author (only الحمد لله, already present). Verify guards now require the welcome lines alongside the identity lines.

## 6. Progress log (newest at the bottom)

- **2026-12-30 (start of task)** — baseline tagged by commit `5ac92ca`; copied QA scripts into `scripts/qa/`; wrote this file. No site content changed yet.
- **2026-12-30 (research)** — `tools.generate_image` retried once → still fails with empty balance; **decision: hand-author all new SVG art** (hero, story poster, community morning, CTA panorama, khatam pattern tile). Downloaded OSM tiles + Overpass geometry for Al Mamzar; findings recorded in §5b (beach is east-facing). Next: copy/identity rewrite, then art, then map generator.

- **2026-12-30 (identity copy rewrite)** — `#roots` section + hero/ticker/story/morning/weekends/rules/CTA/footer/meta rewritten EN+AR; icons `i-crescent`, `i-shell`, `i-khatam`; Arabic creed; verifier gains borrow/two-boards/old-tagline guards and identity requirements. `app.js` STRINGS, manifest, 404 aligned. (All under the same uncommitted overhaul until the next commit.)
- **2026-12-30 (art)** — hand-authored SVG generators in `$TMP/work/` (outside repo): `hero.py` → `hero-dawn.svg` (thobe/ghutra paddler, sun through mosque/majlis skyline, dhows, khatam rosettes, glitter/ripples), `story.py` → `story-poster.svg` (oyster shell & pearl before coral sun), `morning.py` → `community-morning.svg` (dallah, 3 finjan, dates, sadu cloth, boards), `cta.py` → `cta-panorama.svg` (mosque skyline + 7 paddlers); `khatam-tile.svg` authored for the Roots pattern. Rendered and visually reviewed (`$TMP/mapwork/*.png`). `scripts/inline-hero.mjs` added (`--check` in verify). `og-cover.jpg` re-shot from the live hero with hidden motion toggle/dock.
- **2026-12-30 (map)** — `scripts/map/build-map.mjs` + `geo.json`: real OSM geography projected to 800×640 (east-facing Sadaf Beach, park peninsula, Al Khan lagoon, Arabian Gulf, Al Khaleej St, car entrance, parking, dashed walking route, pin at 25.318781,55.35075), bilingual EN/AR labels with RTL `text-anchor` overrides, compass, scale bar, khatam pin; caption + OpenStreetMap attribution; `--check`/`--preview`. CSS map typography rewritten. Moved the “ARABIAN GULF” water label to x=600 to avoid collision with Sharjah.
- **2026-12-30 (welcome for non-Muslim members)** — see §5c. Open-door band + hero/roots/pillars/rules/CTA/footer/meta/STRINGS tweaks; CSS `.roots__open*` (+ `text-wrap: balance`); verifier requires the welcome lines; `interactions.mjs` checks `#roots`, open-door heading, map pin/credit and absence of forbidden wording; `screens.mjs` adds `#roots` target.
- **2026-12-30 (QA + docs)** — `verify` passes (218 pairs, 78 ids, 19 assets, hero+map sync); interactions all PASS; contrast 0 low-contrast EN & AR; screenshots EN/AR 1440 and 390 with 0 CSP violations / no overflow; OG card rebuilt. README, design-notes, content-audit, continuation updated. Working tree committed and pushed.
