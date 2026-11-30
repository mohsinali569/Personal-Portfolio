# Portfolio improvements checklist

Status: `[x]` done · `[ ]` to do · `[~]` done in code, needs a step from you

## Group 1 — no input needed ✅

- [x] **Favicon** — "MA" monogram tab icon (`src/app/icon.svg`) plus iPhone home-screen icon (`src/app/apple-icon.tsx`)
- [x] **Link-preview image** — 1200×630 card with photo, name, title and skills for LinkedIn / WhatsApp / X
      (`src/app/opengraph-image.tsx`)
- [x] **Search basics** — `/sitemap.xml`, `/robots.txt`, Google "Person" structured data, canonical link.
      The live site address is detected automatically on Vercel (`src/lib/site.ts`)
- [x] **Smaller photo** — `profile.jpg` cropped to head-and-shoulders, 640×640: 720 KB → 35 KB (95% smaller)
- [x] **Contact form sends real messages** — sends through Web3Forms, with a spam trap and a
      fallback to the email app if sending fails. Key added in Vercel (`NEXT_PUBLIC_WEB3FORMS_KEY`).
      - [ ] Send one test message from the live site and confirm it arrives
- [x] **Vercel Analytics** — added to the site and enabled in Vercel

## Group 2 — needs content from Mohsin

- [ ] Real experience highlights with numbers (replace the TODO text in `src/data/profile.ts`)
- [ ] Stronger stats (results instead of "6 core skills")
- [ ] Fill in the 3 draft **case logs** in `src/data/caseStudies.ts` (replace every [placeholder], add
      screenshots to `public/work/`, then set `draft: false`). Preview them with `npm run dev` → /work
- [~] Downloadable CV (PDF) — the `/cv` page's "Print / Save as PDF" button covers this for now;
      a designed CV from Mohsin can replace it later
- [x] ~~Head-and-shoulders photo~~ — done by cropping the existing photo
- [ ] Education, certifications, tools, languages, recommendations
- [ ] WhatsApp / phone link (optional)

## Group 3 — 3D Command Center modules

Tracked in detail in **`MODULES.md`** (27 modules, worked through step by step).

## Group 4 — later

- [x] **Quick-view CV page** — `/cv`: plain one-page CV, linked as "Quick CV" in the top bar, prints to a
      clean A4 PDF, included in the sitemap
- [ ] Custom domain (e.g. mohsinali.com), then set `NEXT_PUBLIC_SITE_URL` in Vercel
- [ ] Test on real devices: palette swatches, headset voice (Chrome + Safari), desk swipe on a phone
- [ ] Delete the merged `operations-desk-redesign` branch on GitHub
