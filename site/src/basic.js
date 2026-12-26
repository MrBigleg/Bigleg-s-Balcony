// Tansy BASIC: a small line-numbered BASIC that really runs.
const KW = ['REM', 'LET', 'PRINT', 'CLS', 'PLOT', 'LINE', 'BOX', 'SOUND', 'WAIT', 'FOR', 'TO', 'STEP', 'NEXT', 'IF', 'THEN', 'GOTO', 'GOSUB', 'RETURN', 'END', 'AND', 'OR', 'NOT'];
const FN = { SIN: Math.sin, COS: Math.cos, INT: Math.floor, ABS: Math.abs, SQR: Math.sqrt, RND: n => Math.random() * (n || 1) };
const err = (msg, hint) => { const e = new Error(msg); e.msg = msg; e.hint = hint; return e; };

export class Basic {
  constructor(src, io) {
    this.io = io; this.vars = {}; this.fors = []; this.subs = []; this.wait = 0; this.pc = 0; this.pos = 0;
    this.lines = [];
    src.split('\n').forEach((raw, i) => {
      const m = raw.match(/^\s*(\d+)\s*(.*)$/); if (!raw.trim()) return;
      if (!m) { const e = err('Line needs a number: "' + raw.trim().slice(0, 18) + '"', 'Start each line with 10, 20, 30...'); throw e; }
      this.lines.push({ n: +m[1], toks: this.lex(m[2], +m[1]) });
    });
    this.lines.sort((a, b) => a.n - b.n);
    this.steps = 0;
  }
  lex(s, n) {
    const out = [], re = /\s*(\d+\.?\d*|\.\d+|"[^"]*"?|[A-Za-z][A-Za-z0-9]*|<>|<=|>=|[-+*\/^=<>(),;:])/y; let m; re.lastIndex = 0; let last = 0;
    while ((m = re.exec(s))) {
      let t = m[1]; last = re.lastIndex;
      if (t[0] === '"') { if (t.length < 2 || t[t.length - 1] !== '"') { const e = err('Line ' + n + ': the string never closes', 'Add a " at the end.'); e.line = n; throw e; } out.push({ s: t.slice(1, -1) }); }
      else if (/^[\d.]/.test(t)) out.push({ v: parseFloat(t) });
      else if (/^[A-Za-z]/.test(t)) { t = t.toUpperCase(); if (t === 'REM') { out.push({ k: 'REM' }); return out; } out.push(KW.includes(t) ? { k: t } : { id: t }); }
      else out.push({ k: t });
    }
    if (s.slice(last).trim()) { const e = err('Line ' + n + ': I cannot read "' + s.slice(last).trim().slice(0, 12) + '"'); e.line = n; throw e; }
    return out;
  }
  // --- expressions
  peek() { return this.T[this.pos]; }
  isK(k) { const t = this.T[this.pos]; return t && t.k === k; }
  need(k) { if (!this.isK(k)) throw err('I expected ' + k + (this.peek() ? '' : ' before the line ended'), k === ')' ? 'Count the brackets.' : null); this.pos++; }
  expr() { let a = this.andx(); while (this.isK('OR')) { this.pos++; const b = this.andx(); a = (a || b) ? 1 : 0; } return a; }
  andx() { let a = this.notx(); while (this.isK('AND')) { this.pos++; const b = this.notx(); a = (a && b) ? 1 : 0; } return a; }
  notx() { if (this.isK('NOT')) { this.pos++; return this.notx() ? 0 : 1; } return this.cmp(); }
  cmp() { let a = this.sum(); const t = this.peek();
    if (t && ['=', '<>', '<', '>', '<=', '>='].includes(t.k)) { this.pos++; const b = this.sum(); return ({ '=': a === b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b })[t.k] ? 1 : 0; } return a; }
  sum() { let a = this.prod(); for (;;) { if (this.isK('+')) { this.pos++; a += this.prod(); } else if (this.isK('-')) { this.pos++; a -= this.prod(); } else return a; } }
  prod() { let a = this.pow(); for (;;) { if (this.isK('*')) { this.pos++; a *= this.pow(); } else if (this.isK('/')) { this.pos++; const b = this.pow(); if (b === 0) throw err('Division by zero'); a /= b; } else return a; } }
  pow() { const a = this.unary(); if (this.isK('^')) { this.pos++; return Math.pow(a, this.pow()); } return a; }
  unary() { if (this.isK('-')) { this.pos++; return -this.unary(); } return this.atom(); }
  atom() { const t = this.peek(); if (!t) throw err('The line ends where a value should be');
    this.pos++;
    if (t.v != null) return t.v;
    if (t.k === '(') { const v = this.expr(); this.need(')'); return v; }
    if (t.id) { if (FN[t.id]) { this.need('('); const v = this.isK(')') ? 0 : this.expr(); this.need(')'); return FN[t.id](v); }
      if (this.isK('(')) throw err('I do not know the function ' + t.id, 'Known: SIN COS INT ABS SQR RND');
      return this.vars[t.id] || 0; }
    throw err('I did not expect ' + (t.k || '"' + t.s + '"') + ' here');
  }
  args(n) { const a = [this.expr()]; while (this.isK(',')) { this.pos++; a.push(this.expr()); } if (a.length < n) throw err('This needs ' + n + ' numbers, I got ' + a.length); return a; }
  jump(n) { const i = this.lines.findIndex(l => l.n === n); if (i < 0) throw err('There is no line ' + n); this.pc = i; this.pos = 0; this.jumped = true; }
  // --- run up to `budget` statements; false when the program has ended
  step(budget) {
    if (this.wait > 0) { this.wait--; return true; }
    while (budget-- > 0) {
      if (this.pc >= this.lines.length) return false;
      const L = this.lines[this.pc]; this.T = L.toks; this.jumped = false;
      try { const r = this.stmt(); if (r === 'end') return false; }
      catch (e) { if (!e.line) { e.line = L.n; e.msg = 'Line ' + L.n + ': ' + (e.msg || e.message); } throw e; }
      if (++this.steps > 4e6) throw err('Stopped: the program ran for a very long time');
      if (!this.jumped) { if (this.isK(':')) this.pos++; else if (this.pos >= this.T.length) { this.pc++; this.pos = 0; } else throw Object.assign(err('Line ' + L.n + ': I did not expect ' + JSON.stringify(this.peek().k || this.peek().id || this.peek().s || this.peek().v)), { line: L.n }); }
      if (this.wait > 0) return true;
    }
    return true;
  }
  stmt() {
    const t = this.peek(); if (!t) return; const io = this.io;
    if (t.id) { this.pos++; if (!this.isK('=')) throw err('I do not know the word ' + t.id, 'Words: PRINT PLOT LINE BOX SOUND WAIT FOR NEXT IF GOTO GOSUB CLS END'); this.pos++; this.vars[t.id] = this.expr(); return; }
    this.pos++;
    switch (t.k) {
      case 'REM': this.pos = this.T.length; return;
      case 'LET': { const v = this.peek(); if (!v || !v.id) throw err('LET needs a name'); this.pos++; this.need('='); this.vars[v.id] = this.expr(); return; }
      case 'PRINT': { let s = ''; while (this.pos < this.T.length && !this.isK(':')) { const p = this.peek(); if (p.s != null) { s += p.s; this.pos++; } else if (p.k === ';') this.pos++; else if (p.k === ',') { s += '  '; this.pos++; } else { const v = this.expr(); s += (Math.round(v * 1000) / 1000); } } io.print(s); return; }
      case 'CLS': io.cls(); return;
      case 'PLOT': { const a = this.args(2); io.plot(a[0], a[1], a[2] == null ? 15 : a[2]); return; }
      case 'LINE': { const a = this.args(4); let [x0, y0, x1, y1] = a.map(Math.round); const c = a[4] == null ? 15 : a[4]; const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy, n = 0;
        while (n++ < 400) { io.plot(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = e * 2; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } } return; }
      case 'BOX': { const a = this.args(4); for (let y = 0; y < Math.min(96, a[3]); y++) for (let x = 0; x < Math.min(128, a[2]); x++) io.plot(a[0] + x, a[1] + y, a[4] == null ? 15 : a[4]); return; }
      case 'SOUND': { const a = this.args(2); io.sound(a[0], a[1]); this.wait = Math.max(1, Math.round(a[1])); return; }
      case 'WAIT': { this.wait = Math.max(1, Math.round(this.expr())); return; }
      case 'FOR': { const v = this.peek(); if (!v || !v.id) throw err('FOR needs a name, like FOR I = 1 TO 10'); this.pos++; this.need('='); const a = this.expr(); this.need('TO'); const b = this.expr(); let s = 1; if (this.isK('STEP')) { this.pos++; s = this.expr(); if (s === 0) throw err('STEP 0 would never finish'); }
        this.vars[v.id] = a; this.fors = this.fors.filter(f => f.id !== v.id); this.fors.push({ id: v.id, to: b, s, pc: this.pc, pos: this.pos }); return; }
      case 'NEXT': { let id = null; if (this.peek() && this.peek().id) { id = this.peek().id; this.pos++; } const f = id ? this.fors.find(f => f.id === id) : this.fors[this.fors.length - 1];
        if (!f) throw err('NEXT without FOR', 'Every NEXT needs a FOR above it.'); this.vars[f.id] += f.s;
        if (f.s > 0 ? this.vars[f.id] <= f.to + 1e-9 : this.vars[f.id] >= f.to - 1e-9) { this.pc = f.pc; this.pos = f.pos; this.T = this.lines[this.pc].toks; } else this.fors.splice(this.fors.indexOf(f), 1); return; }
      case 'IF': { const c = this.expr(); this.need('THEN'); if (!c) { this.pos = this.T.length; return; } const n = this.peek(); if (n && n.v != null) { this.pos++; this.jump(n.v); return; } return this.stmt(); }
      case 'GOTO': { const n = this.expr(); this.jump(n); return; }
      case 'GOSUB': { const n = this.expr(); if (this.subs.length > 200) throw err('GOSUB went too deep'); this.subs.push({ pc: this.pc, pos: this.pos }); this.jump(n); return; }
      case 'RETURN': { const r = this.subs.pop(); if (!r) throw err('RETURN without GOSUB'); this.pc = r.pc; this.pos = r.pos; this.T = this.lines[this.pc].toks; return; }
      case 'END': return 'end';
      default: throw err('A line cannot start with ' + t.k);
    }
  }
}

