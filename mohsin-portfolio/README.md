# Mohsin Ali — Portfolio

Personal portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript** and **CSS Modules**.
No UI framework and no 3D library: everything on the desk is drawn with SVG and CSS.

## Concept: "The Operations Desk"

The homepage is an illustrated 2.5D desk. Each object on it opens a section in a pop-up window:

| Object on the desk | Opens | Notes |
| --- | --- | --- |
| ID badge | About | Photo, bio, stats, links |
| Monitor (`Skills.xlsx`) | Skills | A small working spreadsheet: click a row to see it in the formula bar, filter with the sheet tabs |
| Clipboard (ticket log) | Experience | Each job shown as a support ticket, highlights as the activity log |
| Desk phone | Contact | "Raise a ticket" form; opens the visitor's email app with the message written |
| Headset | — | Reads a short intro aloud using the browser's speech feature |
| Desk lamp | — | Switches between light and dark mode |

Also on the page: a pinboard with sticky-note stats, two wall clocks (Rawalpindi and the visitor's own time, with the
time difference), a "clocking in" loading card on the first visit, and four colour palettes (Navy, Teal, Graphite &
amber, Forest) picked from the swatches in the top bar.

Each window has its own link, e.g. `/#skills` or `/#contact`, so you can share a section directly.

## Run it locally

Requirements: Node.js 20 or newer.

```bash
npm install      # install dependencies (one time)
npm run dev      # start dev server -> http://localhost:3000
```

Other commands:

```bash
npm run build      # production build (also checks for errors)
npm run start      # run the production build
npm run typecheck  # TypeScript check only
```

## Settings (environment variables)

See `.env.example`. Add these in Vercel → Settings → Environment Variables (or `.env.local` locally):

- `NEXT_PUBLIC_WEB3FORMS_KEY` — free key from https://web3forms.com so the contact form emails you directly.
  Without it, the form opens the visitor's email app.
- `NEXT_PUBLIC_SITE_URL` — only for a custom domain; the `*.vercel.app` address is detected automatically.

Progress on planned improvements is tracked in `IMPROVEMENTS.md`.

## Edit your content

All text lives in **one file**: `src/data/profile.ts`

- `profile` — name, title, location, about text, spoken `intro`, email, phone, social links
- `skills` — skills list and category (Industry Knowledge / Tools & Technologies)
- `experience` — jobs; edit `highlights` to add your real achievements (they also appear on the pinboard)
- `stats` — the numbers on the sticky notes

To change the photo, replace `public/profile.jpg` (keep the file name lowercase). A head-and-shoulders photo works
best on the small round badge.

## Folder structure

```
src/
├── app/                    # Next.js routes: layout (fonts + theme script), page, 404, global styles
├── components/
│   ├── workspace/          # page shell: top bar, intro, dock, footer, loading card
│   ├── desk/               # the desk scene and its objects, wall clocks
│   └── panels/             # pop-up window shell + About / Skills / Experience / Contact content
├── hooks/useSpeech.ts      # spoken intro (browser speech synthesis)
├── lib/
│   ├── panels.ts           # list of windows and their ids
│   ├── theme.ts            # palettes and light/dark mode
│   └── duration.ts         # "2 yrs 10 mos" style durations
└── data/profile.ts         # all the content
```

To add a colour palette, add it to `PALETTES` in `src/lib/theme.ts` and give it a matching
`[data-palette="..."]` block in `src/app/globals.css`.
