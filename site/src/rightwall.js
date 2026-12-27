import * as THREE from '../lib/three.module.js';
import { partsBatch } from './gear.js';

// Right wall (x = +1.58 facing -X) and back-right arcade corner.
// All artwork is drawn procedurally to CanvasTexture with zero external URLs.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function findSite(SITES, name, place = null) {
  const list = Array.isArray(SITES) ? SITES : [];
  if (place) {
    const byPlace = list.find(s => s && Array.isArray(s.places) && s.places.includes(place) && s.url);
    if (byPlace) return byPlace;
  }
  const exact = list.find(s => s && s.name === name);
  if (exact) return exact;
  const low = name.toLowerCase();
  return list.find(s => s && typeof s.name === 'string' && s.name.trim().toLowerCase() === low) || null;
}

function makeCanvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return { cv, ctx: cv.getContext('2d') };
}

function makeTexture(cv, { mip = true, wrap = THREE.ClampToEdgeWrapping } = {}) {
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = wrap;
  tex.wrapT = wrap;
  if (mip) {
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
  } else {
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
  }
  return tex;
}

function drawSpray(ctx, x, y, r, color, alpha, rand) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  const dots = Math.floor(r * 2.4);
  for (let i = 0; i < dots; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.pow(rand(), 0.72) * r;
    const sz = 1 + rand() * 3.2;
    ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, sz, sz);
  }
  ctx.restore();
}

function drawDrips(ctx, x0, x1, y, color, count, maxLen, rand) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0);
    const w = 2 + rand() * 4.5;
    const h = 14 + rand() * maxLen;
    ctx.fillRect(x, y, w, h);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h, w * 0.65, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBrickWall(ctx, w, h, base, mortar, rows, rand) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const bh = h / rows;
  const bw = w / 3.4;
  ctx.strokeStyle = mortar;
  ctx.lineWidth = 4;
  for (let r = 0; r < rows; r++) {
    const y = r * bh;
    const off = (r % 2) * (bw * 0.5);
    for (let x = -bw; x < w + bw; x += bw) {
      const shade = (rand() - 0.5) * 26;
      ctx.fillStyle = shade > 0 ? `rgba(255,245,230,${shade / 255})` : `rgba(15,10,12,${-shade / 255})`;
      ctx.fillRect(x + off + 2, y + 2, bw - 4, bh - 4);
      ctx.strokeRect(x + off, y, bw, bh);
    }
  }
  // Grime gradient at top and bottom
  const top = ctx.createLinearGradient(0, 0, 0, h * 0.28);
  top.addColorStop(0, 'rgba(12,10,14,0.45)');
  top.addColorStop(1, 'rgba(12,10,14,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, w, h * 0.28);
  const bot = ctx.createLinearGradient(0, h * 0.72, 0, h);
  bot.addColorStop(0, 'rgba(10,10,10,0)');
  bot.addColorStop(1, 'rgba(10,10,10,0.5)');
  ctx.fillStyle = bot;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
}

