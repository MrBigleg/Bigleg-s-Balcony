// Original screen prints, shared by the 3D sleeves and their full-size viewer.
const titles = ['Night shift', 'Crate digger', 'Tokyo in bloom'];
const ink = '#151732', paper = '#ffebbf', gold = '#ffc32d', pink = '#ff5988', teal = '#38c6bd';

function print(index) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', titles[index]);
  const c = canvas.getContext('2d');
  c.scale(1.5, 1.5);
  function rect(x, y, w, h, colour) { c.fillStyle = colour; c.fillRect(x, y, w, h); }
  function circle(x, y, r, colour) {
    c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fillStyle = colour; c.fill();
  }
  function shape(path, colour, weight = 0) {
    const p = new Path2D(path);
    c.fillStyle = colour; c.fill(p);
    if (weight) { c.lineWidth = weight; c.strokeStyle = ink; c.stroke(p); }
  }
  function text(s, x, y, font, colour) {
    c.font = font; c.fillStyle = colour; c.fillText(s, x, y);
  }
  rect(0, 0, 512, 512, paper);
  c.save();
  c.beginPath(); c.rect(12, 12, 488, 454); c.clip();
  rect(12, 12, 488, 454, [pink, gold, teal][index]);
  if (index === 0) {
    circle(315, 228, 154, gold);
    for (let y = 225; y < 390; y += 13) rect(0, y, 512, (y - 210) / 15, pink);
    for (let i = 0; i < 25; i++) {
      const h = 65 + i * 37 % 99;
      rect(i * 23, 359 - h, 25, h, '#98406c');
    }
    for (let i = 0; i < 13; i++) {
      const x = i * 42, y = [198,148,249,210,277,309,252,294,243,272,154,201,116][i];
      rect(x, y, 44, 380 - y, ink);
      rect(x + 7, y - 12, 22, 15, ink);
      rect(x + 13, y - 37, 2, 32, ink);
      for (let a = 0; a < 4; a++) for (let b = 0; b * 14 + y < 350; b++) {
        if ((a * 7 + b * 3 + i) % 5 < 2) rect(x + 5 + a * 9, y + b * 14 + 6, 5, 7, (a + i) % 2 ? gold : teal);
      }
    }
    rect(0, 365, 512, 120, ink);
    for (let i = 0; i < 95; i++) rect(i * 53 % 500, 365 + i * 7 % 98, 7 + i % 23, 2, [teal, gold, pink][i % 3]);
  } else if (index === 1) {
    for (let i = 0; i < 30; i++) {
      c.save(); c.translate(256, 310); c.rotate(i * Math.PI / 15);
      shape('M0 0 L-22 -480 L22 -480Z', '#f79725'); c.restore();
    }
    circle(250, 302, 192, ink);
    for (let r = 120; r < 190; r += 6) { c.strokeStyle = '#45465c'; c.lineWidth = 2; c.beginPath(); c.arc(250, 302, r, 0, 7); c.stroke(); }
    // Tufted ears, bib, paws and the yellow rim of the record crate.
    shape('M129 292 L113 281 L128 267 L114 255 L132 245 L119 228 L142 221 Q129 157 150 131 Q183 130 204 161 L226 145 L225 157 L264 138 L259 154 L296 148 L295 164 Q332 127 358 130 Q379 170 361 220 L384 229 L370 243 L391 262 L373 266 L391 289 L374 291 L392 317 L368 310 L379 339 L351 330 Q322 386 250 387 Q175 380 151 334 L119 346 L134 315 L109 320Z', paper, 7);
    shape('M152 193 L153 148 L190 173Z M315 173 L352 146 L349 197Z', pink);
    for (const x of [195, 310]) {
      circle(x, 250, 22, ink); circle(x - 6, 243, 7, '#fff'); circle(x + 5, 258, 3, paper);
      circle(x + (x < 250 ? -17 : 17), 290, 13, pink);
    }
    circle(235, 288, 32, '#fff9eb'); circle(269, 288, 32, '#fff9eb');
    shape('M230 298 L274 298 L272 326 Q252 362 231 326Z', pink, 6);
    shape('M214 289 Q234 307 251 288 Q265 306 288 289 Q277 320 251 301 Q227 319 214 289Z', ink);
    shape('M226 267 Q252 254 277 267 Q252 308 226 267Z', ink);
    rect(43, 362, 418, 130, ink); rect(50, 369, 404, 17, gold);
    for (let x = 64; x < 447; x += 24) for (let y = 405; y < 466; y += 22) rect(x, y, 14, 11, '#424666');
    for (const x of [145, 359]) { circle(x, 370, 34, ink); circle(x, 370, 28, paper); rect(x - 9, 378, 4, 18, ink); rect(x + 7, 378, 4, 18, ink); }
  } else {
    circle(364, 284, 160, paper);
    shape('M225 191 L170 111 L177 106 L234 187 L314 103 L320 108 L242 195Z', ink);
    rect(49, 187, 424, 254, ink); rect(43, 179, 424, 254, pink);
    rect(56, 192, 393, 222, ink); rect(383, 201, 56, 204, gold);
    for (const y of [245, 302]) { circle(411, y, 22, ink); circle(409, y - 2, 14, paper); }
    for (let y = 340; y < 399; y += 8) rect(392, y, 37, 3, ink);
    c.save();
    c.beginPath(); c.roundRect(68, 203, 303, 199, 38); c.clip();
    rect(68, 203, 303, 199, '#51509a'); circle(246, 272, 48, paper);
    shape('M60 411 L224 275 L389 411Z', ink);
    shape('M167 322 L224 275 L279 320 L238 312 L225 325 L205 310Z', paper);
    shape('M68 393 L116 273 L168 241 L186 211 L200 205 L173 255 L136 285 L85 407Z', ink);
    for (let i = 0; i < 70; i++) {
      const x = 68 + i * 43 % 300, y = 200 + i * 21 % 114;
      if (x > 165 && x < 315 && y > 229) continue;
      circle(x, y, 5 + i % 12, [pink, '#ff99ac', paper][i % 3]);
    }
    c.restore();
  }
  c.save(); c.translate(30, 96); c.rotate(-0.09);
  const heading = titles[index].toUpperCase();
  c.font = 'italic 900 65px Arial';
  c.scale(437 / c.measureText(heading).width, 1);
  c.lineWidth = 7; c.strokeStyle = ink; c.strokeText(heading, 0, 4);
  c.fillStyle = paper; c.fillText(heading, 0, 0);
  c.restore(); c.restore();
  text('BIGLEG’S BALCONY', 13, 495, '900 19px Arial', ink);
  text('12″   /   BB–00' + (index + 1), 342, 495, 'bold 16px monospace', ink);
  return canvas;
}

export function makeSleeves() {
  const covers = titles.map((_, i) => print(i));
  const get = id => document.getElementById(id);
  let current = 0;
  function show(index) {
    current = (index + covers.length) % covers.length;
    get('sleeveTitle').textContent = titles[current];
    get('count').textContent = (current + 1) + ' / ' + covers.length;
    get('cover').replaceChildren(covers[current]);
  }
  show(0);
  get('earlier').onclick = () => show(current - 1);
  get('later').onclick = () => show(current + 1);
  get('sleeves').onkeydown = e => {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  };
  return { covers, open(index) { show(index); get('sleeves').showModal(); } };
}
