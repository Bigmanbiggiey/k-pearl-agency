/**
 * Build step: prerender the public static routes to HTML (docs/launch-audit.md
 * §Performance, docs/architecture.md §Rendering). Runs after the client build
 * (`dist/`) and the SSR build of src/entry-server.tsx (`dist-ssr/`).
 *
 * Output:
 *   dist/spa.html        the untouched client shell — the SPA fallback for
 *                        every non-prerendered route (vercel.json rewrite)
 *   dist/index.html      prerendered `/`
 *   dist/<route>.html    prerendered `/<route>` (served at `/<route>` via
 *                        vercel.json `cleanUrls`; vite preview does the same)
 */
import { existsSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const distDir = resolve(root, 'dist');
const ssrEntry = resolve(root, 'dist-ssr', 'entry-server.js');

if (!existsSync(ssrEntry)) {
  throw new Error(`Missing ${ssrEntry} — run the SSR build first (see package.json "build").`);
}

const ROOT_MARKUP = '<div id="root"></div>';
const template = await readFile(resolve(distDir, 'index.html'), 'utf8');
if (!template.includes(ROOT_MARKUP) || !template.includes('</head>')) {
  throw new Error('dist/index.html does not look like the client shell (no empty #root).');
}

// React 19 emits hoistable elements (<title>, <meta>, <link>, JSON-LD
// <script>) ahead of the app markup when rendering a partial tree. Peel them
// off the front so they can go into <head>, where the browser's React adopts
// them during hydration.
const HOISTABLE =
  /^(?:<title>[\s\S]*?<\/title>|<(?:meta|link)\b[^>]*>|<script\b[^>]*>[\s\S]*?<\/script>)/;
function splitHead(html) {
  let rest = html;
  const head = [];
  for (let m = HOISTABLE.exec(rest); m; m = HOISTABLE.exec(rest)) {
    head.push(m[0]);
    rest = rest.slice(m[0].length);
  }
  return { head: head.join('\n    '), body: rest };
}

function outputFile(route) {
  return route === '/' ? 'index.html' : `${route.slice(1)}.html`;
}

// Inline the stylesheet into prerendered pages: it is the only
// render-blocking request, and at ~8 KB gzipped inlining it beats a second
// round trip on a slow mobile connection (Lighthouse "render-blocking
// requests"). spa.html keeps the <link>, and later navigations need no CSS
// request (it is all one file). NB: a future CSP must allow this inline
// <style> (hash or 'unsafe-inline' for style-src).
const STYLESHEET_LINK = /<link rel="stylesheet" crossorigin href="(\/assets\/[^"]+\.css)">/;
const cssLink = STYLESHEET_LINK.exec(template);
if (!cssLink) throw new Error('No stylesheet <link> found in dist/index.html.');
const css = await readFile(resolve(distDir, `.${cssLink[1]}`), 'utf8');
const pageTemplate = template.replace(cssLink[0], () => `<style>${css}</style>`);

const { render, PRERENDER_ROUTES } = await import(pathToFileURL(ssrEntry).href);

await writeFile(resolve(distDir, 'spa.html'), template);

for (const route of PRERENDER_ROUTES) {
  const { head, body } = splitHead(await render(route));
  if (!body.startsWith('<div')) {
    throw new Error(`Unexpected prerender output for ${route}: ${body.slice(0, 120)}`);
  }
  // Function replacers: `$` sequences in the markup must not be interpreted.
  const html = pageTemplate
    .replace('</head>', () => `  ${head}\n  </head>`)
    .replace(ROOT_MARKUP, () => `<div id="root">${body}</div>`);
  await writeFile(resolve(distDir, outputFile(route)), html);
  console.log(`prerendered ${route} → dist/${outputFile(route)} (${html.length} bytes)`);
}

// The SSR bundle is a build intermediate; never deploy it.
await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true });