function drawMapPin2D(ctx, cx, cy, r, fill, inner) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.22, r * 0.72, Math.PI * 0.82, Math.PI * 0.18, false);
  ctx.quadraticCurveTo(cx + r * 0.56, cy + r * 0.45, cx, cy + r * 1.12);
  ctx.quadraticCurveTo(cx - r * 0.56, cy + r * 0.45, cx - r * 0.61, cy + r * 0.16);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.1);
  ctx.strokeStyle = '#120f14';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.22, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = inner;
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- Graffiti Canvases (512x1024)
function drawGraffitiCanvas(cv, idx) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  const rand = seeded(19900 + idx * 1337);

  if (idx === 0) {
    // Piece 1: BIGLEG Wildstyle Burner (concrete + teal/magenta/gold)
    drawBrickWall(ctx, w, h, '#2f323b', 'rgba(18,18,24,0.38)', 14, rand);
    // Aerosol halo sweeps
    const g = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.48, w * 0.72);
    g.addColorStop(0, 'rgba(20,210,185,0.68)');
    g.addColorStop(0.55, 'rgba(232,58,127,0.35)');
    g.addColorStop(1, 'rgba(15,15,24,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Wildstyle diagonal arrow ribbons
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.18);
    const slabs = [
      [-190, -280, 110, 560, '#0fa396'],
      [-85, -340, 108, 610, '#f4b92e'],
      [12, -260, 118, 530, '#e83a7f'],
      [96, -320, 96, 560, '#2ad0df'],
    ];
    for (const [sx, sy, sw, sh, col] of slabs) {
      ctx.fillStyle = '#120e16';
      ctx.beginPath();
      ctx.roundRect(sx + 10, sy + 14, sw, sh, 26);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 24);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#110e16';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(sx + 18, sy + 36);
      ctx.lineTo(sx + 18, sy + sh * 0.48);
      ctx.stroke();
    }
    // Crown accent above burner
    ctx.fillStyle = '#f8c93e';
    ctx.strokeStyle = '#110e16';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-120, -340);
    ctx.lineTo(-92, -415);
    ctx.lineTo(-30, -365);
    ctx.lineTo(10, -430);
    ctx.lineTo(52, -365);
    ctx.lineTo(116, -408);
    ctx.lineTo(132, -325);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Vertical street tag
    ctx.save();
    ctx.translate(w * 0.5, h * 0.53);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '900 118px "Permanent Marker", "Marker Felt", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 22;
    ctx.strokeStyle = '#100c14';
    ctx.strokeText('BIGLEG', 0, 0);
    const tg = ctx.createLinearGradient(-220, -40, 220, 40);
    tg.addColorStop(0, '#fff4cf');
    tg.addColorStop(0.5, '#ffe066');
    tg.addColorStop(1, '#ff5994');
    ctx.fillStyle = tg;
    ctx.fillText('BIGLEG', 0, 0);
    ctx.restore();

    drawDrips(ctx, 70, w - 70, h * 0.72, '#0fa396', 7, 130, rand);
    drawDrips(ctx, 90, w - 90, h * 0.76, '#e83a7f', 5, 95, rand);
    drawSpray(ctx, 90, 140, 75, '#f4b92e', 0.35, rand);
    drawSpray(ctx, 415, 860, 90, '#2ad0df', 0.3, rand);
  } else if (idx === 1) {
    // Piece 2: BKK · SOY Stencil Character (headphones + bucket hat!)
    drawBrickWall(ctx, w, h, '#c9b497', 'rgba(92,70,48,0.34)', 16, rand);
    // Bold geometric backing stripes
    ctx.fillStyle = '#ef6c1f';
    ctx.fillRect(0, 0, w, h * 0.44);
    ctx.fillStyle = '#2364d2';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.40);
    ctx.lineTo(w, h * 0.28);
    ctx.lineTo(w, h * 0.80);
    ctx.lineTo(0, h * 0.90);
    ctx.closePath();
    ctx.fill();

    // Halftone dots corner
    ctx.fillStyle = 'rgba(248,217,120,0.55)';
    for (let y = 30; y < 290; y += 26) {
      for (let x = 24; x < 240; x += 26) {
        const rr = Math.max(2, 9 - (x + y) * 0.014);
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Stylized silhouette head with bucket hat & headphones
    ctx.save();
    ctx.translate(w * 0.52, h * 0.50);
    // Shoulders
    ctx.fillStyle = '#16141a';
    ctx.beginPath();
    ctx.ellipse(0, 220, 195, 110, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(195, 290);
    ctx.lineTo(-195, 290);
    ctx.closePath();
    ctx.fill();
    // Collar stripe
    ctx.strokeStyle = '#f6e7c6';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-72, 145);
    ctx.lineTo(0, 210);
    ctx.lineTo(72, 145);
    ctx.stroke();

    // Head circle
    ctx.fillStyle = '#1a151c';
    ctx.beginPath();
    ctx.arc(0, 16, 110, 0, Math.PI * 2);
    ctx.fill();
    // Warm amber stencil highlight on face
    ctx.fillStyle = '#f7c552';
    ctx.beginPath();
    ctx.arc(-14, 24, 92, 0.35, Math.PI * 1.15);
    ctx.fill();
    // Retro shades
    ctx.fillStyle = '#0e0c12';
    ctx.fillRect(-86, -8, 76, 40);
    ctx.fillRect(10, -8, 76, 40);
    ctx.fillRect(-12, 4, 24, 12);
    ctx.fillStyle = '#53e5df';
    ctx.fillRect(-74, 2, 26, 8);
    ctx.fillRect(22, 2, 26, 8);

    // Headphones
    ctx.strokeStyle = '#f5ebd6';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 0, 126, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.fillStyle = '#e83a7f';
    ctx.strokeStyle = '#141016';
    ctx.lineWidth = 8;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(side * 116 - 24, -18, 48, 86, 18);
      ctx.fill();
      ctx.stroke();
    }

    // Bucket hat!
    ctx.fillStyle = '#f6eedb';
    ctx.strokeStyle = '#141016';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-105, -42);
    ctx.lineTo(-82, -142);
    ctx.lineTo(82, -142);
    ctx.lineTo(105, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef6c1f';
    ctx.fillRect(-93, -72, 186, 20);
    ctx.fillStyle = '#f6eedb';
    ctx.beginPath();
    ctx.moveTo(-158, -22);
    ctx.quadraticCurveTo(0, -68, 158, -22);
    ctx.lineTo(132, 0);
    ctx.quadraticCurveTo(0, -34, -132, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.font = 'bold 58px "Archivo Narrow", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#141016';
    ctx.fillText('BKK · SOY 90', w * 0.5 + 4, 118 + 4);
    ctx.fillStyle = '#fff5dc';
    ctx.fillText('BKK · SOY 90', w * 0.5, 118);

    ctx.font = 'bold 34px monospace';
    ctx.fillStyle = '#f9c74f';
    ctx.fillText('STREET SOUND SYSTEM', w * 0.5, h - 56);
    drawDrips(ctx, 30, w - 30, h * 0.80, '#ef6c1f', 6, 90, rand);
    drawSpray(ctx, 380, 190, 82, '#fff5dc', 0.25, rand);
  } else if (idx === 2) {
    // Piece 3: THAI WALLS Bubble Throw-Up (indigo + acid green + coral)
    ctx.fillStyle = '#161b2f';
    ctx.fillRect(0, 0, w, h);
    // Diagonal spotlight wash
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#2a1842');
    bg.addColorStop(0.5, '#132a3e');
    bg.addColorStop(1, '#101622');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Subtle plaster cracks
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      let cx = rand() * w, cy = rand() * h;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let j = 0; j < 5; j++) {
        cx += (rand() - 0.5) * 90;
        cy += rand() * 80;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Bubble clouds behind throw-up
    const bubbles = [
      [150, 240, 115], [330, 290, 130], [220, 440, 145], [350, 590, 118], [160, 680, 125], [270, 810, 108],
    ];
    for (const [bx, by, br] of bubbles) {
      ctx.fillStyle = '#ff5a36';
      ctx.beginPath();
      ctx.arc(bx + 14, by + 16, br, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const [bx, by, br] of bubbles) {
      const cg = ctx.createLinearGradient(bx, by - br, bx, by + br);
      cg.addColorStop(0, '#f4fbff');
      cg.addColorStop(0.45, '#83ea54');
      cg.addColorStop(1, '#1a9e66');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#0e0f17';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(bx, by, br * 0.72, Math.PI * 1.1, Math.PI * 1.55);
      ctx.stroke();
    }

    // Stacked bold throw-up text
    const lines = ['THAI', 'WALLS', 'MAP'];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((word, li) => {
      const ly = 330 + li * 165;
      ctx.font = '900 104px "Permanent Marker", "Marker Felt", Impact, sans-serif';
      ctx.lineWidth = 22;
      ctx.strokeStyle = '#0d0d14';
      ctx.strokeText(word, w * 0.5 + 8, ly + 8);
      ctx.fillStyle = li === 1 ? '#ffe85c' : '#ffffff';
      ctx.fillText(word, w * 0.5, ly);
    });

    // Red map-pin sticker in bottom right
    drawMapPin2D(ctx, w * 0.78, h * 0.84, 52, '#e54328', '#fff3dc');
    drawDrips(ctx, 60, w - 60, 740, '#83ea54', 8, 150, rand);
    drawSpray(ctx, 110, 140, 88, '#ff5a36', 0.3, rand);
    drawSpray(ctx, 390, 860, 70, '#ffe85c', 0.25, rand);
  } else {
    // Piece 4: RIM · 90 Graphic Rooftop Mural (ochre/teal/vermilion)
    ctx.fillStyle = '#0e6f73';
    ctx.fillRect(0, 0, w, h);
    // Warm ochre upper sunblock
    ctx.fillStyle = '#e5a93c';
    ctx.fillRect(0, 0, w, h * 0.52);
    // Vermilion sun disc
    ctx.fillStyle = '#d93829';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.30, 150, 0, Math.PI * 2);
    ctx.fill();
    // Cream horizontal cut bars across sun
    ctx.fillStyle = '#e5a93c';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(0, h * 0.31 + i * 24, w, 7 + i * 2);
    }

    // Stylized 3D city rooftop skyline silhouette
    ctx.fillStyle = '#141724';
    const towers = [
      [0, 560, 96, 464], [78, 490, 84, 534], [148, 415, 118, 609],
      [252, 470, 92, 554], [330, 525, 86, 499], [402, 455, 110, 569],
    ];
    for (const [tx, ty, tw, th] of towers) {
      ctx.fillRect(tx, ty, tw, th);
      // Warm lit windows
      ctx.fillStyle = '#f5d27a';
      for (let wy = ty + 24; wy < h - 80; wy += 34) {
        for (let wx = tx + 16; wx < tx + tw - 18; wx += 24) {
          if (rand() > 0.42) ctx.fillRect(wx, wy, 10, 16);
        }
      }
      ctx.fillStyle = '#141724';
    }

    // Layered diagonal poster stripes across bottom
    ctx.save();
    ctx.fillStyle = '#f5ebd6';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.77);
    ctx.lineTo(w, h * 0.69);
    ctx.lineTo(w, h * 0.80);
    ctx.lineTo(0, h * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d93829';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(w * 0.5, h * 0.79);
    ctx.rotate(-0.08);
    ctx.font = '900 72px "Archivo Narrow", Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#141724';
    ctx.fillText('RIM · WALL #04', 0, 0);
    ctx.restore();

    // Small stencilled corner mark + drips
    ctx.fillStyle = '#f5ebd6';
    ctx.font = 'bold 30px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('BALCONY 1990', 30, 56);
    drawMapPin2D(ctx, w * 0.5, h * 0.25, 42, '#f5ebd6', '#d93829');
    drawDrips(ctx, 40, w - 40, h * 0.51, '#d93829', 6, 120, rand);
    drawSpray(ctx, 250, 250, 120, '#f5ebd6', 0.16, rand);
  }

  // Subtle matte paper grain overlay
  ctx.save();
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 ? '#ffffff' : '#000000';
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }
  ctx.restore();
}

