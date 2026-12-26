// TANSY 2.1 - an invented sixteen-colour desktop. Everything is drawn into one 640x480 canvas.
import { A } from './audio.js';
import { Basic, SAMPLES } from './basic.js';
import { makeBBS } from './bbs.js';
import { SITES, ascii } from './sites.js';

export const W = 640, H = 480;
export const PAL = ['#0b0b12', '#1d2b6b', '#1f8a4c', '#2aa5a0', '#b0302c', '#7b3fa0', '#9a5b2a', '#b8b8b0',
  '#55555e', '#4a78e0', '#6fd85a', '#6fe0e0', '#f07840', '#e878b8', '#f5d84a', '#f5f5ea'];
const LUM = PAL.map(h => { const n = parseInt(h.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; });

// ---- bitmap type, drawn by hand: 5x7 in a 6x9 cell, one row per number (bit 4 = left)
const F = [[0,0,0,0,0,0,0],[4,4,4,4,4,0,4],[10,10,0,0,0,0,0],[10,10,31,10,31,10,10],[4,15,20,14,5,30,4],[24,25,2,4,8,19,3],[8,20,20,8,21,18,13],[4,4,0,0,0,0,0],
[2,4,8,8,8,4,2],[8,4,2,2,2,4,8],[0,4,21,14,21,4,0],[0,4,4,31,4,4,0],[0,0,0,0,4,4,8],[0,0,0,31,0,0,0],[0,0,0,0,0,0,4],[0,1,2,4,8,16,0],
[14,17,19,21,25,17,14],[4,12,4,4,4,4,14],[14,17,1,6,8,16,31],[14,17,1,6,1,17,14],[2,6,10,18,31,2,2],[31,16,30,1,1,17,14],[6,8,16,30,17,17,14],[31,1,2,4,8,8,8],
[14,17,17,14,17,17,14],[14,17,17,15,1,2,12],[0,0,4,0,4,0,0],[0,0,4,0,4,4,8],[2,4,8,16,8,4,2],[0,0,31,0,31,0,0],[8,4,2,1,2,4,8],[14,17,1,2,4,0,4],
[14,17,23,21,23,16,14],[14,17,17,31,17,17,17],[30,17,17,30,17,17,30],[14,17,16,16,16,17,14],[28,18,17,17,17,18,28],[31,16,16,30,16,16,31],[31,16,16,30,16,16,16],[14,17,16,23,17,17,15],
[17,17,17,31,17,17,17],[14,4,4,4,4,4,14],[7,2,2,2,2,18,12],[17,18,20,24,20,18,17],[16,16,16,16,16,16,31],[17,27,21,21,17,17,17],[17,25,21,19,17,17,17],[14,17,17,17,17,17,14],
[30,17,17,30,16,16,16],[14,17,17,17,21,18,13],[30,17,17,30,20,18,17],[15,16,16,14,1,1,30],[31,4,4,4,4,4,4],[17,17,17,17,17,17,14],[17,17,17,17,17,10,4],[17,17,17,21,21,27,17],
[17,17,10,4,10,17,17],[17,17,10,4,4,4,4],[31,1,2,4,8,16,31],[14,8,8,8,8,8,14],[0,16,8,4,2,1,0],[14,2,2,2,2,2,14],[4,10,17,0,0,0,0],[0,0,0,0,0,0,31],
[8,4,0,0,0,0,0],[0,0,14,1,15,17,15],[16,16,30,17,17,17,30],[0,0,14,16,16,17,14],[1,1,15,17,17,17,15],[0,0,14,17,31,16,14],[6,9,8,28,8,8,8],[0,15,17,17,15,1,14],
[16,16,22,25,17,17,17],[4,0,12,4,4,4,14],[2,0,6,2,2,18,12],[16,16,18,20,24,20,18],[12,4,4,4,4,4,14],[0,0,26,21,21,17,17],[0,0,22,25,17,17,17],[0,0,14,17,17,17,14],
[0,30,17,17,30,16,16],[0,15,17,17,15,1,1],[0,0,22,25,16,16,16],[0,0,15,16,14,1,30],[8,8,28,8,8,9,6],[0,0,17,17,17,19,13],[0,0,17,17,17,10,4],[0,0,17,17,21,21,10],
[0,0,17,10,4,10,17],[0,17,17,17,15,1,14],[0,0,31,2,4,8,31],[2,4,4,8,4,4,2],[4,4,4,4,4,4,4],[8,4,4,2,4,4,8],[0,0,8,21,2,0,0]];
'gpqy'.split('').forEach(ch => { const g = F[ch.charCodeAt(0) - 32]; g.unshift(0); });
F.forEach(g => { while (g.length < 8) g.push(0); });
export const CW = 6, CH = 9;
export function glyphBit(ch, x, y) { const g = F[ch.charCodeAt(0) - 32]; return g && y < 8 && x < 5 ? (g[y] >> (4 - x)) & 1 : 0; }
const atlas = PAL.map(col => {
  const c = document.createElement('canvas'); c.width = F.length * CW; c.height = 8;
  const x = c.getContext('2d'); x.fillStyle = col;
  F.forEach((g, i) => g.forEach((r, y) => { for (let b = 0; b < 5; b++) if ((r >> (4 - b)) & 1) x.fillRect(i * CW + b, y, 1, 1); }));
  return c;
});

// ---- sprites the developer already made ('.' = clear)
const S = (rows) => rows.join('').split('').map(c => c === '.' ? -1 : parseInt(c, 16));
export const SPRITES = {
  pip: S(['................', '.....6666.......', '....666666......', '...66666666.....', '....cfcfc.......', '....ccccc.......', '.....ccc........', '...9999999......',
    '..999999999..e..', '..9.99999.9.eee.', '..c.99999.c8efe8', '....11111...eee.', '....11.11....8..', '....11.11.......', '...666.666......', '................']),
  slime: S(['................', '................', '................', '.....aaaa.......', '...aaaaaaaa.....', '..aaaaaaaaaa....', '..aafaaaafaa....', '.aaf0aaaf0aaa...',
    '.aaaaaaaaaaaa...', '.aaaaaaaaaaaa...', '.aa2aaaaaa2aa...', '.aaa222222aaa...', '.2aaaaaaaaaa2...', '..22aaaaaa22....', '....222222......', '................']),
  disk: S(['................', '..88888888888...', '..8977777779f8..', '..8977777779f8..', '..8977777779f8..', '..89999999999...'.replace('...', '8..'), '..899999999998..', '..89ffffffff98..',
    '..89f888888f98..', '..89ffffffff98..', '..89f888888f98..', '..89ffffffff98..', '..89ffffffff98..', '..888888888888..', '................', '................']),
  wall: S(['6666666066666660', '6c66666066c66660', '6666666066666660', '0000000000000000', '6660666666606666', '66606c6666606c66', '6660666666606666', '0000000000000000',
    '6666666066666660', '66c6666066666c60', '6666666066666660', '0000000000000000', '6660666666606666', '6c60666666606666', '6660666666606666', '0000000000000000']),
};
Object.keys(SPRITES).forEach(k => { const a = SPRITES[k]; while (a.length < 256) a.push(-1); a.length = 256; });
export const LEVELS = [[
  '##################', '#P...#.....o.....#', '#.##.#.###.####..#', '#.#o...#S......#.#', '#.####.#.####..#.#', '#......#....#..o.#',
  '#.####.####.#.##.#', '#.o..#....V.#....#', '#.##.#.##.#.####.#', '#....#.#o.#......#', '#.S......##...o.D#', '##################'], [
  '##################', '#P.....#...o....D#', '#.####.#.######..#', '#.#o.#...#...V#..#', '#.#..#.#.#.#..#.##', '#.#.##.#...#.....#',
  '#...#..#####.###.#', '#.#.#.S.......o#.#', '#.#.####.###.#.#.#', '#o#......#o..#...#', '#.....##...S.....#', '##################']]
  .map(l => l.map(r => (r + '##################').slice(0, 18)));

export const ORDERS = [
  { no: '0412', name: 'Mr D. Pellow', l1: '14 Larkfield Close', town: 'Brackenmoor', item: 'Pip in the Cellar', amt: '6.00', by: 'cheque', sent: true },
  { no: '0413', name: 'Ms R. Adeyemi', l1: 'Flat 2, 9 Quarry Row', town: 'Stonehallow', item: 'Pip + Hexagram', amt: '9.50', by: 'postal order', sent: true },
  { no: '0414', name: 'J. Vance Esq.', l1: '3 Mill Lane', town: 'Otterby St Giles', item: 'Pip in the Cellar', amt: '6.00', by: 'cheque', sent: false },
  { no: '0415', name: 'The Computer Club', l1: 'Fennick School', town: 'Lower Marrow', item: 'Site copy x5', amt: '20.00', by: 'cheque', sent: false },
  { no: '0416', name: 'S. Whitcombe', l1: '27 Tanners Rise', town: 'Eddlesmere', item: 'Hexagram', amt: '4.50', by: 'coins on card', sent: false },
  { no: '0417', name: 'Mrs A. Thornbury', l1: 'Rook Cottage, Sedge Lane', town: 'Nether Wold', item: 'Pip in the Cellar', amt: '6.00', by: 'cheque', sent: false },
];

// ---- print jobs: a 1-bit dot image, 400 dots wide
export const PW = 400;
function bitsFromText(lines, scale = 1) {
  const rows = lines.length * 10 * scale + 6, d = new Uint8Array(PW * rows);
  lines.forEach((ln, li) => { for (let i = 0; i < ln.length && i * 6 * scale < PW - 8; i++) for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++)
    if (glyphBit(ln[i], x, y)) for (let a = 0; a < scale; a++) for (let b = 0; b < scale; b++) d[(li * 10 * scale + y * scale + a + 2) * PW + 4 + (i * 6 + x) * scale + b] = 1; });
  return { w: PW, h: rows, d };
}
function joinBits(parts) {
  const h = parts.reduce((s, p) => s + p.h, 0), d = new Uint8Array(PW * h); let o = 0;
  parts.forEach(p => { d.set(p.d, o * PW); o += p.h; });
  return { w: PW, h, d };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bitsFromSprite(sp, name) {
  const k = 12, rows = 16 * k + 8, d = new Uint8Array(PW * rows), x0 = (PW - 16 * k) >> 1;
  for (let y = 0; y < 16 * k; y++) for (let x = 0; x < 16 * k; x++) {
    const c = sp[(y / k | 0) * 16 + (x / k | 0)]; if (c < 0) continue;
    const dark = 1 - LUM[c] * 0.92, th = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    if (dark > th) d[(y + 4) * PW + x0 + x] = 1;
  }
  for (let i = 0; i < 16 * k + 4; i++) { d[2 * PW + x0 - 2 + i] = 1; d[(16 * k + 5) * PW + x0 - 2 + i] = 1; d[(3 + i) * PW + x0 - 2] = 1; d[(3 + i) * PW + x0 + 16 * k + 1] = 1; }
  return joinBits([bitsFromText(["BIGLEG'S BALCONY   sprite sheet", name.toUpperCase() + '.SPR  16 x 16  16 colours', '']), { w: PW, h: rows, d },
    bitsFromText(['', 'printed from Tansy 2.1    October 1990', '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'])]);
}

export function createOS(hooks = {}) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const R = (x, y, w, h, c) => { g.fillStyle = PAL[c]; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const T = (s, x, y, c = 0, sc = 1) => { s = String(s); x |= 0; y |= 0; for (let i = 0; i < s.length; i++) { const k = s.charCodeAt(i) - 32; if (k > 0 && k < F.length) g.drawImage(atlas[c], k * CW, 0, CW, 8, x + i * CW * sc, y, CW * sc, 8 * sc); } };
  const BOX = (x, y, w, h, c, b = 0) => { R(x, y, w, h, b); R(x + 1, y + 1, w - 2, h - 2, c); };
  const BTN = (x, y, w, label, on) => { R(x + 2, y + 2, w, 13, 0); BOX(x, y, w, 13, on ? 14 : 15); T(label, x + ((w - label.length * CW) >> 1) + 1, y + 3, 0); return [x, y, w, 13]; };
  const hit = (b, x, y) => x >= b[0] && y >= b[1] && x < b[0] + b[2] && y < b[1] + b[3];
  const SPR = (sp, x, y, k = 1) => { for (let i = 0; i < 256; i++) if (sp[i] >= 0) { g.fillStyle = PAL[sp[i]]; g.fillRect(x + (i & 15) * k, y + (i >> 4) * k, k, k); } };
  const DC = {};
  const dither = (x, y, w, h, a, b) => { const k = a + '_' + b; if (!DC[k]) { const t = document.createElement('canvas'); t.width = 4; t.height = 4; const tg = t.getContext('2d'); tg.fillStyle = PAL[a]; tg.fillRect(0, 0, 4, 4); tg.fillStyle = PAL[b]; tg.fillRect(0, 0, 1, 1); tg.fillRect(2, 2, 1, 1); DC[k] = g.createPattern(t, 'repeat'); }
    g.save(); g.translate(x, y); g.fillStyle = DC[k]; g.fillRect(0, 0, w, h); g.restore(); };

  const os = { canvas: cv, t: 0, boot: 0, booted: false, wins: [], mx: 320, my: 240, down: false, focus: null, dirty: true, modem: { on: false, act: 0 }, printing: null, clock: 23 * 60 + 41, sprites: SPRITES, curSprite: 'pip', orderSel: 2, hooks };
  const apps = {};

  // ================= Sprite
  apps.sprite = { title: 'Sprite', w: 356, h: 262, col: 9, tool: 0,
    draw(w) {
      const sp = SPRITES[os.curSprite];
      for (let i = 0; i < 256; i++) { const x = 8 + (i & 15) * 14, y = 8 + (i >> 4) * 14; if (sp[i] < 0) { R(x, y, 14, 14, 7); R(x, y, 7, 7, 15); R(x + 7, y + 7, 7, 7, 15); } else R(x, y, 14, 14, sp[i]); R(x + 13, y, 1, 14, 8); R(x, y + 13, 14, 1, 8); }
      R(7, 7, 226, 1, 0); R(7, 7, 1, 226, 0); R(232, 7, 1, 226, 0); R(7, 232, 226, 1, 0);
      for (let i = 0; i < 16; i++) { const x = 244 + (i & 1) * 24, y = 8 + (i >> 1) * 18; BOX(x, y, 22, 16, i); if (this.col === i) { R(x - 2, y - 2, 26, 2, 0); R(x - 2, y + 16, 26, 2, 0); R(x - 2, y, 2, 16, 0); R(x + 22, y, 2, 16, 0); } }
      BOX(244, 154, 46, 14, 15); T(this.col < 0 ? '>clear<' : ' clear', 246, 157, this.col < 0 ? 4 : 0);
      this.b = [BTN(300, 8, 46, 'Draw', this.tool === 0), BTN(300, 26, 46, 'Fill', this.tool === 1), BTN(300, 44, 46, 'Wipe', false), BTN(300, 62, 46, 'Print', false)];
      T('Sheet', 300, 86, 0);
      this.sb = Object.keys(SPRITES).map((k, i) => { const x = 300 + (i & 1) * 24, y = 98 + (i >> 1) * 38; BOX(x - 1, y - 1, 20, 20, os.curSprite === k ? 14 : 7); SPR(SPRITES[k], x + 1, y + 1, 1); T(k.slice(0, 4), x - 2, y + 22, 0); return [x - 1, y - 1, 20, 34, k]; });
      BOX(244, 176, 50, 50, 3); SPR(sp, 245, 177, 3);
      T(os.curSprite.toUpperCase() + '.SPR - the game uses this sheet live', 8, 240, 0); T('Draw on the grid. Pip is the hero of Game.', 8, 250, 8);
    },
    paint(x, y) {
      const cx = (x - 8) / 14 | 0, cy = (y - 8) / 14 | 0; if (x < 8 || y < 8 || cx > 15 || cy > 15) return false;
      const sp = SPRITES[os.curSprite], i = cy * 16 + cx;
      if (this.tool === 1) { const from = sp[i], to = this.col; if (from === to) return true; const st = [i]; while (st.length) { const j = st.pop(); if (sp[j] !== from) continue; sp[j] = to; const jx = j & 15; if (jx > 0) st.push(j - 1); if (jx < 15) st.push(j + 1); if (j > 15) st.push(j - 16); if (j < 240) st.push(j + 16); } }
      else if (sp[i] !== this.col) { sp[i] = this.col; A.tone(300 + (this.col + 1) * 40, 0, 0.02, 'square', 0.03); }
      return true;
    },
    click(x, y) {
      if (this.paint(x, y)) return;
      for (let i = 0; i < 16; i++) if (hit([244 + (i & 1) * 24, 8 + (i >> 1) * 18, 22, 16], x, y)) this.col = i;
      if (hit([244, 154, 46, 14], x, y)) this.col = -1;
      if (hit(this.b[0], x, y)) this.tool = 0; if (hit(this.b[1], x, y)) this.tool = 1;
      if (hit(this.b[2], x, y)) SPRITES[os.curSprite].fill(-1);
      if (hit(this.b[3], x, y)) { os.open('print'); apps.print.sel = 0; }
      this.sb.forEach(b => { if (hit(b, x, y)) os.curSprite = b[4]; });
    },
    drag(x, y) { if (this.tool === 0) this.paint(x, y); },
  };

  // ================= Game: Pip in the Cellar
  const TS = 16, GW = 18, GH = 12;
  apps.game = { title: 'Game - Pip in the Cellar (beta 0.7)', w: GW * TS + 12, h: GH * TS + 34, lvl: 0, auto: true, idle: 0,
    load(n) { this.lvl = n % LEVELS.length; this.map = LEVELS[this.lvl].map(r => r.split('')); this.sl = []; this.disks = 0; this.msg = ''; this.msgT = 0;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = this.map[y][x]; if (c === 'P') { this.px = this.sx = x; this.py = this.sy = y; this.map[y][x] = '.'; } if (c === 'S' || c === 'V') { this.sl.push({ x, y, fx: x, fy: y, dx: c === 'S' ? 1 : 0, dy: c === 'V' ? 1 : 0, t: 0 }); this.map[y][x] = '.'; } if (c === 'o') this.disks++; if (c === 'D') { this.dx = x; this.dy = y; } }
      this.fx = this.px; this.fy = this.py; this.path = []; this.mv = 0; this.hurt = 0; this.face = 1; },
    init() { this.load(0); this.lives = 3; this.score = 0; },
    free(x, y) { return this.map[y] && this.map[y][x] && this.map[y][x] !== '#' && !(this.map[y][x] === 'D' && this.disks > 0); },
    bfs(tx, ty, avoid) {
      const q = [[this.px, this.py]], prev = {}, key = (x, y) => y * GW + x; prev[key(this.px, this.py)] = -1;
      while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) { const p = []; let k = key(x, y); while (prev[k] !== -1) { p.unshift([k % GW, k / GW | 0]); k = prev[k]; } return p; }
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b, k = key(nx, ny); if (k in prev || !this.free(nx, ny)) continue; if (avoid && this.sl.some(s => Math.abs(s.x - nx) + Math.abs(s.y - ny) < 2)) continue; prev[k] = key(x, y); q.push([nx, ny]); } }
      return null;
    },
    tick(dt) {
      if (!this.map) this.init();
      this.idle += dt; if (this.idle > 6) this.auto = true;
      if (this.msgT > 0) { this.msgT -= dt; if (this.msgT <= 0 && this.next != null) { this.load(this.next); this.next = null; } return; }
      this.hurt = Math.max(0, this.hurt - dt);
      for (const s of this.sl) { s.t += dt * 2.6; if (s.t >= 1) { s.t = 0; s.fx = s.x; s.fy = s.y; if (!this.free(s.x + s.dx, s.y + s.dy) || this.map[s.y + s.dy][s.x + s.dx] === 'D') { s.dx = -s.dx; s.dy = -s.dy; } if (this.free(s.x + s.dx, s.y + s.dy)) { s.x += s.dx; s.y += s.dy; } }
        const ax = s.fx + (s.x - s.fx) * s.t, ay = s.fy + (s.y - s.fy) * s.t; const bx = this.fx + (this.px - this.fx) * this.mv, by = this.fy + (this.py - this.fy) * this.mv;
        if (Math.abs(ax - bx) < 0.6 && Math.abs(ay - by) < 0.6 && this.hurt <= 0) { this.hurt = 1.2; this.lives--; A.tone(220, 0, 0.25, 'sawtooth', 0.08, 70); this.px = this.fx = this.sx; this.py = this.fy = this.sy; this.path = []; this.mv = 1; if (this.lives <= 0) { this.msg = 'Out of lanterns - start again'; this.msgT = 1.6; this.next = 0; this.lives = 3; this.score = 0; } } }
      if (this.mv < 1) { this.mv = Math.min(1, this.mv + dt * 7); return; }
      this.fx = this.px; this.fy = this.py;
      const c = this.map[this.py][this.px];
      if (c === 'o') { this.map[this.py][this.px] = '.'; this.disks--; this.score += 10; A.tone(880, 0, 0.05, 'square', 0.06); A.tone(1320, A.now() + 0.05, 0.08, 'square', 0.06); if (!this.disks) A.tone(660, A.now() + 0.15, 0.2, 'triangle', 0.08, 1320); }
      if (c === 'D' && !this.disks) { this.msg = 'Cellar ' + (this.lvl + 1) + ' clear!'; this.msgT = 1.5; this.next = this.lvl + 1; this.score += 50; [523, 659, 784, 1047].forEach((f, i) => A.tone(f, A.now() + i * 0.09, 0.1, 'square', 0.06)); return; }
      let d = null;
      if (this.keys && (this.keys.x || this.keys.y)) d = [this.keys.x, this.keys.x ? 0 : this.keys.y];
      else { if (this.auto && !this.path.length) { let best = null; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (this.map[y][x] === 'o' || (this.map[y][x] === 'D' && !this.disks)) { const p = this.bfs(x, y, true) || this.bfs(x, y, false); if (p && (!best || p.length < best.length)) best = p; } this.path = best ? best.slice(0, 3) : []; }
        if (this.path.length) { const [nx, ny] = this.path.shift(); d = [nx - this.px, ny - this.py]; } }
      if (d && this.free(this.px + d[0], this.py + d[1])) { this.px += d[0]; this.py += d[1]; this.mv = 0; if (d[0]) this.face = d[0]; }
    },
    draw() {
      if (!this.map) this.init();
      const ox = 6, oy = 6; R(ox - 1, oy - 1, GW * TS + 2, GH * TS + 2, 0);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const c = this.map[y][x], X = ox + x * TS, Y = oy + y * TS;
        if (c === '#') SPR(SPRITES.wall, X, Y); else { R(X, Y, TS, TS, 0); R(X + 3, Y + 11, 1, 1, 8); R(X + 11, Y + 4, 1, 1, 8); }
        if (c === 'o') SPR(SPRITES.disk, X, Y + (Math.sin(os.t * 4 + x) > 0 ? -1 : 0));
        if (c === 'D') { R(X + 2, Y + 1, 12, 15, this.disks ? 6 : 14); R(X + 4, Y + 3, 8, 13, this.disks ? 0 : 15); R(X + 10, Y + 9, 1, 2, 14); } }
      for (const s of this.sl) SPR(SPRITES.slime, ox + (s.fx + (s.x - s.fx) * s.t) * TS, oy + (s.fy + (s.y - s.fy) * s.t) * TS + (Math.sin(os.t * 8) > 0 ? 1 : 0));
      if (!(this.hurt > 0 && (os.t * 12 | 0) & 1)) { const X = ox + (this.fx + (this.px - this.fx) * this.mv) * TS, Y = oy + (this.fy + (this.py - this.fy) * this.mv) * TS;
        if (this.face < 0) { g.save(); g.translate(X + 16, Y); g.scale(-1, 1); SPR(SPRITES.pip, 0, 0); g.restore(); } else SPR(SPRITES.pip, X, Y); }
      const y = oy + GH * TS + 5; T('DISKS LEFT ' + this.disks + '  SCORE ' + this.score + '  LANTERNS ' + this.lives, 6, y, 0);
      T(this.auto ? 'demo - arrows or a click to play' : 'arrows / WASD / click a tile', 6, y + 10, 8);
      if (this.msgT > 0) { const w = this.msg.length * 12 + 16; BOX((GW * TS - w) / 2 + ox, 90, w, 26, 14); T(this.msg, (GW * TS - w) / 2 + ox + 8, 96, 0, 2); }
    },
    click(x, y) { const tx = (x - 6) / TS | 0, ty = (y - 6) / TS | 0; this.auto = false; this.idle = 0; if (this.free(tx, ty)) this.path = this.bfs(tx, ty, false) || []; },
    key(e, dn) { const k = e.key.toLowerCase(); const m = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[k]; if (!m) return false;
      this.keys = this.keys || { x: 0, y: 0 }; this.auto = false; this.idle = 0; this.path = [];
      if (dn) { this.keys.x = m[0]; this.keys.y = m[1]; } else { if (m[0] && this.keys.x === m[0]) this.keys.x = 0; if (m[1] && this.keys.y === m[1]) this.keys.y = 0; } return true; },
  };

  // ================= Code: Tansy BASIC
  apps.code = { title: 'Code - Tansy BASIC', w: 582, h: 372, open() { if (!this.ran) { this.ran = 1; this.start(); } }, lines: SAMPLES[0].src.split('\n'), cy: 0, cx: 0, top: 0, out: [], name: SAMPLES[0].name, gfx: new Int8Array(128 * 96).fill(0), run: null,
    io() { const s = this; return {
      print: t => { String(t).split('\n').forEach(l => s.out.push(l)); while (s.out.length > 9) s.out.shift(); },
      cls: () => { s.gfx.fill(0); s.out = []; },
      plot: (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < 128 && y < 96) s.gfx[y * 128 + x] = c & 15; },
      sound: (f, d) => A.tone(Math.max(30, Math.min(8000, f)), 0, Math.max(0.02, d / 60), 'square', 0.07) }; },
    start() { this.out = []; this.gfx.fill(0); this.err = null; try { this.run = new Basic(this.lines.join('\n'), this.io()); } catch (e) { this.fail(e); } },
    fail(e) { this.run = null; this.err = e.line ? e.line : null; (('?' + (e.msg || e.message)).match(/.{1,40}(\s|$)/g) || []).forEach((h, i) => this.out.push((i ? '?  ' : '') + h.trim())); if (e.hint) (e.hint.match(/.{1,40}(\s|$)/g) || []).forEach(h => this.out.push(' ' + h.trim())); while (this.out.length > 9) this.out.shift(); A.tone(140, 0, 0.18, 'sawtooth', 0.07); },
    tick() { if (this.run) try { if (!this.run.step(40)) { this.run = null; this.out.push('Ready.'); while (this.out.length > 9) this.out.shift(); } } catch (e) { this.fail(e); } },
    draw() {
      this.b = [BTN(6, 4, 44, 'RUN', !!this.run), BTN(54, 4, 44, 'STOP', false), BTN(102, 4, 38, 'NEW', false)];
      SAMPLES.forEach((s, i) => this.b.push(BTN(150 + i * 62, 4, 58, s.name, this.name === s.name)));
      this.b.push(BTN(340, 4, 44, 'Print', false));
      BOX(6, 22, 310, 344, 15); const rows = 37;
      if (this.cy < this.top) this.top = this.cy; if (this.cy >= this.top + rows) this.top = this.cy - rows + 1;
      for (let i = 0; i < rows; i++) { const l = this.lines[i + this.top]; if (l == null) break; const ln = parseInt(l) || 0; if (this.err && ln === this.err) R(8, 25 + i * 9, 306, 9, 12); T(l.slice(0, 50), 10, 26 + i * 9, 0); }
      if (os.focus && os.focus.app === this && (os.t * 2.5 | 0) & 1) R(10 + this.cx * CW, 25 + (this.cy - this.top) * 9, 2, 9, 4);
      BOX(320, 22, 258, 194, 0); for (let i = 0; i < 128 * 96; i++) if (this.gfx[i]) { g.fillStyle = PAL[this.gfx[i]]; g.fillRect(321 + (i & 127) * 2, 23 + (i >> 7) * 2, 2, 2); }
      BOX(320, 222, 258, 144, 1, 0); this.out.forEach((l, i) => T(l.slice(0, 41), 324, 226 + i * 10, l[0] === '?' ? 14 : 11));
      T(this.run ? 'running...' : 'F5 or RUN', 324, 356, 9); T('Ln ' + (this.cy + 1), 536, 356, 9);
    },
    click(x, y) { const b = this.b; if (hit(b[0], x, y)) this.start(); if (hit(b[1], x, y)) { this.run = null; } if (hit(b[2], x, y)) { this.lines = ['10 REM new program', '20 PRINT "HELLO"']; this.cy = 1; this.cx = 16; this.name = ''; }
      SAMPLES.forEach((s, i) => { if (hit(b[3 + i], x, y)) { this.lines = s.src.split('\n'); this.name = s.name; this.cy = this.cx = this.top = 0; this.err = null; this.start(); } });
      if (hit(b[b.length - 1], x, y)) { os.open('print'); apps.print.sel = 1; }
      if (x > 6 && x < 316 && y > 22) { this.cy = Math.min(this.lines.length - 1, this.top + ((y - 25) / 9 | 0)); this.cx = Math.min(this.lines[this.cy].length, Math.max(0, Math.round((x - 10) / CW))); } },
    key(e, dn) { if (!dn) return false; const L = this.lines, k = e.key; let l = L[this.cy];
      if (k === 'F5') { this.start(); return true; }
      if (k.length === 1 && !e.ctrlKey && !e.metaKey) { L[this.cy] = l.slice(0, this.cx) + k + l.slice(this.cx); this.cx++; }
      else if (k === 'Enter') { L.splice(this.cy + 1, 0, l.slice(this.cx)); L[this.cy] = l.slice(0, this.cx); this.cy++; this.cx = 0; }
      else if (k === 'Backspace') { if (this.cx > 0) { L[this.cy] = l.slice(0, this.cx - 1) + l.slice(this.cx); this.cx--; } else if (this.cy > 0) { this.cx = L[this.cy - 1].length; L[this.cy - 1] += l; L.splice(this.cy, 1); this.cy--; } }
      else if (k === 'Delete') { L[this.cy] = l.slice(0, this.cx) + l.slice(this.cx + 1); }
      else if (k === 'ArrowLeft') this.cx = Math.max(0, this.cx - 1); else if (k === 'ArrowRight') this.cx = Math.min(l.length, this.cx + 1);
      else if (k === 'ArrowUp') { this.cy = Math.max(0, this.cy - 1); this.cx = Math.min(this.cx, L[this.cy].length); } else if (k === 'ArrowDown') { this.cy = Math.min(L.length - 1, this.cy + 1); this.cx = Math.min(this.cx, L[this.cy].length); }
      else if (k === 'Home') this.cx = 0; else if (k === 'End') this.cx = l.length; else return false;
      this.err = null; return true; },
  };

  // ================= Tracker
  const NN = ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-'];
  const pat = (a, b, c, d) => [a, b, c, d].map(s => { const t = s.trim().split(/\s+/), r = new Int8Array(32); for (let i = 0; i < 32; i++) { const x = t[i % t.length]; r[i] = x === '.' ? 0 : (NN.findIndex(n => n[0] === x[0].toUpperCase() && (n[1] === '#') === (x[1] === '#')) + 12 * (+x.slice(-1)) + 1); } return r; });
  const DR = 'c2 . a5 . e3 . a5 . c2 . a5 c2 e3 . a5 a5';
  apps.tracker = { title: 'Tracker - CELLAR.SNG', w: 372, h: 300, row: 0, ch: 0, playing: false, ord: 0, acc: 0, bpm: 132, oct: 4,
    pats: [
      pat('. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . e5 g5', 'a3 c4 e4 c4 a3 c4 e4 c4 a3 c4 e4 c4 a3 c4 e4 c4 f3 a3 c4 a3 f3 a3 c4 a3 f3 a3 c4 a3 f3 a3 c4 a3', 'a2 . . a2 . . a2 . a2 . . a2 . . e2 . f2 . . f2 . . f2 . f2 . . f2 . . c2 .', 'c2 . . . e3 . . . c2 . . . e3 . . . c2 . . . e3 . . . c2 . . . e3 . a5 a5'),
      pat('e5 . . d5 c5 . a4 . c5 . . . b4 . a4 . a4 . . c5 . . f5 . e5 . . . . . c5 d5', 'a3 c4 e4 c4 a3 c4 e4 c4 a3 c4 e4 c4 a3 c4 e4 c4 f3 a3 c4 a3 f3 a3 c4 a3 f3 a3 c4 a3 f3 a3 c4 a3', 'a2 . . a2 . . a2 . a2 . . a2 . . e2 . f2 . . f2 . . f2 . f2 . . f2 . . c2 .', DR),
      pat('g5 . . e5 . . c5 . e5 . d5 . c5 . . . d5 . . b4 . . g4 . b4 . d5 . . . e5 .', 'c4 e4 g4 e4 c4 e4 g4 e4 c4 e4 g4 e4 c4 e4 g4 e4 g3 b3 d4 b3 g3 b3 d4 b3 g3 b3 d4 b3 g3 b3 d4 b3', 'c3 . . c3 . . c3 . c3 . . c3 . . g2 . g2 . . g2 . . g2 . g2 . . g2 . . b2 .', DR),
      pat('a5 . . . e5 . . . c5 . e5 . a5 . . . g5 . . . e5 . d5 . e5 . . . . . . .', 'a3 e4 a4 e4 a3 e4 a4 e4 a3 e4 a4 e4 a3 e4 a4 e4 e3 b3 e4 b3 e3 b3 e4 b3 e3 g#3 b3 g#3 e3 g#3 b3 g#3', 'a2 . a2 . a2 . a2 . a2 . a2 . a2 . a2 . e2 . e2 . e2 . e2 . e2 . e2 . e2 e2 e2 e2', 'c2 . a5 a5 e3 . a5 . c2 c2 a5 . e3 . a5 a5 c2 . a5 a5 e3 . a5 . c2 . e3 . e3 e3 e3 e3'),
    ], order: [0, 1, 2, 1, 2, 3], pi: 0,
    freq: n => 440 * Math.pow(2, (n - 1 - 57) / 12),
    hitRow(r, t) { const p = this.pats[this.pi], T0 = A.on ? t : 0; this.vu = this.vu || [0, 0, 0, 0];
      for (let c = 0; c < 4; c++) { const n = p[c][r]; if (!n) continue; this.vu[c] = 1; if (!A.on) continue; const f = this.freq(n), d = 60 / this.bpm / 4;
        if (c === 0) { A.tone(f, T0, d * 1.9, 'square', 0.07); A.tone(f * 1.006, T0, d * 1.9, 'square', 0.03); } else if (c === 1) A.tone(f, T0, d * 0.9, 'sawtooth', 0.035); else if (c === 2) A.tone(f, T0, d * 1.8, 'triangle', 0.16);
        else { if (n < 30) { A.tone(150, T0, 0.09, 'sine', 0.3, 45); } else if (n < 50) { A.noise(T0, 0.09, 0.14, 1800, 0.6); A.tone(190, T0, 0.05, 'triangle', 0.1, 120); } else A.noise(T0, 0.03, 0.05, 8000, 1, 'highpass'); } } },
    tick(dt) { if (this.vu) for (let c = 0; c < 4; c++) this.vu[c] = Math.max(0, this.vu[c] - dt * 5); if (!this.playing) return; const step = 60 / this.bpm / 4; this.acc += dt; let guard = 0;
      while (this.acc >= step && guard++ < 4) { this.acc -= step; this.row++; if (this.row >= 32) { this.row = 0; this.ord = (this.ord + 1) % this.order.length; this.pi = this.order[this.ord]; } this.hitRow(this.row, A.now() + 0.03); } if (this.acc > step) this.acc = 0; },
    toggle() { this.playing = !this.playing; if (this.playing) { this.acc = 0; this.hitRow(this.row, A.now() + 0.03); } },
    draw() {
      this.b = [BTN(6, 4, 50, this.playing ? 'STOP' : 'PLAY', this.playing), BTN(60, 4, 20, '<', false), BTN(118, 4, 20, '>', false), BTN(146, 4, 20, '-', false), BTN(218, 4, 20, '+', false), BTN(244, 4, 56, 'Oct ' + this.oct, false), BTN(304, 4, 62, 'Clear', false)];
      T('Pat ' + this.pi, 84, 7, 0); T('BPM ' + this.bpm, 170, 7, 0);
      BOX(6, 22, 360, 218, 0); const names = ['PULSE', 'SAW', 'BASS', 'NOISE'];
      names.forEach((n, c) => { T(n, 44 + c * 82, 26, [14, 11, 10, 13][c]); R(84 + c * 82, 27, 30, 5, 8); R(84 + c * 82, 27, 30 * (this.vu ? this.vu[c] : 0), 5, [14, 11, 10, 13][c]); });
      const top = Math.max(0, Math.min(32 - 22, this.row - 10));
      for (let i = 0; i < 22; i++) { const r = top + i, y = 38 + i * 9; if (r === this.row) R(8, y - 1, 356, 9, this.playing ? 1 : 8); else if (r % 4 === 0) R(8, y - 1, 356, 9, 0);
        T((r < 10 ? '0' : '') + r, 12, y, r % 4 ? 8 : 7);
        for (let c = 0; c < 4; c++) { const n = this.pats[this.pi][c][r]; const s = n ? NN[(n - 1) % 12] + ((n - 1) / 12 | 0) : '...'; if (r === this.row && c === this.ch) R(42 + c * 82, y - 1, 22, 9, 4); T(s, 44 + c * 82, y, n ? [14, 11, 10, 13][c] : 8); } }
      T('Order: ' + this.order.map((o, i) => i === this.ord ? '[' + o + ']' : ' ' + o + ' ').join(''), 6, 246, 0);
      T('Type notes: Z S X D C V G B H N J M , and Q-U one', 6, 258, 8); T('octave up. Del clears, Space plays, arrows move.', 6, 268, 8);
      T(A.on ? 'Sound is on.' : 'Sound is off - use "Enable sound" for audio.', 6, 282, A.on ? 2 : 4);
    },
    click(x, y) { const b = this.b; if (hit(b[0], x, y)) this.toggle(); if (hit(b[1], x, y)) this.pi = (this.pi + 3) % 4; if (hit(b[2], x, y)) this.pi = (this.pi + 1) % 4; if (hit(b[3], x, y)) this.bpm = Math.max(60, this.bpm - 6); if (hit(b[4], x, y)) this.bpm = Math.min(220, this.bpm + 6);
      if (hit(b[5], x, y)) this.oct = this.oct >= 6 ? 2 : this.oct + 1; if (hit(b[6], x, y)) this.pats[this.pi].forEach(c => c.fill(0));
      if (y > 36 && y < 236 && x > 40) { const top = Math.max(0, Math.min(10, this.row - 10)); this.row = Math.min(31, top + ((y - 37) / 9 | 0)); this.ch = Math.min(3, (x - 42) / 82 | 0); } },
    key(e, dn) { if (!dn) return false; const k = e.key;
      if (k === ' ') { this.toggle(); return true; } if (k === 'ArrowUp') { this.row = (this.row + 31) % 32; return true; } if (k === 'ArrowDown') { this.row = (this.row + 1) % 32; return true; }
      if (k === 'ArrowLeft') { this.ch = (this.ch + 3) % 4; return true; } if (k === 'ArrowRight') { this.ch = (this.ch + 1) % 4; return true; }
      if (k === 'Delete' || k === 'Backspace' || k === '.') { this.pats[this.pi][this.ch][this.row] = 0; this.row = (this.row + 1) % 32; return true; }
      let i = 'zsxdcvgbhnjm,'.indexOf(k.toLowerCase()), o = this.oct; if (i < 0) { i = 'q2w3er5t6y7u'.indexOf(k.toLowerCase()); o++; } if (i < 0) return false;
      const n = i + 12 * o + 1; this.pats[this.pi][this.ch][this.row] = n; const sv = this.playing; this.playing = false; const keep = this.pats[this.pi].map(c => c[this.row]); this.pats[this.pi].forEach((c, ci) => { if (ci !== this.ch) c[this.row] = 0; }); this.hitRow(this.row, A.now()); this.pats[this.pi].forEach((c, ci) => c[this.row] = keep[ci]); this.playing = sv; if (!sv) this.row = (this.row + 1) % 32; return true; },
  };

  // ================= Modem / BBS
  apps.modem = makeBBS(os, { R, T, BOX, BTN, hit });

  // ================= Orders
  apps.orders = { title: 'Orders - by post, October', w: 470, h: 190,
    draw() { T('No.  Name               Town              Item               Paid   Sent', 8, 6, 1); R(6, 16, 458, 1, 0);
      ORDERS.forEach((o, i) => { const y = 20 + i * 12; if (i === os.orderSel) R(6, y - 2, 458, 12, 14); T((o.no + ' ' + o.name).padEnd(24).slice(0, 24) + o.town.padEnd(18).slice(0, 18) + o.item.padEnd(19).slice(0, 19) + o.amt.padStart(5) + '  ' + (o.sent ? 'yes' : ' - '), 8, y, o.sent ? 8 : 0); });
      const tot = ORDERS.reduce((s, o) => s + parseFloat(o.amt), 0), o = ORDERS[os.orderSel]; R(6, 96, 458, 1, 0);
      T('Takings this month: ' + tot.toFixed(2) + '   To post: ' + ORDERS.filter(o => !o.sent).length + ' envelopes', 8, 102, 0);
      BOX(8, 116, 230, 66, 15); T('POST TO', 12, 120, 8); T(o.name, 12, 132, 0, 1); T(o.l1, 12, 143, 0); T(o.town.toUpperCase(), 12, 154, 0); T(o.item + ' / paid by ' + o.by, 12, 170, 8);
      this.b = [BTN(252, 120, 100, 'Print label', false), BTN(252, 140, 100, o.sent ? 'Mark unsent' : 'Mark posted', false)]; T('A label goes to the dot-matrix', 252, 162, 8); T('printer beside the desk.', 252, 172, 8); },
    click(x, y) { const i = (y - 18) / 12 | 0; if (y > 18 && i < ORDERS.length) os.orderSel = i; if (hit(this.b[0], x, y)) os.print('label'); if (hit(this.b[1], x, y)) ORDERS[os.orderSel].sent = !ORDERS[os.orderSel].sent; },
    key(e, dn) { if (!dn) return false; if (e.key === 'ArrowDown') os.orderSel = (os.orderSel + 1) % ORDERS.length; else if (e.key === 'ArrowUp') os.orderSel = (os.orderSel + ORDERS.length - 1) % ORDERS.length; else return false; return true; },
  };

  // ================= Sites: the way out to everything else
  const PER = 6;
  apps.sites = { title: "Bigleg's Balcony - all the sites", w: 430, h: 330, sel: 0,
    draw() {
      const pages = Math.ceil(SITES.length / PER), pg = this.sel / PER | 0; this.b = [];
      SITES.slice(pg * PER, pg * PER + PER).forEach((s, i) => { const y = 8 + i * 48, on = pg * PER + i === this.sel;
        R(11, y + 3, 414, 42, 0); BOX(8, y, 414, 42, on ? 14 : 15); g.fillStyle = s.colour; g.fillRect(14, y + 6, 40, 30); if (s.img) g.drawImage(s.img, 14, y + 6, 40, 30);
        T(ascii(s.name).slice(0, 23), 64, y + 7, s.url ? 1 : 8, 2); T(ascii(s.blurb).slice(0, 58), 64, y + 28, 0);
        BTN(362, y + 7, 52, s.url ? 'OPEN' : 'SOON', false); this.b.push([8, y, 414, 42]); });
      T(this.note || 'Click a site to open it. Arrows and Enter work too.', 8, 304, 8); T('The other icons are just for fun.', 8, 316, 8);
      this.pv = this.nx = null; if (pages > 1) { this.pv = BTN(330, 306, 24, '<', false); T((pg + 1) + '/' + pages, 361, 309, 0); this.nx = BTN(396, 306, 24, '>', false); } },
    pick(i) { const s = SITES[i]; if (!s) return; this.sel = i; if (s.url) { this.note = 'Opening ' + ascii(s.name) + '...'; A.tone(880, 0, 0.08, 'square', 0.05); hooks.go && hooks.go(s); } else { this.note = ascii(s.name) + ' is not open yet. Soon.'; A.tone(180, 0, 0.12, 'square', 0.05); } },
    perPage: PER,
    page(d) { const n = Math.ceil(SITES.length / PER); this.sel = ((this.sel / PER | 0) + d + n) % n * PER; this.note = ''; },
    click(x, y) { const pg = this.sel / PER | 0; if (this.pv && hit(this.pv, x, y)) return this.page(-1); if (this.nx && hit(this.nx, x, y)) return this.page(1); this.b.forEach((b, i) => { if (hit(b, x, y)) this.pick(pg * PER + i); }); },
    key(e, dn) {
      if (!dn) return false;
      if (e.key === 'Enter') { this.pick(this.sel); return true; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') this.page(e.key === 'ArrowRight' ? 1 : -1);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') this.sel = (this.sel + (e.key === 'ArrowDown' ? 1 : -1) + SITES.length) % SITES.length;
      else return false;
      this.note = '';
      return true;
    },
  };

  // ================= Print
  const KINDS = ['sprite', 'listing', 'label'];
  apps.print = { title: 'Print - Pemberly P-80 on port 1', w: 330, h: 212, sel: 0,
    draw() { T('What shall I send to the printer?', 8, 6, 0);
      this.b = KINDS.map((k, i) => { const x = 8 + i * 106; R(x + 3, 23, 100, 108, 0); BOX(x, 20, 100, 108, i === this.sel ? 14 : 15);
        if (i === 0) { R(x + 25, 30, 50, 50, 7); SPR(SPRITES[os.curSprite], x + 26, 31, 3); T('Sprite', x + 32, 90, 0); T(os.curSprite.toUpperCase() + '.SPR', x + 26, 102, 8); }
        if (i === 1) { apps.code.lines.slice(0, 8).forEach((l, j) => { R(x + 10, 30 + j * 6, Math.min(78, l.length * 2), 2, 8); }); T('Listing', x + 29, 90, 0); T(apps.code.lines.length + ' lines', x + 29, 102, 8); }
        if (i === 2) { BOX(x + 14, 36, 72, 36, 15); R(x + 20, 44, 40, 2, 0); R(x + 20, 50, 52, 2, 0); R(x + 20, 56, 34, 2, 0); T('Label', x + 35, 90, 0); T('order ' + ORDERS[os.orderSel].no, x + 20, 102, 8); }
        return [x, 20, 100, 108]; });
      const p = os.printing; this.pb = BTN(8, 140, 150, p ? 'Printing...' : 'PRINT', !!p);
      if (p) { BOX(8, 160, 314, 12, 15); R(10, 162, 310 * p.progress, 8, 2); T('Line ' + (p.row | 0) + ' of ' + p.h + ' - Esc to watch the printer', 8, 178, 0); }
      else { T('The printer is in the room, to the right', 8, 162, 8); T('of the desk. After PRINT the view flies', 8, 172, 8); T('out so you can watch it work.', 8, 182, 8); }
      T(os.printMsg || 'Printer ready. Paper loaded.', 8, 196, 2); },
    click(x, y) { this.b.forEach((b, i) => { if (hit(b, x, y)) this.sel = i; }); if (hit(this.pb, x, y) && !os.printing) os.print(KINDS[this.sel]); },
    key(e, dn) { if (dn && e.key === 'Enter' && !os.printing) { os.print(KINDS[this.sel]); return true; } return false; },
  };
  os.makeJob = kind => {
    if (kind === 'sites') return joinBits([bitsFromText(["BIGLEG'S BALCONY"], 2), bitsFromText(['', ...SITES.flatMap(s => ['* ' + ascii(s.name) + (s.url ? '' : '  (soon)'), '  ' + ascii(s.blurb), '']), '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'])]);
    if (kind === 'sprite') return bitsFromSprite(SPRITES[os.curSprite], os.curSprite);
    if (kind === 'listing') return joinBits([bitsFromText(['TANSY BASIC  listing   ' + (apps.code.name || 'UNTITLED').toUpperCase() + '.BAS', '']), bitsFromText(apps.code.lines.slice(0, 40)), bitsFromText(['', '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'])]);
    const o = ORDERS[os.orderSel];
    return joinBits([bitsFromText(['', "   From: Bigleg's Balcony" + ', PO Box 41, Hollowmere', '']), bitsFromText(['  ' + o.name, '  ' + o.l1, '  ' + o.town.toUpperCase()], 2), bitsFromText(['', '   Order ' + o.no + '   ' + o.item + '   3.5 inch disk - do not bend', '- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -'])]);
  };
  os.print = kind => { if (os.printing) return; const job = os.makeJob(kind); job.kind = kind; os.printing = { h: job.h, row: 0, progress: 0 }; os.printMsg = 'Sending ' + kind + ' to the printer...'; os.open('print'); A.tone(990, 0, 0.06, 'square', 0.05); if (hooks.print) hooks.print(job); };
  os.printProgress = (row, done) => { if (!os.printing) return; os.printing.row = row; os.printing.progress = row / os.printing.h; if (done) { os.printing = null; os.printMsg = 'Done. The page is on the printer.'; } };

  // ================= desktop + window manager
  const ICONS = [['sites', 'Sites'], ['sprite', 'Sprite'], ['code', 'Code'], ['game', 'Game'], ['tracker', 'Tracker'], ['modem', 'Modem'], ['orders', 'Orders'], ['print', 'Print']];
  const icon = (id, x, y) => {
    R(x + 2, y + 2, 28, 24, 0); BOX(x, y, 28, 24, 15);
    if (id === 'sites') { R(x + 4, y + 11, 20, 1, 0); R(x + 4, y + 18, 20, 2, 0); for (let i = 0; i < 6; i++) R(x + 5 + i * 3.6, y + 11, 1, 8, 0); R(x + 8, y + 4, 12, 7, 9); R(x + 13, y + 4, 2, 7, 15); }
    if (id === 'sprite') { SPR(SPRITES.pip, x + 6, y + 4); }
    if (id === 'code') { R(x + 4, y + 5, 12, 2, 1); R(x + 7, y + 9, 16, 2, 4); R(x + 7, y + 13, 10, 2, 2); R(x + 4, y + 17, 14, 2, 1); }
    if (id === 'game') { SPR(SPRITES.slime, x + 6, y + 3); }
    if (id === 'tracker') { for (let i = 0; i < 4; i++) R(x + 5 + i * 5, y + 18 - [6, 12, 4, 9][i], 3, [6, 12, 4, 9][i], [14, 11, 10, 13][i]); R(x + 4, y + 19, 20, 1, 0); }
    if (id === 'modem') { R(x + 4, y + 12, 20, 7, 8); for (let i = 0; i < 5; i++) R(x + 6 + i * 4, y + 15, 2, 2, 4); R(x + 8, y + 5, 1, 7, 0); R(x + 8, y + 5, 10, 1, 0); }
    if (id === 'orders') { BOX(x + 4, y + 6, 20, 13, 6); R(x + 5, y + 7, 18, 1, 0); R(x + 13, y + 8, 2, 5, 0); R(x + 18, y + 9, 4, 4, 4); }
    if (id === 'print') { BOX(x + 4, y + 11, 20, 9, 7); BOX(x + 8, y + 3, 12, 10, 15); R(x + 10, y + 6, 8, 1, 0); R(x + 10, y + 8, 6, 1, 0); }
  };
  // Copy the pixel icons once before the first boot frame paints over them.
  os.programs = ICONS.map(([id, name]) => {
    const tile = document.createElement('canvas');
    tile.width = 30; tile.height = 26;
    g.clearRect(0, 0, 30, 26);
    icon(id, 0, 0);
    tile.getContext('2d').drawImage(cv, 0, 0);
    return { id, name, tile };
  });
  os.open = (id, x, y) => { let w = os.wins.find(w => w.id === id); const a = apps[id];
    if (!w) { w = { id, app: a, x: x ?? Math.max(52, Math.min(W - a.w - 6, 90 + os.wins.length * 26)), y: y ?? Math.max(16, Math.min(H - a.h - 22, 30 + os.wins.length * 18)), w: a.w, h: a.h + 14 }; os.wins.push(w); if (a.open) a.open(); A.tone(660, 0, 0.04, 'square', 0.04); }
    os.wins.splice(os.wins.indexOf(w), 1); os.wins.push(w); os.focus = w; return w; };
  os.close = w => { os.wins.splice(os.wins.indexOf(w), 1); if (w.app.close) w.app.close(); os.focus = os.wins[os.wins.length - 1] || null; };
  os.openOnly = id => { os.wins.length = 0; const a = apps[id]; if (a) os.open(id, (W - a.w) >> 1, Math.max(14, (H - a.h - 14) >> 1)); };
  os.apps = apps;

  const BOOT = 5.2;
  os.skipBoot = () => { os.boot = BOOT; };
  os.update = (dt, t) => {
    os.t = t; if (!os.on) return;
    os.boot += dt;
    if (!os.booted && os.boot >= BOOT) { os.booted = true; os.open('sites', 130, 70); os.focus = null; [523, 784, 1047].forEach((f, i) => A.tone(f, A.now() + i * 0.11, 0.14, 'triangle', 0.08)); }
    os.clock += dt / 60;
    if (os.booted) for (const w of os.wins) if (w.app.tick) w.app.tick(dt);
    apps.modem.bg && apps.modem.bg(dt);
    draw();
  };
  function draw() {
    if (!os.booted) {
      R(0, 0, W, H, 0); const b = os.boot;
      if (b < 2.3) { T('Corvane 386/33 system board   rev C', 16, 16, 7); T('Memory test: ' + Math.min(4096, (b * 2600 | 0) & ~63) + 'K' + (b > 1.6 ? '  OK' : ''), 16, 34, 7); if (b > 1.8) T('Drive A: 3.5 inch   Drive B: 3.5 inch   Fixed disk: 40M', 16, 46, 7); if (b > 2.05) T('Starting Tansy...', 16, 64, 15); if ((b * 3 | 0) & 1) R(16 + (b > 2.05 ? 17 * 6 : 0), b > 2.05 ? 64 : 76, 6, 8, 7); }
      else { const k = Math.min(1, (b - 2.3) / 2.6); dither(0, 0, W, H, 1, 0); R(180, 150, 284, 150, 0); BOX(176, 146, 284, 150, 15); for (let i = 0; i < 7; i++) R(178, 148 + i * 4, 280, 2, [4, 12, 14, 10, 3, 9, 5][i]);
        T('TANSY', 228, 190, 0, 6); T('2.1', 414, 222, 4, 1); T('sixteen colours, one desk', 242, 246, 8); BOX(216, 266, 208, 12, 15); R(218, 268, 204 * k, 8, 2); T('(c) 1990 Tansy Systems. All yours.', 218, 284, 8); }
      return;
    }
    dither(0, 0, W, H, 1, 8); R(0, 0, W, 12, 15); R(0, 12, W, 1, 0);
    T('TANSY 2.1', 6, 2, 4); T("Bigleg's Balcony", 78, 2, 8); const m = os.clock | 0; T('Oct 1990  ' + String((m / 60 | 0) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), W - 104, 2, 0);
    if (os.printing) T('PRN', W - 136, 2, (os.t * 4 | 0) & 1 ? 4 : 15); if (os.modem.on) T('MDM', W - 160, 2, 2);
    ICONS.forEach(([id, name], i) => { const y = 22 + i * 44; icon(id, 12, y); const tw = name.length * CW; R(26 - tw / 2 - 2, y + 27, tw + 4, 10, os.wins.some(w => w.id === id) ? 14 : 15); T(name, 26 - tw / 2, y + 28, 0); });
    T('Esc: back to the room', 6, H - 11, 15);
    for (const w of os.wins) {
      const f = w === os.focus; R(w.x + 4, w.y + 4, w.w, w.h, 0); R(w.x - 2, w.y - 2, w.w + 4, w.h + 4, 0); R(w.x, w.y, w.w, w.h, 7);
      R(w.x, w.y, w.w, 13, f ? 1 : 8); if (f) for (let i = 0; i < 4; i++) R(w.x + 16, w.y + 2 + i * 3, w.w - 18, 1, 9);
      const tw = w.app.title.length * CW + 8; R(w.x + 18, w.y, tw, 13, f ? 1 : 8); T(w.app.title, w.x + 22, w.y + 3, 15); BOX(w.x + 2, w.y + 2, 10, 9, 15); R(w.x + 5, w.y + 6, 4, 1, 0); R(w.x, w.y + 13, w.w, 1, 0);
      g.save(); g.beginPath(); g.rect(w.x, w.y + 14, w.w, w.h - 14); g.clip(); g.translate(w.x, w.y + 14); w.app.draw(w); g.restore();
    }
    // pointer
    const x = os.mx | 0, y = os.my | 0; g.fillStyle = PAL[0]; for (let i = 0; i < 12; i++) g.fillRect(x, y + i, Math.min(i + 1, 12 - i > 4 ? i + 1 : 14 - i) , 1); g.fillStyle = PAL[15]; for (let i = 1; i < 10; i++) g.fillRect(x + 1, y + i, Math.max(0, Math.min(i - 1, 8 - (i > 7 ? (i - 7) * 3 : 0))), 1);
  }
  let drag = null;
  os.pointer = (type, x, y) => {
    os.mx = x; os.my = y; if (!os.booted) return;
    if (type === 'down') { os.down = true;
      for (let i = os.wins.length - 1; i >= 0; i--) { const w = os.wins[i]; if (x >= w.x - 2 && y >= w.y - 2 && x < w.x + w.w + 2 && y < w.y + w.h + 2) { os.wins.splice(i, 1); os.wins.push(w); os.focus = w;
        if (y < w.y + 14) { if (x < w.x + 14) os.close(w); else drag = { w, dx: x - w.x, dy: y - w.y }; } else { drag = { w, app: true }; if (w.app.click) w.app.click(x - w.x, y - w.y - 14); } return; } }
      os.focus = null; ICONS.forEach(([id], i) => { if (x >= 4 && x < 50 && y >= 20 + i * 44 && y < 60 + i * 44) os.open(id); });
    } else if (type === 'move') { if (drag && os.down) { if (drag.app) { if (drag.w.app.drag) drag.w.app.drag(x - drag.w.x, y - drag.w.y - 14); } else { drag.w.x = Math.max(-drag.w.w + 40, Math.min(W - 40, x - drag.dx)); drag.w.y = Math.max(13, Math.min(H - 16, y - drag.dy)); } } }
    else if (type === 'up') { os.down = false; drag = null; }
  };
  os.key = (e, dn) => { if (!os.booted) return false; const f = os.focus || os.wins[os.wins.length - 1]; return !!(f && f.app.key && f.app.key(e, dn)); };
  os.power = () => { os.on = true; };
  return os;
}
