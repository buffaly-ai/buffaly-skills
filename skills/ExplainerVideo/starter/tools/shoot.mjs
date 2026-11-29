// shoot.mjs - renders every .html page in a folder to a PNG at the video size, after web fonts load.
// These PNGs are the approval artifacts: look at each one before any motion is added.
// It also reports text that runs off the frame or is cut off by a clipping box, so overflow is caught early.
// The check measures where each word is actually drawn (Range client rects), not the border box of the
// element holding it, and tests it against the frame and every ancestor that clips it.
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
      const reported = new Set();
      const TOL = 1; // px of anti-aliasing slack
      const nameOf = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
      const report = (key, message) => { if (!reported.has(key)) { reported.add(key); found.push(message); } };

      // Ancestors (including the text's own element) whose overflow clips this element's content.
      // Overflow only clips descendants whose containing-block chain passes through it, so an
      // absolutely positioned element skips non-positioned ancestors and a fixed one skips all
      // ancestors except those that create a containing block (transform, filter, contain).
      function clippersOf(el) {
        const clips = [];
        let mode = 'static';
        for (let a = el; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
          const cs = getComputedStyle(a);
          const createsBlock = a === el
            || mode === 'static'
            || (mode === 'absolute' && (cs.position !== 'static' || cs.transform !== 'none' || cs.filter !== 'none'))
            || (mode === 'fixed' && (cs.transform !== 'none' || cs.filter !== 'none' || /paint|layout|strict|content/.test(cs.contain)));
          if (!createsBlock) continue;
          if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
            const r = a.getBoundingClientRect();
            const left = r.left + a.clientLeft, top = r.top + a.clientTop;
            clips.push({
              el: a,
              left: cs.overflowX === 'visible' ? -Infinity : left,
              right: cs.overflowX === 'visible' ? Infinity : left + a.clientWidth,
              top: cs.overflowY === 'visible' ? -Infinity : top,
              bottom: cs.overflowY === 'visible' ? Infinity : top + a.clientHeight
            });
          }
          mode = cs.position === 'absolute' || cs.position === 'fixed' ? cs.position : 'static';
        }
        return clips;
      }

      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const el = node.parentElement;
        if (!el || el.closest('script,style,noscript,template')) continue;
        if (!node.textContent.trim()) continue;
        if (getComputedStyle(el).visibility === 'hidden') continue;
        const clips = clippersOf(el);
        const name = nameOf(el);
        const text = node.textContent.trim().replace(/\s+/g, ' ').slice(0, 40);
        // Measure word by word so hanging spaces at line wraps are not mistaken for overflow.
        for (const m of node.textContent.matchAll(/\S+/g)) {
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          for (const r of range.getClientRects()) {
            if (!r.width || !r.height) continue;
            if (r.left < -TOL || r.top < -TOL || r.right > W + TOL || r.bottom > H + TOL)
              report(name + '|frame|' + text, name + ' runs off the frame: "' + text + '"');
            for (const c of clips) {
              if (r.left < c.left - TOL || r.top < c.top - TOL || r.right > c.right + TOL || r.bottom > c.bottom + TOL) {
                const clipper = c.el === el ? 'its own box' : nameOf(c.el);
                report(name + '|' + clipper + '|' + text, name + ' text is cut off by ' + clipper + ': "' + text + '"');
              }
            }
          }
        }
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
