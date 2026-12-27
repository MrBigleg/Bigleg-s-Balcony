import * as THREE from '../lib/three.module.js';
import { addFan, partsBatch } from './gear.js';

// Back wall sits at Three z ≈ 1.68 facing -Z toward the chair.
// Local groups placed on the wall rotate Y by Math.PI so local +Z points into the room (-Z)
// and canvas textures read left-to-right when viewed from the chair.

function canvasTex(w, h, draw, srgb = true) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, cv, ctx };
}

function makeWoodTex(base = '#7a4d2f', grain = '#4a2915', light = '#94623d') {
  return canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const wave = Math.sin(y * 0.14) * 0.5 + Math.sin(y * 0.043 + 1.2) * 0.5;
      const n = Math.sin(y * 1.7 + wave * 4) * 0.5 + 0.5;
      c.fillStyle = n > 0.62 ? light : grain;
      c.globalAlpha = n > 0.62 ? 0.12 : 0.09 + 0.08 * Math.abs(wave);
      c.fillRect(0, y, w, 1.5);
    }
    c.globalAlpha = 0.06;
    c.strokeStyle = grain;
    for (let i = 0; i < 36; i++) {
      const py = (i * 29) % h;
      c.beginPath();
      c.moveTo(0, py);
      for (let x = 0; x <= w; x += 32) {
        c.lineTo(x, py + Math.sin(x * 0.015 + i) * 3.5);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }).tex;
}

function findSite(SITES, predicate) {
  return SITES.find(predicate) || null;
}

// ---------------------------------------------------------------- credenza
function buildCredenza(root, woodTex, darkWoodTex) {
  const { add, mesh } = partsBatch();
  const box = (x, y, z, w, h, d, c) => add(new THREE.BoxGeometry(w, h, d), x, y, z, c);
  const leg = (x, z) => {
    add(new THREE.CylinderGeometry(0.019, 0.011, 0.15, 14), x, 0.085, z, 0x4d2e1b);
    add(new THREE.CylinderGeometry(0.012, 0.011, 0.028, 14), x, 0.014, z, 0xc9a45c);
  };

  // Tapered mid-century legs with brass ferrules.
  for (const x of [-0.46, 0.46]) for (const z of [-0.17, 0.16]) leg(x, z);

  // Carcass & shadowed interior cubbies.
  box(0, 0.168, 0, 1.02, 0.024, 0.42, 0x5c3721);
  box(0, 0.44, -0.02, 0.99, 0.52, 0.37, 0x261810);
  box(0, 0.44, 0.02, 0.022, 0.51, 0.39, 0x55331e);
  box(-0.495, 0.44, 0, 0.03, 0.52, 0.42, 0x6b4128);
  box(0.495, 0.44, 0, 0.03, 0.52, 0.42, 0x6b4128);
  box(0, 0.43, 0.01, 0.97, 0.02, 0.39, 0x5a3721);

  // Vintage record sleeves & boxed reel tapes tucked inside the open cubby bays.
  const spines = [0x8c3a2c, 0x27405c, 0xc99c52, 0x3b4d3e, 0x6e4754, 0xb8b09c, 0x3d3538, 0x9b5a2f];
  for (let i = 0; i < 18; i++) {
    const sx = -0.45 + i * 0.019;
    box(sx, 0.56, 0.06, 0.014, 0.24, 0.25, spines[(i * 3) % spines.length]);
  }
  for (let i = 0; i < 12; i++) {
    const sx = 0.06 + i * 0.026;
    box(sx, 0.295, 0.07, 0.021, 0.23, 0.23, spines[(i * 5 + 1) % spines.length]);
  }
  // Stacked horizontal 10.5" reel boxes on the lower-left shelf.
  for (let i = 0; i < 3; i++) {
    box(-0.25, 0.20 + i * 0.031, 0.09, 0.27, 0.026, 0.26, [0x9e3528, 0xc9ad6c, 0x294b63][i]);
  }

  // Front brass sliding track trim & recessed pulls.
  box(0, 0.184, 0.195, 0.97, 0.008, 0.012, 0x8f713e);
  box(0, 0.696, 0.195, 0.97, 0.008, 0.012, 0x8f713e);

  root.add(mesh());

  // Oak wood-grain top slab (top surface at y = 0.74).
  const topMat = new THREE.MeshPhongMaterial({ map: woodTex, specular: 0x38281c, shininess: 30 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.038, 0.47), topMat);
  top.position.set(0, 0.721, 0.01);
  root.add(top);

  // Two sliding slatted oak doors (left slightly closed, right partially open).
  const doorMat = new THREE.MeshPhongMaterial({ map: darkWoodTex, specular: 0x2b1d14, shininess: 22 });
  const leftDoor = new THREE.Group();
  leftDoor.position.set(-0.24, 0.44, 0.192);
  const ldPanel = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.505, 0.018), doorMat);
  leftDoor.add(ldPanel);
  const slatBatch = partsBatch();
  for (let i = -9; i <= 9; i++) {
    slatBatch.add(new THREE.BoxGeometry(0.007, 0.48, 0.006), i * 0.024, 0, 0.011, 0x4b2c19);
  }
  slatBatch.add(new THREE.BoxGeometry(0.018, 0.08, 0.012), 0.19, 0, 0.012, 0xc7a058);
  leftDoor.add(slatBatch.mesh());
  root.add(leftDoor);

  const rightDoor = new THREE.Group();
  rightDoor.position.set(0.31, 0.44, 0.175);
  const rdPanel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.505, 0.018), doorMat);
  rightDoor.add(rdPanel);
  const rSlat = partsBatch();
  for (let i = -6; i <= 6; i++) {
    rSlat.add(new THREE.BoxGeometry(0.007, 0.48, 0.006), i * 0.025, 0, 0.011, 0x4b2c19);
  }
  rSlat.add(new THREE.BoxGeometry(0.018, 0.08, 0.012), -0.13, 0, 0.012, 0xc7a058);
  rightDoor.add(rSlat.mesh());
  root.add(rightDoor);

  // Decorative stack of 10.5" vintage tape boxes beside the deck (world -X side => local +X).
  const boxes = partsBatch();
  const boxData = [
    [0.42, 0.755, 0.0, 0.08, 0xbf4729],
    [0.42, 0.785, -0.01, -0.06, 0x2c5674],
    [0.42, 0.815, 0.005, 0.03, 0xd4b26f],
  ];
  for (const [bx, by, bz, ry, col] of boxData) {
    boxes.add(new THREE.BoxGeometry(0.19, 0.028, 0.19).rotateY(ry), bx, by, bz, col);
    boxes.add(new THREE.BoxGeometry(0.194, 0.008, 0.194).rotateY(ry), bx, by, bz, 0xe8ddc2);
  }
  root.add(boxes.mesh());
}

