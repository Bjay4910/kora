# Kora: pitch deck and demo

**"Ask once. Get it done."** This is the pitch for the Thomas College Innovation Challenge (Friday Dec 4, 2026, 3:00-5:00 pm, The Dog Pound). It has 11 main slides, a 4:35 target, and backup slides B1-B6 for judge Q&A. Kora is for anyone with a school email: students and staff.

Main slides: 1 Hook · 2 Problem (too many apps, blurred inbox) · 3 Meet Kora · 4 Everything on campus · 5 Emergency · 6 Live demo · 7 How it's built · 8 Business · 9 Always there · 10 What students wish TC Tommy could be · 11 Roadmap and ask.

It is built with Vite, vanilla JS and Three.js. Every dependency is bundled from npm. There is no CDN, no backend and no API key.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (once). |
| `npm run dev` | Live-editing server at http://localhost:5173. The demo is at http://localhost:5173/#demo. |
| `npm run build` | GitHub Pages build in `dist/`: multi-file, relative paths, plus `dist/demo/`. |
| `npm run build:offline` | **Offline single file**: `dist/index.html` has everything inlined. Double-click it to present without internet. |
| `npm run pdf` | Flat PDF of all 17 slides at 1920x1080: `export/Kora-Pitch.pdf`. |
| `npm run verify` | Builds both versions and runs Playwright checks: screenshots of every slide at 1920x1080 and 1366x768 (`export/screens/verify/`), overflow, keyboard, lite mode, WebGL fallback, WCAG AA text contrast, the demo flow (including airplane mode and SMS), file://, `/demo` and the PDF. It also fails if the old product name, placeholder text, role labels or the old brand colors appear in the source or the build (references to the college's existing bot, TC Tommy, are allowed). |
| `npm run preview` | Serve the last `dist/` build locally. |

`build` and `build:offline` both write to `dist/`. Whichever ran last wins.

Playwright needs Chromium once: `npx playwright install chromium`.

## Presenting

| Key | Action |
| --- | --- |
| → / Space / PageDown | Next slide (clickers work) |
| ← / PageUp | Previous slide |
| Home / End | First / last main slide |
| `B` | Backup slides (press again for the next one) |
| `7` then Enter | Jump to slide 7 |
| `N` | Speaker notes |
| `T` | Timer with per-slide targets (Shift+T resets) |
| `F` | Fullscreen |
| `L` | Lite mode (no 3D) for slow laptops; remembered per browser |
| `D` | Open the live demo (also the phone on slide 6) |
| `E` | Emergency demo (on slides 5-6, and inside the demo) |
| `?` | Shortcut help |

Other options:
- Add `?lite` to the URL to start in lite mode, or `?no3d` to skip WebGL.
- If WebGL is missing, the deck falls back to lite mode on its own. If the OS asks for reduced motion, scene motion and camera flights are turned off.
- Deep links work: `#5` opens slide 5 and `#B2` opens backup B2.

### Demo (slide 6, `D`, or `/demo`)

Press Enter to run each highlighted suggestion in order. The whole flow takes about 45 seconds:

1. Hi Kora
2. Econ stress: memory, then a guiding question
3. Dinner
4. "Summarize my emails": a 3-bullet summary (an assignment deadline, a dining hall change, a shuttle update)
5. Email the professor (Prof. Cragen), then Approve: "Sent (simulated)"
6. 3 hours of studying, then Snooze
7. Airplane mode on (the switch in the phone's status bar, or the suggestion): "What's due this week?" answers from the saved schedule; "Email my professor" then Approve shows "Queued - will send when you're online"; airplane mode off shows "Sent (simulated)".
8. "No data? Text Kora": an SMS thread where "dining hours" and "campus safety number" get short replies. `Esc` goes back.
9. `E`: emergency sheet, then a call button. It shows "Simulated - no call placed".

Other demo keys:
- `Esc` closes a sheet, or goes back to the slides.
- `R` resets the demo.
- `/` focuses the text box. Free text uses keyword matching with a friendly fallback.
- The mic button simulates voice input.

Nothing in the demo sends, texts, dials or uses the network. There are no `tel:` or `sms:` links.

## Editing text

- **Product name, tagline, subtitle, closing line, PDF filename**: `src/content/brand.js`
- **Colors**: dark theme. `src/theme.js` is the only place colors are defined. CSS, the 3D scenes, the demo phone and the PDF all read it. Champagne is used sparingly (Approve buttons, key numbers, quote accent lines). Emergency red is used only for the emergency button, SOS controls and the emergency screen.
- **Logo**: the files live in `assets/kora-logo/`: `kora-icon.svg` (app icon, used on the title and closing slides, the slide footer, the demo phone header and the PDF cover), `favicon.svg` (browser tab icon, linked from `index.html`), `kora-mark.svg` / `kora-mark-white.svg` (the K mark alone), `kora-logo-horizontal.svg` (icon + wordmark), plus PNG versions for use outside the deck. The SVGs are imported through Vite, so the offline single file inlines them and needs no network. Use them as they are: do not recolour or reshape them. The logo helper is `logo()` in `src/deck/util.js`.
- **Type**: Instrument Serif for headings, Inter for text. Both are bundled from npm, so the offline file needs no internet.
- **College-specific facts** (name, student count, Campus Safety number, alert system, blue lights, sources) and the **demo sample data** (fake user "Alex", schedule, menu, email draft, inbox summary, alerts): `src/data/campus.js`. To pitch another college, edit this one file.
- **Slide copy, team names, speaker notes, target times, sources**: `src/content/slides.js`
- **Prototype test results** (backup B6): `src/content/testResults.js`. Every value starts as `null`. The "Prototype test results" panel appears only once values are filled in, and only filled rows are shown.
- **Demo replies and keywords**: `src/demo/demo.js` (see the `RX` patterns and the `respond()` / `respondOffline()` functions)
- **Type and layout**: `src/styles/base.css`, `src/styles/slides.css`, `src/styles/demo.css`
- **3D scenes**: `src/three/scenes.js` (one function per slide) and `src/three/world.js` (camera, renderer and sky)

Main slides follow the 6x6 rule. Put extra detail in `notes` or on a backup slide. Never put placeholder text on a slide: leave optional data out until it is known. `npm run verify` fails if placeholder text is rendered.

### Optional media

- `assets/tc-tommy-screenshot.png`: shown floating on slide 10. A labelled placeholder appears until it exists.
- `assets/inbox-overload.png`: the blurred inbox on slide 2 (problem). It is inlined into the offline single file; the slide shows no image if the file is missing.
- `assets/demo-video.mp4`: when present, slide 6 shows a "Play video demo" button. The build copies the file to `dist/media/demo-video.mp4`, next to `index.html`; it is never inlined. For the offline build, keep the `media/` folder beside `dist/index.html`.

Rebuild after adding either file.

## Deploying to GitHub Pages

1. Create a GitHub repo and push this project (`git remote add origin …`, then `git push -u origin main`).
2. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds and publishes `dist/`. The site appears at `https://<user>.github.io/<repo>/`, and the demo at `…/<repo>/demo/`.

The build uses a relative base (`./`), so it works under any repo name.

## Backup plan for the day

- Copy the offline `dist/index.html` (from `npm run build:offline`) to a USB stick. It opens by double-clicking, with no internet needed.
- Keep `export/Kora-Pitch.pdf` as a last resort.
- On a slow laptop, press `L`.
