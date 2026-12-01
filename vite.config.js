import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';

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
  plugins: [mode === 'offline' ? viteSingleFile() : null, optionalVideo()].filter(Boolean),
  // build-time flag: show the "Play video demo" button only when the file exists
  define: { __HAS_DEMO_VIDEO__: JSON.stringify(fs.existsSync(VIDEO)) },
  build: {
    outDir: process.env.OUT_DIR || 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
  },
}));
