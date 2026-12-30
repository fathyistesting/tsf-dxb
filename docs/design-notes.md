# Design notes — “Dawn Dispatch”

A handoff for whoever edits the site next. It covers the idea, the visual system, the motion rules, and how right-to-left Arabic is handled.

## 1. The idea

TSF DXB isn’t a gym, a tour operator or a startup. It’s a Muslim, Arab brotherhood of the sea that meets at dawn on a Dubai beach because the water is glassy and the company is good — and the door is wide open to everyone. The design is built around **one image**: *a man doing a great thing* — a paddler in thobe and ghutra standing on a coral board in the first light, paddle in hand, before a skyline of dome and minarets.

That moment is treated like the cover of a **screen-printed travel journal** (“Dawn Dispatch”):

- **Ink-dark sea** vs. **warm shell paper**, with the page alternating between night-water sections and paper/sand sections like spreads in a journal.
- **Coral and marigold** reserved for sunrise energy: one primary action per view, stamps, numbers, underlines.
- **Editorial serif** (Fraunces) with true italics for emotional phrases, set large with tight leading; **Instrument Sans** for clear, friendly body copy; **Alexandria** for Arabic so the two languages feel equally designed.
- **Identity first, then Arab heritage:** the Roots section pairs three pillars (Faith · Arab heritage · Brotherhood) with an *open door* band (“Nobody here is a guest.”), the Arabic motto «بالإيمان نبحر، وبالكرم نرسي، وبالأخوّة نبقى.» and a tiling 8-point **khatam** star lattice. Islamic and Gulf motifs — khatam stars, crescent, mosque skyline, dhows, pearl oyster, dallah and finjan, sadu pattern, dates — are drawn with restraint and respect, never as costume.
- **Hand-authored illustrations** carry the imagery: a sunrise paddle scene, a shell-and-pearl screen-print poster, a gahwa-and-dates still life, and a panoramic dawn paddle with seven paddlers. All vector, all original.
- **Tiny human touches** instead of corporate polish: a rotated ticker like a strip of tape, a postage-stamp badge on the poster, handwritten-feeling italic whispers, dashed walking paths on the map, a coffee-at-7:05 note.
- **Motion like water**: slow glow breathing, reflection and ripple drift, floating paddler, gently pulsing map pin, reveal on scroll. Never bouncing, never busy, always pausable.

## 2. Colour

Defined once in `:root` (`assets/css/styles.css`).

| Token | Value | Role |
|---|---|---|
| `--ink` | `#071C24` | Night water; dark sections, primary text on light |
| `--ink-deep` | `#04151B` | Footer / hero vignette |
| `--ink-2` | `#0A2A33` | Secondary dark surface |
| `--teal` | `#0E4B4F` | Deep-sea gradients |
| `--sea` | `#187B78` | Sea accent |
| `--foam` | `#9BD4C8` | Secondary text & linework on dark |
| `--sand` | `#F2E5D1` | Sand surfaces, alternating light sections |
| `--paper` | `#F8F1E6` | Base paper |
| `--paper-2` | `#FCF8F1` | Lightest card surface |
| `--coral` | `#FF6B45` | Energy, stamps, icons on dark, primary button fill |
| `--coral-deep` | `#B53812` | Kickers, chapter/rule numbers and the stat “+” on light surfaces (AA-safe) |
| `--marigold` | `#FFCB7C` | Sunrise light, headline accent on dark, primary CTA on dark |
| `--sun` | `#FFB45C` | Sun halo gradient |
| `--red` | `#C92B2B` | Rare small accents (logo-adjacent warmth) |
| `--text` | `#0B2A33` | Soft-ink body copy on light |
| `--muted` | `#46626A` | Secondary copy on light |
| `--line` / `--line-light` | `rgba(7,28,36,.14)` / `rgba(248,241,230,.16)` | Hairline rules |

Practical notes:

- `--coral` (`#FF6B45`) is **not** used for small text on light surfaces (it fails AA). Small orange text on paper/sand uses `--coral-deep`; coral stays for fills, icons, borders and illustration.
- Body text on light uses `--text` / `--muted`; on dark use `--paper` / `rgba(248,241,230,.8)` / `--foam`.
- Contrast was measured in-browser for every visible text element in both languages over its rendered background: **zero** text elements under WCAG AA (4.5:1 normal, 3:1 large). If you introduce a new colour pairing, measure it — especially orange-on-sand.