// ---------------------------------------------------------------- slotted 10.5" reel
function makeSlottedReel(radius, tapeRadius) {
  const grp = new THREE.Group();
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0, Math.PI * 2, false);

  // Center NAB hub hole.
  const hubHole = new THREE.Path();
  hubHole.absarc(0, 0, 0.036, 0, Math.PI * 2, true);
  shape.holes.push(hubHole);

  // Three signature rounded trapezoidal reel cutouts.
  for (let i = 0; i < 3; i++) {
    const a0 = i * (Math.PI * 2 / 3) + 0.16;
    const a1 = a0 + (Math.PI * 2 / 3) - 0.32;
    const rIn = 0.052;
    const rOut = radius - 0.019;
    const hole = new THREE.Path();
    hole.absarc(0, 0, rIn, a0, a1, false);
    hole.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    hole.absarc(0, 0, rOut, a1, a0, true);
    hole.closePath();
    shape.holes.push(hole);
  }

  const flangeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0022,
    bevelEnabled: true,
    bevelThickness: 0.0007,
    bevelSize: 0.0007,
    bevelSegments: 2,
    curveSegments: 32,
  });
  const silverMat = new THREE.MeshPhongMaterial({
    color: 0xc8c7c1,
    specular: 0x6f675c,
    shininess: 30,
  });

  const frontFlange = new THREE.Mesh(flangeGeo, silverMat);
  frontFlange.position.z = 0.008;
  grp.add(frontFlange);

  const backFlange = new THREE.Mesh(flangeGeo, new THREE.MeshPhongMaterial({
    color: 0x9b9b98,
    specular: 0x998c7a,
    shininess: 50,
  }));
  backFlange.position.z = -0.010;
  grp.add(backFlange);

  // Magnetic tape pancake wound between the two flanges.
  const tapeMat = new THREE.MeshPhongMaterial({
    color: 0x261a16,
    specular: 0x5c4238,
    shininess: 48,
  });
  const tape = new THREE.Mesh(
    new THREE.CylinderGeometry(tapeRadius, tapeRadius, 0.014, 48).rotateX(Math.PI / 2),
    tapeMat
  );
  grp.add(tape);

  // Outer silver rim accent & 3-prong NAB hub lock cap.
  const hubBatch = partsBatch();
  hubBatch.add(new THREE.CylinderGeometry(0.036, 0.036, 0.022, 24).rotateX(Math.PI / 2), 0, 0, 0, 0x212126);
  hubBatch.add(new THREE.CylinderGeometry(0.024, 0.028, 0.028, 24).rotateX(Math.PI / 2), 0, 0, 0.004, 0xcac6be);
  hubBatch.add(new THREE.CylinderGeometry(0.008, 0.008, 0.038, 12).rotateX(Math.PI / 2), 0, 0, 0.007, 0xdedbd2);
  for (let i = 0; i < 3; i++) {
    const a = i * (Math.PI * 2 / 3);
    hubBatch.add(
      new THREE.BoxGeometry(0.006, 0.024, 0.007).rotateZ(a).translate(Math.sin(-a) * 0.02, Math.cos(a) * 0.02, 0.017),
      0, 0, 0, 0x16161a
    );
  }
  grp.add(hubBatch.mesh());
  return grp;
}

// ---------------------------------------------------------------- bucket hat
function makeBucketHat(bodyColor, bandColor, stitchColor) {
  const grp = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.000, 0.072),
    new THREE.Vector2(0.034, 0.070),
    new THREE.Vector2(0.056, 0.064),
    new THREE.Vector2(0.063, 0.048),
    new THREE.Vector2(0.067, 0.018),
    new THREE.Vector2(0.071, 0.012),
    new THREE.Vector2(0.098, -0.012),
    new THREE.Vector2(0.112, -0.020),
    new THREE.Vector2(0.109, -0.023),
    new THREE.Vector2(0.072, 0.006),
    new THREE.Vector2(0.063, 0.008),
  ];
  const mat = new THREE.MeshPhongMaterial({
    color: bodyColor,
    specular: 0x1c1a18,
    shininess: 12,
    side: THREE.DoubleSide,
  });
  const hat = new THREE.Mesh(new THREE.LatheGeometry(profile, 32), mat);
  hat.scale.set(1.06, 1.0, 0.94);
  grp.add(hat);

  const bandBatch = partsBatch();
  bandBatch.add(
    new THREE.CylinderGeometry(0.069, 0.071, 0.016, 28, 1, true).scale(1.06, 1, 0.94),
    0, 0.022, 0, bandColor
  );
  bandBatch.add(
    new THREE.TorusGeometry(0.092, 0.0018, 6, 28).rotateX(Math.PI / 2).scale(1.06, 1, 0.94),
    0, -0.007, 0, stitchColor
  );
  bandBatch.add(
    new THREE.TorusGeometry(0.104, 0.0015, 6, 28).rotateX(Math.PI / 2).scale(1.06, 1, 0.94),
    0, -0.015, 0, stitchColor
  );
  grp.add(bandBatch.mesh());
  return grp;
}

