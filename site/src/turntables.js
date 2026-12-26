import * as THREE from '../lib/three.module.js';

// Original 1210-style deck. Panel markings and strobe rows share two small
// textures across the pair. Only the two records need different labels.
function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d'));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function panel(c) {
  // One drawing unit per millimetre, with the origin in the middle of the plinth.
  c.scale(2, 2);
  c.translate(226, 173);
  c.fillStyle = '#34353b';
  c.fillRect(-226,-173,452,346);
  c.fillStyle = '#16171b';
  c.beginPath(); c.arc(-43,0,170,0,Math.PI*2); c.fill();
  c.fillStyle = '#cbc9bf';
  c.font = 'bold 13px Arial'; c.fillText('Technics',-216,-153);
  c.font = 'bold 5px Arial';
  c.fillText('DIRECT DRIVE TURNTABLE SYSTEM',-216,-144);
  c.fillText('SL-1210MK2',-216,-137);
  c.fillText('START • STOP',-212,166);
  c.fillText('33',-148,163); c.fillText('45',-122,163);
  c.fillText('PITCH ADJ.',179,-15);
  c.fillText('QUARTZ',186,159);
  c.fillStyle = '#abaeb1'; c.fillRect(186,-7,28,158);
  c.fillStyle = '#25242a'; c.fillRect(198,0,4,144);
  for (let n = -8; n <= 8; n++) {
    const y = 72 + 8*n;
    c.fillRect(188,y,n%2 ? 4 : 7,1);
    if (n%2 === 0) c.fillText(n > 0 ? '+' + n : n,205,y+2);
  }
  c.fillStyle = '#ded8c9';
  for (let n=0; n<4; n++) c.fillRect(-213,52+n*4,11+n*2,1);
  for (const x of [-218,218]) for (const y of [-165,165]) {
    c.fillStyle = '#121115'; c.beginPath(); c.arc(x,y,2.4,0,7); c.fill();
    c.fillStyle = '#757575'; c.fillRect(x-1.5,y-.35,3,.7);
  }
}

function strobe(c) {
  c.fillStyle = '#121219'; c.fillRect(0,0,1024,32);
  for (const [j,count] of [108,112,116,120].entries()) {
    for (let i=0;i<count;i++) {
      c.fillStyle = j===2 ? '#fff8eb' : '#ccc4b8';
      c.beginPath(); c.arc((i+.5)*1024/count,4+j*8,j===2 ? 3.5 : 2.5,0,7); c.fill();
    }
  }
}

export function addTurntables(group, part, picture, vinyl) {
  const black = 0x141419, grey = 0x37383e, steel = 0xbcbec3, chrome = 0xe4ded6;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(.452,.346).rotateX(-Math.PI/2),
    new THREE.MeshPhongMaterial({map:paint(904,692,panel),shininess:22,specular:0x16161b}));
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(.164,.167,.015,80,1,true),
    new THREE.MeshPhongMaterial({map:paint(1024,32,strobe),shininess:40}));

  for (const x of [-.358,.358]) {
    const box = (dx,y,z,w,h,d,c) => part(new THREE.BoxGeometry(w,h,d),x+dx,y,z,c);
    const drum = (dx,y,z,r,h,c,n=24) => part(new THREE.CylinderGeometry(r,r,h,n),x+dx,y,z,c);
    const trim = (dx,y,z,r,thick,c) => part(new THREE.TorusGeometry(r,thick,6,48).rotateX(Math.PI/2),x+dx,y,z,c);
    for (const dx of [-.18,.18]) for (const z of [-.069,.17]) drum(dx,.011,z,.027,.022,black);
    box(0,.035,.05,.448,.038,.342,black);
    box(0,.05,.05,.45,.002,.344,0x747579);
    box(0,.066,.05,.452,.029,.346,grey);
    const face = top.clone(); face.position.set(x,.0807,.05); group.add(face);

    const cx = -.043;
    drum(cx,.086,.05,.168,.01,black,80);
    const ring = rim.clone(); ring.position.set(x+cx,.095,.05); group.add(ring);
    trim(cx,.087,.05,.167,.0015,steel);
    trim(cx,.102,.05,.163,.002,chrome);
    drum(cx,.105,.05,.16,.006,black,80);
    picture(new THREE.CircleGeometry(.153,80),vinyl(x < 0 ? '#ff8136' : '#30d1c6'),x+cx,.109,.05,-Math.PI/2,.48);
    drum(cx,.112,.05,.004,.016,chrome,12);

    // Strobe housing and power dial, speed buttons and pop-up stylus light.
    drum(-.197,.091,.137,.017,.021,black);
    drum(-.197,.101,.137,.017,.005,0xfa290c);
    drum(-.197,.109,.137,.014,.013,grey);
    box(-.197,.116,.14,.002,.001,.007,chrome);
    box(-.193,.085,.191,.039,.008,.03,steel);
    for (const dx of [-.145,-.119]) {
      box(dx,.084,.197,.023,.007,.012,chrome);
      box(dx,.088,.195,.008,.001,.002,dx===-.145?0xff3e12:black);
    }
    box(.075,.083,.201,.044,.005,.017,steel);
    drum(.084,.096,.201,.007,.025,chrome,14);
    box(.078,.10,.2,.004,.006,.006,0xffb340);
    const pitch = x < 0 ? .121 : .14;
    box(.2,.089,pitch,.032,.016,.012,black);
    box(.2,.098,pitch,.031,.001,.002,chrome);
    drum(.177,.082,.122,.003,.002,0x56ef86,10);

    // Base collar, bearings and the pivot through the vertical gimbal.
    drum(.16,.085,-.057,.055,.009,black,40);
    trim(.16,.091,-.057,.046,.002,steel);
    drum(.16,.099,-.057,.034,.022,grey);
    drum(.16,.113,-.057,.03,.007,steel);
    drum(.193,.106,-.024,.01,.019,black);
    part(new THREE.TorusGeometry(.022,.0045,8,24).rotateY(-.24),x+.16,.135,-.057,steel);
    part(new THREE.CylinderGeometry(.009,.009,.059,16).rotateZ(Math.PI/2).rotateY(-.24),x+.16,.135,-.057,grey);
    part(new THREE.CylinderGeometry(.017,.017,.029,24).rotateX(Math.PI/2).rotateY(-.24),x+.171,.135,-.103,steel);
    part(new THREE.CylinderGeometry(.0175,.0175,.006,24).rotateX(Math.PI/2).rotateY(-.24),x+.168,.135,-.091,black);
    const curve = new THREE.CatmullRomCurve3([
      [.172,.135,-.106],[.16,.135,-.057],[.131,.133,.048],
      [.13,.13,.10],[.119,.128,.128],[.089,.126,.152]
    ].map(([dx,y,z])=>new THREE.Vector3(x+dx,y,z)));
    part(new THREE.TubeGeometry(curve,22,.005,8,false),0,0,0,chrome);
    drum(.153,.108,.022,.005,.053,black,12);
    box(.153,.134,.022,.017,.005,.009,steel);
    part(new THREE.BoxGeometry(.018,.013,.038).rotateY(-.91),x+.08,.125,.159,black);
    part(new THREE.BoxGeometry(.012,.009,.021).rotateY(-.91),x+.075,.115,.163,0x4198dd);
    box(.087,.133,.171,.022,.002,.003,steel);
  }
}
