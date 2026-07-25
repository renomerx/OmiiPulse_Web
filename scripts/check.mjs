import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const errors = [];
const warnings = [];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

const files = await walk(publicDir);
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const requiredRoutes = ['about','features','pricing','support','contact','faq','download','roadmap','privacy-policy','terms-and-conditions','refund-policy','cancellation-policy','data-deletion-policy','cookies-policy','disclaimer','security','accessibility'];

for (const route of requiredRoutes) {
  const target = path.join(publicDir, route, 'index.html');
  try { await stat(target); } catch { errors.push(`Missing route: /${route}/`); }
}

for (const file of htmlFiles) {
  const rel = path.relative(publicDir, file);
  const html = await readFile(file, 'utf8');
  for (const [name, pattern] of [
    ['title', /<title>[^<]+<\/title>/],
    ['description', /<meta name="description" content="[^"]+">/],
    ['canonical', /<link rel="canonical" href="https:\/\/omiipulse\.netlify\.app\//],
    ['viewport', /<meta name="viewport"/],
    ['main landmark', /<main id="main-content">/],
    ['footer', /<footer class="site-footer">/]
  ]) if (!pattern.test(html)) errors.push(`${rel}: missing ${name}`);

  const h1Count = (html.match(/<h1\b/g) || []).length;
  if (h1Count !== 1) errors.push(`${rel}: expected 1 h1, found ${h1Count}`);
  if (/style="/.test(html)) errors.push(`${rel}: inline style conflicts with CSP`);
  if (/TODO|Lorem ipsum|\[COMPANY|\[ADDRESS|\{\{[^}]+\}\}/i.test(html)) errors.push(`${rel}: unresolved placeholder token`);
  if (/Razorpay|₹9\s*\/\s*mo|testimonial-placeholder|Reserved for verified learner feedback/i.test(html)) errors.push(`${rel}: stale or conflicting commercial/testimonial copy`);

  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  for (const href of hrefs) {
    if (!href.startsWith('/') || href.startsWith('//') || href.startsWith('/assets/') || href === '/favicon.svg' || href === '/site.webmanifest') continue;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean) continue;
    let target;
    if (clean === '/') target = path.join(publicDir, 'index.html');
    else if (path.extname(clean)) target = path.join(publicDir, clean);
    else target = path.join(publicDir, clean, 'index.html');
    try { await stat(target); } catch { errors.push(`${rel}: broken internal href ${href}`); }
  }
}

const cssFile = path.join(publicDir,'assets','css','site.css');
const cssSize = (await stat(cssFile)).size;
if (cssSize > 150_000) warnings.push(`CSS is ${(cssSize/1024).toFixed(1)} KB; consider further reduction.`);
for (const required of ['robots.txt','sitemap.xml','site.webmanifest','favicon.svg','assets/images/og-cover.png','assets/fonts/inter-latin-wght-normal.woff2']) {
  try { await stat(path.join(publicDir,required)); } catch { errors.push(`Missing output asset: ${required}`); }
}

console.log(`Checked ${htmlFiles.length} HTML pages and ${files.length} output files.`);
console.log(`Compiled CSS: ${(cssSize/1024).toFixed(1)} KB.`);
warnings.forEach((warning) => console.warn(`WARN: ${warning}`));
if (errors.length) {
  errors.forEach((error) => console.error(`ERROR: ${error}`));
  process.exitCode = 1;
} else {
  console.log('All structural, route, link, placeholder and metadata checks passed.');
}