// ---------------------------------------------------------------- SONY TC-755
function buildReelToReel(parent) {
  const deck = new THREE.Group();
  // Sits on credenza top (y = 0.74), local +0.04 => world x = -0.62 to balance desk fan & tape boxes.
  deck.position.set(0.04, 0.74, 0.0);
  parent.add(deck);

  // Faceplate brushed-aluminium CanvasTexture mapped precisely to faceplate bounds:
  // x: [-0.239, +0.239] -> [0, 1024], y: [0.038, 0.512] -> [768, 0].
  const faceTex = canvasTex(1024, 768, (c, w, h) => {
    const px = x => ((x + 0.239) / 0.478) * w;
    const py = y => ((0.512 - y) / 0.474) * h;

    const grad = c.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c8c7c1');
    grad.addColorStop(0.5, '#bab9b2');
    grad.addColorStop(1, '#a9a8a1');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // Fine horizontal brushed metal grain.
    for (let y = 0; y < h; y += 2) {
      c.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(20,20,24,0.045)';
      c.fillRect(0, y, w, 1);
    }

    // Subtle dark recessed panel bezel lines.
    c.strokeStyle = '#333338';
    c.lineWidth = 4;
    c.strokeRect(20, 20, w - 40, h - 40);

    // Top control markings.
    c.fillStyle = '#1b1b20';
    c.font = 'bold 17px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText('SOLID STATE  ·  3-HEAD  ·  3-MOTOR  ·  DUAL CAPSTAN', w / 2, py(0.494));

    // Tape counter window tucked cleanly between the reels above the VU meters.
    const cx = px(0), cy = py(0.276);
    c.fillStyle = '#101014';
    c.fillRect(cx - 42, cy - 14, 84, 28);
    c.fillStyle = '#ece6d4';
    c.font = 'bold 19px monospace';
    c.fillText('0428', cx, cy + 7);
    c.fillStyle = '#242428';
    c.font = 'bold 10px Arial, sans-serif';
    c.fillText('COUNTER', cx, cy - 20);

    // Lower deck transport & control legends aligned directly to 3D buttons/switches/knobs.
    c.fillStyle = '#202026';
    c.font = 'bold 13px monospace';
    const labels = [['REW', -0.18], ['STOP', -0.144], ['PLAY', -0.108], ['FF', -0.072], ['PAUSE', -0.036]];
    for (const [txt, lx] of labels) c.fillText(txt, px(lx), py(0.095));
    c.font = 'bold 11px Arial, sans-serif';
    c.fillText('POWER', px(-0.185), py(0.052));
    c.fillText('REC', px(-0.145), py(0.052));
    c.fillText('SPEED', px(-0.105), py(0.052));
    c.fillText('EQ', px(-0.065), py(0.052));
    c.fillText('MON', px(-0.025), py(0.052));
    c.fillText('PHONES', px(0.016), py(0.052));
    c.fillText('INPUT L / R', px(0.088), py(0.103));
    c.fillText('OUTPUT L / R', px(0.191), py(0.103));

    // Rotary scale ticks accurately centered around each 3D knob.
    for (const kx of [0.062, 0.115, 0.168, 0.214]) {
      const kpx = px(kx), kpy = py(0.072);
      c.strokeStyle = '#2b2b30';
      c.lineWidth = 2.4;
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.78 + (i / 10) * Math.PI * 1.44;
        const r0 = 32, r1 = i % 5 === 0 ? 41 : 37;
        c.beginPath();
        c.moveTo(kpx + Math.cos(a) * r0, kpy + Math.sin(a) * r0);
        c.lineTo(kpx + Math.cos(a) * r1, kpy + Math.sin(a) * r1);
        c.stroke();
      }
    }
  }).tex;

  // Black head cover texture ("SONY TC-755").
  const coverTex = canvasTex(1024, 280, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#222228');
    g.addColorStop(0.5, '#121216');
    g.addColorStop(1, '#1b1b20');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);

    // Silver horizontal trim pinstripes.
    c.fillStyle = '#b9b8b2';
    c.fillRect(28, 30, w - 56, 5);
    c.fillRect(28, h - 35, w - 56, 5);

    // SONY serif wordmark.
    c.fillStyle = '#e8e5dc';
    c.font = 'bold 84px Georgia, serif';
    c.textAlign = 'left';
    c.fillText('SONY', 68, 152);

    // TC-755 model designation.
    c.fillStyle = '#f0ebe0';
    c.font = 'bold 58px Arial, sans-serif';
    c.textAlign = 'right';
    c.fillText('TC-755', w - 72, 146);

    c.fillStyle = '#c49b57';
    c.font = 'bold 21px Arial, sans-serif';
    c.textAlign = 'right';
    c.fillText('STEREO TAPE DECK  ·  10.5" REEL', w - 74, 198);

    c.fillStyle = '#9b9a94';
    c.font = 'bold 19px monospace';
    c.textAlign = 'left';
    c.fillText('F&F HEAD  ·  AUTO REVERSE', 72, 198);
  }).tex;

  // Dual amber backlit VU meter CanvasTexture.
  const vuTex = canvasTex(320, 180, (c, w, h) => {
    const bg = c.createRadialGradient(w / 2, h * 0.65, 16, w / 2, h * 0.5, w * 0.68);
    bg.addColorStop(0, '#ffe49e');
    bg.addColorStop(0.55, '#f2ab3c');
    bg.addColorStop(1, '#9b5812');
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Arc scale.
    const cx = w / 2, cy = h + 28, r = 148;
    c.strokeStyle = '#24180c';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(cx, cy, r, Math.PI * 1.24, Math.PI * 1.60);
    c.stroke();

    c.strokeStyle = '#c4241a';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(cx, cy, r + 3, Math.PI * 1.60, Math.PI * 1.76);
    c.stroke();

    const marks = [
      ['-20', 1.25], ['-10', 1.35], ['-7', 1.42], ['-5', 1.48],
      ['-3', 1.54], ['0', 1.60], ['+3', 1.69], ['+5', 1.75],
    ];
    c.font = 'bold 17px Arial, sans-serif';
    c.textAlign = 'center';
    for (const [label, frac] of marks) {
      const a = Math.PI * frac;
      c.fillStyle = label.startsWith('+') ? '#b51d14' : '#24180c';
      c.fillText(label, cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22));
      c.strokeStyle = c.fillStyle;
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      c.lineTo(cx + Math.cos(a) * (r + 9), cy + Math.sin(a) * (r + 9));
      c.stroke();
    }

    c.fillStyle = '#2b1b0e';
    c.font = 'bold 34px Arial, sans-serif';
    c.fillText('VU', w / 2, h - 22);
  }).tex;

  // Batched chassis, feet, walnut cheeks, switches, knobs, tape guides, magnetic tape path.
  const { add, mesh } = partsBatch();
  const box = (x, y, z, w, h, d, c) => add(new THREE.BoxGeometry(w, h, d), x, y, z, c);
  const cyl = (x, y, z, r, h, c, n = 18) => add(new THREE.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2), x, y, z, c);

  // Rubber feet.
  for (const x of [-0.21, 0.21]) for (const z of [-0.08, 0.08]) {
    add(new THREE.CylinderGeometry(0.022, 0.026, 0.016, 16), x, 0.008, z, 0x16161a);
  }

  // Main walnut wood cabinet wrapping sides & back.
  box(0, 0.275, -0.015, 0.52, 0.515, 0.22, 0x4b2a17);
  // Side cheeks slightly proud.
  for (const s of [-1, 1]) {
    box(s * 0.258, 0.275, 0.005, 0.022, 0.52, 0.245, 0x5c341d);
  }
  box(0, 0.532, 0.005, 0.538, 0.022, 0.245, 0x613820);
  // Rear metallic vent panel.
  box(0, 0.26, -0.128, 0.45, 0.40, 0.006, 0x26262c);

  // Chrome bezel edge around faceplate.
  box(0, 0.275, 0.098, 0.494, 0.492, 0.016, 0x2a2a30);

  // VU meter dark recessed window frame (center upper-lower bridge).
  box(-0.056, 0.232, 0.111, 0.098, 0.056, 0.012, 0x16161a);
  box(0.056, 0.232, 0.111, 0.098, 0.056, 0.012, 0x16161a);

  // Transport keys (left lower deck).
  const keyCols = [0xc9c8c2, 0x2a2a30, 0x3a9b5e, 0xc9c8c2, 0xc9c8c2];
  for (let i = 0; i < 5; i++) {
    box(-0.18 + i * 0.036, 0.118, 0.114, 0.026, 0.032, 0.018, keyCols[i]);
  }
  // Tiny power & record LEDs.
  cyl(-0.185, 0.068, 0.112, 0.005, 0.01, 0xffaa30, 12);
  cyl(-0.145, 0.068, 0.112, 0.005, 0.01, 0xe82c24, 12);

  // Chrome toggle switches.
  for (const sx of [-0.105, -0.065, -0.025]) {
    cyl(sx, 0.072, 0.112, 0.007, 0.008, 0xd0cec6, 12);
    add(new THREE.CylinderGeometry(0.0025, 0.0035, 0.022, 10).rotateX(Math.PI / 2 - 0.35), sx, 0.076, 0.123, 0xe2dfd8);
  }

  // Dual-concentric rotary level knobs (right lower deck).
  for (const kx of [0.062, 0.115, 0.168, 0.214]) {
    cyl(kx, 0.072, 0.114, 0.017, 0.016, 0xc9c6be, 20);
    cyl(kx, 0.072, 0.125, 0.012, 0.016, 0x222228, 18);
    box(kx, 0.079, 0.134, 0.0025, 0.009, 0.003, 0xeeeae0);
  }

  // Headphone jack & tape guide rollers flanking the head cover.
  cyl(0.016, 0.072, 0.111, 0.007, 0.01, 0x16161a, 14);
  cyl(0.016, 0.072, 0.113, 0.0045, 0.01, 0xd2cfc6, 14);

  for (const s of [-1, 1]) {
    // Chrome tension arm posts & pinch rollers.
    cyl(s * 0.205, 0.215, 0.122, 0.013, 0.032, 0xd4d2cc, 18);
    cyl(s * 0.162, 0.168, 0.122, 0.011, 0.028, 0xd4d2cc, 16);
    cyl(s * 0.118, 0.158, 0.122, 0.014, 0.028, 0x1e1e24, 18);
    cyl(s * 0.118, 0.158, 0.129, 0.006, 0.022, 0xd4d2cc, 14);
  }

  // Magnetic tape ribbon threading from left reel -> tension rollers -> heads -> right reel.
  const tapePts = [
    new THREE.Vector3(-0.145, 0.305, 0.126),
    new THREE.Vector3(-0.214, 0.215, 0.126),
    new THREE.Vector3(-0.168, 0.162, 0.126),
    new THREE.Vector3(0.0, 0.154, 0.126),
    new THREE.Vector3(0.168, 0.162, 0.126),
    new THREE.Vector3(0.214, 0.215, 0.126),
    new THREE.Vector3(0.145, 0.305, 0.126),
  ];
  const tapeCurve = new THREE.CatmullRomCurve3(tapePts, false, 'catmullrom', 0.15);
  add(new THREE.TubeGeometry(tapeCurve, 32, 0.0022, 6, false), 0, 0, 0, 0x261a14);

  deck.add(mesh());

  // Brushed silver faceplate plane (satin finish so warm light never blows out).
  const faceMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.478, 0.474),
    new THREE.MeshPhongMaterial({ map: faceTex, specular: 0x3f3a33, shininess: 16 })
  );
  faceMesh.position.set(0, 0.275, 0.107);
  deck.add(faceMesh);

  // Black SONY TC-755 head cover plate.
  const coverBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.245, 0.068, 0.028),
    new THREE.MeshPhongMaterial({ map: coverTex, specular: 0x45454a, shininess: 26 })
  );
  coverBox.position.set(0, 0.158, 0.123);
  deck.add(coverBox);

  // Dual backlit amber VU meters + animated needles.
  const vuMat = new THREE.MeshPhongMaterial({
    map: vuTex,
    emissive: new THREE.Color(0xff9d2e),
    emissiveMap: vuTex,
    emissiveIntensity: 0.52,
    specular: 0x665848,
    shininess: 35,
  });
  const needles = [];
  for (const s of [-1, 1]) {
    const meter = new THREE.Mesh(new THREE.PlaneGeometry(0.088, 0.047), vuMat);
    meter.position.set(s * 0.056, 0.232, 0.118);
    deck.add(meter);

    const pivot = new THREE.Group();
    pivot.position.set(s * 0.056, 0.207, 0.120);
    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.0016, 0.042, 0.0012),
      new THREE.MeshBasicMaterial({ color: 0x1a1008 })
    );
    needle.position.y = 0.021;
    pivot.add(needle);
    deck.add(pivot);
    needles.push(pivot);
  }

  // Two large 10.5" slotted metallic reels (radius 0.132m).
  const reelL = makeSlottedReel(0.132, 0.112);
  reelL.position.set(-0.145, 0.412, 0.127);
  deck.add(reelL);

  const reelR = makeSlottedReel(0.132, 0.086);
  reelR.position.set(0.145, 0.412, 0.127);
  deck.add(reelR);

  // Two bucket hats perched playfully on top of the reels (stationary while reels spin).
  // Screen-left in world is local -X (since deck is rotated PI around Y).
  const hatBlack = makeBucketHat(0x1f2026, 0x353740, 0x4b4e5a);
  hatBlack.position.set(-0.155, 0.552, 0.128);
  hatBlack.rotation.set(0.08, 0.32, 0.18);
  deck.add(hatBlack);

  const hatCream = makeBucketHat(0xe6dcc5, 0xc3a87e, 0xd4c8ae);
  hatCream.position.set(0.150, 0.554, 0.124);
  hatCream.rotation.set(0.06, -0.45, -0.15);
  deck.add(hatCream);

  // Hit proxy covering the whole deck + reels + hats.
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.64, 0.30),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 0.32, 0.04);
  deck.add(hitMesh);

  return { reelL, reelR, vuMat, needles, hitMesh };
}