function drawPinPlaque(cv) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#c89b52');
  g.addColorStop(0.5, '#e8c47a');
  g.addColorStop(1, '#9c7233');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3a2810';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.fillStyle = '#21160b';
  ctx.font = 'bold 26px "Archivo Narrow", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE WALLS · BKK', w / 2, h / 2 + 1);
}

// ---------------------------------------------------------------- Whiteboard (1024x648)
function drawWhiteboard(cv) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  const rand = seeded(4242);

  // Clean porcelain-white studio board with subtle warm edge shading
  const bg = ctx.createRadialGradient(w * 0.45, h * 0.35, 80, w * 0.5, h * 0.5, w * 0.68);
  bg.addColorStop(0, '#fcfbf6');
  bg.addColorStop(0.75, '#f0eee6');
  bg.addColorStop(1, '#dcd9ce');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Faint ghosted dry-erase smudges from earlier brainstorming
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#5a6b82';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(120 + rand() * 760, 80 + rand() * 480, 70 + rand() * 110, 18 + rand() * 26, (rand() - 0.5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Subtle horizontal dot-grid guide (very faint)
  ctx.fillStyle = 'rgba(130,130,125,0.14)';
  for (let y = 40; y < h - 30; y += 44) {
    for (let x = 40; x < w - 30; x += 44) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Helper for slightly imperfect marker handwriting
  const hand = (text, x, y, font, color, rot = 0, align = 'left') => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.font = font;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  };

  // Subtle top-right studio tag
  hand('STUDIO BOARD · 01', w - 42, 38, '700 18px monospace', 'rgba(60,64,72,0.55)', 0.01, 'right');

  // 1. Header: IMPRESSIVE / USEFUL / SUSTAINABLE
  hand('IMPRESSIVE / USEFUL / SUSTAINABLE', w * 0.5, 86, '700 44px "Permanent Marker", "Marker Felt", "Comic Sans MS", sans-serif', '#181c24', -0.012, 'center');
  // Bold red marker double underline
  ctx.strokeStyle = '#c8342a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 122);
  ctx.quadraticCurveTo(w * 0.5, 114, w - 96, 120);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 132);
  ctx.quadraticCurveTo(w * 0.52, 127, w - 150, 130);
  ctx.stroke();

  // 2. Protocol row box: A2A · AP2 · UCP · OKF · ARD
  ctx.save();
  ctx.strokeStyle = '#1d56a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(72, 170, 620, 74, 16);
  ctx.stroke();
  ctx.restore();
  hand('A2A · AP2 · UCP · OKF · ARD', 382, 208, '700 38px "Caveat", "Chalkboard SE", "Comic Sans MS", sans-serif', '#14448e', -0.008, 'center');

  // Hand-drawn arrow pointing to a tiny map-pin sketch on right
  ctx.strokeStyle = '#1d56a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(706, 204);
  ctx.quadraticCurveTo(758, 188, 796, 210);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(780, 198);
  ctx.lineTo(798, 211);
  ctx.lineTo(777, 222);
  ctx.stroke();
  drawMapPin2D(ctx, 868, 208, 34, '#d94324', '#fcfbf6');
  hand('GBP', 918, 212, '700 28px "Caveat", cursive, sans-serif', '#d94324', 0.04);

  // 3. Research callout: AUTO RESEARCH — KARPATHY
  ctx.save();
  ctx.fillStyle = 'rgba(34,132,78,0.09)';
  ctx.strokeStyle = '#1f7a48';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(68, 274, 650, 72, 34);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  hand('AUTO RESEARCH — KARPATHY', 392, 311, '700 38px "Caveat", "Chalkboard SE", sans-serif', '#156238', 0.006, 'center');

  // Little loop-back arrow next to Auto Research
  ctx.strokeStyle = '#1f7a48';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(776, 308, 26, 0.4, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(792, 290);
  ctx.lineTo(803, 304);
  ctx.lineTo(784, 306);
  ctx.stroke();
  hand('loop', 834, 310, '700 26px "Caveat", cursive, sans-serif', '#156238', -0.05);

  // 4. Sync diagram: MAPS SYNC: GBP + BING + APPLE + LINE
  hand('MAPS SYNC: GBP + BING + APPLE + LINE', 80, 396, '700 37px "Caveat", "Chalkboard SE", sans-serif', '#232833', -0.006, 'left');
  // 4 small coloured connected nodes underneath
  const nodes = [
    [118, 444, '#d94324', 'GBP'],
    [288, 444, '#1d56a8', 'BING'],
    [468, 444, '#2e2f36', 'APPLE'],
    [654, 444, '#1f9d4c', 'LINE'],
  ];
  ctx.strokeStyle = '#9aa0a8';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  for (let i = 0; i < nodes.length - 1; i++) {
    ctx.beginPath();
    ctx.moveTo(nodes[i][0] + 82, nodes[i][1]);
    ctx.lineTo(nodes[i + 1][0] - 18, nodes[i + 1][1]);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const [nx, ny, col, lbl] of nodes) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(nx, ny, 9, 0, Math.PI * 2);
    ctx.fill();
    hand(lbl, nx + 18, ny + 1, '700 20px monospace', col, 0);
  }

  // 5. Big underlined tagline: NOT A DASH BUT A CONVERSATION
  hand('NOT A DASH BUT A CONVERSATION', 78, 512, '700 42px "Permanent Marker", "Marker Felt", sans-serif', '#c8342a', -0.01, 'left');
  ctx.strokeStyle = '#181c24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(78, 540);
  ctx.quadraticCurveTo(380, 548, 700, 535);
  ctx.stroke();

  // 6. Bottom studio note: CLASSIC INTROS W/ R.I.M.
  hand('★ CLASSIC INTROS W/ R.I.M.', 82, 594, '700 38px "Caveat", "Chalkboard SE", sans-serif', '#d46a14', 0.01, 'left');

  // Sticky notes tucked on lower-right corner
  const drawSticky = (x, y, s, rot, col, text1, text2) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(5, 7, s, s);
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, s, s);
    // Tape / magnet dot
    ctx.fillStyle = '#c8342a';
    ctx.beginPath();
    ctx.arc(s * 0.5, 14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#262118';
    ctx.font = '700 22px "Caveat", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text1, s * 0.5, s * 0.48);
    ctx.fillText(text2, s * 0.5, s * 0.72);
    ctx.restore();
  };
  drawSticky(802, 378, 118, 0.06, '#ffe67d', 'Rank-in-Maps', 'OKF ready!');
  drawSticky(848, 492, 114, -0.05, '#ffbfd0', 'Click board', '-> R.I.M.');

  // Magnets in top-left and bottom-left corners
  const magnets = [[34, 34, '#e04f3e'], [34, h - 34, '#2972c8'], [w - 34, h - 34, '#239954']];
  for (const [mx, my, col] of magnets) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.arc(mx + 2, my + 3, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(mx, my, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(mx - 4, my - 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle diagonal dry-erase sheen
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0.2, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.36, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.46, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
}

// ---------------------------------------------------------------- Arcade Artwork
function drawArcadeSideArt(cv, flip) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  // Dark woodgrain walnut base
  ctx.fillStyle = '#331d12';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(20,9,4,0.35)';
  ctx.lineWidth = 3;
  for (let x = 0; x < w; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.7, x, h);
    ctx.stroke();
  }

  ctx.save();
  if (flip) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  // Navy graphic inlay panel
  ctx.fillStyle = '#131d33';
  ctx.beginPath();
  ctx.moveTo(32, 48);
  ctx.lineTo(w - 32, 92);
  ctx.lineTo(w - 32, h - 72);
  ctx.lineTo(32, h - 104);
  ctx.closePath();
  ctx.fill();

  // Retro 1983 racing stripes
  const stripes = [
    ['#d93829', 0],
    ['#ef7f22', 42],
    ['#f4c443', 84],
    ['#20b8c9', 126],
  ];
  for (const [col, off] of stripes) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(32, 260 + off);
    ctx.lineTo(w - 32, 170 + off);
    ctx.lineTo(w - 32, 204 + off);
    ctx.lineTo(32, 294 + off);
    ctx.closePath();
    ctx.fill();
  }

  // Stylized sunset circle + horizon grid
  ctx.fillStyle = '#f4b93a';
  ctx.beginPath();
  ctx.arc(w * 0.52, 540, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d93829';
  ctx.beginPath();
  ctx.arc(w * 0.52, 540, 108, 0, Math.PI);
  ctx.fill();
  drawMapPin2D(ctx, w * 0.52, 515, 58, '#131d33', '#f4c443');

  // Perspective grid lines at bottom
  ctx.strokeStyle = 'rgba(42,208,223,0.45)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * 28, 670);
    ctx.lineTo(w * 0.5 + i * 110, h - 84);
    ctx.stroke();
  }
  for (let y = 690; y < h - 84; y += 34) {
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(w - 42, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#f7e5b4';
  ctx.font = 'bold 46px "Archivo Narrow", Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE ARCADE', w * 0.5, 165);
  ctx.fillStyle = '#f4c443';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('1983 · MAPS RUN', w * 0.5, 206);
  ctx.restore();
}

