// node apps/desktop/installer/build-ui.mjs : bundles the app's mascot for the installer's page (ui/mascot.js).
// The page itself (ui/index.html) is plain HTML, CSS and script: the installer shows it in WebView2.
import { build } from 'esbuild';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, '../../web');
await build({
  entryPoints: [join(here, 'ui', 'mascot-entry.tsx')],
  outfile: join(here, 'ui', 'mascot.js'),
  bundle: true, minify: true, format: 'iife', target: 'chrome120',
  jsx: 'automatic', tsconfig: join(web, 'tsconfig.app.json'),
  alias: { '@': join(web, 'src') },
  nodePaths: [join(web, 'node_modules'), resolve(here, '../../../node_modules')],
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
});