// ---------------------------------------------------------------- framed abstract painting
function buildPainting(scene) {
  const grp = new THREE.Group();
  grp.position.set(-0.58, 1.515, 1.655);
  grp.rotation.y = Math.PI;
  scene.add(grp);

  const artTex = canvasTex(768, 512, (c, w, h) => {
    // Warm off-white textured canvas ground.
    c.fillStyle = '#efe5d2';
    c.fillRect(0, 0, w, h);

    // Expressive mid-century/1990 bold abstract shapes.
    const blocks = [
      ['#1e4e79', 36, 42, 260, 290, -0.04],
      ['#d65a31', 210, 74, 240, 230, 0.06],
      ['#e8a838', 410, 48, 300, 195, -0.05],
      ['#2a7f7b', 430, 215, 290, 245, 0.04],
      ['#c93f4b', 80, 275, 285, 190, 0.03],
    ];
    for (const [col, x, y, bw, bh, rot] of blocks) {
      c.save();
      c.translate(x + bw / 2, y + bh / 2);
      c.rotate(rot);
      c.fillStyle = col;
      c.globalAlpha = 0.88;
      c.fillRect(-bw / 2, -bh / 2, bw, bh);
      c.restore();
    }

    // Sweeping dynamic brushstrokes & arcs.
    c.globalAlpha = 0.92;
    c.lineCap = 'round';
    c.strokeStyle = '#f2ede0';
    c.lineWidth = 22;
    c.beginPath();
    c.arc(280, 260, 145, -0.4, 2.5);
    c.stroke();

    c.strokeStyle = '#18181d';
    c.lineWidth = 14;
    c.beginPath();
    c.moveTo(60, 420);
    c.bezierCurveTo(220, 180, 520, 390, 705, 110);
    c.stroke();

    c.strokeStyle = '#ffd166';
    c.lineWidth = 12;
    c.beginPath();
    c.arc(540, 175, 76, 0.2, Math.PI * 1.4);
    c.stroke();

    // Small paint splatters / accent dots.
    const dots = [
      [150, 130, 22, '#ffd166'], [385, 365, 28, '#18181d'],
      [620, 340, 20, '#f2ede0'], [295, 140, 16, '#2a7f7b'],
      [480, 290, 14, '#e85d38'], [120, 360, 18, '#efe5d2'],
    ];
    for (const [dx, dy, r, col] of dots) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(dx, dy, r, 0, Math.PI * 2);
      c.fill();
    }

    // Subtle canvas linen weave.
    c.globalAlpha = 0.05;
    c.fillStyle = '#2a221c';
    for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1, h);
    c.globalAlpha = 1;
  }).tex;

  // Frame + mat + canvas.
  const fb = partsBatch();
  fb.add(new THREE.BoxGeometry(0.72, 0.48, 0.028), 0, 0, 0, 0x2a1f18);
  fb.add(new THREE.BoxGeometry(0.67, 0.43, 0.008), 0, 0, 0.013, 0xebe3d2);
  grp.add(fb.mesh());

  const canvasMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.38),
    new THREE.MeshPhongMaterial({ map: artTex, specular: 0x1a1816, shininess: 14 })
  );
  canvasMesh.position.z = 0.0185;
  grp.add(canvasMesh);

  return canvasMesh;
}

