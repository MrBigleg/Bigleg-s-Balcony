// Modem: dials with a full handshake, then a text bulletin board (all people and places invented).
import { A } from './audio.js';
const COLS = 74, ROWS = 26;
const AREAS = [
  { name: 'General chatter', posts: [
    ['Gull (sysop)', 'New hard disk!', 'The board now runs on a 65 megabyte disk. Upload limits are\nlifted. Please keep calls under forty minutes after 9pm, the\nline is also my house phone and Mum needs it.'],
    ['Marrowfat', 'Re: rain', 'Third night of rain here. The street lamp outside makes orange\nstripes on my wall through the blind. Good coding weather.'],
    ['Tessaly', 'Printer ribbon trick', 'If your dot matrix ribbon is fading, open the cartridge and\nput ONE drop of stamp pad ink on the felt. One. I used three\nand my invoices looked like a crime.']] },
  { name: 'Shareware authors', posts: [
    ['Wren', 'Pip in the Cellar beta 0.7', 'Uploaded PIPCEL07. Two cellars so far, slimes patrol, disks to\ncollect. Registration is six pounds by post, you get the full\ngame on a 3.5 inch disk and a photocopied manual. Reports of\nbugs welcome. Yes, the hero has a lantern now.'],
    ['Okoro_R', 'Re: Pip in the Cellar beta 0.7', 'Played it for an hour instead of revising. The green things\nare unfair in cellar 2. Do not change them.'],
    ['Halloran', 'How many orders do you all get?', 'Honest numbers please. I had eleven last month and four of\nthem paid in coins taped to card. One was a button.'],
    ['Wren', 'Re: How many orders', 'Six this month so far. Padded envelopes cost more than I\nthought. I print labels on the listing paper and cut them up.']] },
  { name: 'Help! My config', posts: [
    ['Dunmore', 'Mouse eats my serial port', 'Modem on port 1, mouse on port 2, and when I move the mouse\nthe modem hangs up. Is it the interrupts?'],
    ['Gull (sysop)', 'Re: Mouse eats my serial port', 'It is always the interrupts. Move the mouse to interrupt 3\nand tape the jumper down so it stays.']] },
];
const FILES = [['PIPCEL07.PAK', '148K', 'Pip in the Cellar beta 0.7 - Bigleg'], ['HEXAGRAM.PAK', ' 92K', 'Hexagram, a tile puzzle - Bigleg'], ['TRAKTUNE.PAK', ' 31K', 'Nine four-channel tunes for trackers'],
  ['SPR16KIT.PAK', ' 54K', 'Sixteen-colour sprite sheets, free to use'], ['RIBBONS.TXT', '  3K', 'Re-inking printer ribbons, a warning'], ['BBSLIST.TXT', '  6K', 'Boards in the region, October list']];
const GAME = {
  start: ['THE WELL AT FENNICK\n\nRain. You stand by an old well with a lantern. A rope goes\ndown into the dark. A shed stands to the east.', [['Climb down the rope', 'rope'], ['Look in the shed', 'shed'], ['Go home', 'home']]],
  home: ['You go home and make tea. It goes cold while you think\nabout the well.  (The end, of a sort.)', [['Go back out', 'start']]],
  shed: ['The shed smells of creosote. On a nail hangs a brass key.\nA sack of something lumpy sits in the corner.', [['Take the key', 'key'], ['Open the sack', 'sack'], ['Back to the well', 'start']]],
  sack: ['Turnips. One of them has a face carved in it, long ago.\nYou feel watched by a turnip.', [['Take the key', 'key'], ['Back to the well', 'start']]],
  key: ['The key is cold and heavy. You pocket it.', [['Climb down the rope', 'rope2']]],
  rope: ['Halfway down, the rope ends. Below is a ledge with a door\nin the well wall. The door is locked.', [['Climb back up', 'start'], ['Knock', 'knock']]],
  knock: ['Something on the other side knocks back. Twice.\nYou climb up faster than you climbed down.', [['Catch your breath', 'start']]],
  rope2: ['Halfway down, the rope ends at a ledge with a locked door.\nThe brass key fits. Inside: a dry room, a table, and one\n3.5 inch disk labelled FOR WHOEVER COMES.', [['Take the disk', 'win'], ['Knock first, to be polite', 'polite']]],
  polite: ['You knock on the open door. A voice says: "Manners. Good."\nA slime the size of a cat nods and slides aside.', [['Take the disk', 'win']]],
  win: ['You climb out with the disk. At home it holds one file:\nYOU-WIN.TXT. It is 14 bytes long.  *** YOU WIN ***', [['Play again', 'start'], ['Back to the board', '#menu']]],
};

