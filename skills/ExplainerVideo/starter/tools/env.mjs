// env.mjs - finds the local Chrome (or Edge) and ffmpeg executables used by the render tools.
// Set CHROME_PATH or FFMPEG_PATH to override the search. Each finder fails with a clear message
// instead of guessing, so a missing prerequisite is reported before any rendering starts.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function firstExisting(list) {
  return list.find(p => p && existsSync(p)) || null;
}

export function findChrome() {
  const set = process.env.CHROME_PATH;
  if (set) {
    if (!existsSync(set)) throw new Error('CHROME_PATH does not exist: ' + set);
    return set;
  }
  const pf = process.env['ProgramFiles'] || 'C:/Program Files';
  const pf86 = process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)';
  const local = process.env.LOCALAPPDATA || '';
  const found = firstExisting([
    path.join(pf, 'Google/Chrome/Application/chrome.exe'),
    path.join(pf86, 'Google/Chrome/Application/chrome.exe'),
    local && path.join(local, 'Google/Chrome/Application/chrome.exe'),
    path.join(pf86, 'Microsoft/Edge/Application/msedge.exe'),
    path.join(pf, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ]);
  if (!found) throw new Error('No Chrome or Edge found. Install Google Chrome or set CHROME_PATH to the browser executable.');
  return found;
}

export function findFfmpeg() {
  const set = process.env.FFMPEG_PATH;
  if (set) {
    if (!existsSync(set)) throw new Error('FFMPEG_PATH does not exist: ' + set);
    return set;
  }
  const known = firstExisting(['C:/ffmpeg/bin/ffmpeg.exe', '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', '/usr/bin/ffmpeg']);
  if (known) return known;
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return 'ffmpeg';
  } catch {
    throw new Error('ffmpeg not found. Install ffmpeg (https://ffmpeg.org) or set FFMPEG_PATH to the ffmpeg executable.');
  }
}