// ---------------------------------------------------------------- high collector shelf
function buildCollectorShelf(scene, woodTex) {
  const shelf = new THREE.Group();
  shelf.position.set(-0.58, 1.92, 1.54);
  shelf.rotation.y = Math.PI;
  scene.add(shelf);

  // Oak plank (top surface at local y = 0.014).
  const plank = new THREE.Mesh(
    new THREE.BoxGeometry(0.94, 0.028, 0.24),
    new THREE.MeshPhongMaterial({ map: woodTex, specular: 0x2d2016, shininess: 24 })
  );
  shelf.add(plank);

  const { add, mesh } = partsBatch();
  const box = (x, y, z, w, h, d, c) => add(new THREE.BoxGeometry(w, h, d), x, y, z, c);
  const cyl = (x, y, z, r, h, c, n = 16) => add(new THREE.CylinderGeometry(r, r, h, n), x, y, z, c);

  // Two matte-black steel L-brackets bolted to the back wall.
  for (const bx of [-0.34, 0.34]) {
    box(bx, -0.02, 0.01, 0.024, 0.014, 0.19, 0x1c1c20);
    box(bx, -0.08, -0.11, 0.024, 0.13, 0.014, 0x1c1c20);
    add(new THREE.BoxGeometry(0.012, 0.012, 0.145).rotateX(-0.72), bx, -0.068, -0.056, 0x222228);
  }

  // 1) Brick-built white/black classic sneaker (local +X => world -X, angled slightly).
  const sn = new THREE.Group();
  sn.position.set(0.28, 0.014, 0.01);
  sn.rotation.y = -0.35;
  const sb = partsBatch();
  const sBox = (x, y, z, w, h, d, c) => sb.add(new THREE.BoxGeometry(w, h, d), x, y, z, c);
  // Chunky brick sole.
  sBox(0, 0.010, 0, 0.19, 0.020, 0.072, 0xf2f0ea);
  sBox(0.01, 0.022, 0, 0.18, 0.008, 0.068, 0x24242a);
  // White upper brick layers.
  sBox(-0.025, 0.044, 0, 0.115, 0.036, 0.064, 0xf4f2ec);
  sBox(0.055, 0.034, 0, 0.068, 0.022, 0.062, 0xf4f2ec);
  // Black side stripe & heel collar bricks.
  for (const s of [-1, 1]) {
    sBox(-0.012, 0.044, s * 0.033, 0.078, 0.013, 0.006, 0x16161a);
    sBox(-0.042, 0.055, s * 0.033, 0.024, 0.013, 0.006, 0x16161a);
  }
  sBox(-0.066, 0.064, 0, 0.036, 0.024, 0.064, 0x1c1c22);
  // Grey suede toe cap accent.
  sBox(0.086, 0.030, 0, 0.018, 0.014, 0.060, 0x8d8e94);
  // Tiny white brick lace bars + heel tongue.
  for (let i = 0; i < 3; i++) {
    sBox(0.018 + i * 0.018, 0.056 - i * 0.005, 0, 0.009, 0.007, 0.046, 0xffffff);
  }
  // LEGO-style cylindrical studs on top edges.
  for (const sx of [-0.074, -0.054]) for (const sz of [-0.016, 0.016]) {
    sb.add(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 10), sx, 0.079, sz, 0x26262c);
  }
  for (const sx of [0.056, 0.076]) for (const sz of [-0.014, 0.014]) {
    sb.add(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 10), sx, 0.047, sz, 0xf7f5ef);
  }
  sn.add(sb.mesh());
  shelf.add(sn);

  // 2) Red football mug (center).
  const mugProfile = [
    new THREE.Vector2(0.000, 0.000),
    new THREE.Vector2(0.040, 0.000),
    new THREE.Vector2(0.043, 0.010),
    new THREE.Vector2(0.043, 0.098),
    new THREE.Vector2(0.039, 0.100),
    new THREE.Vector2(0.037, 0.014),
    new THREE.Vector2(0.000, 0.014),
  ];
  const mugTex = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#b91f24';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f2ede0';
    c.fillRect(0, 14, w, 7);
    c.fillRect(0, h - 22, w, 7);
    // White football crest emblem facing front.
    const cx = w * 0.5, cy = h * 0.52;
    c.fillStyle = '#f5e9c8';
    c.beginPath();
    c.moveTo(cx, cy - 26);
    c.lineTo(cx + 22, cy - 12);
    c.lineTo(cx + 16, cy + 16);
    c.lineTo(cx, cy + 28);
    c.lineTo(cx - 16, cy + 16);
    c.lineTo(cx - 22, cy - 12);
    c.closePath();
    c.fill();
    c.fillStyle = '#b91f24';
    c.beginPath();
    c.arc(cx, cy, 11, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f5e9c8';
    c.font = 'bold 11px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText('11', cx, cy + 4);
  }).tex;
  const mug = new THREE.Mesh(
    new THREE.LatheGeometry(mugProfile, 28),
    new THREE.MeshPhongMaterial({ map: mugTex, specular: 0xffe4d0, shininess: 85 })
  );
  mug.position.set(0.0, 0.014, 0.01);
  mug.rotation.y = Math.PI * 0.5;
  shelf.add(mug);
  // Mug handle + dark coffee interior.
  add(new THREE.TorusGeometry(0.028, 0.0065, 8, 20, Math.PI * 1.15).rotateZ(-Math.PI * 0.57), 0.043, 0.062, 0.01, 0xb91f24);
  cyl(0, 0.088, 0.01, 0.036, 0.004, 0x26150e, 18);

  // Two tiny retro cassette tapes tucked right beside the mug.
  box(0.095, 0.024, 0.02, 0.068, 0.018, 0.104, 0x24262e);
  box(0.095, 0.026, 0.02, 0.056, 0.016, 0.005, 0xd8a84e);
  box(0.095, 0.043, 0.015, 0.068, 0.018, 0.104, 0x3b495c);

  // 3) Tiny glass terrarium jar with miniature figure inside (local -X => world +X).
  const tx = -0.27, tz = 0.01;
  cyl(tx, 0.026, tz, 0.050, 0.024, 0x38281c, 22);           // soil disc
  cyl(tx, 0.039, tz, 0.048, 0.008, 0x3f6b36, 20);           // moss floor
  // Tiny pebbles & fern tufts inside jar.
  add(new THREE.SphereGeometry(0.011, 10, 8).scale(1.2, 0.7, 1), tx - 0.024, 0.046, tz + 0.014, 0x76787e);
  add(new THREE.SphereGeometry(0.009, 10, 8).scale(1.1, 0.65, 1), tx + 0.025, 0.045, tz - 0.016, 0x616368);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.55 + 0.4;
    add(new THREE.ConeGeometry(0.009, 0.032, 7).rotateZ((i % 2 ? 1 : -1) * 0.25), tx + Math.cos(a) * 0.028, 0.056, tz + Math.sin(a) * 0.024, 0x4e8a42);
  }
  // Miniature studio figurine standing inside!
  cyl(tx - 0.005, 0.051, tz, 0.0045, 0.016, 0x264468, 10);  // left leg
  cyl(tx + 0.005, 0.051, tz, 0.0045, 0.016, 0x264468, 10);  // right leg
  cyl(tx, 0.070, tz, 0.010, 0.024, 0xdc9a36, 12);           // warm ochre tee
  add(new THREE.SphereGeometry(0.010, 12, 10), tx, 0.090, tz, 0xefc8a8); // head
  cyl(tx, 0.098, tz, 0.014, 0.005, 0x222328, 12);           // tiny dark bucket cap brim
  cyl(tx, 0.103, tz, 0.010, 0.008, 0x222328, 12);           // tiny cap crown
  // Cork stopper lid.
  cyl(tx, 0.158, tz, 0.043, 0.022, 0x9c7448, 22);
  cyl(tx, 0.145, tz, 0.053, 0.008, 0xbab4a8, 22);

  shelf.add(mesh());

  // Translucent glass jar body (separate mesh so transparency draws cleanly).
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.054, 0.132, 24),
    new THREE.MeshPhongMaterial({
      color: 0xdff2ec,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      specular: 0xffffff,
      shininess: 140,
    })
  );
  glass.position.set(tx, 0.080, tz);
  shelf.add(glass);

  // Hit proxy for the collector shelf.
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.24, 0.26),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.set(0, 0.09, 0.01);
  shelf.add(hitMesh);

  return hitMesh;
}

