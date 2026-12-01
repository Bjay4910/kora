// npm run verify
// Builds both versions, then uses Playwright to check:
//  - every slide at 1920x1080 and 1366x768 (screenshots + overflow check)
//  - keyboard navigation, notes, timer, lite mode, WebGL fallback, reduced motion
//  - the demo flow by keyboard in under 60 seconds; nothing dials (no tel: links)
//  - the single-file build from file://, the /demo redirect, and the PDF page count
import { build, preview } from 'vite';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const cache = path.join(root, '.cache');
const shotsDir = path.join(root, 'export', 'screens', 'verify');
fs.mkdirSync(shotsDir, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

// ---------- builds ----------
await build({ root, logLevel: 'warn', build: { outDir: path.join(cache, 'verify-pages'), emptyOutDir: true } });
await build({ root, mode: 'offline', logLevel: 'warn', build: { outDir: path.join(cache, 'verify-offline'), emptyOutDir: true } });
const offlineHtml = path.join(cache, 'verify-offline', 'index.html');
const offlineFiles = fs.readdirSync(path.join(cache, 'verify-offline')).filter((f) => f !== 'demo' && f !== 'media');
check('offline build is a single index.html', offlineFiles.length === 1 && offlineFiles[0] === 'index.html', offlineFiles.join(', '));
const html = fs.readFileSync(offlineHtml, 'utf8');
check('offline build has no external script/style URLs', !/<script[^>]+src=|<link[^>]+stylesheet[^>]+href=/.test(html));
check('no tel: links in the build', !/href=["']tel:/i.test(html) && !/["']tel:/.test(html));
const OFFLINE = pathToFileURL(offlineHtml).href;

const gl = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const browser = await chromium.launch({ args: gl });

async function open(url, viewport = { width: 1920, height: 1080 }, opts = {}) {
  const ctx = await browser.newContext({ viewport, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url);
  await page.waitForSelector('html[data-ready]');
  return { page, ctx, errors };
}

// Overflow: every element inside the active slide must stay inside the slide box,
// content must not run into the footer chrome, and no text box may scroll.
const overflowProbe = () => {
  const slide = document.querySelector('.slide.active');
  const sr = slide.getBoundingClientRect();
  const scale = sr.width / 1920;
  const problems = [];
  const chromeTop = sr.bottom - 92 * scale;
  for (const el of slide.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (el.closest('.win, svg')) continue; // decorative
    const name = el.className?.baseVal ?? el.className;
    if (r.right > sr.right + 1 || r.left < sr.left - 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1)
      problems.push(`outside: ${el.tagName}.${name}`);
    else if (!el.closest('.source, .backup-tag') && r.bottom > chromeTop && el.children.length === 0 && el.textContent.trim())
      problems.push(`hits footer: ${el.tagName}.${name} "${el.textContent.trim().slice(0, 30)}"`);
    if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible')
      problems.push(`clipped text: ${el.tagName}.${name}`);
  }
  const s = slide.querySelector('.source');
  if (s && s.getBoundingClientRect().bottom > sr.bottom - 60 * scale) problems.push('source overlaps footer');
  return problems;
};

// ---------- every slide, both sizes ----------
for (const [w, h] of [[1920, 1080], [1366, 768]]) {
  const { page, ctx, errors } = await open(OFFLINE, { width: w, height: h });
  const n = await page.locator('.slide').count();
  let bad = [];
  for (let i = 0; i < n; i++) {
    if (i) await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(i < 10 ? 2300 : 900); // let reveal + camera settle
    await page.screenshot({ path: path.join(shotsDir, `${w}x${h}-${String(i + 1).padStart(2, '0')}.png`) });
    const p = await page.evaluate(overflowProbe);
    if (p.length) bad.push(`slide ${i + 1}: ${p.slice(0, 3).join('; ')}`);
  }
  check(`${n} slides screenshotted at ${w}x${h}`, n === 16);
  check(`no overflow at ${w}x${h}`, bad.length === 0, bad.join(' | '));
  check(`no console errors at ${w}x${h}`, errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ---------- body text size ----------
{
  const { page, ctx } = await open(OFFLINE + '?print');
  const small = await page.evaluate(() => {
    const out = [];
    for (const s of [...document.querySelectorAll('.slide:not(.backup)')]) {
      for (const el of s.querySelectorAll('.line, .items li, .isle p, .option p, .biz, .ask li, .connectors span, .road b, .quote p')) {
        const fs = parseFloat(getComputedStyle(el).fontSize);
        if (fs < 28) out.push(`${s.id} ${el.className} ${fs}px`);
      }
    }
    return out;
  });
  check('main-slide body text >= 28px', small.length === 0, small.join(', '));
  await ctx.close();
}

// ---------- keyboard, notes, timer, lite ----------
{
  const { page, ctx } = await open(OFFLINE);
  const active = () => page.evaluate(() => document.querySelector('.slide.active').id);
  await page.keyboard.press('End');
  check('End goes to last main slide', (await active()) === 'slide-ask');
  await page.keyboard.press('Home');
  check('Home goes to first slide', (await active()) === 'slide-hook');
  await page.keyboard.press('Space');
  check('Space advances', (await active()) === 'slide-problem');
  await page.keyboard.press('ArrowLeft');
  check('ArrowLeft goes back', (await active()) === 'slide-hook');
  await page.keyboard.type('7');
  await page.keyboard.press('Enter');
  check('7 + Enter jumps to slide 7', (await active()) === 'slide-built');
  await page.keyboard.press('b');
  check('B jumps to backups', (await active()) === 'slide-qa');
  await page.keyboard.press('n');
  check('N opens speaker notes', await page.locator('#notes.open').count());
  await page.keyboard.press('t');
  check('T opens timer', await page.locator('#timer.open').count());
  await page.keyboard.press('l');
  const lite = await page.evaluate(() => document.body.classList.contains('lite') && getComputedStyle(document.getElementById('bg3d')).display === 'none');
  check('L toggles lite mode (3D hidden)', lite);
  await page.keyboard.press('Home');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(shotsDir, 'lite-mode.png') });
  await page.keyboard.press('l');
  check('L again turns 3D back on', !(await page.evaluate(() => document.body.classList.contains('lite'))));
  const slideNums = await page.locator('#num').textContent();
  check('slide numbers shown', /1\s*\/\s*10/.test(slideNums), slideNums);
  await ctx.close();
}

// ---------- WebGL missing -> automatic lite ----------
{
  const b2 = await chromium.launch({ args: ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] });
  const p = await b2.newPage({ viewport: { width: 1366, height: 768 } });
  await p.goto(OFFLINE);
  await p.waitForSelector('html[data-ready]');
  const ok = await p.evaluate(() => document.body.classList.contains('no3d') && document.body.classList.contains('lite'));
  check('WebGL unavailable -> automatic lite mode', ok);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(shotsDir, 'no-webgl.png') });
  await b2.close();
}

// ---------- reduced motion ----------
{
  const { page, ctx } = await open(OFFLINE, { width: 1366, height: 768 }, { reducedMotion: 'reduce' });
  check('prefers-reduced-motion respected', await page.evaluate(() => document.body.classList.contains('reduce')));
  await ctx.close();
}

// ---------- demo flow (keyboard only) ----------
{
  const { page, ctx, errors } = await open(OFFLINE + '#demo');
  await page.waitForSelector('.demo-layer.open');
  const t0 = Date.now();
  // press Enter on the focused suggestion, then wait until Tommy finishes replying
  const enter = async () => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    await page.waitForSelector('.demo-layer:not([data-busy="1"])', { timeout: 10000 });
    await page.waitForTimeout(150);
  };
  const logText = () => page.locator('.pf-log').innerText();
  await page.waitForTimeout(200);
  await enter();
  check('demo: greeting', /Here's your evening/.test(await logText()));
  await enter();
  const econ = await logText();
  check('demo: memory recall', /From memory/.test(econ));
  check('demo: guiding question, not the answer', /What happens to the supply curve\?/.test(econ));
  await enter(); await enter();
  check('demo: guided to the answer', /You just solved question 1 yourself/.test(await logText()));
  await enter();
  check('demo: dining card + closing time', /Closes at/.test(await logText()));
  await enter();
  check('demo: email draft with approve/edit', (await page.locator('.msg.email [data-do="approve"]').count()) && (await page.locator('.msg.email [data-do="edit"]').count()));
  await enter();
  check('demo: approve shows Sent (simulated)', /Sent \(simulated\)/.test(await logText()));
  await enter();
  check('demo: wellbeing nudge with snooze/off', (await page.locator('.msg.nudge [data-do="snooze"]').count()) && (await page.locator('.msg.nudge [data-do="nudges-off"]').count()));
  await enter();
  await page.keyboard.press('e');
  await page.waitForTimeout(400);
  check('demo: E opens emergency sheet', await page.locator('[data-sheet="sos"]:not([hidden])').count());
  const sheet = await page.locator('[data-sheet="sos"]').innerText();
  check('demo: sheet has Campus Safety, 911, Email', /Call Campus Safety/.test(sheet) && /Call 911/.test(sheet) && /Email Campus Safety/.test(sheet));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  check('demo: tap shows "Simulated - no call placed"', /Simulated - no call placed/.test(await page.locator('.sos-status').innerText()));
  const secs = (Date.now() - t0) / 1000;
  check('demo: whole flow by keyboard under 60 s', secs < 60, `${secs.toFixed(1)} s`);
  check('demo: no tel: links in DOM', (await page.locator('a[href^="tel:"]').count()) === 0);
  check('demo: persistent label visible', /Prototype demo - sample data - simulated actions/.test(await page.locator('.pf-label').innerText()));
  await page.keyboard.press('Escape');
  await page.click('[data-do="reset"]');
  await page.waitForTimeout(200);
  check('demo: reset clears chat', (await page.locator('.pf-log .msg').count()) === 0);
  // free text + fallback + mic
  await page.fill('.pf-field input', 'what is the meaning of life');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  check('demo: friendly fallback for unknown text', /I'm a prototype/.test(await logText()));
  await page.click('[data-do="mic"]');
  await page.waitForTimeout(400);
  check('demo: mic shows waveform', await page.locator('.pf-field.listening').count());
  await page.waitForTimeout(3500);
  check('demo: mic sends a transcribed message', (await page.locator('.msg.u').count()) >= 2);
  await page.keyboard.press('Escape');
  check('demo: Esc returns to slides', (await page.locator('.demo-layer').count()) === 0 && (await page.evaluate(() => document.querySelector('.slide.active').id)) === 'slide-demo');
  check('demo: no console errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// ---------- slide 6 launches demo; slide 5 E opens emergency ----------
{
  const { page, ctx } = await open(OFFLINE + '#6');
  await page.click('[data-action="demo"].btn');
  check('slide 6 button launches demo', await page.locator('.demo-layer').count());
  await page.keyboard.press('Escape');
  check('video button hidden when assets/demo-video.mp4 is missing', fs.existsSync(path.join(root, 'assets/demo-video.mp4')) || (await page.locator('#video-btn').isHidden()));
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('e');
  await page.waitForTimeout(400);
  check('slide 5: E opens the emergency demo', await page.locator('[data-sheet="sos"]:not([hidden])').count());
  await ctx.close();
}

// ---------- GitHub Pages build via preview server + /demo route ----------
{
  const server = await preview({ root, logLevel: 'warn', preview: { port: 4179, strictPort: false }, build: { outDir: path.join(cache, 'verify-pages') } });
  const base = server.resolvedUrls.local[0];
  const { page, ctx, errors } = await open(base);
  check('Pages build loads over http', (await page.locator('.slide').count()) === 16);
  await page.goto(base + 'demo/');
  await page.waitForSelector('.demo-layer.open', { timeout: 10000 }).catch(() => {});
  check('/demo opens the demo', await page.locator('.demo-layer.open').count());
  check('Pages build: no console errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
  await new Promise((r) => server.httpServer.close(r));
}

// ---------- PDF ----------
{
  const pdf = path.join(root, 'export', 'Tommy-AI-Pitch.pdf');
  if (fs.existsSync(pdf)) {
    const pages = (fs.readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    check('PDF has every slide (16 pages)', pages === 16, `${pages} pages`);
  } else check('PDF exists (run npm run pdf first)', false);
}

await browser.close();
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(root, 'export', 'verify-report.json'), JSON.stringify(results, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} checks passed. Screenshots: export/screens/verify/`);
process.exit(failed.length ? 1 : 0);
