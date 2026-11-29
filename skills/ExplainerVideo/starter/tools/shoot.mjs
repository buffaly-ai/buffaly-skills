// shoot.mjs - renders every .html page in a folder to a PNG at the video size, after web fonts load.
// These PNGs are the approval artifacts: look at each one before any motion is added.
// It also reports text that runs off the frame or is cut off by a clipping box, so overflow is caught early.
// The check measures where each word is actually laid out (Range client rects), not the border box of the
// element holding it, and tests it against the frame and every ancestor that clips it. Each word is
// compared with a clipping box in that box's own coordinate space, using the real on-screen geometry
// Chrome reports, so scaled, rotated and perspective transforms (cards, camera moves) are measured correctly.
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

const TOL = 1; // screen px of anti-aliasing slack

// Runs in the page. Returns every visible word's layout box, relative to the nearest non-inline box
// holding it (its "host"), and the boxes that can clip it, all measured with transforms neutralized.
// CSS transforms never change layout, so with each transformed element set to the identity matrix
// every rect below is an untransformed layout position. The identity matrix (not "none") keeps each
// element's containing block and stacking context, so nothing reflows. Inline styles are restored
// before returning. The measured elements stay in window.__shootRefs so their on-screen quads can be read.
function measureLayout() {
  const PROPS = ['transform', 'translate', 'rotate', 'scale', 'offset-path'];
  const nameOf = el => el.tagName.toLowerCase() + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
  const saved = [];
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (cs.transform === 'none' && cs.translate === 'none' && cs.rotate === 'none' && cs.scale === 'none' && (cs.offsetPath || 'none') === 'none') continue;
    saved.push({ el, values: PROPS.map(p => [p, el.style.getPropertyValue(p), el.style.getPropertyPriority(p)]) });
  }
  const scrollX = window.scrollX, scrollY = window.scrollY;
  for (const { el } of saved) {
    el.style.setProperty('transform', 'matrix(1, 0, 0, 1, 0, 0)', 'important');
    for (const p of PROPS.slice(1)) el.style.setProperty(p, 'none', 'important');
  }
  try {
    const refs = [], elements = [], index = new Map();
    const ref = el => {
      if (!index.has(el)) {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        index.set(el, refs.length);
        elements.push(el);
        refs.push({
          width: r.width, height: r.height,
          // Padding box (what overflow clips to) in the element's own border-box coordinates.
          // Scrollbars are hidden by the launch flags, so only borders sit outside it.
          padLeft: parseFloat(cs.borderLeftWidth), padTop: parseFloat(cs.borderTopWidth),
          padRight: r.width - parseFloat(cs.borderRightWidth), padBottom: r.height - parseFloat(cs.borderBottomWidth)
        });
      }
      return index.get(el);
    };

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
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible')
          clips.push({ ref: ref(a), clipX: cs.overflowX !== 'visible', clipY: cs.overflowY !== 'visible', name: a === el ? 'its own box' : nameOf(a) });
        mode = cs.position === 'absolute' || cs.position === 'fixed' ? cs.position : 'static';
      }
      return clips;
    }

    const texts = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement;
      if (!el || el.closest('script,style,noscript,template')) continue;
      if (!node.textContent.trim()) continue;
      if (getComputedStyle(el).visibility === 'hidden') continue;
      // Inline boxes cannot be transformed, so the nearest non-inline box carries the text's transform.
      let host = el;
      while (host.parentElement && /^(inline|contents)$/.test(getComputedStyle(host).display)) host = host.parentElement;
      const h = host.getBoundingClientRect();
      const words = [];
      // Measure word by word so hanging spaces at line wraps are not mistaken for overflow.
      for (const m of node.textContent.matchAll(/\S+/g)) {
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        for (const r of range.getClientRects())
          if (r.width && r.height) words.push([r.left - h.left, r.top - h.top, r.right - h.left, r.bottom - h.top]);
      }
      if (!words.length) continue;
      texts.push({ name: nameOf(el), text: node.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), host: ref(host), words, clips: clippersOf(el) });
    }
    window.__shootRefs = elements;
    return { refs, texts };
  } finally {
    for (const { el, values } of saved)
      for (const [p, value, priority] of values) {
        if (value) el.style.setProperty(p, value, priority);
        else el.style.removeProperty(p);
      }
    window.scrollTo(scrollX, scrollY);
  }
}