// ---------------------------------------------------------------- map & 3D city pinboard
function buildMapWall(scene) {
  const grp = new THREE.Group();
  grp.position.set(0.36, 1.46, 1.66);
  grp.rotation.y = Math.PI;
  scene.add(grp);

  const w = 0.88, h = 0.62;
  const { tex: mapTex } = canvasTex(1024, 720, (c, cw, ch) => {
    // Deep blueprint navy-slate background.
    const bg = c.createLinearGradient(0, 0, cw, ch);
    bg.addColorStop(0, '#0f1c2e');
    bg.addColorStop(0.55, '#132438');
    bg.addColorStop(1, '#0e1b29');
    c.fillStyle = bg;
    c.fillRect(0, 0, cw, ch);

    // Subtle technical grid.
    c.strokeStyle = 'rgba(72, 165, 200, 0.13)';
    c.lineWidth = 1;
    for (let x = 0; x <= cw; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, ch); c.stroke(); }
    for (let y = 0; y <= ch; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(cw, y); c.stroke(); }

    // Header bar.
    c.fillStyle = 'rgba(8, 16, 26, 0.82)';
    c.fillRect(0, 0, cw, 64);
    c.fillStyle = '#38d8d0';
    c.fillRect(0, 62, cw, 2);
    c.fillStyle = '#f2e8cf';
    c.font = 'bold 28px Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText('OPENCITIES  ·  THAIGUIDE  ·  BIGLEGS TOWER', cw / 2, 42);

    // Vertical divider between 3D City Grid & Thailand Route Map.
    c.strokeStyle = 'rgba(56, 216, 208, 0.35)';
    c.setLineDash([8, 8]);
    c.beginPath();
    c.moveTo(540, 82);
    c.lineTo(540, ch - 62);
    c.stroke();
    c.setLineDash([]);

    // ----- Left side: Stylized Isometric 3D City Grid -----
    c.save();
    c.translate(275, 400);
    // Perspective ground grid lines.
    c.strokeStyle = 'rgba(58, 214, 210, 0.32)';
    c.lineWidth = 1.5;
    for (let i = -7; i <= 7; i++) {
      c.beginPath();
      c.moveTo(i * 32 - 140, -140);
      c.lineTo(i * 32 + 140, 140);
      c.stroke();
      c.beginPath();
      c.moveTo(-210 + i * 24, 120 - i * 14);
      c.lineTo(210 + i * 24, -120 - i * 14);
      c.stroke();
    }
    // Glowing Harlem-style river ribbon cutting through city.
    c.strokeStyle = 'rgba(26, 122, 178, 0.72)';
    c.lineWidth = 34;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-225, 118);
    c.bezierCurveTo(-80, 42, 40, 120, 215, -45);
    c.stroke();
    c.strokeStyle = 'rgba(98, 224, 240, 0.45)';
    c.lineWidth = 3;
    c.stroke();

    // Draw isometric 3D city towers helper.
    const drawIsoTower = (tx, ty, tw, td, th, roofCol, leftCol, rightCol, glow = false) => {
      c.save();
      c.translate(tx, ty);
      // Right face.
      c.fillStyle = rightCol;
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(tw, -td); c.lineTo(tw, -td - th); c.lineTo(0, -th); c.closePath(); c.fill();
      // Left face.
      c.fillStyle = leftCol;
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(-tw, -td); c.lineTo(-tw, -td - th); c.lineTo(0, -th); c.closePath(); c.fill();
      // Roof.
      c.fillStyle = roofCol;
      c.beginPath();
      c.moveTo(0, -th); c.lineTo(tw, -td - th); c.lineTo(0, -td * 2 - th); c.lineTo(-tw, -td - th); c.closePath(); c.fill();
      // Subtle neon wireframe outline.
      c.strokeStyle = glow ? '#ffb84d' : 'rgba(110, 240, 236, 0.55)';
      c.lineWidth = glow ? 2.5 : 1.1;
      c.beginPath();
      c.moveTo(0, -th); c.lineTo(tw, -td - th); c.lineTo(0, -td * 2 - th); c.lineTo(-tw, -td - th); c.closePath();
      c.moveTo(0, 0); c.lineTo(0, -th);
      c.stroke();
      // Lit windows.
      c.fillStyle = glow ? 'rgba(255, 224, 130, 0.85)' : 'rgba(140, 240, 235, 0.35)';
      for (let wy = 14; wy < th - 10; wy += 16) {
        c.fillRect(-tw + 6, -wy - 6, tw - 12, 4);
        c.fillRect(6, -wy - 6, tw - 12, 4);
      }
      c.restore();
    };

    const blocks = [
      [-145, -25, 28, 16, 68, '#28647a', '#17384d', '#11293a'],
      [-85, -70, 32, 18, 108, '#30748a', '#1c4459', '#143040'],
      [15, -95, 26, 15, 84, '#28647a', '#183c52', '#102636'],
      [110, -55, 34, 19, 96, '#2f6e86', '#1b4156', '#122c3c'],
      [-115, 85, 30, 17, 62, '#2a6980', '#183c52', '#112938'],
      [55, 78, 36, 20, 74, '#32788e', '#1c4458', '#142f40'],
      [148, 38, 28, 16, 58, '#265c72', '#163549', '#0f2534'],
      // Hero central tower: BIGLEGS TOWER!
      [-12, 12, 38, 22, 178, '#ff9f43', '#7a338c', '#4a1d5e', true],
    ];
    for (const b of blocks) drawIsoTower(...b);
    // Tower spire.
    c.strokeStyle = '#ffd166';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(-12, -210); c.lineTo(-12, -256); c.stroke();
    c.fillStyle = '#ff6b4a';
    c.beginPath(); c.arc(-12, -258, 6, 0, Math.PI * 2); c.fill();

    // Label callout.
    c.fillStyle = '#ffd166';
    c.font = 'bold 17px monospace';
    c.textAlign = 'left';
    c.fillText('BIGLEGS TOWER', 34, -220);
    c.fillStyle = '#7ce8e4';
    c.font = 'bold 15px monospace';
    c.fillText('OPEN 3D CITY GRID', -220, -258);
    c.restore();

    // ----- Right side: Stylized Thailand Route Map -----
    c.save();
    // Stylized recognizable Thailand silhouette polygon.
    const thai = [
      [675, 118], [728, 110], [776, 138], [790, 178], [855, 200],
      [902, 232], [898, 275], [848, 298], [792, 326], [765, 360],
      [796, 396], [778, 415], [730, 382], [696, 422], [685, 476],
      [660, 514], [692, 548], [744, 578], [772, 608], [735, 622],
      [692, 594], [656, 558], [625, 512], [634, 466], [656, 414],
      [682, 355], [648, 304], [628, 240], [640, 180], [655, 140],
    ];
    c.beginPath();
    thai.forEach(([px, py], i) => (i === 0 ? c.moveTo(px, py) : c.lineTo(px, py)));
    c.closePath();
    c.fillStyle = '#1b4f5c';
    c.fill();
    c.strokeStyle = '#5ee8df';
    c.lineWidth = 3;
    c.stroke();

    // Amber dashed route connecting Thailand pins.
    const stops = [
      ['CHIANG MAI', 694, 168, '#ff6b4a', 14, -6],
      ['BANGKOK', 724, 342, '#ffd166', 16, 4],
      ['PATTAYA', 770, 388, '#4be3b5', 14, 10],
      ['KRABI', 666, 536, '#ff6b4a', -14, -4, 'right'],
      ['PHUKET', 636, 558, '#ff9f43', -12, 16, 'right'],
      ['HAT YAI', 734, 602, '#4be3b5', 14, 5],
    ];
    c.strokeStyle = '#ffb84d';
    c.lineWidth = 3.5;
    c.setLineDash([7, 6]);
    c.beginPath();
    c.moveTo(stops[0][1], stops[0][2]);
    for (let i = 1; i < stops.length; i++) c.lineTo(stops[i][1], stops[i][2]);
    c.stroke();
    c.setLineDash([]);

    c.font = 'bold 15px monospace';
    for (const [name, sx, sy, col, dx, dy, align = 'left'] of stops) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(sx, sy, 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#f5eedc';
      c.textAlign = align;
      c.fillText(name, sx + dx, sy + dy);
    }

    c.fillStyle = '#7ce8e4';
    c.font = 'bold 15px monospace';
    c.textAlign = 'left';
    c.fillText('THAILAND ROUTES', 575, 106);
    c.restore();

    // Footer bar.
    c.fillStyle = 'rgba(8, 16, 26, 0.85)';
    c.fillRect(0, ch - 52, cw, 52);
    c.fillStyle = 'rgba(242, 232, 207, 0.8)';
    c.font = 'bold 16px monospace';
    c.textAlign = 'center';
    c.fillText('13.7563° N, 100.5018° E  //  CLICK MAP TO EXPLORE OPENCITIES.DEV', cw / 2, ch - 20);
  });

  // Dark walnut frame with brass corner brackets.
  const fb = partsBatch();
  fb.add(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.026), 0, 0, 0, 0x261d17);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    fb.add(new THREE.BoxGeometry(0.055, 0.012, 0.030), sx * (w / 2 - 0.01), sy * (h / 2 + 0.016), 0.002, 0xc9a156);
    fb.add(new THREE.BoxGeometry(0.012, 0.055, 0.030), sx * (w / 2 + 0.016), sy * (h / 2 - 0.01), 0.002, 0xc9a156);
  }
  grp.add(fb.mesh());

  // Map board face with subtle emissive glow so routes stand out softly at night.
  const mapMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshPhongMaterial({
      map: mapTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: mapTex,
      emissiveIntensity: 0.42,
      specular: 0x2a3b44,
      shininess: 18,
    })
  );
  mapMesh.position.z = 0.015;
  grp.add(mapMesh);

  // Real 3D coloured push-pins & taut string lines protruding from the map!
  const pxToLocal = (px, py) => [(px / 1024 - 0.5) * w, (0.5 - py / 720) * h];
  const pins = [
    [263, 144, 0xffd166], // Biglegs Tower spire
    [694, 168, 0xff5a3c], // Chiang Mai
    [724, 342, 0xffd166], // Bangkok
    [770, 388, 0x3ee6ad], // Pattaya
    [636, 558, 0xff9f43], // Phuket
    [734, 602, 0x3ee6ad], // Hat Yai
  ];
  const pinBatch = partsBatch();
  const pinCoords = pins.map(([px, py, col]) => {
    const [lx, ly] = pxToLocal(px, py);
    pinBatch.add(new THREE.CylinderGeometry(0.0022, 0.0014, 0.018, 8).rotateX(Math.PI / 2), lx, ly, 0.021, 0xd8d6ce);
    pinBatch.add(new THREE.SphereGeometry(0.0095, 12, 10), lx, ly, 0.032, col);
    return new THREE.Vector3(lx, ly, 0.029);
  });

  // Red/amber string connections between Thailand pins and across to Biglegs Tower.
  const links = [[0, 2, 0xffb84d], [1, 2, 0xe84a3c], [2, 3, 0xe84a3c], [2, 4, 0xe84a3c], [4, 5, 0xe84a3c]];
  for (const [a, b, col] of links) {
    const mid = pinCoords[a].clone().lerp(pinCoords[b], 0.5);
    mid.y -= 0.012; // subtle natural string droop
    mid.z += 0.004;
    const curve = new THREE.QuadraticBezierCurve3(pinCoords[a], mid, pinCoords[b]);
    pinBatch.add(new THREE.TubeGeometry(curve, 14, 0.0022, 5, false), 0, 0, 0, col);
  }
  grp.add(pinBatch.mesh());

  return mapMesh;
}

