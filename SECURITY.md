# Security policy & security model

TSF DXB is a **static, zero-dependency website**. There is no server application, no database, no login, no form handler, no cookie and no visitor analytics. That removes most of the usual attack surface — and the remaining surface is treated deliberately.

## Reporting a vulnerability

Please **do not open a public issue** for anything security-sensitive.

- Preferred: use GitHub’s **private vulnerability reporting** on this repository (**Security → Report a vulnerability**).
- Include the affected file or URL, the steps to reproduce, and what an attacker could achieve.
- You can expect an acknowledgement within a few days. Since this is a volunteer-run community site with no bug bounty, we will credit reporters who want credit once a fix is live.

Please test only against your own local copy or the public production site. Do not attempt denial-of-service, spam, or social-engineering of club members through WhatsApp/Instagram.

## Supported version

Only the latest commit on `main` (and whatever GitHub Pages currently serves from it) is supported.

## What we deliberately do

### 1. Content Security Policy (defence in depth)

`index.html` ships this CSP via `<meta http-equiv="Content-Security-Policy">`:

```text
default-src 'self'; img-src 'self'; style-src 'self'; script-src 'self'; font-src 'self';
connect-src 'self'; media-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none';
frame-src 'none'; upgrade-insecure-requests
```

- **No `unsafe-inline`, no `unsafe-eval`, no wildcards, no remote origins.**
- There are **no inline `style=""` attributes**, **no inline event handlers** (`onclick`, …) and **no inline executable scripts**. Styling lives in `assets/css/styles.css`; behaviour lives in `assets/js/boot.js` and `assets/js/app.js`.
- The single inline `<script type="application/ld+json">` block is structured data (not executable JavaScript); the browser never runs it. It carries only public club information.
- Inline SVG is used for art, the icon sprite and the map. SVG `<script>` and event attributes are not used anywhere.
- The only dynamic style write is `header.style.setProperty("--progress", …)` from `app.js` (CSSOM, allowed under `style-src 'self'`).
- `base-uri 'self'` blocks injected `<base>` tags; `object-src 'none'` blocks plugins/Flash-era vectors; `frame-src 'none'` blocks iframes; `form-action 'none'` blocks form exfiltration (there are no forms); `upgrade-insecure-requests` upgrades any stray HTTP request.

`scripts/verify.mjs` re-checks these rules on every run and fails the GitHub Pages workflow if any inline code, `unsafe-*`, wildcard or remote script origin appears.

**Limits of meta CSP:** a `<meta>` CSP cannot set `frame-ancestors`, and headers are generally stronger. GitHub Pages does not allow custom response headers, so the meta policy is the control we can ship. If the site moves to a host with header support (Netlify, Cloudflare, CloudFront, nginx), mirror the policy as a real `Content-Security-Policy` header and add:

```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Cross-Origin-Opener-Policy: same-origin
```

### 2. Zero third-party requests

- No CDN fonts, no analytics, no tag managers, no pixels, no embedded maps, no iframes, no comment systems, no chat widgets, no social embeds.
- Fonts are self-hosted WOFF2 files. Illustrations, icons and map are original local SVG/PNG/JPG.
- Maps, WhatsApp and Instagram are **plain links** the visitor chooses to follow. External links open in a new tab and always carry `rel="noopener noreferrer"`; all are HTTPS.
- Font files were fetched from pinned Fontsource releases and are locked by `assets/fonts/SHA256SUMS.txt`; the verifier recomputes every hash.

### 3. Privacy by default

- No cookies, fingerprinting, tracking or server calls.
- Only two `localStorage` keys, both optional and local to the browser:
  - `tsf-dxb-lang` — `"en"` or `"ar"`.
  - `tsf-dxb-motion-paused` — `"1"` or `"0"`.
- Clearing site data resets both.

### 4. Safe DOM handling

- Language switching replaces only `textContent` and known attributes (`lang`, `dir`, `aria-label`, `alt`, `aria-pressed`, meta `content`) from a fixed, in-repo dictionary. No `innerHTML`, `outerHTML`, `document.write`, `eval`, `new Function`, or dynamic script injection exists in the codebase.
- No visitor input is ever rendered into the page. The only user-controlled value read is the two `localStorage` keys, which are compared against allow-listed values.
- Toasts use `textContent` with fixed strings.
- Clipboard writes send a fixed coordinate string. The `.ics` download is generated locally from fixed strings.

