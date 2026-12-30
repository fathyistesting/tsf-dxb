# Plan: Make TSF DXB site more comfortable for non-Muslim visitors

## Goal
Reduce Muslim-first / Arab-exclusive framing so non-Muslim teammates feel equally welcome, while keeping the club's identity honest. Cover copy, metadata, and illustrations.

## Scope of changes
1. Copy (index.html + 404.html)
   - Hero kicker: "Open to all · Always free" (already done).
   - Roots heading: "Rooted in faith. Open to everyone." (already done).
   - Pillar 1: "Faith guides us" + body no longer "Muslims before anything else" (already done).
   - Ticker: "Dawn · Al Mamzar" instead of "After Fajr" (already done).
   - Remove/soften remaining "Muslim first", "Arab to the core", "Muslim & Arab paddle club" in title/meta/JSON-LD/manifest.
   - Open-door section: keep but reframe "Many of our brothers..." to "Many of us..." and emphasize shared values over identity.
   - Story/lead: drop "after Fajr" religious framing where purely descriptive; keep "dawn".
   - Rules/CTA: ensure no "guest" language.
2. Illustrations (SVG)
   - hero-dawn.svg, cta-panorama.svg, community-morning.svg: remove mosque/minaret/crescent skyline elements or replace with neutral Gulf skyline (wind towers, palms, dhows) so art doesn't signal religious exclusivity.
   - Update <desc> text accordingly.
   - Re-sync inline SVG in index.html (scripts/inline-hero.mjs, map).
3. Metadata
   - <title>, og/twitter, JSON-LD description, manifest, 404.
4. Verification
   - Update scripts/verify.mjs required strings to match new copy.
   - Run npm run verify, qa:contrast, qa:screens if available.

## Out of scope
- Removing all Arab cultural references (sadu, dallah, gahwa) — keep as hospitality, not identity gate.
- Changing club facts (schedule, location, WhatsApp).

## Validation
- npm run verify passes
- bilingual pairs intact
- no "Muslim first" / "Arab to the core" / "Fajr" in user-facing copy except where culturally appropriate
