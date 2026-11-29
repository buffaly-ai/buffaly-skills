// Explainer film starter.
// Each approved still page in ../stills/ is loaded unchanged into a full-frame iframe. This script only adds
// motion on top of the page's own markup and CSS, so each beat settles exactly on its approved still.
// Everything is a pure function of one time value t, so any frame can be rendered on its own, in any order.
// Scene contract used by tools/capture.mjs: window.__ready, window.__duration, window.__seek(t).
//
// Rules for every change of beat:
// - the incoming stage is always full frame; never show a shrunken stage or its edge;
// - readable text from the outgoing beat never overlaps content of the incoming beat;
// - a beat's content is fully arrived (it matches its still) before its exit begins;
// - nothing holds completely still for more than about 4 seconds.

const ease = {
  lin: p => p,
  in: p => p * p,
  out: p => 1 - Math.pow(1 - p, 3),
  inOut: p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
};

// Eased progress (0..1) of a step that starts at `start` and lasts `dur` seconds.
function prog(t, start, dur, e = ease.out) {
  if (t <= start) return 0;
  if (t >= start + dur) return 1;
  return e((t - start) / dur);
}

// Every style write goes through S() and is cleared at the start of each frame, so seeking to any time
// never leaves a stale style behind and progress 1 always means "exactly as the still page has it".
const touched = new Map();
function S(el, prop, val) {
  let s = touched.get(el);
  if (!s) { s = new Set(); touched.set(el, s); }
  s.add(prop);
  el.style[prop] = val;
}
function clearTouched() {
  for (const [el, props] of touched) for (const p of props) el.style[p] = '';
  touched.clear();
}

function q(doc, sel) {
  const el = doc.querySelector(sel);
  if (!el) throw new Error('Missing element ' + sel + ' in ' + doc.title);
  return el;
}
function qa(doc, sel) {
  const els = [...doc.querySelectorAll(sel)];
  if (!els.length) throw new Error('No elements match ' + sel + ' in ' + doc.title);
  return els;
}

// ---------- motion helpers: each puts an element in its state at progress p (0..1); p = 1 is the still ----------

// Fades in and rises a short distance.
function appear(el, p, dy = 24) {
  S(el, 'opacity', p >= 1 ? '' : String(p));
  S(el, 'transform', p >= 1 || dy === 0 ? '' : 'translateY(' + ((1 - p) * dy).toFixed(2) + 'px)');
}

// Fades in and grows slightly to its size (chips, badges, buttons).
function pop(el, p) {
  S(el, 'opacity', p >= 1 ? '' : String(p));
  S(el, 'transform', p >= 1 ? '' : 'scale(' + (0.85 + 0.15 * p).toFixed(4) + ')');
}

// Wraps an element so it can move without overwriting its own CSS transform (for example a 3D tilt).
function wrap(doc, el) {
  const r = el.getBoundingClientRect();
  const w = doc.createElement('div');
  w.style.cssText = 'position:absolute;inset:0;pointer-events:none;transform-origin:' + (r.left + r.width / 2) + 'px ' + (r.top + r.height / 2) + 'px';
  el.parentNode.insertBefore(w, el);
  w.appendChild(el);
  return w;
}

// A wrapped card settles into place: rises and tips back from a slight forward lean. No bounce.
function settle(w, p) {
  S(w, 'opacity', p >= 1 ? '' : String(Math.min(1, p * 1.6)));
  S(w, 'transform', p >= 1 ? '' : 'perspective(2400px) translateY(' + ((1 - p) * 80).toFixed(2) + 'px) rotateX(' + ((1 - p) * 12).toFixed(3) + 'deg) scale(' + (1 + (1 - p) * 0.05).toFixed(4) + ')');
}

// Draws an SVG stroke along its length.
function drawPath(el, p) {
  const len = el.getTotalLength();
  S(el, 'strokeDasharray', p >= 1 ? '' : len.toFixed(2) + ' ' + (len + 1).toFixed(2));
  S(el, 'strokeDashoffset', p >= 1 ? '' : (len * (1 - p)).toFixed(2));
}

