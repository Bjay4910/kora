// npm run pdf -> export/<brand.pdfFile> (Kora-Pitch.pdf)
// Builds the single-file version into .cache/pdf-build, opens it with ?print
// (3D off, every slide flat at 1920x1080) and prints one slide per page.
import { build } from 'vite';
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { brand } from '../src/content/brand.js';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, '.cache', 'pdf-build');
const pdfPath = path.join(root, 'export', brand.pdfFile);

await build({ root, mode: 'offline', logLevel: 'warn', build: { outDir, emptyOutDir: true } });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.emulateMedia({ media: 'print', reducedMotion: 'reduce' });
await page.goto(pathToFileURL(path.join(outDir, 'index.html')).href + '?print');
await page.waitForSelector('html[data-ready="print"]');
await page.evaluate(() => document.fonts.ready);
const slideCount = await page.locator('.slide').count();

fs.mkdirSync(path.dirname(pdfPath), { recursive: true });
await page.pdf({ path: pdfPath, width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
await browser.close();

const pages = (fs.readFileSync(pdfPath, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
console.log(`PDF written: ${path.relative(root, pdfPath)} (${pages} pages, ${slideCount} slides)`);
if (pages !== slideCount) {
  console.error('Page count does not match slide count.');
  process.exit(1);
}