export function makeBBS(os, ui) {
  const { R, T, BTN, hit } = ui;
  const app = { title: 'Modem - Tarn 2400', w: COLS * 6 + 12, h: ROWS * 9 + 28, state: 'idle', buf: [], q: [], opts: [], timers: [], input: '' };
  const out = (s, c = 10) => { s.split('\n').forEach(l => app.q.push({ s: l, c })); };
  const opt = (label, fn, key) => { app.pend.push({ label, fn, key }); out(' [' + key.toUpperCase() + '] ' + label, 14); };
  const begin = () => { app.pend = []; app.q.push({ cls: 1 }); };
  const end = () => { app.q.push({ opts: app.pend }); };
  const head = t => { out('== ' + t + ' ' + '='.repeat(Math.max(0, COLS - t.length - 4)), 11); out(''); };
  function menu() { begin(); head('THE LANTERN ROOM - main menu'); out('You are caller 4,117. 2 other lines are quiet. Time left: 38 min', 7); out('');
    opt('Message areas', areas, 'm'); opt('File list', files, 'f'); opt('Door game: The Well at Fennick', () => game('start'), 'd'); opt('Goodbye (hang up)', bye, 'g'); end(); }
  function areas() { begin(); head('Message areas'); AREAS.forEach((a, i) => opt(a.name.padEnd(22) + a.posts.length + ' messages', () => post(i, 0), String(i + 1))); out(''); opt('Back', menu, 'b'); end(); }
  function post(a, i) { const ar = AREAS[a], p = ar.posts[i]; begin(); head(ar.name + '  (' + (i + 1) + ' of ' + ar.posts.length + ')'); out('From: ' + p[0], 15); out('Subj: ' + p[1], 15); out('Date: ' + (9 + a * 3 + i) + ' Oct 90  2' + (i % 4) + ':1' + a, 7); out(''); out(p[2], 10); out('');
    if (i + 1 < ar.posts.length) opt('Next message', () => post(a, i + 1), 'n'); if (i > 0) opt('Previous', () => post(a, i - 1), 'p'); opt('Back to areas', areas, 'b'); end(); }
  function files() { begin(); head('Files - press a number to download'); FILES.forEach((f, i) => opt(f[0].padEnd(13) + f[1] + '  ' + f[2], () => dl(i), String(i + 1))); out(''); opt('Back', menu, 'b'); end(); }
  function dl(i) { const f = FILES[i]; begin(); head('Sending ' + f[0]); out('Protocol: Tarnlink blocks of 1K with checksum', 7); out(''); const n = Math.max(3, parseInt(f[1]) / 6 | 0);
    for (let b = 1; b <= Math.min(n, 14); b++) out('  block ' + String(Math.round(b * parseInt(f[1]) / Math.min(n, 14))).padStart(3) + 'K  ' + '#'.repeat(b * 3) + '.'.repeat((Math.min(n, 14) - b) * 3) + '  ok', 2);
    out(''); out(f[0] + ' received and saved to drive B.', 15); out(''); opt('Back to files', files, 'b'); end(); }
  function game(k) { if (k === '#menu') return menu(); const n = GAME[k]; begin(); head('Door game'); out(n[0], 15); out(''); n[1].forEach((o, i) => opt(o[0], () => game(o[1]), String(i + 1))); out(''); opt('Leave the game', menu, 'q'); end(); }
  function bye() { begin(); out('Thanks for calling The Lantern Room. Mind the rain.', 11); out(''); out('NO CARRIER', 15); app.q.push({ fn: () => { app.state = 'idle'; os.modem.on = false; A.click(0, 0.3); } }); app.pend = []; opt('Dial again', dial, 'd'); end(); }
  const later = (t, fn) => app.timers.push({ t, fn });
  function dial() {
    if (app.state !== 'idle') return; app.state = 'dialing'; app.buf = []; app.q = []; app.opts = []; os.modem.on = true; os.modem.carrier = false;
    const num = '04960142', t0 = A.now() + 0.05;
    out('ATZ', 15); out('OK', 7); out('ATDT ' + num, 15);
    A.click(t0, 0.3); A.tone(350, t0 + 0.1, 0.9, 'sine', 0.05); A.tone(440, t0 + 0.1, 0.9, 'sine', 0.05);
    const lo = [697, 770, 852, 941], hi = [1209, 1336, 1477], kp = { 1: [0, 0], 2: [0, 1], 3: [0, 2], 4: [1, 0], 5: [1, 1], 6: [1, 2], 7: [2, 0], 8: [2, 1], 9: [2, 2], 0: [3, 1] };
    [...num].forEach((d, i) => { const [a, b] = kp[d], t = t0 + 1.1 + i * 0.11; A.tone(lo[a], t, 0.07, 'sine', 0.07); A.tone(hi[b], t, 0.07, 'sine', 0.07); });
    let t = 2.2; [0, 1].forEach(i => { A.tone(400, t0 + t + i * 1.0, 0.4, 'sine', 0.04); A.tone(450, t0 + t + i * 1.0, 0.4, 'sine', 0.04); A.tone(400, t0 + t + i * 1.0 + 0.5, 0.2, 'sine', 0.04); });
    later(2.3, () => out('RINGING', 7)); t = 4.3;
    later(t, () => { out('...answer tone', 8); os.modem.carrier = true; });
    A.click(t0 + t, 0.2); A.tone(2100, t0 + t + 0.1, 1.0, 'sine', 0.06);
    A.tone(1300, t0 + t + 1.2, 0.5, 'sine', 0.05); A.tone(2250, t0 + t + 1.4, 0.5, 'sine', 0.05); A.tone(1200, t0 + t + 1.9, 0.35, 'square', 0.02); A.tone(2400, t0 + t + 1.9, 0.35, 'square', 0.02);
    const f = A.noise(t0 + t + 2.25, 1.9, 0.09, 1800, 2.5); if (f) { f.frequency.setValueAtTime(1200, t0 + t + 2.25); f.frequency.linearRampToValueAtTime(2400, t0 + t + 3.0); f.frequency.linearRampToValueAtTime(1700, t0 + t + 4.1); }
    for (let i = 0; i < 6; i++) A.tone(600 + (i * 577) % 1500, t0 + t + 2.3 + i * 0.28, 0.2, 'sawtooth', 0.015);
    later(t + 2.3, () => out('...training', 8));
    later(t + 4.3, () => { out('CONNECT 2400', 15); out(''); app.state = 'online'; out(' _____ _            _              _                 ', 14); out('|_   _| |_  ___    | |   __ _ _ _ | |_ ___ _ _ _ _    ', 14); out('  | | | \' \\/ -_)   | |__/ _` | \' \\|  _/ -_) \'_| \' \\   ', 14); out('  |_| |_||_\\___|   |____\\__,_|_||_|\\__\\___|_| |_||_|  R O O M', 14); out(''); out('A small board in a back bedroom. Sysop: Gull. Be kind.', 7); app.q.push({ wait: 50 }); menu(); });
  }
  app.open = () => { if (app.state === 'idle' && !app.buf.length) { app.pend = []; out('TARN 2400 terminal ready.', 15); out('Phone book:  The Lantern Room BBS   2400 baud   (0496) 0142', 7); out(''); opt('Dial The Lantern Room', dial, 'd'); end(); } };
  app.close = () => { if (app.state !== 'idle') { app.state = 'idle'; os.modem.on = false; os.modem.carrier = false; app.buf = []; app.q = []; app.timers = []; app.opts = []; } else { app.buf = []; app.q = []; app.opts = []; } };
  app.bg = dt => { const m = os.modem; m.rx = Math.max(0, (m.rx || 0) - dt * 6); m.tx = Math.max(0, (m.tx || 0) - dt * 6); };
  app.tick = dt => {
    app.timers = app.timers.filter(tm => { tm.t -= dt; if (tm.t <= 0) { tm.fn(); return false; } return true; });
    if (app.hold > 0) { app.hold--; return; }
    let n = app.state === 'online' ? 7 : 3;
    while (n > 0 && app.q.length) { const it = app.q[0];
      if (it.cls) { app.buf = []; app.opts = []; app.q.shift(); continue; }
      if (it.opts) { app.opts = it.opts; app.q.shift(); continue; }
      if (it.fn) { it.fn(); app.q.shift(); continue; }
      if (it.wait) { app.hold = it.wait; app.q.shift(); return; }
      if (it.i == null) { it.i = 0; app.buf.push({ s: '', c: it.c }); if (app.buf.length > ROWS) app.buf.shift(); }
      const take = Math.min(n, it.s.length - it.i); app.buf[app.buf.length - 1].s += it.s.substr(it.i, take); it.i += take; n -= take; os.modem.rx = 1;
      if (it.i >= it.s.length) { app.q.shift(); n -= 1; } }
  };
  app.draw = () => { R(4, 4, COLS * 6 + 4, ROWS * 9 + 6, 0); app.buf.forEach((l, i) => T(l.s.slice(0, COLS), 7, 7 + i * 9, l.c));
    if ((os.t * 3 | 0) & 1) { const l = app.buf[app.buf.length - 1]; R(7 + (l ? l.s.length : 0) * 6, 7 + Math.max(0, app.buf.length - 1) * 9, 6, 8, 10); }
    const st = { idle: 'OFF LINE', dialing: 'DIALLING', online: 'ON LINE 2400' }[app.state]; T(st, 8, ROWS * 9 + 15, app.state === 'online' ? 2 : 4); T('Press the key in [ ] or click the line.', 110, ROWS * 9 + 15, 8); };
  const flush = () => { let g = 0; app.hold = 0; while (app.q.length && g++ < 5000) { const h = app.timers; app.timers = []; app.tick(0); app.hold = 0; app.timers = h; } };
  const fire = o => { os.modem.tx = 1; A.tone(1200, 0, 0.015, 'square', 0.02); o.fn(); };
  app.click = (x, y) => { const row = (y - 7) / 9 | 0; const l = app.buf[row]; if (!l) return; const m = l.s.match(/^ \[(.)\]/); if (!m) return; const o = app.opts.find(o => o.key.toUpperCase() === m[1]); if (o) fire(o); };
  app.click = ((orig) => (x, y) => { if (app.q.length && app.state !== 'dialing') flush(); orig(x, y); })(app.click);
  app.key = (e, dn) => { if (!dn || e.key.length !== 1) return false; if (app.q.length && app.state !== 'dialing') flush(); const o = app.opts.find(o => o.key === e.key.toLowerCase()); if (o && !app.q.length) { fire(o); return true; } return false; };
  return app;
}