// Projective map from a w x h local box to its on-screen quad (corners clockwise from top-left).
// Exact for 2D transforms and for planar 3D/perspective transforms. Returns a row-major 3x3 matrix.
function boxToQuad(w, h, q) {
  if (!(w > 0 && h > 0) || !q) return null;
  const [p0, p1, p2, p3] = q;
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  let g = 0, k = 0;
  if (Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) {
    const den = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(den) < 1e-12) return null;
    g = (dx3 * dy2 - dx2 * dy3) / den;
    k = (dx1 * dy3 - dx3 * dy1) / den;
  }
  return [
    (p1.x - p0.x + g * p1.x) / w, (p3.x - p0.x + k * p3.x) / h, p0.x,
    (p1.y - p0.y + g * p1.y) / w, (p3.y - p0.y + k * p3.y) / h, p0.y,
    g / w, k / h, 1
  ];
}

function invert3(m) {
  if (!m) return null;
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-12) return null;
  return [
    A / det, (c * h - b * i) / det, (b * f - c * e) / det,
    B / det, (a * i - c * g) / det, (c * d - a * f) / det,
    C / det, (b * g - a * h) / det, (a * e - b * d) / det
  ];
}

function apply(m, [x, y]) {
  const w = m[6] * x + m[7] * y + m[8];
  if (Math.abs(w) < 1e-12) return [NaN, NaN];
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
}

// On-screen px per local px, so the slack stays one screen pixel inside scaled boxes.
function screenScale(w, h, q) {
  if (!q || !(w > 0 && h > 0)) return 0;
  let area = 0;
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; area += a.x * b.y - b.x * a.y; }
  return Math.sqrt(Math.abs(area / 2) / (w * h));
}

async function findLayoutIssues(page, W, H) {
  const layout = await page.evaluate(measureLayout);
  const quads = [];
  try {
    for (let i = 0; i < layout.refs.length; i++) {
      const handle = await page.evaluateHandle(n => window.__shootRefs[n], i);
      try {
        // DevTools border-box quad: the element's actual on-screen corners after every transform.
        const box = await handle.boxModel();
        quads.push(box ? box.border : null);
      } finally {
        await handle.dispose();
      }
    }
  } finally {
    await page.evaluate(() => { delete window.__shootRefs; });
  }
  const toScreen = layout.refs.map((r, i) => boxToQuad(r.width, r.height, quads[i]));
  const toLocal = toScreen.map(invert3);
  const scale = layout.refs.map((r, i) => screenScale(r.width, r.height, quads[i]));

  const found = [];
  const reported = new Set();
  const report = (key, message) => { if (!reported.has(key)) { reported.add(key); found.push(message); } };
  for (const t of layout.texts) {
    const m = toScreen[t.host];
    if (!m) continue; // the holding box is not rendered or is collapsed to nothing
    for (const [l, tp, r, b] of t.words) {
      const corners = [[l, tp], [r, tp], [r, b], [l, b]].map(p => apply(m, p));
      if (corners.some(([x, y]) => x < -TOL || y < -TOL || x > W + TOL || y > H + TOL))
        report(t.name + '|frame|' + t.text, t.name + ' runs off the frame: "' + t.text + '"');
      for (const c of t.clips) {
        const inv = toLocal[c.ref];
        if (!inv || !(scale[c.ref] > 0)) continue; // the clipping box is collapsed, so nothing inside shows
        const box = layout.refs[c.ref];
        const tol = TOL / scale[c.ref];
        const outside = corners.map(p => apply(inv, p)).some(([x, y]) =>
          (c.clipX && (x < box.padLeft - tol || x > box.padRight + tol)) ||
          (c.clipY && (y < box.padTop - tol || y > box.padBottom + tol)));
        if (outside) report(t.name + '|' + c.name + '|' + t.text, t.name + ' text is cut off by ' + c.name + ': "' + t.text + '"');
      }
    }
  }
  return found;
}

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
    const issues = await findLayoutIssues(page, W, H);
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