## 3. Typography

Self-hosted variable fonts in `assets/fonts/` (OFL, checksummed):

| Family | Files | Use |
|---|---|---|
| **Fraunces** (opsz/wght/SOFT) | `fraunces-latin-wght-normal.woff2`, `fraunces-latin-wght-italic.woff2` | Display serif: hero, `h2`, `h3` in cards, pull-quotes, stats, times; italics for accent phrases |
| **Instrument Sans** | `instrument-sans-latin-wght-normal.woff2`, `-italic.woff2` | Body, UI, buttons, nav, labels, captions; small italic for whispers |
| **Alexandria** | `alexandria-arabic-wght-normal.woff2`, `alexandria-latin-wght-normal.woff2` | All Arabic (display + body), with `unicode-range` splitting so Arabic pages only download what they need |

Rules of thumb:

- Fluid display sizes use `clamp()`; `h2` is typically `clamp(2.6rem, 5.6vw, 5rem)` with `line-height: .98–1.05` and `letter-spacing: -0.02em…-0.04em` where the Fraunces look wants it.
- Eyebrow/kicker: 0.78 rem, 700, uppercase, `letter-spacing: .18em`, `--coral-deep` on light / `--marigold` on dark, with a short 34 px rule built with `::before`.
- Body copy: 17 px base, 1.65 line-height; leads are 1.1–1.25 rem with 1.6 line-height.
- **Arabic:** never italicise (CSS forces `font-style: normal` on display/italic elements under `html[lang="ar"]`), reset tracking, switch display/heading/quote/stat/body families to `var(--font-ar)`, and open line-height to ~1.55–1.85. Arabic headlines are sized slightly differently (`clamp(2rem, 10.2vw, 3.4rem)` on mobile, larger on desktop) so they fill the same visual width.
- Numerals: `font-variant-numeric: tabular-nums lining-nums` on stats, countdowns and times.

## 4. Layout & components

- `--container` max 1360 px with fluid gutter `clamp(20px, 5vw, 64px)`. Sections breathe: `padding-block: clamp(84px, 11vw, 156px)`.
- Dark/light rhythm: hero (night) → ticker → roots (ink, khatam pattern) → story (paper) → morning (deep teal) → weekends (sand) → find-us (ink) → rules (paper) → join (night panorama) → footer (ink).
- Rounded, soft geometry: cards `26px`, pills `999px`, soft ink-tinted shadows, 1.5 px hairline borders on light cards.
- **Hero** — inline SVG scene (1600×1000) filling the right/back with a shade gradient for text contrast; left column: kicker pill, two-line headline, lead, italic whisper, WhatsApp CTA + ghost link with arrow-in-circle, proof list with coral checks; bottom dock with countdown pill, date block and calendar button. Decorative corner marks (`.hero__meta`). Motion toggle floats at the top-right of the hero.
- **Ticker** — coral strip rotated `-1.1deg`, slightly oversized, duplicated content for a seamless loop, sparkle separators.
- **Roots** — ink section over a faint tiling khatam star lattice (`khatam-tile.svg` via `.roots__pattern`). Two-column head (kicker + `h2` “Muslim first. Arab to the core.” + lead); three `.pillar` cards (Faith · Arab heritage · Brotherhood) each with a glyph chip and number; an *open door* band (`.roots__open`, dashed inner frame, coral/marigold glow) carrying “Nobody here is a guest.” and the welcome paragraph; then the creed card (`.roots__creed`): Arabic motto in Alexandria between diamond rules, a small starred ornament, and an English rendering.
- **Story** — two-column spread: poster (open oyster shell cradling a pearl before a coral sun) + coral stamp (`#i-leaf`), rotated slightly; right: kicker, `h2`, lead, three numbered chapters, ruled quote. Stats row: `50+`, `2`, `AED 0` with heavy top rule.
- **Morning** — dark teal section: timeline with time rail, marigold dots and times (`5:45 ص` in Arabic), beside a tilted “photo print” of the gahwa-and-dates still life (dallah, three finjan cups, dish of dates on a sadu-patterned cloth, boards behind) with a paper caption strip and a small `7:05 AM` pill. A dashed-outline note sits below.
- **Weekends** — sand section: deep-ink schedule card split into three zones (when / where / actions) with a dashed sun arc in the corner; bento of four program cards: sunrise (7 cols), kayak (5 cols, deep teal), float (5 cols, mint), meetup (7 cols, marigold) — each with a decorative `program__doodle` sitting behind the content (`z-index: -1` inside the card’s stacking context), solid time pills so art never hurts legibility, a `VIBE` tag and a practical note. Conditions card: three metric tiles and an explicit “not a live forecast” note. Coral “No board? No problem.” card with wave icon.
- **Find us** — ink section: illustrated **geographic** map card (800×640 SVG generated from OSM geometry) with east-facing Sadaf Beach and the true coastline, the park peninsula, Al Khan lagoon, Arabian Gulf, roads, parking bays, car entrance, dashed walking route, compass, scale bar, bilingual labels, pin with pulse rings and label pill, then action row and coordinates note; beside it four `.info-item` rows with coral icons.
- **Rules** — paper: three large rows with `01/02/03`, icon chip, title, paragraph, italic side-note in a bordered aside; closing row with a quote card and an ink “paddle smart” card.
- **Join (CTA)** — full-bleed panorama with layered shade, brand stamp, kicker, italic headline, WhatsApp + calendar buttons, location/time line; text on the inline-start side, art-weighted toward the inline-end.
- **Footer** — four columns (brand + blurb, Explore, Find us, Good to know + back to top) above a hairline bottom bar with copyright and “Made with care in Dubai”.
- **Micro-interactions** — buttons lift `-2/-3px` with springy shadow; links with arrows slide the arrow on hover; focus rings `3px` foam/coral; cards lift on hover (program cards); toast slides up from bottom center; mobile menu slides/pops in as a `<dialog>` sheet.