### 5. Supply chain & release pipeline

- `package.json` declares **no dependencies and no devDependencies**; there is no lockfile because there is nothing to install, no `postinstall`, no build step and no minifier. `scripts/verify.mjs` fails if a dependency is ever added.
- The GitHub Actions workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) pins every action to a **full 40-character commit SHA** with the release tag in a comment:
  - `actions/checkout` `3d3c42e5aac5ba805825da76410c181273ba90b1` (v7.0.1)
  - `actions/configure-pages` `45bfe0192ca1faeb007ade9deae92b16b8254a0d` (v6.0.0)
  - `actions/upload-pages-artifact` `184611a949513b20f61dfa428290541c8711cfdf` (v5.0.1)
  - `actions/deploy-pages` `368f82528645a54fb793d4d04e342629a3f51346` (v5.0.1)
- Workflow defaults: `permissions: contents: read`; write/OIDC permissions are scoped only to the `deploy` job; `persist-credentials: false` on checkout; no secrets or repository tokens are exposed to build steps; `_site/` is assembled from an explicit allow-list (`index.html`, `404.html`, `robots.txt`, `site.webmanifest`, `.nojekyll`, `assets/`) so nothing stray (like `scripts/` or docs) is published. The workflow probes whether Pages is enabled before uploading anything, so it never publishes while the repository is private (and never fails just because Pages is off).
- Dependabot (`.github/dependabot.yml`) checks for newer action releases monthly. Treat every bump as a code change: read the diff, confirm the SHA via `git ls-remote https://github.com/<owner>/<repo>.git refs/tags/<tag>`, and let `scripts/verify.mjs` pass before merging.
- No untrusted browsers extensions, skills, plugins or scripts are part of this repository or its build. Nothing from the old/compromised repository is executed, imported, copied or referenced.

### 6. Content & asset provenance

- The **only** asset reused from the previous site is the TSF DXB club logo (a public club mark), re-encoded locally into three PNG sizes. See [`docs/content-audit.md`](docs/content-audit.md) for the full ledger.
- All illustrations, iconography, layout, CSS, JavaScript and copy were created for this rebuild.
- Do not paste HTML/JS/CSS snippets from chat, email or “AI designer” exports directly into `index.html` without review — run `npm run verify` and inspect the diff.

### 7. `404.html` exception

`404.html` is a self-contained error page and therefore carries its own tiny `<style>` and inline `<script>` (for the path-aware home link). It is served only for missing URLs and is written to be safe on its own:

- It sets its own strict CSP: `default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'self'; form-action 'none'`.
- The script reads only `location.pathname` and probes `assets/logo/tsf-dxb-logo.png` with `new Image()`; it never inserts markup or data from the URL. It makes no requests when the default relative path works.
- It has no forms, cookies, storage access or third-party resources.

### 8. Platform defaults worth knowing (GitHub Pages)

- The repository name and Pages URL are public; treat everything committed as public. Never commit phone numbers, emails or secrets that the club does not want public. (The WhatsApp number, Instagram handle and coordinates in this site are intentionally public club information.)
- Enable branch protection / required checks for `main` (the `Verify & stage` job) and **Private vulnerability reporting** in repository settings.
- If the site is ever hosted outside GitHub Pages, use provider-side access controls and add the real response headers listed above.

## Out of scope

- WhatsApp, Instagram and Google Maps are third-party services with their own policies once a visitor clicks through.
- The visitor’s device, browser extensions, clipboard manager and calendar application.
- Club operations themselves (physical safety on the water is covered by the site’s “paddle smart” guidance, not by this policy).
- Denial of service against GitHub Pages.

## Hardening checklist for maintainers

- [ ] `npm run verify` passes before every push.
- [ ] Keep CSP free of `unsafe-inline`, `unsafe-eval`, wildcards and remote origins in `index.html`.
- [ ] Never add a dependency, embed, tracking snippet, remote font, or third-party script.
- [ ] Keep `rel="noopener noreferrer"` on every new-tab external link.
- [ ] Review any new `innerHTML`-like sink; use `textContent` and fixed dictionaries.
- [ ] Verify action SHAs when Dependabot opens a PR.
- [ ] Update calendar/coordinate/phone facts in every place listed in the README if they ever change, then re-run verification.