// ---------------------------------------------------------------- brass balcony plaque
function buildPlaque(scene) {
  const grp = new THREE.Group();
  grp.position.set(0.50, 1.045, 1.656);
  grp.rotation.y = Math.PI;
  scene.add(grp);

  const plaqueTex = canvasTex(512, 160, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#c9a156');
    g.addColorStop(0.5, '#e2c278');
    g.addColorStop(1, '#9f7836');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);

    // Fine brushed brass grain.
    for (let y = 0; y < h; y += 2) {
      c.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(40,26,10,0.06)';
      c.fillRect(0, y, w, 1);
    }

    // Engraved double border.
    c.strokeStyle = '#38240d';
    c.lineWidth = 5;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.lineWidth = 2;
    c.strokeRect(20, 20, w - 40, h - 40);

    // Four corner screw heads.
    for (const sx of [34, w - 34]) for (const sy of [34, h - 34]) {
      c.fillStyle = '#5c3f18';
      c.beginPath(); c.arc(sx, sy, 8, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#261706';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(sx - 5, sy - 3); c.lineTo(sx + 5, sy + 3); c.stroke();
    }

    c.fillStyle = '#261706';
    c.font = 'bold 28px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('OUT TO THE BALCONY · CTB', w / 2, 78);
    c.font = 'bold 17px monospace';
    c.fillStyle = '#3f280e';
    c.fillText('CTB DIGITAL MARKETING', w / 2, 114);
  }).tex;

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(0.39, 0.125, 0.018),
    new THREE.MeshPhongMaterial({ color: 0x2a1d14, specular: 0x241911, shininess: 18 })
  );
  grp.add(back);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.105),
    new THREE.MeshPhongMaterial({ map: plaqueTex, specular: 0xffe8b4, shininess: 80 })
  );
  face.position.z = 0.010;
  grp.add(face);

  return face;
}

