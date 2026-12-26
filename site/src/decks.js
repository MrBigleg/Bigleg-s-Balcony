import * as THREE from '../lib/three.module.js';
import { mergeGeometries } from '../lib/addons/utils/BufferGeometryUtils.js';
import { makeSleeves } from './sleeves.js';

// The console runs along the left wall, with local +Z facing the chair.
// Bake the small static parts into one mesh to keep the draw count low on phones.
export function addDecks(scene) {
  const console = new THREE.Group();
  console.position.set(-1.20, 0.73, -0.7);
  console.rotation.y = Math.PI / 2;
  scene.add(console);
  const parts = [];
  const black = 0x15141a, slate = 0x37383f, metal = 0xb8b4ab, amber = 0xff8724;
  function part(geo, x, y, z, tint) {
    geo.translate(x, y, z);
    const colour = new THREE.Color(tint);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) colour.toArray(colors, i);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(geo);
  }
  const box = (x,y,z,w,h,d,c) => part(new THREE.BoxGeometry(w,h,d),x,y,z,c);
  const drum = (x,y,z,r,h,c,n = 24) => part(new THREE.CylinderGeometry(r,r,h,n),x,y,z,c);

  // Oak top and shadowed cubbies over the room's old packing boxes.
  box(0,-0.022,0,1.25,0.044,0.55,0x774b30);
  box(0,-0.052,0,1.22,0.018,0.53,0x472616);
  for (const x of [-0.59,0.59]) box(x,-0.39,0,0.038,0.68,0.50,0x65402a);
  box(0,-0.155,0,1.16,0.2,0.43,0x302119);
  box(0,-0.266,0,1.19,0.024,0.49,0x70432a);
  for (let i = 0; i < 65; i++) {
    box(0.53 - i * .012,-.158,.216,.011,.19,.008,[0x542928,0x15121b,0x907763,0x192339,0x442d27][i * 13 % 5]);
  }

  // A radial glint, groove bands, strobe dots and a centre label on each platter.
  function vinyl(label) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 512;
    const c = cv.getContext('2d');
    const shine = c.createConicGradient(0.5,256,256);
    for (let i = 0; i <= 8; i++) shine.addColorStop(i / 8, i % 4 === 1 ? '#777483' : '#14131b');
    c.fillStyle = shine; c.fillRect(0,0,512,512);
    for (let r = 87; r < 252; r += 3) {
      c.strokeStyle = r % 36 === 15 ? '#111019' : '#13121c70';
      c.beginPath(); c.arc(256,256,r,0,7); c.stroke();
    }
    c.fillStyle = label; c.beginPath(); c.arc(256,256,80,0,7); c.fill();
    c.fillStyle = '#18141b'; c.font = '900 italic 30px Arial'; c.textAlign = 'center';
    c.fillText('BIGLEG',256,231); c.font = 'bold 15px monospace'; c.fillText('12"   33 rpm',256,300);
    return cv;
  }
  function picture(geo, image, x, y, z, angle, light) {
    const map = new THREE.CanvasTexture(image);
    map.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: new THREE.Color().setScalar(light) }));
    mesh.position.set(x,y,z); mesh.rotation.x = angle;
    console.add(mesh);
    return mesh;
  }

  for (const x of [-0.358,0.358]) {
    box(x,.022,.051,.448,.042,.342,black);
    box(x,.058,.051,.452,.033,.346,slate);
    box(x,.044,.225,.45,.004,.002,0x716e68);
    const cx = x - .043;
    drum(cx,.085,.05,.166,.021,metal,80);
    drum(cx,.091,.05,.167,.008,black,80);
    for (let i = 0; i < 84; i++) {
      const t = i * Math.PI / 42;
      drum(cx + .165 * Math.sin(t),.09,.05 + .165 * Math.cos(t),.002,.005,metal,6);
    }
    drum(cx,.099,.05,.158,.008,black,80);
    picture(new THREE.CircleGeometry(.153,80),vinyl(x < 0 ? '#ff8136' : '#30d1c6'),cx,.104,.05,-Math.PI/2,.46);
    drum(cx,.109,.05,.004,.014,metal);
    // Power, start, speed switches and pitch fader.
    drum(x-.197,.09,.144,.017,.03,black);
    drum(x-.197,.106,.144,.015,.003,0xf52f12);
    box(x-.192,.081,.19,.039,.012,.03,metal);
    for (const dx of [-.145,-.12]) box(x+dx,.078,.2,.022,.007,.011,metal);
    box(x+.199,.076,.116,.024,.003,.149,metal);
    box(x+.199,.078,.116,.004,.002,.14,black);
    box(x+.199,.085,.128,.032,.012,.012,black);
    box(x+.199,.092,.128,.03,.002,.002,metal);

    // Gimbal, counterweight, curved tonearm and headshell.
    drum(x+.158,.082,-.056,.056,.014,black);
    drum(x+.158,.1,-.056,.034,.024,metal);
    drum(x+.158,.119,-.056,.021,.027,slate);
    drum(x+.169,.133,-.092,.014,.025,black);
    const path = new THREE.CatmullRomCurve3([[.169,-.092],[.158,-.056],[.137,.039],[.136,.097],[.093,.142]].map(([dx,z]) => new THREE.Vector3(x+dx,.132,z)));
    part(new THREE.TubeGeometry(path,18,.005,8,false),0,0,0,metal);
    part(new THREE.BoxGeometry(.02,.017,.046).rotateY(-.76),x+.087,.123,.151,black);
    box(x+.074,.11,.164,.015,.012,.012,amber);
  }
  // Two-channel mixer.
  box(0,.04,.05,.233,.079,.35,black);
  for (const side of [-1,1]) {
    const x = side * .068;
    for (let i = 0; i < 4; i++) {
      drum(x,.095,i*.046-.09,.015,.028,slate);
      box(x,.11,i*.046-.096,.003,.002,.011,metal);
    }
    for (let i = 0; i < 12; i++) box(side*.009,.081,.04-i*.01,.012,.003,.006,i<8?0x53d585:amber);
    box(x,.08,.113,.007,.002,.092,metal);
    box(x,.092,.11+side*.02,.044,.022,.017,slate);
  }
  box(0,.08,.19,.139,.002,.006,metal);
  box(.02,.09,.19,.024,.02,.046,slate);

  const { covers, open } = makeSleeves();
  const faces = covers.map((cover, i) => {
    const x = (i - 1) * .356;
    part(new THREE.BoxGeometry(.322,.322,.009).rotateX(-.1),x,.161,-.156,0x79543e);
    return picture(new THREE.PlaneGeometry(.319,.319),cover,x,.162,-.150,-.1,.17);
  });
  const wood = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshPhongMaterial({ vertexColors:true, specular:0x161412, shininess:22 }));
  console.add(wood);
  // Framed 7-inch on the wall between the blinds and the books.
  const frame = new THREE.Group();
  frame.position.set(-1.20,1.46,-1.575);
  scene.add(frame);
  const border = new THREE.Mesh(new THREE.BoxGeometry(.39,.49,.025), new THREE.MeshBasicMaterial({color:0x211913}));
  frame.add(border);
  function mount(geometry, colour, y, z, map = null) {
    const mesh = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:colour,map}));
    mesh.position.set(0,y,z); frame.add(mesh);
  }
  mount(new THREE.PlaneGeometry(.363,.462),0x716053,0,.014);
  const disc = new THREE.CanvasTexture(vinyl('#f5e6be'));
  disc.colorSpace = THREE.SRGBColorSpace;
  mount(new THREE.CircleGeometry(.148,64),0x8b8070,.045,.016,disc);
  mount(new THREE.PlaneGeometry(.184,.048),0x362720,-.155,.016);
  mount(new THREE.PlaneGeometry(.127,.005),0xb68349,-.15,.017);
  mount(new THREE.PlaneGeometry(.085,.003),0x946d40,-.164,.017);
  // Only the new Phong geometry uses these lights. The rest of the room has baked lighting.
  const key = new THREE.DirectionalLight(0xffd4a1,1.05);
  key.position.set(2,3,2);
  scene.add(key,new THREE.HemisphereLight(0xffeddd,0x77554e,.33));
  return ray => {
    const hit = ray.intersectObjects(faces, false)[0];
    return hit ? () => open(faces.indexOf(hit.object)) : null;
  };
}