// Counts a number up to its value; at p = 1 the page's own text is restored exactly.
function countUp(el, p, to, decimals = 0) {
  if (el.__final === undefined) el.__final = el.textContent;
  el.textContent = p >= 1 ? el.__final : (to * p).toFixed(decimals);
}

// Types text in character by character; at p = 1 the page's own text is restored exactly.
function typeIn(el, p) {
  if (el.__final === undefined) el.__final = el.textContent;
  el.textContent = p >= 1 ? el.__final : el.__final.slice(0, Math.round(el.__final.length * p));
}

// Briefly lights up an element and returns it to exactly its still state (out and back, no layout change).
// Use it to break up a long hold, for example on the accent phrase while the narration lands on it.
function emphasize(el, p, px = 26) {
  const k = p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
  S(el, 'textShadow', k === 0 ? '' : '0 0 ' + (px * k).toFixed(2) + 'px currentColor');
}

// Slow ambient drift (background glow) so no frame is ever fully static. Uses film time, not beat time.
function drift(el, t) {
  const x = Math.sin(t * 0.45) * 22, y = Math.sin(t * 0.33 + 1) * 16, s = 1.03 + Math.sin(t * 0.27) * 0.02;
  S(el, 'transform', 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')');
}

// Outgoing elements rise and fade out, one after another.
function exitUp(t, start, els, dy, dur, gap) {
  els.forEach((el, i) => {
    const p = prog(t, start + i * gap, dur, ease.in);
    if (p <= 0) return;
    S(el, 'opacity', String(1 - p));
    S(el, 'transform', 'translateY(' + (-dy * p).toFixed(2) + 'px)');
  });
}

// ---------- beats ----------
// start/end are film seconds. Neighbouring beats overlap; the overlap is the change of beat.
// setup(doc) runs once per page and returns the elements render() needs.
// render(local, c, t) gets the beat's local time (t - start), the setup result, and film time.
// exit(c) lists the elements that leave, in order, when the next beat takes over.
// The outgoing content is gone by the middle of the overlap (0.3s of a 0.6s overlap here), so start each
// incoming beat's own entrances at about 0.35s: they arrive on a clean stage without a visible empty gap.

const BEATS = [
  {
    name: 'Hook', src: '../stills/1-hook.html', start: 0, end: 6.6,
    setup(doc) {
      return { glow: q(doc, '.glow'), kicker: q(doc, '.kicker'), lines: qa(doc, 'h1 .line'), accent: q(doc, 'h1 em'), sub: q(doc, '.sub') };
    },
    render(lt, c, t) {
      drift(c.glow, t);
      appear(c.kicker, prog(lt, 0.1, 0.5));
      c.lines.forEach((l, i) => appear(l, prog(lt, 0.4 + i * 0.3, 0.7), 50));
      appear(c.sub, prog(lt, 1.6, 0.6));
      emphasize(c.accent, prog(lt, 3.4, 1.2, ease.lin));
    },
    exit: c => [c.kicker, ...c.lines, c.sub]
  },
  {
    name: 'Point', src: '../stills/2-point.html', start: 6.0, end: 14.6,
    setup(doc) {
      return {
        glow: q(doc, '.glow'), lines: qa(doc, 'h1 .line'), card: wrap(doc, q(doc, '.card')),
        title: q(doc, '.card h2'), rows: qa(doc, '.row'), chips: qa(doc, '.chip'), stat: q(doc, '.stat'), num: q(doc, '.num')
      };
    },
    render(lt, c, t) {
      drift(c.glow, t);
      c.lines.forEach((l, i) => appear(l, prog(lt, 0.35 + i * 0.25, 0.7), 50));
      settle(c.card, prog(lt, 1.0, 0.9));
      appear(c.title, prog(lt, 1.6, 0.4));
      c.rows.forEach((r, i) => appear(r, prog(lt, 2.0 + i * 0.45, 0.45), 18));
      c.chips.forEach((ch, i) => pop(ch, prog(lt, 2.35 + i * 0.45, 0.35)));
      appear(c.stat, prog(lt, 3.6, 0.4));
      countUp(c.num, prog(lt, 3.6, 1.0, ease.lin), 4);
    },
    exit: c => [...c.lines, c.card]
  },
  {
    name: 'Close', src: '../stills/3-close.html', start: 14.0, end: 20.0,
    setup(doc) {
      return { glow: q(doc, '.glow'), lines: qa(doc, 'h1 .line'), cta: q(doc, '.cta'), tick: q(doc, '.tick'), url: q(doc, '.url') };
    },
    render(lt, c, t) {
      drift(c.glow, t);
      c.lines.forEach((l, i) => appear(l, prog(lt, 0.35 + i * 0.3, 0.7), 50));
      pop(c.cta, prog(lt, 1.45, 0.4));
      drawPath(c.tick, prog(lt, 1.85, 0.5, ease.inOut));
      appear(c.url, prog(lt, 2.25, 0.5));
    },
    exit: c => [...c.lines, c.cta, c.url]
  }
];

