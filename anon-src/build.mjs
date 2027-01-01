// Builds ../anon/app.js and ../anon/app.css. Text lives in ../anon/content.js and needs no build.
import {execFileSync} from 'node:child_process';
import {readFileSync, rmSync, writeFileSync, copyFileSync} from 'node:fs';
import {build, transformSync} from 'esbuild';

const out = '../anon/';
await build({
  entryPoints: ['app.jsx'], bundle: true, minify: true, format: 'iife', target: 'es2022', jsx: 'automatic',
  outfile: out + 'app.js', define: {'process.env.NODE_ENV': '"production"'}, legalComments: 'linked',
});
execFileSync('npx', ['tailwindcss', '-i', '21st.css', '-o', '.21st.out.css'], {stdio: 'inherit'});
const read = f => readFileSync(f, 'utf8');
const stamp = read('stamp.css');
const libs = ['node_modules/@astryxdesign/core/src/reset.css', 'node_modules/@astryxdesign/core/dist/astryx.css', 'node_modules/@astryxdesign/theme-neutral/dist/theme.css', '.21st.out.css'].map(read).join('\n');
const css = transformSync(libs, {loader: 'css', minify: true, legalComments: 'none'}).code;
writeFileSync(out + 'libs.css', css);
writeFileSync(out + 'app.css', stamp + read('page.css'));
copyFileSync('node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2', out + 'fonts/geist-mono.woff2');
rmSync('.21st.out.css');
