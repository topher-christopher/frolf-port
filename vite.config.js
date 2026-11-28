import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Exposes `virtual:public-files` — the list of files in public/ at build time.
 * The app uses it to show vector fallbacks for artwork that hasn't been added
 * yet without firing 404 requests. In dev, adding/removing a file in public/
 * reloads the page so new sprites appear immediately.
 */
function publicFilesManifest() {
  const VIRTUAL = 'virtual:public-files';
  const RESOLVED = `\0${VIRTUAL}`;
  let publicDir = '';

  const scan = (dir, out = []) => {
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scan(full, out);
      else out.push(`/${path.relative(publicDir, full).split(path.sep).join('/')}`);
    }
    return out;
  };

  return {
    name: 'public-files-manifest',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    resolveId(id) {
      return id === VIRTUAL ? RESOLVED : null;
    },
    load(id) {
      return id === RESOLVED ? `export default ${JSON.stringify(scan(publicDir).sort())};` : null;
    },
    configureServer(server) {
      const onChange = (file) => {
        if (!publicDir || !file.startsWith(publicDir)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', onChange);
      server.watcher.on('unlink', onChange);
    },
  };
}

// Static build for Hostinger shared hosting: `npm run build` -> dist/
// `base: './'` keeps every asset URL relative, so dist/ works from public_html
// root or from any sub-folder without a rebuild.
export default defineConfig({
  base: './',
  plugins: [react(), publicFilesManifest()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    target: 'es2019',
  },
});