// ---------- changes of beat ----------
// Default: during the first half of the overlap the outgoing content rises out while the incoming stage
// fades in over it; the incoming beat's entrances start right after (see the note above BEATS).
// Replace any pair with your own function(t) (a push into an element, a wipe, a match cut), keeping the rules above.
function riseOutFadeIn(a, b) {
  const from = b.start, to = a.end, span = to - from;
  if (!(span > 0)) throw new Error(a.name + ' must end after ' + b.name + ' starts; the overlap is the change of beat.');
  return t => {
    if (t < from || t > to) return;
    const els = a.exit(a.ctx);
    const dur = span * 0.35;
    const gap = els.length > 1 ? Math.min(0.05, (span * 0.5 - dur) / (els.length - 1)) : 0;
    exitUp(t, from, els, 50, dur, gap);
    b.cam.op = prog(t, from, span * 0.5, ease.lin);
  };
}
const TRANSITIONS = BEATS.slice(1).map((b, i) => riseOutFadeIn(BEATS[i], b));

function renderAll(t) {
  clearTouched();
  for (const b of BEATS) {
    const on = t >= b.start && t <= b.end;
    b.frame.style.visibility = on ? 'visible' : 'hidden';
    b.cam = { op: 1 };
    if (on) b.render(t - b.start, b.ctx, t);
  }
  for (const tr of TRANSITIONS) tr(t);
  // Later beats sit above earlier ones, so an incoming beat fades in over the outgoing one.
  for (const b of BEATS) b.frame.style.opacity = b.cam.op >= 1 ? '' : b.cam.op.toFixed(4);
}

function loadFrame(src) {
  return new Promise((resolve, reject) => {
    const f = document.createElement('iframe');
    f.className = 'frame';
    f.setAttribute('scrolling', 'no');
    f.onload = () => resolve(f);
    f.onerror = () => reject(new Error('Could not load ' + src));
    f.src = src;
    document.getElementById('stage').appendChild(f);
  });
}

(async function () {
  for (const b of BEATS) {
    b.frame = await loadFrame(b.src);
    b.doc = b.frame.contentDocument;
    if (!b.doc || !b.doc.body) throw new Error('No access to ' + b.src + '. Render with tools/capture.mjs, or start Chrome with --allow-file-access-from-files.');
    await b.doc.fonts.ready;
    b.ctx = b.setup(b.doc);
  }
  window.__duration = Math.max(...BEATS.map(b => b.end));
  window.__seek = renderAll;
  window.film = { BEATS, renderAll };
  const params = new URLSearchParams(location.search);
  renderAll(Number(params.get('t') || 0));
  window.__ready = true;
  if (params.has('play')) {
    const t0 = performance.now();
    const tick = () => { renderAll(((performance.now() - t0) / 1000) % window.__duration); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
})();
