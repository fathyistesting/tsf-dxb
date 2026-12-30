# Content audit & provenance

This document records **what the site says, where every fact came from, and what was newly made** for the rebuild. It is meant to be read before changing club facts or copy.

## 1. Source & handling of the old site

- The previous TSF DXB site repository was treated as **untrusted** after the compromise.
- Its files were inspected only as plain text in an isolated temporary directory outside this project. No script, package, skill, workflow, browser extension or symlink from that repository was executed, installed, imported or copied into this site.
- The public club facts and the bilingual copy were read from the old site’s translations source as reference material.
- The **only binary/artistic asset reused** is the TSF DXB club logo (public mark), which was re-encoded locally with `sips` into three PNG sizes:
  - `assets/logo/tsf-dxb-logo.png` (320 px)
  - `assets/logo/apple-touch-icon.png` (180 px)
  - `assets/logo/favicon.png` (64 px)

Everything else — layout, type system, illustrations, map, icons, motion, code, copy edits and translations — was produced new for this build.

## 2. Club facts carried over (and verified on the live site)

| Fact | Value used on the new site | Where it appears |
|---|---|---|
| Club name | TSF DXB — Team Supboard Forever | Header/footer brand, `<title>`, manifest, JSON-LD, 404, calendar |
| What it is | Dubai’s free, passion-driven SUP & kayak community | Hero, story, meta description, manifest, JSON-LD |
| Schedule | Every Saturday & Sunday, paddle at **6:00 AM**; **arrive by 5:45 AM** | Hero dock, ticker, story, morning timeline, schedule card, programs, 404, meta, calendar |
| Location | **Sadaf Beach, Beach 4, Al Mamzar Beach Park, Dubai** | Hero, schedule, find-us info items, map labels, CTA, footer, manifest, JSON-LD, calendar |
| Entrance & parking | Car entrance, not the main gate; parking inside the park for a small fee | Schedule card, find-us info items, map (parking + car entrance), morning timeline, program note |
| Exact meetup spot | Confirmed in WhatsApp the evening before | Schedule card, morning caption, find-us info item, conditions note, calendar description |
| Coordinates | `25.318781, 55.35075` | Map actions, copy-coordinates button, Google Maps link, JSON-LD, calendar `GEO`/`URL`, verify script |
| WhatsApp | `+971 56 943 1688` · `wa.me/971569431688` | Header, hero, schedule, CTA, footer, mobile menu, 404 |
| Instagram | `@tsf_dxb` · `instagram.com/tsf_dxb/` | Footer, ticker, mobile menu, JSON-LD `sameAs` |
| Typical 6 AM conditions | Wind 8–14 km/h, calm/glassy water, 26–32 °C — **not a live forecast** | Conditions card, ticker; disclaimer states values are typical and live updates are shared in WhatsApp |
| Community size | 50+ members | Hero proof, story stats, ticker |
| Gear | Boards and kayaks provided by the club/community; no rental or purchase needed | Hero proof, kayak program note, “no board?” card, mobile menu |
| Cost & joining | No membership, no fees, no booking; just message or show up | Hero, story, schedule, CTA, ticker, footer, JSON-LD `Offer` (price 0 AED) |
| Gatherings | Weekend Sunrise Paddle · Kayak Explore · Community Float · monthly Big Community Meetup; occasional BBQs/sunsets | Programs grid, morning timeline (“Fire, food, sunset”), ticker |
| The three rules | Respect the Ocean · Look Out for Each Other · Good Vibes Only | Rules section, CTA/footer tone |

### Editorial expansions (consistent with the club’s spirit, not new hard facts)

The old site’s facts were expanded into fuller editorial copy. These are **voice and guidance**, not new claims of fact:

