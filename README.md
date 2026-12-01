# Tommy AI: pitch deck and demo

**"Your campus, one chat away."** This is the pitch for the Thomas College Innovation Challenge (Friday Dec 4, 2026, 3:00-5:00 pm, The Dog Pound). It has 10 main slides, a 4:35 target, and backup slides B1-B6 for judge Q&A.

It is built with Vite, vanilla JS and Three.js. Every dependency is bundled from npm. There is no CDN, no backend and no API key.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (once). |
| `npm run dev` | Live-editing server at http://localhost:5173. The demo is at http://localhost:5173/#demo. |
| `npm run build` | GitHub Pages build in `dist/`: multi-file, relative paths, plus `dist/demo/`. |
| `npm run build:offline` | **Offline single file**: `dist/index.html` has everything inlined. Double-click it to present without internet. |
| `npm run pdf` | Flat PDF of all 16 slides at 1920x1080: `export/Tommy-AI-Pitch.pdf`. |
| `npm run verify` | Builds both versions and runs Playwright checks: screenshots of every slide at 1920x1080 and 1366x768 (`export/screens/verify/`), overflow, keyboard, lite mode, WebGL fallback, the demo flow, file://, `/demo` and the PDF. |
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

Press Enter to run each highlighted suggestion in order. The whole flow takes about 20 seconds:

1. Hi
2. Econ stress: memory, then a guiding question
3. Dinner
4. Email the professor, then Approve
5. 3 hours of studying, then Snooze
6. `E`: emergency sheet, then a call button. It shows "Simulated - no call placed".

Other demo keys:
- `Esc` closes a sheet, or goes back to the slides.
- `R` resets the demo.
- `/` focuses the text box. Free text uses keyword matching with a friendly fallback.
- The mic button simulates voice input.

Nothing in the demo sends, dials or uses the network. There are no `tel:` links.

## Editing text

- **Slide copy, speaker notes, target times, sources**: `src/content/slides.js`
- **Team names and roles**: `src/content/team.js`
- **Demo sample data** (fake student "Alex", menu, email draft, alerts): `src/data/sampleData.js`
- **Demo replies and keywords**: `src/demo/demo.js` (see the `RX` patterns and the `respond()` function)
- **Colors and type**: `src/styles/base.css` (`:root` tokens) and `src/styles/slides.css`
- **3D scenes**: `src/three/scenes.js` (one function per slide) and `src/three/world.js` (camera and renderer)

Main slides follow the 6x6 rule. Put extra detail in `notes` or on a backup slide. Use `[TBD]` for anything not yet known.

### Optional media

- `assets/tc-tommy-screenshot.png`: shown floating on slide 2. A labelled placeholder appears until it exists.
- `assets/demo-video.mp4`: when present, slide 6 shows a "Play video demo" button. The build copies the file to `dist/media/demo-video.mp4`, next to `index.html`; it is never inlined. For the offline build, keep the `media/` folder beside `dist/index.html`.

Rebuild after adding either file.

## Deploying to GitHub Pages

1. Create a GitHub repo and push this project (`git remote add origin …`, then `git push -u origin main`).
2. In the repo, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds and publishes `dist/`. The site appears at `https://<user>.github.io/<repo>/`, and the demo at `…/<repo>/demo/`.

The build uses a relative base (`./`), so it works under any repo name.

## Backup plan for the day

- Copy the offline `dist/index.html` (from `npm run build:offline`) to a USB stick. It opens by double-clicking, with no internet needed.
- Keep `export/Tommy-AI-Pitch.pdf` as a last resort.
- On a slow laptop, press `L`.
