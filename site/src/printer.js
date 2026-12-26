// The dot-matrix printer in the room: the head sweeps, the paper feeds, dots land on a canvas that is the paper.
import * as THREE from '../lib/three.module.js';
const CW = 1024, CH = 2048, LEN = 0.482;      // canvas <-> metres of paper (wraps)
const PITCH = 2, X0 = 112, DOTS = 400;        // 2 px per dot, printable area 800 px
const ROW_M = LEN / CH * PITCH;               // paper advance per dot row
const S_HEAD = 0.03;                          // where the pins hit, metres above the platen line

export function makePrinter(meta, os, A) {
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const c = cv.getContext('2d');
  const texture = new THREE.CanvasTexture(cv); texture.flipY = false; texture.colorSpace = THREE.NoColorSpace; texture.wrapT = THREE.RepeatWrapping; texture.anisotropy = 8; texture.generateMipmaps = true; texture.minFilter = THREE.LinearMipmapLinearFilter;
  const blank = (y0, y1) => { // paper with tractor holes and pale green bars; y in canvas px (may wrap)
    for (let y = Math.floor(y0); y < y1; y++) { const yy = ((y % CH) + CH) % CH; const bar = Math.floor(yy / (CH / 19)) % 2; c.fillStyle = bar ? '#e9eddc' : '#f1eee1'; c.fillRect(0, yy, CW, 1); c.fillStyle = 'rgba(150,140,120,0.35)'; c.fillRect(70, yy, 1, 1); c.fillRect(CW - 71, yy, 1, 1); }
    const hp = CH / 38; for (let i = Math.floor(y0 / hp) - 1; i <= Math.ceil(y1 / hp) + 1; i++) { const yy = (((i + 0.5) * hp % CH) + CH) % CH; if (yy < ((y0 % CH) + CH) % CH - hp && y1 - y0 < CH) continue; c.fillStyle = '#4a463c'; [34, CW - 34].forEach(x => { c.beginPath(); c.arc(x, yy, 9, 0, 7); c.fill(); }); }
  };
  blank(0, CH);
  // something already on the paper from earlier tonight
  const pr = { texture, feed: 0, feedGoal: 0, headX: 0, busy: false, job: null };
  const an = meta.anch.printer, span = an.hx1 - an.hx0, printable = an.feed_w * (DOTS * PITCH / CW);
  const yOf = (cm) => (((cm / LEN) % 1) + 1) % 1 * CH;
  const dot = (x, cm, ink, r = 0) => { const y = yOf(cm); const k = ink * (1 - 0.18 * ((r & 7) === 7) - 0.08 * Math.sin(x * 0.05)); c.fillStyle = `rgba(30,28,38,${k})`; c.beginPath(); c.arc(X0 + x * PITCH + 1 + (Math.random() - 0.5) * 0.4, y, 1.55, 0, 7); c.fill(); };
  const headPos = (dx) => (span - printable) / 2 + dx / DOTS * printable;
  pr.start = (job) => { pr.queue = pr.queue || []; if (pr.job) { pr.queue.push(job); return; } const bands = Math.ceil(job.h / 8);
    pr.job = { ...job, band: 0, bands, x: 0, dir: 1, phase: 'seek', c0: S_HEAD - pr.feedGoal, wait: 0.35, ink: 0.82 + Math.random() * 0.1 }; pr.busy = true; };
  const extent = (j, b) => { let lo = DOTS, hi = -1; for (let r = b * 8; r < Math.min(j.h, b * 8 + 8); r++) for (let x = 0; x < DOTS; x++) if (j.d[r * j.w + x]) { if (x < lo) lo = x; if (x > hi) hi = x; } return [lo, hi]; };
  const SPEED = 1500;                          // dots per second
  pr.update = (dt) => {
    pr.feed += (pr.feedGoal - pr.feed) * Math.min(1, dt * 30);
    const j = pr.job; if (!j) return;
    let dirty = false; let left = dt, guard = 0;
    while (left > 0 && pr.job && guard++ < 50) {
      if (j.wait > 0) { const w = Math.min(j.wait, left); j.wait -= w; left -= w; continue; }
      if (j.phase === 'seek') {
        if (j.band >= j.bands) { j.phase = 'eject'; pr.feedGoal += 0.075; j.wait = 0.9; if (A.on) A.noise(0, 0.5, 0.05, 700, 0.8); continue; }
        const [lo, hi] = extent(j, j.band); j.lo = lo; j.hi = hi;
        if (hi < 0) { j.band++; pr.feedGoal += ROW_M * 8; j.wait = 0.035; if (A.on) A.noise(0, 0.03, 0.04, 600, 1); continue; }
        j.dir = Math.abs(j.x - lo) <= Math.abs(j.x - hi) ? 1 : -1; j.tx = j.dir > 0 ? lo : hi; j.phase = 'move'; blank(yOf(j.c0 - (j.band * 8 + 8 + 30) * ROW_M) - 0, yOf(j.c0 - (j.band * 8 + 8 + 30) * ROW_M) + 16);
        continue; }
      if (j.phase === 'move') { const d = j.tx - j.x, st = SPEED * 2.2 * left; if (Math.abs(d) <= st) { left -= Math.abs(d) / (SPEED * 2.2); j.x = j.tx; j.phase = 'print'; j.px = j.x;
          if (A.on) { const dur = (j.hi - j.lo) / SPEED; const t = A.now(); A.noise(t, dur, 0.09, 3400, 4); A.tone(1500, t, dur, 'square', 0.012); A.tone(187, t, dur, 'sawtooth', 0.03); } } else { j.x += Math.sign(d) * st; left = 0; } continue; }
      if (j.phase === 'print') { const end = j.dir > 0 ? j.hi : j.lo; const st = SPEED * left; let nx = j.x + j.dir * st; let done = false; if ((j.dir > 0 && nx >= end) || (j.dir < 0 && nx <= end)) { left -= Math.abs(end - j.x) / SPEED; nx = end; done = true; } else left = 0;
        const a = Math.floor(Math.min(j.x, nx)), b = Math.floor(Math.max(j.x, nx));
        for (let r = j.band * 8; r < Math.min(j.h, j.band * 8 + 8); r++) for (let x = a; x <= b; x++) if (j.d[r * j.w + x] && !(j.done && j.done[r * j.w + x])) { dot(x, j.c0 - r * ROW_M, j.ink * (0.75 + 0.25 * Math.random()), r); (j.done = j.done || new Uint8Array(j.d.length))[r * j.w + x] = 1; dirty = true; }
        j.x = nx; if (done) { j.band++; pr.feedGoal += ROW_M * 8; j.phase = 'seek'; j.wait = 0.03; if (A.on) A.noise(0, 0.03, 0.05, 500, 1); os.printProgress(Math.min(j.h, j.band * 8), false); } continue; }
      if (j.phase === 'eject') { os.printProgress(j.h, true); pr.job = null; pr.busy = false; j.x = 0; if (pr.queue.length) pr.start(pr.queue.shift()); break; }
    }
    pr.headX = headPos(j.x);
    if (dirty) texture.needsUpdate = true;
  };
  pr.headX = headPos(0);
  // earlier tonight: the tail of a listing is still on the paper above the head
  { const old = os.makeJob('label'); const c0 = S_HEAD + 0.19; for (let r = 0; r < old.h; r++) for (let x = 0; x < DOTS; x++) if (old.d[r * old.w + x]) dot(x, c0 - r * ROW_M, 0.6 + Math.random() * 0.2); texture.needsUpdate = true; }
  return pr;
}
