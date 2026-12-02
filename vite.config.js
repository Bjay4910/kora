import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';
import { brand } from './src/content/brand.js';
import { campus } from './src/data/campus.js';
import { colors } from './src/theme.js';
import { K_PATH } from './src/deck/kpath.js';

// Page title, description and favicon come from brand.js and theme.js.
// Favicon: violet gradient badge with a thin champagne ring, like the deck's K badge.
const favicon =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${colors.violetStart}"/><stop offset=".5" stop-color="${colors.violet}"/><stop offset="1" stop-color="${colors.lavender}"/></linearGradient></defs><circle cx="16" cy="16" r="15" fill="url(#g)" stroke="${colors.champagne}" stroke-width="1"/><g transform="translate(4.4 4.4) scale(.725)"><path d="${K_PATH}" fill="${colors.white}"/></g></svg>`
  );
const htmlEsc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function brandHtml() {
  return {
    name: 'brand-html',
    transformIndexHtml(html) {
      return html
        .replaceAll('%BRAND_NAME%', htmlEsc(brand.name))
        .replaceAll('%BRAND_TAGLINE%', htmlEsc(brand.tagline))
        .replaceAll('%EVENT_NAME%', htmlEsc(campus.eventName))
        .replaceAll('%FAVICON%', favicon);
    },
    // /demo/ opens the live demo (GitHub Pages friendly redirect)
    writeBundle(opts) {
      const dir = path.join(opts.dir, 'demo');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, 'index.html'),
        `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${htmlEsc(brand.name)} demo</title>
<meta http-equiv="refresh" content="0; url=../index.html#demo">
<style>body{font:20px system-ui,sans-serif;padding:40px}</style>
</head>
<body>
<p>Opening the ${htmlEsc(brand.name)} demo… <a href="../index.html#demo">Continue</a></p>
<script>location.replace('../index.html#demo');</script>
</body>
</html>
`
      );
    },
  };
}

// Optional demo video: if assets/demo-video.mp4 exists it is served at
// media/demo-video.mp4 (dev) and copied next to index.html (build).
// It is never inlined, so the offline single file stays small.
const VIDEO = path.resolve('assets/demo-video.mp4');

function optionalVideo() {
  return {
    name: 'optional-demo-video',
    configureServer(server) {
      server.middlewares.use('/media/demo-video.mp4', (req, res, next) => {
        if (!fs.existsSync(VIDEO)) return next();
        res.setHeader('Content-Type', 'video/mp4');
        fs.createReadStream(VIDEO).pipe(res);
      });
    },
    writeBundle(opts) {
      if (!fs.existsSync(VIDEO)) return;
      const dir = path.join(opts.dir, 'media');
      fs.mkdirSync(dir, { recursive: true });
      fs.copyFileSync(VIDEO, path.join(dir, 'demo-video.mp4'));
    },
  };
}

export default defineConfig(({ mode }) => ({
  // Relative base so the build works on GitHub Pages sub-paths and from file://
  base: './',
  plugins: [mode === 'offline' ? viteSingleFile() : null, optionalVideo(), brandHtml()].filter(Boolean),
  // build-time flag: show the "Play video demo" button only when the file exists
  define: { __HAS_DEMO_VIDEO__: JSON.stringify(fs.existsSync(VIDEO)) },
  build: {
    outDir: process.env.OUT_DIR || 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
  },
}));
