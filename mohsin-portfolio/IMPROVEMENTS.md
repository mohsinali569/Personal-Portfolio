# Portfolio improvements checklist

Status: `[x]` done · `[ ]` to do · `[~]` done in code, needs a step from you

## Group 1 — no input needed ✅ (code done, 2 quick steps in Vercel)

- [x] **Favicon** — "MA" monogram tab icon (`src/app/icon.svg`) plus iPhone home-screen icon (`src/app/apple-icon.tsx`)
- [x] **Link-preview image** — 1200×630 card with photo, name, title and skills for LinkedIn / WhatsApp / X
      (`src/app/opengraph-image.tsx`)
- [x] **Search basics** — `/sitemap.xml`, `/robots.txt`, Google "Person" structured data, canonical link.
      The live site address is detected automatically on Vercel (`src/lib/site.ts`)
- [x] **Smaller photo** — `profile.jpg` cropped to head-and-shoulders, 640×640: 720 KB → 35 KB (95% smaller)
- [~] **Contact form sends real messages** — sends through Web3Forms, with a spam trap and a
      fallback to the email app if sending fails.
      **Your step:** get a free key at https://web3forms.com (enter the inbox that should receive messages), then in
      Vercel → Settings → Environment Variables add `NEXT_PUBLIC_WEB3FORMS_KEY` = the key, and redeploy.
      Until then the form keeps opening the visitor's email app.
- [~] **Vercel Analytics** — added to the site.
      **Your step:** Vercel → your project → Analytics → Enable.

## Group 2 — needs content from Mohsin

- [ ] Real experience highlights with numbers (replace the TODO text in `src/data/profile.ts`)
- [ ] Stronger stats (results instead of "6 core skills")
- [ ] Work samples panel (screenshots of Excel dashboards / trackers, client data removed)
- [ ] Downloadable CV (PDF)
- [x] ~~Head-and-shoulders photo~~ — done by cropping the existing photo
- [ ] Education, certifications, tools, languages, recommendations
- [ ] WhatsApp / phone link (optional)

## Group 3 — later

- [ ] Quick-view / plain CV page for recruiters
- [ ] Custom domain (e.g. mohsinali.com), then set `NEXT_PUBLIC_SITE_URL` in Vercel
- [ ] Test on real devices: palette swatches, headset voice (Chrome + Safari), desk swipe on a phone
- [ ] Delete the merged `operations-desk-redesign` branch on GitHub