- Reassurance lines such as “If you can float, you belong.”, “No egos, no agenda.” and “The water doesn’t ask for your title.”
- **Identity & belonging (2026-12-30):** “Muslim first. Arab to the core.”, the three Roots pillars, “Nobody here is a guest.”, “Many of our brothers are not Muslim. Many are not Arab. They carry boards, pour coffee and belong here completely.”, “Many in our crew are not Muslim, and many are not Arab — nobody here asks where you came from or how you pray; you are one of us from the first morning.”, “Muslim or not, Arab or not, there is a board here with your name on it.”, and the creed «بالإيمان نبحر، وبالكرم نرسي، وبالأخوّة نبقى.» (“By faith we sail, by generosity we drop anchor, by brotherhood we remain.”). These are **values and hospitality**, not new claims about members: they do not state how many members are non-Muslim, do not claim the club prays together, and do not quote Qur’an or hadith. “After Fajr” and the dawn framing are descriptive of the 6:00 AM timing.
- Practical guidance under the three rules: leave nothing behind; nobody paddles alone; check the weather, wear a leash, know your limits, follow park instructions, leave before sunset.
- The hour-by-hour narrative (arrive → push off → coffee → occasional BBQ/sunset) is a stylistic retelling of the club’s morning routine and its occasional BBQs/sunsets.
- The arrival-by-5:45 / “pro tip” framing (arrive 10–15 minutes early) is derived from the published 5:45 arrival guidance.
- Conditions card wording (“Usually glorious”, metrics layout) restates the published typical values; disclaimer prevents it being read as a forecast.

If any of this editorial voice is changed, keep the facts table above intact or update **all** places listed.

## 3. Sections & copy sources

| Section | Old-site basis | What is new |
|---|---|---|
| Hero | Free club, WhatsApp CTA, key facts, weekend schedule, open to all | Identity headline “Rooted in faith, risen from the sea.”, kicker pill “Muslim · Arab · Always free”, inclusive lead, whisper, proof chips (“Our own boards & kayaks”, “50+ in the brotherhood”), next-paddle dock (live countdown), motion toggle, original sunrise SVG scene |
| Ticker | Fee-free, club boards, all levels, weekend schedule, Al Mamzar, no booking | Marquee design and sequence (repeated group for a seamless loop) with identity lines |
| Roots | — | **New identity section:** “Muslim first. Arab to the core.”, three pillars (Faith · Arab heritage · Brotherhood), the open-door band “Nobody here is a guest.”, and the Arabic creed «بالإيمان نبحر، وبالكرم نرسي، وبالأخوّة نبقى.» with English rendering, on a khatam star lattice |
| Story | Origin story, “real people, calm water, good vibes”, no fees/egos/agenda, 50+ members | Chapter structure, quote, stats, original screen-print poster (oyster shell & pearl) with rotating stamp |
| Morning | 5:45 arrival, 6:00 start, coffee, BBQs/sunsets, WhatsApp spot confirmation | Timeline layout, time rail, original illustrated still life (dallah, finjan, dates, sadu cloth, boards) |
| Weekends | Schedule, four gatherings, gear provided, conditions | Schedule card, four program cards with vibe tags and notes, “no board?” card, conditions card |
| Find us | Address, car entrance, parking fee, spot confirmation, coordinates, Google Maps link | Illustrated SVG map built from real OpenStreetMap geometry (see `scripts/map/`), action buttons, four info items, copy-coordinates UX |
| Rules | Three rules; safety guidance (“paddle smart”) | Numbered layout with side annotations, quote card, icons |
| Join / footer | WhatsApp, place, time, Instagram, good-to-know | Panoramic CTA with mirrored art, footer columns, back-to-top |
| 404 | — | New bilingual self-contained page |
| Meta / JSON-LD / manifest | Name, location, description | New descriptions, `SportsClub` JSON-LD, web manifest |

## 4. Bilingual parity

- **218 translation pairs** are attached directly to the English-authored HTML: `data-en` / `data-ar` (text), `data-en-aria-label` / `data-ar-aria-label`, `data-en-alt` / `data-ar-alt`.
- The initial text node of every translated element matches `data-en`; `scripts/verify.mjs` fails if it doesn’t and if any pair is incomplete.
- JS-side strings (document title, meta description, OG/Twitter text, countdown units, motion toggle labels, toasts, calendar title/description/location/alarm) live in `STRINGS` (en/ar) in `assets/js/app.js`.
- Language is stored in `localStorage` under `tsf-dxb-lang`; `boot.js` applies `lang="ar"` and `dir="rtl"` before first paint.
- **Arabic was edited, not machine-dumped:** lines were rewritten for natural MSA with a light Khaleeji warmth (e.g. «جذورنا الإيمان، والبحر أصلنا.», «مسلمون أولاً. وعربٌ إلى النخاع.», «ما أحدٌ عندنا بضيف.», «إذا قدرت تطفو، فمكانك بيننا.»), brand-consistent terms were chosen for the four gatherings, and numbers, times, coordinates, phone numbers and the Instagram handle are wrapped or styled with bidi isolation where needed. The welcome is phrased as Arab hospitality (ضيافة) rather than as a disclaimer.
- Things intentionally left in Latin script/numerals: `TSF DXB`, `EN`, `WhatsApp`, `@tsf_dxb` (wrapped in `<bdi dir="ltr">`), coordinates (wrapped with `dir="ltr"`), and the illustrative map’s script-specific labels (each has both languages).
- Dates in the countdown use `Intl.DateTimeFormat` with `ar-AE-u-nu-latn` and Latin digits so the number is instantly readable in both languages; countdown units are Arabic.

