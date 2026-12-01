// Dev helper: screenshot the live deck (with 3D) slide by slide.
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:5173/';
const [w, h] = (process.argv[3] || '1920x1080').split('x').map(Number);
const out = process.argv[4] || 'export/screens';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: w, height: h } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
await p.goto(url);
await p.waitForSelector('[data-ready]');
const n = await p.locator('.slide').count();
for (let i = 0; i < n; i++) {
  if (i) await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(2600);
  await p.screenshot({ path: `${out}/d${w}-${String(i + 1).padStart(2, '0')}.png` });
}
console.log('slides', n, 'errors', errs);
await b.close();
