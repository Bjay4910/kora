// Quick screenshots of every slide via the print page (dev helper).
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://localhost:5173/?print';
const out = process.argv[3] || 'export/screens';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto(url);
await p.waitForSelector('[data-ready]');
const n = await p.locator('.slide').count();
for (let i = 0; i < n; i++) await p.locator('.slide').nth(i).screenshot({ path: `${out}/p${String(i + 1).padStart(2, '0')}.png` });
await b.close();
console.log('shots', n);