function drawMarquee(cv) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#141c38');
  bg.addColorStop(0.45, '#591e48');
  bg.addColorStop(0.82, '#c84b28');
  bg.addColorStop(1, '#f4b93a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Inner arcade border
  ctx.strokeStyle = '#ffd966';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.strokeStyle = '#3de0f0';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Glow halo behind title
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.46, 20, w * 0.5, h * 0.46, 210);
  glow.addColorStop(0, 'rgba(255,232,140,0.45)');
  glow.addColorStop(1, 'rgba(255,232,140,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Title: THE ARCADE · 1983
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px "Archivo Narrow", Impact, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#120d1d';
  ctx.strokeText('THE ARCADE · 1983', w * 0.5, h * 0.44);
  ctx.fillStyle = '#fff1b3';
  ctx.fillText('THE ARCADE · 1983', w * 0.5, h * 0.44);

  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#53f2ff';
  ctx.fillText('RANK-IN-MAPS  ★  SEO GAMES', w * 0.5, h * 0.76);

  // Flanking map-pin icons
  drawMapPin2D(ctx, 56, h * 0.5, 22, '#ff4d2e', '#fff1b3');
  drawMapPin2D(ctx, w - 56, h * 0.5, 22, '#ff4d2e', '#fff1b3');
}

function drawControlDeck(cv) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;
  ctx.fillStyle = '#1c202d';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#c83e2b';
  ctx.fillRect(0, 12, w, 12);
  ctx.fillStyle = '#f4b93a';
  ctx.fillRect(0, 28, w, 7);
  ctx.fillStyle = '#26bed2';
  ctx.fillRect(0, h - 18, w, 8);
  ctx.fillStyle = '#efe6cf';
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MOVE', 140, h - 32);
  ctx.fillText('ACTION / JUMP', 356, h - 32);
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = '#f4c443';
  ctx.fillText('1P     2P', 250, 56);
}

