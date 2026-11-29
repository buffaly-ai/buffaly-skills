// capture.mjs - renders an animated HTML scene to an MP4 or to review stills, using local Chrome
// (puppeteer-core) to capture each frame and ffmpeg to join them.
//
// The scene page must expose a paused timeline:
//   window.__ready     true once fonts and layout are ready
//   window.__duration  length in seconds
//   window.__seek(s)   puts every element in its state at time s (a pure function of s)
//
// Usage (run from the project folder so node_modules resolves):
//   node tools/capture.mjs <scene.html> --out <file.mp4> [--fps 30] [--crf 16] [--from s] [--to s]
//   node tools/capture.mjs <scene.html> --stills-dir <folder> --every 0.5 [--from s] [--to s] [--sheet <sheet.png>] [--cols 6]
//   node tools/capture.mjs <scene.html> --stills-dir <folder> --at 0.5,3,7.25 [--sheet <sheet.png>]
// Common options: --width 1920 --height 1080 (must match the size the pages are designed for).
//
// --out        writes an H.264 MP4 (yuv420p, faststart) at --fps (default 30). Lower --crf means higher quality.
// --stills-dir writes one PNG per time, named tSSS.SS.png; --every steps from --from to --to,
//              --at lists exact times. --sheet also writes a labelled contact sheet of those stills.
// --from/--to  limit the range (default: the whole scene).
// Chrome and ffmpeg are located by tools/env.mjs (override with CHROME_PATH / FFMPEG_PATH).
import puppeteer from 'puppeteer-core';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { findChrome, findFfmpeg } from './env.mjs';

const args = process.argv.slice(2);
const scenePath = args[0];
function option(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
}
function fail(msg) {
  console.error(msg);
  process.exit(1);
}
if (!scenePath || scenePath.startsWith('--')) fail('Scene page path is required as the first argument.');
const outPath = option('--out');
const stillsDir = option('--stills-dir');
const every = option('--every');
const at = option('--at');
const sheetPath = option('--sheet');
const cols = Number(option('--cols') || 6);
const fps = Number(option('--fps') || 30);
const crf = String(Number(option('--crf') || 16));
const WIDTH = Number(option('--width') || 1920);
const HEIGHT = Number(option('--height') || 1080);
if (!outPath && !stillsDir) fail('Specify --out <file.mp4> or --stills-dir <folder>.');
if (stillsDir && !every && !at) fail('With --stills-dir, specify --every <seconds> or --at t1,t2,...');

const FFMPEG = outPath ? findFfmpeg() : null;
const browser = await puppeteer.launch({
  executablePath: findChrome(),
  headless: true,
  args: ['--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files', '--font-render-hinting=none']
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE: ' + m.text()); });
  await page.goto(pathToFileURL(path.resolve(scenePath)).href, { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', { timeout: 30000 });
  const duration = await page.evaluate('window.__duration');
  if (!(duration > 0)) throw new Error('Scene did not report a positive window.__duration.');
  const from = Number(option('--from') || 0);
  const to = Math.min(Number(option('--to') || duration), duration);
  if (!(to > from)) throw new Error('--to must be after --from (scene length ' + duration + 's).');

  async function seek(t) {
    await page.evaluate(async s => {
      window.__seek(s);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, t);
  }

  if (stillsDir) {
    const dir = path.resolve(stillsDir);
    mkdirSync(dir, { recursive: true });
    const times = at
      ? at.split(',').map(Number)
      : Array.from({ length: Math.floor((to - from) / Number(every) + 1e-6) + 1 }, (_, i) => +(from + i * Number(every)).toFixed(3));
    const shots = [];
    for (const t of times) {
      await seek(t);
      const file = path.join(dir, 't' + t.toFixed(2).padStart(6, '0') + '.png');
      writeFileSync(file, await page.screenshot({ type: 'png' }));
      shots.push({ t, file });
    }
    console.log(shots.length + ' stills in ' + dir);
    if (sheetPath) {
      // The contact sheet is laid out in Chrome so each still carries its time label.
      const cw = 320, ch = Math.round(320 * HEIGHT / WIDTH);
      const cells = shots.map(s => '<figure><img src="' + pathToFileURL(s.file).href + '"><figcaption>' + s.t.toFixed(2) + 's</figcaption></figure>').join('');
      const html = '<!doctype html><html><body style="margin:0;background:#fff;font:600 15px Segoe UI,Arial,sans-serif">' +
        '<div style="display:grid;grid-template-columns:repeat(' + cols + ',' + cw + 'px);gap:8px;padding:8px">' + cells + '</div>' +
        '<style>figure{margin:0}img{width:' + cw + 'px;height:' + ch + 'px;display:block}figcaption{padding:2px 0 0;color:#333}</style></body></html>';
      const sheetHtml = path.join(dir, '_sheet.html');
      writeFileSync(sheetHtml, html);
      const sp = await browser.newPage();
      await sp.setViewport({ width: cols * (cw + 8) + 8, height: 200, deviceScaleFactor: 1 });
      await sp.goto(pathToFileURL(sheetHtml).href, { waitUntil: 'load' });
      mkdirSync(path.dirname(path.resolve(sheetPath)), { recursive: true });
      writeFileSync(path.resolve(sheetPath), await sp.screenshot({ type: 'png', fullPage: true }));
      console.log('sheet ' + path.resolve(sheetPath));
    }
  } else {
    mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    const first = Math.round(from * fps), last = Math.round(to * fps);
    const ff = spawn(FFMPEG, [
      '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart', path.resolve(outPath)
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((resolve, reject) => {
      ff.on('error', reject);
      ff.on('close', code => code === 0 ? resolve() : reject(new Error('ffmpeg exited with code ' + code)));
    });
    for (let f = first; f < last; f++) {
      await seek(f / fps);
      const png = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - first) % 90 === 0) console.log('frame ' + (f - first) + '/' + (last - first));
    }
    ff.stdin.end();
    await done;
    console.log('video ' + path.resolve(outPath) + ' (' + (last - first) + ' frames, ' + ((last - first) / fps).toFixed(2) + 's)');
  }
} finally {
  await browser.close();
}
