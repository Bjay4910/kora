// Dev helper: run the demo flow by keyboard and screenshot each step.
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:5173/#demo';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(url);
await p.waitForSelector('.demo-layer.open');
const t0 = Date.now();
const shot = async (n) => p.screenshot({ path: `export/screens/demo-${n}.png` });
const enter = async (wait = 1800) => { await p.keyboard.press('Enter'); await p.waitForTimeout(wait); };
await p.waitForTimeout(300);
await enter(); await shot(1);           // hi
await enter(2400); await shot(2);       // econ
await enter(); await enter(2000); await shot(3); // supply left, price up
await enter(); await shot(4);           // dining
await enter(); await shot(5);           // email draft (approve focused)
await enter(); await shot(6);           // approve
await enter(); await enter(600); await shot(7); // study nudge + snooze
await p.keyboard.press('e'); await p.waitForTimeout(500);
await p.keyboard.press('Enter'); await p.waitForTimeout(400); await shot(8); // simulated call
console.log('flow seconds', (Date.now() - t0) / 1000, 'errors', errs);
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
await p.click('[data-do="mic"]'); await p.waitForTimeout(700); await shot(9);
await b.close();