## 5. Motion system

- **Easing:** `--ease-out: cubic-bezier(.16, 1, .3, 1)` for entrances/reveals; `--ease-snap: cubic-bezier(.34, 1.56, .64, 1)` for small playful pops.
- **Ambient SVG classes** (paused by `html.motion-paused` and `prefers-reduced-motion`):
  - hero: `.hero-glow` (breathe), `.hero-paddler` (gentle bob + tilt), `.hero-reflection` (drift/shimmer), `.hero-glitter` (twinkle), `.hero-board-ripple` (pulse width);
  - map: `.map-pin-pulse` rings;
  - program doodles can carry subtle ambient motion if extended.
- **Ticker marquee** — `.ticker__track.ambient` translates by exactly one group width (`-50%`), linear infinite; in RTL it runs in the opposite direction.
- **Reveal on scroll** — `.js [data-reveal]` starts with `opacity: 0; translate: 0 30px` (or `±32px` horizontal for `data-reveal="left|right"`; horizontal variants collapse to vertical ≤900 px). `.is-visible` resets `translate: 0 0; opacity: 1`. Because it uses the individual `translate` property, hover `transform`s are unaffected. `transition-delay` uses `--reveal-delay` set by `[data-delay="1"]`. Observer unobserves after reveal; no-JS or reduced motion reveals everything immediately.
- **Hero/CTA entrances** — keyframe fade/rise on load for title lines, actions, dock, art (with stagger delays). They stop under reduced motion.
- **Pause switch** — `html.motion-paused` sets `animation-play-state: paused` on `.ambient` and disables transitions/scroll-behavior; `prefers-reduced-motion: reduce` applies the same by default. The toggle stores its state (`tsf-dxb-motion-paused`) and swaps its icon/label in the active language.
- **Scroll** — `scroll-behavior: smooth` + `scroll-padding-top` (header + 8 px), header progress bar `--progress` (0–1) and `.is-scrolled` shadow after 24 px.

## 6. Right-to-left (Arabic) art direction

Switching language sets `html[lang="ar"][dir="rtl"]`; the layout is built with logical properties (`margin-inline`, `inset-inline`, `border-inline-start`, `text-align: start`) so it mirrors automatically. Explicit RTL art direction:

