// npm run verify
// Builds both versions, then uses Playwright to check:
//  - every slide at 1920x1080 and 1366x768 (screenshots + overflow check)
//  - keyboard navigation, notes, timer, lite mode, WebGL fallback, reduced motion
//  - the demo flow by keyboard in under 60 seconds; nothing dials (no tel: links)
//  - the single-file build from file://, the /demo redirect, and the PDF page count
//  - no old product name, placeholder text, role labels or old brand colors in the
//    source or the built output (the college's existing bot name is allowed)
//  - WCAG AA text contrast on every slide (print render) and in the demo
import { build, preview } from 'vite';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { brand } from '../src/content/brand.js';
import { palette } from '../src/theme.js';
import { testResults } from '../src/content/testResults.js';
import { slides as mainSlides } from '../src/content/slides.js';

const root = path.resolve(import.meta.dirname, '..');
const cache = path.join(root, '.cache');
const shotsDir = path.join(root, 'export', 'screens', 'verify');
fs.mkdirSync(shotsDir, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

// ---------- forbidden text and colors ----------
// Patterns are assembled from pieces so this file does not match itself.
const OLD = 'tom' + 'my';
const FORBIDDEN = [
  // old product name in any form ("... AI", "Ask ..."), except the college's bot "TC ..."
  { name: 'old product name', re: new RegExp(`(?<!TC[ _-])${OLD}`, 'gi') },
  { name: 'role label', re: new RegExp('co-' + 'founder', 'gi') },
  { name: 'placeholder', re: new RegExp('\\[' + 'TBD' + '\\]', 'gi') },
  // renamed: old sample professor, old demo header subtitle
  { name: 'old professor name', re: new RegExp('Riv' + 'era', 'gi') },
  { name: 'old demo subtitle', re: new RegExp('Student ' + 'assistant', 'gi') },
  ...['8b1a1a', 'f8f6f2', '0b0a0a', 'd32020', '5e1010', '141111'].map((h) => ({
    name: `old color ${h}`,
    re: new RegExp(`(#|0x)${h}\\b`, 'gi'),
  })),
];
const TEXT_EXT = /\.(m?js|css|html|md|json|ya?ml|txt)$/i;
function walk(dir, skip = []) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (skip.includes(e.name)) continue;
    if (e.isDirectory()) out.push(...walk(f, skip));
    else if (TEXT_EXT.test(e.name)) out.push(f);
  }
  return out;
}
function scan(files, label) {
  const hits = [];
  for (const f of files) {
    const text = fs.readFileSync(f, 'utf8');
    for (const { name, re } of FORBIDDEN) {
      re.lastIndex = 0;
      const m = re.exec(text);
      if (m) {
        const line = text.slice(0, m.index).split('\n').length;
        hits.push(`${name} in ${path.relative(root, f)}:${line} "${text.slice(Math.max(0, m.index - 20), m.index + 30).replace(/\s+/g, ' ')}"`);
      }
    }
  }
  check(`${label}: no old name, placeholders, role labels or old colors`, hits.length === 0, hits.slice(0, 8).join(' | '));
}
scan(walk(root, ['node_modules', '.git', '.cache', 'dist', 'export', 'assets']), 'source');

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
scan([...walk(path.join(cache, 'verify-pages')), offlineHtml], 'built output');
check('page title uses the brand name', html.includes(`<title>${brand.name} Pitch</title>`));
check('offline build inlines the inbox screenshot', /"\/assets\/inbox-overload\.png":`data:image\/png;base64,/.test(html) && !fs.existsSync(path.join(cache, 'verify-offline', 'assets')));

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

// WCAG AA: 4.5:1 for body text, 3:1 for large text (>= 24px, or >= 18.66px bold).
// Backgrounds are composited up the ancestor chain; skips disabled and hidden controls.
const contrastProbe = (scopeSel) => {
  const parse = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p[3] ?? 1];
  };
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const over = (top, bot) => [0, 1, 2].map((i) => top[i] * top[3] + bot[i] * (1 - top[3])).concat(1);
  const bgOf = (el) => {
    const chain = [];
    for (let e = el; e; e = e.parentElement) chain.unshift(e);
    let bg = [255, 255, 255, 1];
    for (const e of chain) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) bg = over(c, bg);
    }
    return bg;
  };
  const out = [];
  for (const scope of document.querySelectorAll(scopeSel)) {
    for (const el of scope.querySelectorAll('*')) {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      if (!el.getClientRects().length || el.closest('[hidden], :disabled, .chip.used')) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || +cs.opacity < 1) continue;
      const bg = bgOf(el);
      const fg = over(parse(cs.color), bg);
      const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      const size = parseFloat(cs.fontSize);
      const large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
      if (ratio < (large ? 3 : 4.5)) out.push(`${(el.closest('[id]') || scope).id} "${el.textContent.trim().slice(0, 28)}" ${ratio.toFixed(2)}:1`);
    }
  }
  return out;
};

// Deck size: 11 main slides + 6 backups.
const MAIN = 11;
const TOTAL = 17;
const ORDER = ['hook', 'problem', 'meet', 'everything', 'emergency', 'demo', 'built', 'business', 'trust', 'wish', 'ask'];
const targetSecs = mainSlides.reduce((t, sl) => t + (sl.target || 0), 0);
check('speaker-note timing totals 4:35', targetSecs === 275, `${Math.floor(targetSecs / 60)}:${String(targetSecs % 60).padStart(2, '0')}`);

// ---------- every slide, both sizes ----------
for (const [w, h] of [[1920, 1080], [1366, 768]]) {
  const { page, ctx, errors } = await open(OFFLINE, { width: w, height: h });
  const n = await page.locator('.slide').count();
  let bad = [];
  for (let i = 0; i < n; i++) {
    if (i) await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(i < MAIN ? 2300 : 900); // let reveal + camera settle
    await page.screenshot({ path: path.join(shotsDir, `${w}x${h}-${String(i + 1).padStart(2, '0')}.png`) });
    const p = await page.evaluate(overflowProbe);
    if (p.length) bad.push(`slide ${i + 1}: ${p.slice(0, 3).join('; ')}`);
  }
  check(`${n} slides screenshotted at ${w}x${h}`, n === TOTAL);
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
  const lowContrast = await page.evaluate(contrastProbe, '.slide');
  check('slide text meets WCAG AA contrast', lowContrast.length === 0, lowContrast.slice(0, 8).join(' | '));
  const allText = await page.evaluate(() => document.body.innerText);
  check('no placeholder text on any slide', !/\[\s*TBD\s*\]|\bTBD\b/i.test(allText));
  check('slide 1 shows the brand name, tagline and subtitle', await page.evaluate((b) => {
    const t = document.querySelector('#slide-hook').innerText;
    return t.includes(b.name) && t.includes(b.tagline) && t.includes(b.subtitle);
  }, brand));
  const teamText = await page.evaluate(() => document.querySelector('#slide-ask .team').innerText.trim().split('\n').map((l) => l.trim()).filter(Boolean));
  check(`slide ${MAIN} team: heading and names only`, JSON.stringify(teamText) === JSON.stringify([`TEAM ${brand.name}`.toUpperCase(), 'Barnabas James Gyampoh', 'Bismark Akoto']) || JSON.stringify(teamText) === JSON.stringify([`Team ${brand.name}`, 'Barnabas James Gyampoh', 'Bismark Akoto']), teamText.join(' / '));
  check(`slide ${MAIN} close line`, (await page.locator('#slide-ask .close').innerText()).includes(brand.close));
  const order = await page.evaluate(() => [...document.querySelectorAll('.slide:not(.backup)')].map((s) => s.id.replace('slide-', '')));
  check(`main slide order (${MAIN} slides)`, JSON.stringify(order) === JSON.stringify(ORDER), order.join(', '));
  const p2 = await page.locator('#slide-problem').innerText();
  check('slide 2: problem title, examples, caption and closing line', /Too many apps\.\s*One overwhelmed campus\./.test(p2) && /4,432 unread/i.test(p2) && /five apps to run one day/.test(p2) && (await page.locator('#slide-problem li').count()) === 5);
  check('slide 2: inbox screenshot loaded and inlined (works offline)', await page.evaluate(() => { const i = document.querySelector('#slide-problem .inbox-shot img'); return !!i && i.complete && i.naturalWidth > 0 && i.src.startsWith('data:image/png;base64,'); }));
  check('slide 2: no mention of the existing bot', !/TC\s*Tom/i.test(p2));
  const p10 = await page.locator('#slide-wish').innerText();
  check(`slide ${MAIN - 1}: existing-bot evidence with screenshot, just before the ask`, /wish TC Tommy could be/.test(p10) && /15 students interviewed/.test(p10) && /15 of 15 would pay \$5/.test(p10) && (await page.locator('#slide-wish .shot img').count()) === 1);
  const built = await page.locator('#slide-built').innerText();
  check('slide 7: User flow, school-email line, rides service', /\bUser\b/.test(built) && /Anyone with a school email: students and staff/.test(built) && /Rides \/ shuttle requests/.test(built) && /Request a campus ride or shuttle in one message/.test(built));
  check('features slide lists Summarize my emails', /Summarize my emails/.test(await page.locator('#slide-meet').innerText()));
  const filled = Object.values(testResults).some((v) => v !== null && v !== undefined && String(v).trim() !== '');
  check(`B6 test-results panel ${filled ? 'shown (values filled in)' : 'hidden (no values yet)'}`, (await page.locator('#slide-evidence .test-panel').count()) === (filled ? 1 : 0));
  const css = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--violet').trim());
  check('palette applied from theme.js', css.toUpperCase() === palette.violet.toUpperCase(), css);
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
  check('slide numbers shown', new RegExp(`1\\s*/\\s*${MAIN}\\b`).test(slideNums), slideNums);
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
  // press Enter on the focused suggestion, then wait until the assistant finishes replying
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
  const summary = await page.locator('.msg.summary').innerText().catch(() => '');
  check('demo: "Summarize my emails" gives a 3-bullet summary', (await page.locator('.msg.summary li').count()) === 3 && /Problem Set 4/.test(summary) && /Dining Hall/.test(summary) && /Shuttle/.test(summary));
  check('demo: header subtitle is Campus assistant', /Campus assistant/.test(await page.locator('.pf-title').innerText()));
  await enter();
  check('demo: email draft is to Prof. Cragen', /Prof\. Cragen/.test(await page.locator('.msg.email').first().innerText()) && /Hi Professor Cragen/.test(await page.locator('.msg.email').first().innerText()));
  check('demo: email draft with approve/edit', (await page.locator('.msg.email [data-do="approve"]').count()) && (await page.locator('.msg.email [data-do="edit"]').count()));
  await enter();
  check('demo: approve shows Sent (simulated)', /Sent \(simulated\)/.test(await logText()));
  await enter();
  check('demo: wellbeing nudge with snooze/off', (await page.locator('.msg.nudge [data-do="snooze"]').count()) && (await page.locator('.msg.nudge [data-do="nudges-off"]').count()));
  await enter(); // snooze; focus moves to "Turn on airplane mode"
  await enter();
  check('demo: airplane mode on', await page.locator('.phone-frame.offline .pf-plane[aria-pressed="true"]').count());
  await enter();
  const saved = await logText();
  check('demo: offline, saved schedule still answers', /Saved on this phone/.test(saved) && /Problem Set 4 due/.test(saved));
  await enter(); // draft
  await enter(); // approve while offline
  check("demo: offline email shows Queued - will send when you're online", /Queued - will send when you're online/.test(await page.locator('.msg.email').last().innerText()));
  await enter(); // airplane mode off
  check('demo: back online, queued email shows Sent (simulated)', /Sent \(simulated\)/.test(await page.locator('.msg.email').last().innerText()) && !(await page.locator('.msg.email.queued').count()));
  check('demo: airplane mode off', !(await page.locator('.phone-frame.offline').count()));
  const demoContrast = await page.evaluate(contrastProbe, '.demo-layer');
  check('demo text meets WCAG AA contrast', demoContrast.length === 0, demoContrast.slice(0, 8).join(' | '));
  await enter(); // "No data? Text ..."
  await page.waitForTimeout(150);
  check('demo: SMS view opens', await page.locator('[data-sheet="sms"]:not([hidden]) .sms-card').count());
  const smsEnter = async () => {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    await page.waitForSelector('.demo-layer[data-sms-busy="0"]', { timeout: 5000 });
    await page.waitForTimeout(100);
  };
  await smsEnter();
  await smsEnter();
  const sms = await page.locator('.sms-log').innerText();
  check('demo: SMS "dining hours" gets a short reply', /dinner 4:30 - 7:30 pm tonight/.test(sms));
  check('demo: SMS "campus safety number" gets a short reply', /Campus Safety: 207-859-1399/.test(sms));
  const smsContrast = await page.evaluate(contrastProbe, '[data-sheet="sms"]');
  check('SMS view text meets WCAG AA contrast', smsContrast.length === 0, smsContrast.slice(0, 8).join(' | '));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  await page.keyboard.press('e');
  await page.waitForTimeout(400);
  check('demo: E opens emergency sheet', await page.locator('[data-sheet="sos"]:not([hidden])').count());
  const sheet = await page.locator('[data-sheet="sos"]').innerText();
  check('demo: sheet has Campus Safety, 911, Email', /Call Campus Safety/.test(sheet) && /Call 911/.test(sheet) && /Email Campus Safety/.test(sheet));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  check('demo: tap shows "Simulated - no call placed"', /Simulated - no call placed/.test(await page.locator('.sos-status').innerText()));
  const sosContrast = await page.evaluate(contrastProbe, '[data-sheet="sos"]');
  check('emergency sheet text meets WCAG AA contrast', sosContrast.length === 0, sosContrast.slice(0, 8).join(' | '));
  const secs = (Date.now() - t0) / 1000;
  check('demo: whole flow by keyboard under 60 s', secs < 60, `${secs.toFixed(1)} s`);
  check('demo: no tel: links in DOM', (await page.locator('a[href^="tel:"]').count()) === 0);
  check('demo: persistent label visible', /Prototype demo - sample data - simulated actions/.test(await page.locator('.pf-label').innerText()));
  check('demo: no tel: or sms: links', (await page.locator('a[href^="tel:"], a[href^="sms:"]').count()) === 0);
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
  check('Pages build loads over http', (await page.locator('.slide').count()) === TOTAL);
  await page.goto(base + 'demo/');
  await page.waitForSelector('.demo-layer.open', { timeout: 10000 }).catch(() => {});
  check('/demo opens the demo', await page.locator('.demo-layer.open').count());
  check('Pages build: no console errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
  await new Promise((r) => server.httpServer.close(r));
}

// ---------- PDF ----------
{
  const pdf = path.join(root, 'export', brand.pdfFile);
  if (fs.existsSync(pdf)) {
    const pages = (fs.readFileSync(pdf, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
    check(`PDF ${brand.pdfFile} has every slide (${TOTAL} pages)`, pages === TOTAL, `${pages} pages`);
  } else check('PDF exists (run npm run pdf first)', false);
}

await browser.close();
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(root, 'export', 'verify-report.json'), JSON.stringify(results, null, 2));
console.log(`\n${results.length - failed.length}/${results.length} checks passed. Screenshots: export/screens/verify/`);
process.exit(failed.length ? 1 : 0);
