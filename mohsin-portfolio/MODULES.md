# Command Center modules checklist

Every module idea found on the reference site, rebuilt in a **unique, futuristic** way for Mohsin.
Nothing is copied: no code, wording, objects or layout, only the idea.

Status: `[x]` done · `[ ]` to do · `[~]` built, needs something from you (content, a setting, or testing)

---

## Step 1 — Realistic executive office (replaces the earlier sci-fi / glass versions)

- [x] **#1 3D executive office with 360° look-around** — you stand in Mohsin's office and drag to turn
      all the way round. Dark walnut executive desk with brass trim and leather pad, walnut slat feature
      wall with warm LED, herringbone parquet, floor-to-ceiling windows with a city view, built-in
      bookshelf, leather executive chair, Chesterfield sofa corner, walnut door and artwork. Real
      photo-scanned furniture and materials (CC0, Poly Haven). Day (light mode) / evening (dark mode).
- [x] **Interactive objects** — brass name plate → About · monitor (Skills spreadsheet) → Skills ·
      wall TV (Experience dashboard) → Experience · desk phone → Contact · headset → spoken intro ·
      bookshelf → Case logs (once published) · wall clock shows Rawalpindi time
- [x] **Floating island header** — photo, name, live availability and local time, colours,
      light/dark, LinkedIn, View CV. Footer removed (copyright moved to the About window)
- [x] **Quiet intro loader**, one navigation bar, no duplicated content
- [x] **Hanging ID badge (lanyard)** — Mohsin's ID card on a strap at the top right of the office
      (React Bits "Lanyard", MIT + Commons Clause). Drag to swing, tap to flip. Card art in
      `public/lanyard/`, component in `src/components/lanyard/`
- [x] **#15 Blueprint view** (was scan mode) — wireframe view of the whole office
- [x] **#22 Local time** — header + the real wall clock in the office
- [~] **Test on real devices** — 360° dragging on a phone, speed on an older laptop
- [ ] **Reduce download size** — compress the ~27 MB of furniture/material files (target under 10 MB)
- [ ] **Your own office photo (optional, later)** — a real 360° photo of Mohsin's office could replace
      the 3D room for a fully photographic look

## Step 2 — Talk to the station

- [ ] **#8 "Ask me" orb** — type or speak a question, get a prepared answer (no AI service, no cost)
- [ ] **#9 Voice commands** — "open skills", "scan mode", "night mode", "contact"… control the station

## Step 3 — Station features

- [ ] **#11 Terminal console** — type commands: `help`, `about`, `skills`, `contact`, `hire mohsin`…
- [ ] **#16 Contact card** — one tap saves Mohsin's details to the phone (vCard), plus a QR code
- [ ] **#14 Snapshot** — capture the command center as an image to download
- [ ] **#2 Day/night sync** — station switches to night mode when it's night in Rawalpindi (until the
      visitor picks a mode themselves)
- [ ] **#3 Environments** — Deep Space, Aurora, Nebula, Grid Core, Daylight Lab (on top of the 4 palettes)
- [ ] **#23 Station soundscape** — optional ambient hum / rain on the hull, generated in the browser

## Step 4 — Live Support Simulator

- [ ] **#6 Live Support Simulator** — visitors triage and resolve incoming tickets; satisfaction score and
      response time react live

## Step 5 — Shared features (need one free Upstash database: Vercel → Storage)

- [ ] **#10 Transmission log** — visitors leave a message + hand-drawn signature; shown after approval
      on a private admin page
- [ ] **#7 Resolution slips** — every ticket resolved in the simulator prints a slip into a shared feed
- [ ] **#12 Comms Radio** — shared station frequency where visitors queue songs
- [ ] **#13 Life-support pod** — holographic plant that grows as visitors send energy

## Step 6 — Personal modules (hidden until Mohsin's content is added)

- [ ] **#17 Credentials vault** — education and certificates *(needs his details)*
- [ ] **#18 Data archive** — books / courses he recommends *(needs his list)*
- [ ] **#19 Personal log** — his own notes or thoughts *(needs his writing)*
- [ ] **#20 Holo-gallery** — personal photos *(needs his photos)*
- [ ] **#21 Floating memos** — quick facts that float around the station

## Step 7 — Finishing

- [ ] **#24 "How it's made"** page
- [ ] **#26 "Signal lost"** error page
- [ ] **#27 Profile links** — WhatsApp, Instagram, X, GitHub, LinkedIn *(need his number / URLs)*
- [ ] **#5 Case logs: optional "view the file" link** per case

## Already done

- [x] **#4 Case logs holo-screen / #5 case log pages** — `/work` and `/work/<slug>`

## Skipped

- **#25 Coffee mug with steam** — decorative only, adds nothing