| Element | Behaviour in Arabic |
|---|---|
| Hero scene | Mirrored (`scaleX(-1)`) so the paddler faces into the page; hero shade gradient flipped so text sits on the dark side |
| CTA panorama | Mirrored; `.cta__shade` flipped; text on the inline-start (right) |
| Ticker | Track animates in the reverse direction |
| Story spread | Poster moves to the inline-start (left), copy to the right; stamp mirrors softly |
| Morning | Timeline moves to the right side, illustration to the left |
| Roots | Automatic RTL grid; `.roots__pattern` tile and diamond ornaments are symmetric, so they need no mirroring |
| Program grid | Automatic; doodles anchored with `inset-inline-end` so they move to the left; pills remain legible |
| Illustrated map | **Not mirrored** (geography is geography). Instead, labels re-anchor under `html[lang="ar"]`: `.map-label*` and the scale text switch to `text-anchor: start` (with per-label `x` positions set in the generator so names stay inside the frame), the pin label stays centred, and `.map` keeps `transform: none` |
| Phone, handle, coordinates | Wrapped in `<bdi dir="ltr">` / `dir="ltr"` so `@tsf_dxb`, `WhatsApp · +971 56 943 1688` and `25.3188° N · 55.3508° E` never reverse |
| Program times / metrics | Time chips show `6:00 صباحاً`; metrics wrap numeric runs in `<bdi dir="ltr">`; `.moment__time` is forced `direction: ltr` so `5:45 ص` keeps its order |
| Chevrons / arrows | Directional icons flip via `html[dir="rtl"]` rules; non-directional icons stay |
| Type | No italics in Arabic; Alexandria replaces Fraunces/Instrument Sans for display & body; tracking reset; line-height opened |
| Decorative English | Kicker uppercase styling remains per-language; Arabic strings never get `text-transform` effects that matter |

When adding any new visual with a pointer, hand or diagonal, decide explicitly whether to mirror it — and check both directions at 390 px and 1440 px.

## 7. Accessibility

- Landmarks: `header` → `nav` (desktop) / `<dialog>` (mobile) → `main` → `footer`; skip link first in tab order; each section labelled by its heading (`aria-labelledby`).
- All interactive controls are real `<button>`/`<a>`; states exposed via `aria-pressed` (language, motion), `aria-expanded` (menu button), `aria-current="page"` on active nav link, `aria-live`/`role="status"` toast, `aria-hidden` on decorative SVG.
- Focus-visible outlines are 3 px and use high-contrast foam/ink or coral rings; never removed without replacement.
- Menu is a modal `<dialog>`: focus trap is native, Escape and backdrop click close it, body scroll locks, resizing to desktop closes it and returns focus to the opener.
- Motion is optional at three levels: OS reduced-motion, in-page toggle, and the animation is decorative only.
- Contrast: all visible text measured ≥ AA against its rendered background in both languages (see §2).
- `lang` and `dir` are kept accurate on `<html>` and Arabic strings marked in the 404 page.

## 8. Performance & resilience

- Only 4 blocking-ish resources on first paint: `styles.css`, `boot.js` (0.7 KB inline-sized), and two font preloads; `app.js` is `defer`.
- Inline SVG for the hero, icon sprite and map removes image requests for the most important visuals; the only `<img>` (community illustration, below the fold) is lazy-loaded and has intrinsic dimensions.
- Total published weight ≈ 1 MB including all fonts, logo, images and the inline map geometry; no JavaScript framework, no polyfills, no hydration.
- Works without JS: all content, links and visuals remain; the countdown dock shows static fallback text, the dialog menu falls back to the header/footer anchor navigation, and the ticker still displays its first group.

## 9. Extending safely

1. Add markup to `index.html` with `data-en` + `data-ar` (and `-aria-label` / `-alt` twins), initial text equal to `data-en`.
2. Never add `style="…"` or `onclick="…"`; put CSS in `styles.css` and JS in `app.js`.
3. Use existing tokens and icon sprite; add new icons as `<symbol id="i-name">` in the sprite.
4. Add JS strings in both `STRINGS.en` and `STRINGS.ar`.
5. If you add a new asset, reference it with a relative path and run `node scripts/verify.mjs`.
6. Check the new section at 390 px and 1440 px in English **and** Arabic.
