# Command Center modules checklist

Every module idea found on the reference site, rebuilt in a **unique, futuristic** way for Mohsin.
Nothing is copied: no code, wording, objects or layout, only the idea.

Status: `[x]` done · `[ ]` to do · `[~]` built, needs something from you (content, a setting, or testing)

---

## Step 1 — Real, professional futuristic look + remove duplicates

- [x] **#1 3D workspace, "spatial glass" style** — softly lit dark studio, frosted-glass windows with real
      content that cast soft shadows, polished glass sphere with a gentle inner light on an aluminium
      pedestal, matte reflective floor, slow dolly-in. Replaced the earlier neon "sci-fi" version, which
      looked AI-generated (neon everywhere, fake data, glitch/scanlines, ALL CAPS)
- [x] **Floating island header** — photo, name, live "Available · time in Rawalpindi", colours,
      light/dark, View CV; tightens on scroll
- [x] **Quiet intro loader** — name, title and a thin progress line, once per visit
- [x] **Remove duplicates** — one navigation bar (inside the 3D scene); local time only in the header;
      availability only in the header; stats only in About; footer has only copyright + profile links;
      old 2.5D desk replaced by a light fallback that reuses the same window content
- [x] **#15 Inspect mode** (was "scan mode") — wireframe view with size labels on each object
- [x] **#22 Local time** — shown in the header with the time difference on hover
- [~] **Test on real devices** — smoothness on a phone and an older laptop, glass sphere quality on a
      real graphics card, hover effects, Inspect mode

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