// Animated 1983 pixel-art Google Maps / Tapper cabinet attract screen
function drawArcadeScreen(cv, t) {
  const ctx = cv.getContext('2d');
  const w = cv.width, h = cv.height;

  // Deep CRT phosphor navy-black
  ctx.fillStyle = '#090d1b';
  ctx.fillRect(0, 0, w, h);

  // Top arcade score bar
  ctx.font = 'bold 20px monospace';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ff5c42';
  ctx.fillText('1UP', 26, 16);
  ctx.fillStyle = '#f8f3e3';
  const score = (4280 + Math.floor(t * 25) * 10) % 99990;
  ctx.fillText(String(score).padStart(5, '0'), 26, 38);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf4d';
  ctx.fillText('HIGH SCORE', w / 2, 16);
  ctx.fillStyle = '#53f2ff';
  ctx.fillText('19830', w / 2, 38);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ff5c42';
  ctx.fillText('CREDITS', w - 26, 16);
  ctx.fillStyle = '#f8f3e3';
  ctx.fillText('02', w - 26, 38);

  // Title banner
  ctx.textAlign = 'center';
  ctx.font = '900 34px "Archivo Narrow", Impact, sans-serif';
  ctx.fillStyle = '#f7cb4d';
  ctx.fillText('RANK-IN-MAPS', w / 2, 74);
  ctx.font = 'bold 17px monospace';
  ctx.fillStyle = '#4be5f5';
  ctx.fillText('TAPPER EDITION · 1983', w / 2, 108);

  // 3 receding pixel street / counter lanes (Google Maps meets Tapper!)
  const lanes = [166, 226, 286];
  const playerLane = Math.floor(t * 0.85) % 3;
  for (let i = 0; i < 3; i++) {
    const ly = lanes[i];
    const inset = (2 - i) * 24;
    const x0 = 36 + inset;
    const x1 = w - 42 - inset;
    // Subtle city road markings
    ctx.fillStyle = '#141d33';
    ctx.fillRect(x0, ly - 18, x1 - x0, 26);
    // Warm wood/brass bar counter top
    ctx.fillStyle = '#9c5c2e';
    ctx.fillRect(x0, ly + 8, x1 - x0, 12);
    ctx.fillStyle = '#d49a58';
    ctx.fillRect(x0, ly + 8, x1 - x0, 3);
    // Lane street dashes
    ctx.fillStyle = 'rgba(255,220,120,0.4)';
    for (let dx = x0 + 18; dx < x1 - 16; dx += 36) {
      ctx.fillRect(dx, ly - 6, 16, 4);
    }

    // Sliding glowing map pins heading right->left
    const pinProg = (t * (0.28 + i * 0.08) + i * 0.37) % 1;
    const px = x0 + 36 + pinProg * (x1 - x0 - 92);
    drawMapPin2D(ctx, px, ly - 12, 12, '#ff4d2e', '#fff2c2');

    // Sliding 5-star review orb
    const orbProg = (t * (0.42 + i * 0.06) + 0.52 + i * 0.29) % 1;
    const ox = x1 - 36 - orbProg * (x1 - x0 - 92);
    ctx.fillStyle = '#ffe052';
    ctx.beginPath();
    ctx.arc(ox, ly - 6, 7, 0, Math.PI * 2);
    ctx.fill();

    // Waiting pixel customer on left end
    ctx.fillStyle = i % 2 ? '#59d2ff' : '#ea5cb2';
    ctx.fillRect(x0 + 6, ly - 24, 14, 24);
    ctx.fillStyle = '#ffdfb8';
    ctx.fillRect(x0 + 8, ly - 34, 10, 10);

    // Player sprite dashing on the right end
    if (i === playerLane) {
      const bob = Math.sin(t * 14) > 0 ? 0 : -3;
      ctx.fillStyle = '#fff5e0';
      ctx.fillRect(x1 - 24, ly - 26 + bob, 16, 26);
      ctx.fillStyle = '#e03e2d';
      ctx.fillRect(x1 - 24, ly - 14 + bob, 16, 14);
      ctx.fillStyle = '#ffd1a1';
      ctx.fillRect(x1 - 21, ly - 37 + bob, 11, 11);
      // Tiny glowing aura
      ctx.strokeStyle = '#ffe052';
      ctx.lineWidth = 2;
      ctx.strokeRect(x1 - 28, ly - 40 + bob, 24, 42);
    }
  }

  // Flashing bottom prompt
  const blink = Math.floor(t * 2.2) % 2 === 0;
  ctx.font = 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = blink ? '#ffea6b' : '#b8761c';
  ctx.fillText('INSERT COIN · CLICK TO PLAY', w / 2, 336);

  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 2);

  // CRT corner vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.34, w / 2, h / 2, w * 0.65);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.56)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