// ---------------------------------------------------------------- warm wall sconce & lighting
function buildSconce(scene) {
  const grp = new THREE.Group();
  grp.position.set(0.0, 1.95, 1.655);
  grp.rotation.y = Math.PI;
  scene.add(grp);

  const sb = partsBatch();
  // Brass rosette wall plate & slim curved arm.
  sb.add(new THREE.CylinderGeometry(0.056, 0.058, 0.014, 24).rotateX(Math.PI / 2), 0, 0, 0.007, 0xc9a056);
  sb.add(new THREE.CylinderGeometry(0.010, 0.010, 0.14, 12).rotateX(Math.PI / 2), 0, -0.01, 0.075, 0xb88f46);
  sb.add(new THREE.CylinderGeometry(0.022, 0.032, 0.018, 16), 0, 0.01, 0.14, 0xc9a056);
  grp.add(sb.mesh());

  // Frosted glowing amber glass shade.
  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.68),
    new THREE.MeshPhongMaterial({
      color: 0xfff0cc,
      emissive: new THREE.Color(0xffbe68),
      emissiveIntensity: 1.15,
      specular: 0xffffff,
      shininess: 30,
      side: THREE.DoubleSide,
    })
  );
  shade.position.set(0, 0.056, 0.14);
  shade.rotation.x = Math.PI;
  grp.add(shade);

  // Subtle low-radius warm PointLight at (0, 1.95, 1.35) lighting the entire back wall warmly.
  const sconceLight = new THREE.PointLight(0xffcb8c, 2.2, 4.2, 1.65);
  sconceLight.position.set(0, 1.95, 1.35);
  scene.add(sconceLight);

  // Soft low-intensity amber accent stepped back so it warms the deck without specular glare.
  const vuLight = new THREE.PointLight(0xffaa55, 0.14, 1.4, 2.0);
  vuLight.position.set(-0.62, 0.96, 0.94);
  scene.add(vuLight);

  return { sconceLight, vuLight, shade };
}

// ---------------------------------------------------------------- public export
export function addBackWall(scene, { go, SITES }) {
  const woodTex = makeWoodTex('#845434', '#4d2b16', '#9e6a44');
  const darkWoodTex = makeWoodTex('#6e4226', '#3d2111', '#885735');

  const credenza = new THREE.Group();
  credenza.position.set(-0.58, 0, 1.43);
  credenza.rotation.y = Math.PI;
  scene.add(credenza);

  buildCredenza(credenza, woodTex, darkWoodTex);
  const reel = buildReelToReel(credenza);

  // Small black desk fan from gear.js sitting beside the reel-to-reel on the credenza top.
  const fanGroup = new THREE.Group();
  fanGroup.position.set(-0.37, 0.74, 0.02);
  fanGroup.rotation.y = -0.24;
  const fanBatch = partsBatch();
  addFan(fanBatch.add);
  fanGroup.add(fanBatch.mesh());
  credenza.add(fanGroup);

  const paintingHit = buildPainting(scene);
  const shelfHit = buildCollectorShelf(scene, woodTex);
  const mapHit = buildMapWall(scene);
  const plaqueHit = buildPlaque(scene);
  const { vuLight } = buildSconce(scene);

  const siteDanceoff = findSite(SITES, s => /danceoff/i.test(s.name));
  const siteVideos = findSite(SITES, s => s.name === 'The videos');
  const siteOpenCities = findSite(SITES, s => s.name === 'OpenCities');
  const siteCTB = findSite(SITES, s => s.name === 'CTB Digital Marketing');

  const hits = [
    { obj: reel.hitMesh, views: ['reel'], tip: "Bigleg's Danceoff", run: () => go(siteDanceoff) },
    { obj: paintingHit, views: ['reel'], tip: 'The videos', run: () => go(siteVideos) },
    { obj: shelfHit, views: ['reel'], tip: 'The videos', run: () => go(siteVideos) },
    { obj: mapHit, views: ['mapwall'], tip: 'OpenCities', run: () => go(siteOpenCities) },
    { obj: plaqueHit, views: ['mapwall'], tip: 'Out to the balcony · CTB Digital Marketing', run: () => go(siteCTB) },
  ];

  const allObjs = hits.map(h => h.obj);

  return {
    views: {
      reel: { pos: new THREE.Vector3(-0.52, 1.48, -0.28), tgt: new THREE.Vector3(-0.58, 1.46, 1.46), fov: 56 },
      mapwall: { pos: new THREE.Vector3(0.32, 1.44, 0.45), tgt: new THREE.Vector3(0.36, 1.44, 1.66), fov: 48 },
    },
    hotspots: [
      {
        name: 'reel',
        view: 'reel',
        pos: [-0.58, -1.40, 1.18],
        r: 0.42,
        tip: 'The reel-to-reel & studio shelf',
        caption: 'Sony TC-755 reel-to-reel, bucket hats, and the studio shelf.',
        siteNames: ['The videos', 'The blog'],
      },
      {
        name: 'mapwall',
        view: 'mapwall',
        pos: [0.36, -1.66, 1.44],
        r: 0.42,
        tip: 'The map wall · OpenCities & Thailand',
        caption: 'Real cities in 3D and routes across Thailand. Click the map for OpenCities.',
        siteNames: ['OpenCities', 'ThaiGuide AI', 'CTB Digital Marketing'],
      },
    ],
    hitTest(ray, mode, view) {
      if (!ray) return null;
      const res = ray.intersectObjects(allObjs, false)[0];
      if (!res) return null;
      const entry = hits.find(h => h.obj === res.object);
      if (!entry) return null;
      if (mode === 'room') {
        return entry.views.includes('room') ? { tip: entry.tip, run: entry.run } : null;
      }
      if (mode === 'close' && view && !entry.views.includes(view) && view !== 'reel' && view !== 'mapwall') {
        return null;
      }
      return { tip: entry.tip, run: entry.run };
    },
    update(t, dt = 0) {
      // Smooth continuous reel-to-reel rotation (take-up reel spins slightly faster than fuller supply reel).
      const step = dt > 0 ? dt : 0;
      if (step > 0) {
        reel.reelL.rotation.z -= step * 0.48;
        reel.reelR.rotation.z -= step * 0.62;
      } else {
        reel.reelL.rotation.z = -t * 0.48;
        reel.reelR.rotation.z = -t * 0.62;
      }
      // Gentle warm amber VU meter glow pulse & subtle needle bounce.
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.9);
      reel.vuMat.emissiveIntensity = 0.48 + pulse * 0.12 + Math.sin(t * 5.3) * 0.03;
      vuLight.intensity = 0.12 + pulse * 0.04;
      reel.needles[0].rotation.z = -0.35 + Math.sin(t * 3.1) * 0.22 + Math.sin(t * 7.7) * 0.09;
      reel.needles[1].rotation.z = -0.30 + Math.sin(t * 2.7 + 1.1) * 0.25 + Math.sin(t * 6.9 + 0.5) * 0.08;
    },
  };
}
