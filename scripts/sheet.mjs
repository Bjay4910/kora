// Dev helper: combine screenshots into 2x2 contact sheets.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2] || 'export/screens';
const prefix = process.argv[3] || 'p';
const files = fs.readdirSync(dir).filter((f) => f.startsWith(prefix) && f.endsWith('.png')).sort();
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
for (let i = 0; i < files.length; i += 4) {
  const imgs = files.slice(i, i + 4).map((f) => `<img src="data:image/png;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}">`).join('');
  await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:0;background:#444}img{width:960px;height:540px;object-fit:contain;outline:1px solid #888}</style>${imgs}`);
  await p.screenshot({ path: path.join(dir, `sheet-${prefix}-${i / 4 + 1}.png`) });
}
await b.close();
