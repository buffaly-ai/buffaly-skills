// shoot.mjs - renders every .html page in a folder to a PNG at the video size, after web fonts load.
// These PNGs are the approval artifacts: look at each one before any motion is added.
// It also reports text that runs off the frame or is clipped by its box, so overflow is caught early.
//
// Usage (run from the project folder): node tools/shoot.mjs <pagesDir> <outDir> [--width 1920] [--height 1080]
// Pages whose names start with "_" are skipped (use that for drafts or shared partials).
// Exits with code 2 when any page has a layout warning, after writing all PNGs.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { findChrome } from './env.mjs';

const args = process.argv.slice(2);
function option(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
}
const [srcArg, outArg] = args;
if (!srcArg || !outArg || srcArg.startsWith('--') || outArg.startsWith('--')) {
  console.error('usage: node tools/shoot.mjs <pagesDir> <outDir> [--width 1920] [--height 1080]');
  process.exit(1);
}
const W = Number(option('--width') || 1920);
const H = Number(option('--height') || 1080);
const dir = path.resolve(srcArg);
const out = path.resolve(outArg);
fs.mkdirSync(out, { recursive: true });
const pages = fs.readdirSync(dir).filter(f => f.endsWith('.html') && !f.startsWith('_')).sort();
if (!pages.length) { console.error('No .html pages in ' + dir); process.exit(1); }

const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: true,
  args: ['--allow-file-access-from-files', '--force-device-scale-factor=1', '--hide-scrollbars', '--force-color-profile=srgb']
});
let warnings = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  for (const f of pages) {
    await page.goto(pathToFileURL(path.join(dir, f)).href, { waitUntil: 'networkidle0' });
    await page.evaluate(async () => { await document.fonts.ready; });
    const issues = await page.evaluate((W, H) => {
      const found = [];
      const ownText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      for (const el of document.querySelectorAll('body *')) {
        if (!ownText(el)) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const name = el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
        const words = el.textContent.trim().slice(0, 40);
        if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) found.push(name + ' runs off the frame: "' + words + '"');
        if (cs.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) found.push(name + ' clips its text horizontally: "' + words + '"');
        if (cs.overflowY !== 'visible' && el.scrollHeight > el.clientHeight + 1) found.push(name + ' clips its text vertically: "' + words + '"');
      }
      return found;
    }, W, H);
    const o = path.join(out, f.replace(/\.html$/, '.png'));
    await page.screenshot({ path: o });
    console.log(o + (issues.length ? '' : '  ok'));
    for (const i of issues) console.log('  WARNING ' + i);
    warnings += issues.length;
  }
} finally {
  await browser.close();
}
if (warnings) {
  console.log(warnings + ' layout warning(s). Fix them, then shoot again.');
  process.exit(2);
}