## 5. Distances from the old bilingual copy

- Some old Arabic lines read like literal translations of English idioms (the former “find your tribe” hook, etc.); these were re-rendered as idiomatic Arabic while keeping meaning, and the hook itself was retired in favour of the identity line “Rooted in faith, risen from the sea.”
- The old site used the club name, the gathering names and the rules in slightly different phrasings between EN/AR; the new site keeps one consistent glossary:

| English | العربية |
|---|---|
| Rooted in faith, risen from the sea. | جذورنا الإيمان، والبحر أصلنا. |
| Muslim · Arab · Always free | مسلم · عربي · مجاني دائماً |
| Muslim first. Arab to the core. | مسلمون أولاً. وعربٌ إلى النخاع. |
| Nobody here is a guest. | ما أحدٌ عندنا بضيف. |
| By faith we sail, by generosity we drop anchor, by brotherhood we remain. | بالإيمان نبحر، وبالكرم نرسي، وبالأخوّة نبقى. |
| Team Supboard Forever | فريق التجديف الدائم |
| Weekend Sunrise Paddle | تجديف شروق نهاية الأسبوع |
| Kayak Explore | استكشاف الكاياك |
| Community Float | لقاء المجتمع المفتوح |
| Big Community Meetup | اللقاء الكبير |
| Respect the Ocean | احترم البحر. |
| Look Out for Each Other | انتبه لبعضك. |
| Good Vibes Only | طاقة طيبة فقط. |

## 6. Automated guardrails

`node scripts/verify.mjs` (run in the deploy workflow) enforces:

- translation pairs complete and initial English text consistent with `data-en`;
- no inline styles, inline event handlers, inline executable scripts, iframes or remote scripts on `index.html`;
- required CSP directives present and free of unsafe tokens;
- external new-tab links carry `rel="noopener noreferrer"` and are HTTPS;
- all internal anchors resolve and ids are unique;
- all local assets referenced from HTML, CSS, manifest exist and are non-empty;
- font checksums match `assets/fonts/SHA256SUMS.txt`;
- the club facts (coordinates, WhatsApp, Instagram, Sadaf Beach, Al Mamzar, 5:45, 6:00, club name, logo, OG image) are present;
- identity and welcome copy is present (“Rooted in faith,”, “Muslim first.”, “Arab to the core.”, “Nobody here is a guest.”, “Many of our brothers are not Muslim.”, “Muslim or not, Arab or not”), and the map keeps its bilingual title/description and OpenStreetMap attribution;
- shipped files (`index.html`, `app.js`, `404.html`, `site.webmanifest`, `README.md`) contain no stale wording about borrowed/lent club boards, no “two boards” and no old tagline;
- the inline hero art and inline map are in sync with their generators (`--check`), so editing the source SVG/generator without re-injecting fails the build;
- calendar logic keeps the Saturday/Sunday weekly rule and the 45-minute reminder, and the countdown keeps the Dubai UTC+4 constant;
- no dependencies were added to `package.json`.

## 7. Known gaps / deliberate choices

- No live weather: by design, and labelled in the UI.
- No online booking/forms: the club runs on WhatsApp.
- No member testimonials or names are quoted (none were verifiable from the public site); the stats use only the published “50+ members”.
- Automated image generation was unavailable during the build, so all imagery is hand-authored vector art. If real event photos are added later, they must come from the club with permission and should include EN/AR alt text (`data-en-alt` / `data-ar-alt`).
- Map geometry is derived from OpenStreetMap (© OpenStreetMap contributors, ODbL) and trimmed to the Al Mamzar frame; it is accurate to OSM at extraction time, not a live map. The pin is the exact club coordinate; the dashed walking path from car entrance to pin is illustrative.
- The identity and welcome lines are editorial voice agreed with the club’s brief; they deliberately avoid inventing member counts, founding dates, or religious claims about the club’s activities.