function drawContactShadow() {
  const { cv, ctx } = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  g.addColorStop(0, 'rgba(0,0,0,0.58)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = makeTexture(cv, { mip: false });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.62).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  m.position.y = 0.004;
  return m;
}

// ---------------------------------------------------------------- Build module
export function addRightWall(scene, { go, SITES }) {
  const resolveWalls = () => findSite(SITES, 'The Walls', 'walls');
  const resolveRim = () => findSite(SITES, 'Rank-in-Maps');
  const resolveArcade = () => findSite(SITES, 'The Arcade', 'arcade');

  const { add: part, mesh: flushBatch } = partsBatch();
  const box = (x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    part(g, x, y, z, col);
  };
  const cyl = (x, y, z, rt, rb, h, col, seg = 16, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    part(g, x, y, z, col);
  };

  // Wall group sits flush on the right wall (x = 1.57) facing -X (rotation.y = -PI/2).
  // In local coords: +X -> world +Z (toward back wall/arcade), +Z -> world -X (into room).
  const wallGroup = new THREE.Group();
  wallGroup.position.set(1.57, 0, 0);
  wallGroup.rotation.y = -Math.PI / 2;
  scene.add(wallGroup);

  const wallBatch = partsBatch();
  const wBox = (x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    wallBatch.add(g, x, y, z, col);
  };
  const wCyl = (x, y, z, rt, rb, h, col, seg = 20, rx = 0, ry = 0, rz = 0) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    wallBatch.add(g, x, y, z, col);
  };
  const wSphere = (x, y, z, r, col, ws = 18, hs = 14) => {
    wallBatch.add(new THREE.SphereGeometry(r, ws, hs), x, y, z, col);
  };
  const wCone = (x, y, z, r, h, col, seg = 18, rx = 0, rz = 0) => {
    const g = new THREE.ConeGeometry(r, h, seg);
    if (rx) g.rotateX(rx);
    if (rz) g.rotateZ(rz);
    wallBatch.add(g, x, y, z, col);
  };

  // --- 1. Four vertical framed graffiti canvases (x = 1.56, z ~ -0.25, y = 0.96..1.92)
  const graffitiCanvases = [];
  const artW = 0.21, artH = 0.42;
  const frameBlack = 0x151419, matCream = 0xdad1c1;
  const framePositions = [
    [-0.37, 1.69],
    [-0.13, 1.69],
    [-0.37, 1.21],
    [-0.13, 1.21],
  ];
  framePositions.forEach(([fx, fy], i) => {
    // Backing panel & cream mat
    wBox(fx, fy, 0.008, artW + 0.036, artH + 0.036, 0.012, frameBlack);
    wBox(fx, fy, 0.015, artW + 0.018, artH + 0.018, 0.004, matCream);
    // 4 matte black frame rails
    const rw = 0.016, fd = 0.026;
    wBox(fx, fy + (artH + 0.036) / 2, fd / 2, artW + 0.052, rw, fd, frameBlack);
    wBox(fx, fy - (artH + 0.036) / 2, fd / 2, artW + 0.052, rw, fd, frameBlack);
    wBox(fx - (artW + 0.036) / 2, fy, fd / 2, rw, artH + 0.052, fd, frameBlack);
    wBox(fx + (artW + 0.036) / 2, fy, fd / 2, rw, artH + 0.052, fd, frameBlack);

    const { cv } = makeCanvas(512, 1024);
    drawGraffitiCanvas(cv, i);
    const tex = makeTexture(cv);
    graffitiCanvases.push({ cv, tex, i });
    const artMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(artW, artH),
      new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setScalar(0.38) })
    );
    artMesh.position.set(fx, fy, 0.019);
    wallGroup.add(artMesh);
  });

  // Sculpted 3D Rank-in-Maps map-pin badge mounted underneath the frames
  const badgeX = -0.25, badgeY = 0.87;
  wBox(badgeX, badgeY, 0.009, 0.16, 0.13, 0.014, 0x1d1a1f);
  wBox(badgeX, badgeY, 0.016, 0.145, 0.115, 0.004, 0x302924);
  // Pin head dome + tapered tip + ivory ring + brass collar (proud of sphere front at z=0.057)
  wSphere(badgeX, badgeY + 0.026, 0.030, 0.027, 0xd94324);
  wCone(badgeX, badgeY - 0.008, 0.030, 0.024, 0.048, 0xd94324, 18, Math.PI, 0);
  wCyl(badgeX, badgeY + 0.026, 0.057, 0.011, 0.011, 0.008, 0xf6ebd4, 18, Math.PI / 2, 0, 0);
  wCyl(badgeX, badgeY + 0.026, 0.053, 0.015, 0.015, 0.008, 0xd4a44e, 18, Math.PI / 2, 0, 0);
  // Brass plaque underneath pin
  const plaque = makeCanvas(256, 72);
  drawPinPlaque(plaque.cv);
  const plaqueTex = makeTexture(plaque.cv);
  const plaqueMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.039),
    new THREE.MeshBasicMaterial({ map: plaqueTex, color: new THREE.Color().setScalar(0.42) })
  );
  plaqueMesh.position.set(badgeX, badgeY - 0.072, 0.019);
  wallGroup.add(plaqueMesh);
  wBox(badgeX, badgeY - 0.072, 0.010, 0.15, 0.047, 0.014, 0x1a1510);

  // Invisible hit collider for graffiti frames + badge -> opens "The Walls"
  const graffitiHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 1.20, 0.07),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false, side: THREE.DoubleSide })
  );
  graffitiHit.position.set(-0.25, 1.38, 0.025);
  wallGroup.add(graffitiHit);

  // --- 2. Giant studio whiteboard (z = +0.52, y = 1.42, ~0.98m wide x 0.62m tall)
  const wbX = 0.52, wbY = 1.42, wbW = 0.98, wbH = 0.62;
  const alu = 0xc2c6ca, cornerDark = 0x2b2e35;
  wBox(wbX, wbY, 0.009, wbW + 0.01, wbH + 0.01, 0.014, 0x45494f);
  // Brushed aluminium rails
  wBox(wbX, wbY + wbH / 2 + 0.012, 0.019, wbW + 0.048, 0.024, 0.028, alu);
  wBox(wbX, wbY - wbH / 2 - 0.012, 0.019, wbW + 0.048, 0.024, 0.028, alu);
  wBox(wbX - wbW / 2 - 0.012, wbY, 0.019, 0.024, wbH + 0.048, 0.028, alu);
  wBox(wbX + wbW / 2 + 0.012, wbY, 0.019, 0.024, wbH + 0.048, 0.028, alu);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      wBox(wbX + sx * (wbW / 2 + 0.014), wbY + sy * (wbH / 2 + 0.014), 0.022, 0.030, 0.030, 0.030, cornerDark);
    }
  }
  // Full-width aluminium marker tray
  const trayY = wbY - wbH / 2 - 0.026;
  wBox(wbX, trayY, 0.044, wbW * 0.92, 0.010, 0.056, alu);
  wBox(wbX, trayY + 0.007, 0.068, wbW * 0.92, 0.016, 0.008, alu);
  // Tray end caps
  for (const sx of [-1, 1]) {
    wBox(wbX + sx * (wbW * 0.46), trayY + 0.004, 0.044, 0.012, 0.018, 0.058, cornerDark);
  }
  // 4 coloured dry-erase markers resting naturally on the tray
  const markers = [
    [-0.26, 0.042, 0.06, 0x16181f],
    [-0.08, 0.046, -0.04, 0xc8342a],
    [0.10, 0.040, 0.08, 0x1d56a8],
    [0.25, 0.045, -0.06, 0x1f7a48],
  ];
  for (const [mx, mz, rot, capCol] of markers) {
    // White marker barrel
    wCyl(wbX + mx, trayY + 0.012, mz, 0.007, 0.007, 0.095, 0xf2f0e8, 12, 0, rot, Math.PI / 2);
    // Coloured cap & end plug
    wCyl(wbX + mx + Math.cos(rot) * 0.052, trayY + 0.012, mz - Math.sin(rot) * 0.052, 0.0078, 0.0074, 0.032, capCol, 12, 0, rot, Math.PI / 2);
    wCyl(wbX + mx - Math.cos(rot) * 0.046, trayY + 0.012, mz + Math.sin(rot) * 0.046, 0.0068, 0.0068, 0.012, capCol, 12, 0, rot, Math.PI / 2);
  }
  // Felt eraser block
  wBox(wbX + 0.37, trayY + 0.016, 0.044, 0.095, 0.018, 0.034, 0x262830, 0, 0.08, 0);
  wBox(wbX + 0.37, trayY + 0.026, 0.044, 0.095, 0.006, 0.034, 0x454a54, 0, 0.08, 0);

  const wbCanvas = makeCanvas(1024, 648);
  drawWhiteboard(wbCanvas.cv);
  const wbTex = makeTexture(wbCanvas.cv);
  const wbMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(wbW, wbH),
    new THREE.MeshBasicMaterial({ map: wbTex, color: new THREE.Color().setScalar(0.32) })
  );
  wbMesh.position.set(wbX, wbY, 0.019);
  wallGroup.add(wbMesh);

  // Invisible hit collider for whiteboard -> opens "Rank-in-Maps"
  const wbHit = new THREE.Mesh(
    new THREE.BoxGeometry(wbW + 0.04, wbH + 0.08, 0.08),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false, side: THREE.DoubleSide })
  );
  wbHit.position.set(wbX, wbY - 0.01, 0.03);
  wallGroup.add(wbHit);

  wallGroup.add(wallBatch.mesh());

  // --- 3. 1983 Arcade Cabinet flush against the back wall on the right side (x = 1.24, z = 1.44, facing -Z)
  // Leaves ~9cm to right wall (x=1.58), ~19cm to backwall map pinboard (ends x=0.80), and ~16cm to whiteboard (ends z=1.01).
  const arcade = new THREE.Group();
  arcade.position.set(1.24, 0, 1.44);
  arcade.rotation.y = Math.PI;
  scene.add(arcade);

  const cabW = 0.50;
  const walnut = 0x3b2214, navy = 0x162238, trim = 0xc83e2b, blackMetal = 0x15161c, chrome = 0xc8c7c2;
  // Grounding contact shadow on bedroom floor
  arcade.add(drawContactShadow());

  // Main upright cabinet carcass (rear at z = -0.22 so back corners stay neatly inside walls)
  // Lower base & coin box
  box(0, 0.42, -0.02, cabW, 0.84, 0.40, walnut);
  // Kickplate scuff strip
  box(0, 0.045, 0.184, cabW - 0.03, 0.09, 0.014, blackMetal);
  // Back panel
  box(0, 0.84, -0.215, cabW - 0.02, 1.66, 0.018, 0x1d1410);
  // Control panel protruding shelf (flat under-carriage recessed below the angled deck)
  box(0, 0.84, 0.11, cabW, 0.09, 0.30, navy);
  box(0, 0.80, 0.18, cabW - 0.02, 0.06, 0.16, walnut);
  // Upper screen housing recessed behind the slanted CRT so it never clips the top edge
  box(0, 1.22, -0.105, cabW - 0.03, 0.58, 0.21, blackMetal);
  // Side wing cheeks framing the screen and marquee
  for (const side of [-1, 1]) {
    const sx = side * (cabW / 2 - 0.012);
    // Lower side cheek
    box(sx, 0.84, -0.01, 0.024, 1.68, 0.42, walnut);
    // Control panel side lip
    box(sx, 0.88, 0.21, 0.024, 0.14, 0.10, walnut);
    // Upper angled front bezel edge (T-molding retro trim!)
    box(sx, 0.44, 0.198, 0.026, 0.86, 0.018, trim);
    box(sx, 0.88, 0.264, 0.026, 0.14, 0.018, trim);
    box(sx, 1.23, 0.168, 0.026, 0.54, 0.018, trim, -0.22, 0, 0);
    box(sx, 1.57, 0.168, 0.026, 0.18, 0.018, trim, 0.12, 0, 0);

    // Side-art graphic decal panel
    const sa = makeCanvas(512, 1024);
    drawArcadeSideArt(sa.cv, side < 0);
    const saTex = makeTexture(sa.cv);
    const saMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.38, 1.54),
      new THREE.MeshBasicMaterial({ map: saTex, color: new THREE.Color().setScalar(0.36) })
    );
    saMesh.position.set(side * (cabW / 2 + 0.002), 0.84, -0.01);
    saMesh.rotation.y = side * Math.PI / 2;
    arcade.add(saMesh);
  }
  // Roof cap & marquee overhang
  box(0, 1.675, 0.0, cabW, 0.032, 0.42, walnut);
  box(0, 1.66, 0.19, cabW, 0.024, 0.06, trim);
  // Speaker grille panel beneath marquee
  box(0, 1.47, 0.135, cabW - 0.04, 0.06, 0.06, 0x16171f);
  for (let i = 0; i < 4; i++) {
    box(0, 1.455 + i * 0.011, 0.166, cabW - 0.12, 0.005, 0.008, 0x3b3e48);
  }

  // Coin door on lower front panel
  box(0, 0.44, 0.186, 0.28, 0.42, 0.018, blackMetal);
  box(0, 0.44, 0.196, 0.25, 0.39, 0.010, 0x22242c);
  // Keyed lock barrel & rivets
  cyl(0.095, 0.44, 0.205, 0.009, 0.009, 0.012, chrome, 12, Math.PI / 2, 0, 0);
  // Dual coin slots & return flaps
  const coinGlowMats = [];
  for (const sx of [-0.055, 0.055]) {
    // Chrome entry plate
    box(sx, 0.56, 0.204, 0.046, 0.068, 0.010, 0x3c3f48);
    box(sx, 0.56, 0.210, 0.008, 0.030, 0.006, 0x090a0d);
    // Glowing red translucent coin reject button
    const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 0.22, 0.12) });
    coinGlowMats.push(glowMat);
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.044, 0.012), glowMat);
    btn.position.set(sx, 0.495, 0.205);
    arcade.add(btn);
    // Coin return recessed flap
    box(sx, 0.34, 0.204, 0.052, 0.066, 0.014, 0x0f1015);
    box(sx, 0.352, 0.212, 0.044, 0.042, 0.005, 0x2d3038);
  }

  // Control panel angled surface + joystick + coloured buttons
  const deckGroup = new THREE.Group();
  deckGroup.position.set(0, 0.928, 0.148);
  deckGroup.rotation.x = 0.22;
  arcade.add(deckGroup);
  const deckArt = makeCanvas(512, 192);
  drawControlDeck(deckArt.cv);
  const deckMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(cabW - 0.05, 0.21),
    new THREE.MeshBasicMaterial({ map: makeTexture(deckArt.cv), color: new THREE.Color().setScalar(0.55) })
  );
  deckMesh.rotation.x = -Math.PI / 2;
  deckMesh.position.y = 0.002;
  deckGroup.add(deckMesh);

  // Classic red ball-top joystick (left side of control panel)
  const joyX = -0.115, joyZ = 0.012;
  const joyBat = partsBatch();
  // Solid angled navy deck slab directly under the artwork & controls
  joyBat.add(new THREE.BoxGeometry(cabW - 0.02, 0.038, 0.23), 0, -0.019, 0, navy);
  joyBat.add(new THREE.CylinderGeometry(0.022, 0.024, 0.004, 18), joyX, 0.002, joyZ, 0x111216);
  joyBat.add(new THREE.CylinderGeometry(0.0045, 0.0055, 0.054, 12), joyX, 0.028, joyZ, chrome);
  joyBat.add(new THREE.SphereGeometry(0.017, 16, 12), joyX, 0.056, joyZ, 0xe83124);
  // 4 concave arcade buttons (right side)
  const btns = [
    [0.055, 0.018, 0xf2c938],
    [0.105, -0.006, 0x35c967],
    [0.145, 0.022, 0x3488e8],
    [0.095, 0.042, 0xf2642a],
  ];
  for (const [bx, bz, bcol] of btns) {
    joyBat.add(new THREE.CylinderGeometry(0.016, 0.018, 0.008, 16), bx, 0.004, bz, 0x14151a);
    joyBat.add(new THREE.CylinderGeometry(0.0125, 0.0135, 0.011, 16), bx, 0.008, bz, bcol);
  }
  // 2 small white 1P / 2P start buttons near top centre
  joyBat.add(new THREE.CylinderGeometry(0.009, 0.010, 0.010, 14), -0.026, 0.005, -0.052, 0xf0ead6);
  joyBat.add(new THREE.CylinderGeometry(0.009, 0.010, 0.010, 14), 0.026, 0.005, -0.052, 0xf0ead6);
  deckGroup.add(joyBat.mesh());

  // Slanted CRT bezel & animated glowing attract screen
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 1.22, 0.095);
  screenGroup.rotation.x = -0.22;
  arcade.add(screenGroup);
  // Bezel surround
  box(0, 1.22, 0.090, cabW - 0.05, 0.42, 0.022, 0x111218, -0.22, 0, 0);
  const crtCanvas = makeCanvas(512, 384);
  drawArcadeScreen(crtCanvas.cv, 9);
  const crtTex = makeTexture(crtCanvas.cv, { mip: false });
  const crtMat = new THREE.MeshBasicMaterial({ map: crtTex, color: new THREE.Color().setScalar(0.88) });
  const crtMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.285), crtMat);
  crtMesh.position.set(0, 0, 0.018);
  screenGroup.add(crtMesh);

  // Glowing backlit marquee box
  const marqueeCanvas = makeCanvas(512, 160);
  drawMarquee(marqueeCanvas.cv);
  const marqueeTex = makeTexture(marqueeCanvas.cv);
  const marqueeMat = new THREE.MeshBasicMaterial({ map: marqueeTex, color: new THREE.Color().setScalar(0.86) });
  const marqueeMesh = new THREE.Mesh(new THREE.PlaneGeometry(cabW - 0.05, 0.145), marqueeMat);
  marqueeMesh.position.set(0, 1.575, 0.165);
  marqueeMesh.rotation.x = 0.12;
  arcade.add(marqueeMesh);

  // Invisible hit collider hugging the whole arcade cabinet -> opens "The Arcade"
  const arcadeHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 1.72, 0.56),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false, side: THREE.DoubleSide })
  );
  arcadeHit.position.set(0, 0.86, 0.04);
  arcade.add(arcadeHit);

  arcade.add(flushBatch());

  // --- Local warm & CRT lights (low distance + decay=2 so they stay on the right wall/arcade)
  const wallLight = new THREE.PointLight(0xffcfa0, 1.05, 2.7, 2);
  wallLight.position.set(0.65, 1.82, 0.25);
  scene.add(wallLight);

  const crtLight = new THREE.PointLight(0x52d0ff, 0.28, 1.5, 2);
  crtLight.position.set(1.24, 1.24, 0.98);
  scene.add(crtLight);

  const marqueeLight = new THREE.PointLight(0xff8a3d, 0.22, 1.4, 2);
  marqueeLight.position.set(1.24, 1.68, 1.06);
  scene.add(marqueeLight);

  const coinLight = new THREE.PointLight(0xff2b14, 0.08, 0.7, 2);
  coinLight.position.set(1.24, 0.45, 1.08);
  scene.add(coinLight);

  // Redraw crisp typography once bundled local fonts finish loading
  if (document.fonts && document.fonts.load) {
    Promise.all([
      '700 44px "Permanent Marker"',
      '700 38px Caveat',
      '900 44px "Archivo Narrow"',
    ].map(f => document.fonts.load(f))).then(() => {
      graffitiCanvases.forEach(({ cv, tex, i }) => { drawGraffitiCanvas(cv, i); tex.needsUpdate = true; });
      drawPinPlaque(plaque.cv); plaqueTex.needsUpdate = true;
      drawWhiteboard(wbCanvas.cv); wbTex.needsUpdate = true;
      drawMarquee(marqueeCanvas.cv); marqueeTex.needsUpdate = true;
      drawArcadeScreen(crtCanvas.cv, lastDrawT >= 0 ? lastDrawT : 9); crtTex.needsUpdate = true;
    }).catch(() => {});
  }

  // --- Interaction table & update loop (resolves SITES dynamically so live deploys hook in automatically)
  const hitEntries = [
    {
      mesh: graffitiHit,
      tip: () => resolveWalls()?.url ? 'Open The Walls · Thailand street art' : 'The Walls · street art directory',
      run: () => { const s = resolveWalls(); if (go && s) go(s); },
    },
    {
      mesh: wbHit,
      tip: () => resolveRim()?.url ? 'Open Rank-in-Maps · Studio whiteboard' : 'Rank-in-Maps',
      run: () => { const s = resolveRim(); if (go && s) go(s); },
    },
    {
      mesh: arcadeHit,
      tip: () => {
        const s = resolveArcade();
        if (!s?.url) return 'The Arcade · 1983';
        return /github\.com/i.test(s.url) ? 'Open The Arcade · repo on GitHub' : 'Play The Arcade · 1983 Google Maps games';
      },
      run: () => { const s = resolveArcade(); if (go && s) go(s); },
    },
  ];
  let lastDrawT = -1;

  return {
    views: {
      walls: { pos: new THREE.Vector3(-0.08, 1.36, 0.25), tgt: new THREE.Vector3(1.56, 1.36, 0.25), fov: 52 },
      arcade: { pos: new THREE.Vector3(0.76, 1.22, -0.22), tgt: new THREE.Vector3(1.24, 1.08, 1.38), fov: 56 },
    },
    hotspots: [
      {
        name: 'walls',
        view: 'walls',
        pos: [1.56, -0.25, 1.42],
        r: 0.48,
        tip: 'The right wall · Graffiti & Whiteboard',
        caption: 'Street art frames and the studio whiteboard. Click the frames for The Walls or the board for Rank-in-Maps.',
        siteNames: ['The Walls', 'Rank-in-Maps'],
      },
      {
        name: 'arcade',
        view: 'arcade',
        pos: [1.24, -1.44, 1.18],
        r: 0.38,
        tip: 'The 1983 Arcade Cabinet',
        caption: 'Small 1983 games about getting found on Google Maps. Click the cabinet to visit or play The Arcade.',
        siteNames: ['The Arcade'],
      },
    ],
    hitTest(ray, mode, view) {
      if (mode !== 'close') return null;
      const allowed = view === 'walls' ? [graffitiHit, wbHit] : view === 'arcade' ? [arcadeHit] : null;
      if (!allowed) return null;
      const hit = ray.intersectObjects(allowed, false)[0];
      if (!hit) return null;
      const entry = hitEntries.find(e => e.mesh === hit.object);
      return entry ? { tip: entry.tip(), run: entry.run } : null;
    },
    update(t) {
      const tt = Number.isFinite(t) ? t : 0;
      if (lastDrawT < 0 || Math.abs(tt - lastDrawT) >= 1 / 12) {
        lastDrawT = tt;
        drawArcadeScreen(crtCanvas.cv, tt);
        crtTex.needsUpdate = true;
      }
      // Subtle 1983 fluorescent marquee hum and glowing CRT pulse
      const mPulse = 0.84 + 0.05 * Math.sin(tt * 1.9) + 0.015 * Math.sin(tt * 7.3);
      marqueeMat.color.setScalar(mPulse);
      marqueeLight.intensity = 0.20 + 0.03 * Math.sin(tt * 1.9);

      const cPulse = 0.85 + 0.07 * Math.sin(tt * 3.7) + 0.025 * Math.sin(tt * 11.3);
      crtMat.color.setScalar(cPulse);
      crtLight.intensity = 0.26 + 0.05 * Math.sin(tt * 3.7) + 0.02 * Math.sin(tt * 11.3);

      const rPulse = 0.85 + 0.18 * Math.sin(tt * 2.8);
      for (const m of coinGlowMats) m.color.setRGB(1.4 * rPulse, 0.22 * rPulse, 0.12 * rPulse);
      coinLight.intensity = 0.07 + 0.02 * rPulse;
    },
  };
}