export const SAMPLES = [
  { name: 'SPIRAL', src: `10 REM SPIRAL - draws and sings
20 CLS
30 PRINT "A SPIRAL IN SIXTEEN COLOURS"
40 FOR A = 0 TO 44 STEP 0.07
50 R = A * 1.05
60 X = 64 + COS(A) * R
70 Y = 48 + SIN(A) * R * 0.95
80 C = 9 + INT(A / 3.2)
90 PLOT X, Y, C
100 PLOT X + 1, Y, C
110 N = N + 1
115 IF N = 20 THEN SOUND 220 + A * 22, 2: N = 0
120 NEXT A
130 PRINT "DONE. CHANGE LINE 50 AND RUN AGAIN."
140 END` },
  { name: 'TUNE', src: `10 REM TUNE - a scale with bars
20 CLS
30 PRINT "EIGHT NOTES, EIGHT BARS"
40 F = 262
50 FOR N = 1 TO 8
60 BOX N * 14 - 6, 90 - N * 9, 10, N * 9, N + 7
70 SOUND F, 9
80 IF N = 3 THEN F = F * 1.0595
90 IF N = 7 THEN F = F * 1.0595
100 IF N <> 3 AND N <> 7 THEN F = F * 1.1225
110 NEXT N
120 FOR N = 1 TO 3
130 SOUND 523, 4: SOUND 659, 4: SOUND 784, 4
140 NEXT N
150 SOUND 1047, 20
160 PRINT "TA-DA."` },
  { name: 'BOUNCE', src: `10 REM BOUNCE - a ball, walls, a blip
20 CLS
30 X = 20: Y = 10: DX = 1.7: DY = 1.1: T = 0
40 LINE 0, 0, 127, 0, 7: LINE 0, 95, 127, 95, 7
50 LINE 0, 0, 0, 95, 7: LINE 127, 0, 127, 95, 7
60 BOX X, Y, 4, 4, 0
70 X = X + DX: Y = Y + DY
80 IF X < 2 OR X > 122 THEN DX = -DX: SOUND 440, 1
90 IF Y < 2 OR Y > 90 THEN DY = -DY: SOUND 660, 1
100 BOX X, Y, 4, 4, 14
110 PLOT X + 2, Y + 2, 1 + INT(RND(14))
120 WAIT 1
130 T = T + 1
140 IF T < 900 THEN GOTO 60
150 PRINT "THE BALL IS TIRED."` },
];
