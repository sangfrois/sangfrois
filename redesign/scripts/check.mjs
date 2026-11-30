import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? 'public';
const origin = 'https://lespinasse.ca';
const pages = new Map([
  ['/', 'index.html'],
  ['/cv', 'cv.html'],
  ['/projects', 'projects.html'],
  ['/projects/mechanical-meanderings', 'projects/mechanical-meanderings.html'],
  ['/projects/the-monolith', 'projects/the-monolith.html'],
]);
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const worker = fs.readFileSync('worker.js', 'utf8');
const sitemap = read('sitemap.xml');
assert.ok(read('robots.txt').includes(`Sitemap: ${origin}/sitemap.xml`));
for (const [route, file] of pages) {
  const html = read(file);
  assert.ok(html.includes(`<link rel="canonical" href="${origin}${route}">`), `Missing canonical: ${route}`);
  assert.ok(sitemap.includes(`<loc>${origin}${route}</loc>`), `Missing sitemap URL: ${route}`);
  assert.doesNotMatch(html, /__CF\$cv\$?params|challenge-platform/, `Edge-injected script in ${file}`);
  for (const [, code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const hash = createHash('sha256').update(code.replace(/\r\n/g, '\n')).digest('base64');
    assert.ok(worker.includes(`sha256-${hash}`), `Inline script not allowed by CSP: ${file}`);
  }
  for (const [, raw] of html.matchAll(/(?:href|src|content)="([^"#]+)"/g)) {
    if (/^(mailto:|data:)/.test(raw)) continue;
    if (!/^(\/|https?:)/.test(raw) && !/\.(html|js|css|jpg|webp|svg|pdf)(?:[?#]|$)/.test(raw)) continue;
    const url = new URL(raw.replaceAll('&amp;', '&'), origin + route);
    if (url.origin !== origin) continue;
    assert.ok(!url.pathname.endsWith('.html'), `Non-canonical .html link in ${file}: ${raw}`);
    const asset = pages.get(url.pathname) ?? url.pathname.slice(1);
    assert.ok(fs.existsSync(path.join(root, asset)), `Missing target in ${file}: ${raw}`);
  }
}
const home = read('index.html');
const news = home.match(/<section id="news"[\s\S]*?<\/section>/)?.[0];
assert.ok(news?.includes('Rebecca Arnold') && news.includes('Interview by Gordon Lambie'), 'Missing new press credits');
assert.equal([...news.matchAll(/class="news-item\b/g)].length, 5);
assert.ok(home.includes('https://formspree.io/f/mvgkekbg'), 'Missing contact endpoint');
for (const file of ['Francois-Lespinasse-CV.pdf', 'fonts/GoudyBookletter1911.ttf', 'fonts/FragmentMono-Regular.ttf', 'images/francois-lespinasse-preview.jpg', 'favicon.ico', 'favicon-32x32.png', 'favicon-96x96.png', 'apple-touch-icon.png', 'web-app-manifest-192x192.png', 'web-app-manifest-512x512.png']) {
  assert.ok(fs.statSync(path.join(root, file)).size > 1000, `Invalid asset: ${file}`);
}
for (const file of ['favicon.svg', 'mark.svg', 'site.webmanifest']) {
  assert.ok(fs.statSync(path.join(root, file)).size > 500, `Invalid icon/manifest asset: ${file}`);
}
console.log(`Production pages, links, assets and credits verified in ${root}/.`);
