import * as THREE from '../lib/three.module.js';
import { partsBatch } from './gear.js';
import { sitesIn, go } from './sites.js';

// The Furniture Kit's televisionVintage.glb faces +Z. Its lower left
// front corner is the origin, and the screen is offset to the left.
function controls() {
  const {add, mesh} = partsBatch();
  const pin = (x,y,z,r,d,col) => add(new THREE.CylinderGeometry(r,r,d,20).rotateX(Math.PI/2),x,y,z,col);
  for (let j=0; j<14; j++) add(new THREE.BoxGeometry(.052,.0025,.004),.356,.043+j*.007,.001,0x42262a);
  for (const [y,r] of [[.251,.012],[.206,.021]]) {
    pin(.356,y,.003,r+.003,.009,0x3c2932);
    pin(.356,y,.01,r,.011,0xffca7b);
    add(new THREE.BoxGeometry(.002,r*.86,.0018).rotateZ(.21),.355,y+r*.45,.016,0x573936);
  }
  pin(.317,.251,.002,.0035,.006,0xff4921);
  for (const side of [-1,1]) {
    const a = new THREE.Vector3(.20+side*.01,.269,-.107);
    const b = new THREE.Vector3(.20+side*.085,.36,-.145);
    const mid = a.clone().lerp(b,.5);
    const rod = new THREE.CylinderGeometry(.00135,.002,a.distanceTo(b),8);
    rod.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize()));
    add(rod,mid.x,mid.y,mid.z,0xffdfbe);
    add(new THREE.SphereGeometry(.0034,8,6),b.x,b.y,b.z,0xffd2a7);
  }
  add(new THREE.BoxGeometry(.057,.008,.023),.20,.273,-.107,0x3c2932);
  for (const x of [.053,.357]) add(new THREE.BoxGeometry(.059,.012,.141),x,-.005,-.098,0x2e1e20);
  return mesh();
}

function screen(image) {
  const w = .231, h = .201, r = .027;
  const shape = new THREE.Shape();
  shape.moveTo(r,0); shape.lineTo(w-r,0); shape.quadraticCurveTo(w,0,w,r);
  shape.lineTo(w,h-r); shape.quadraticCurveTo(w,h,w-r,h);
  shape.lineTo(r,h); shape.quadraticCurveTo(0,h,0,h-r);
  shape.lineTo(0,r); shape.quadraticCurveTo(0,0,r,0);
  const geometry = new THREE.ShapeGeometry(shape,6);
  // Centre-crop the same still the computer and corkboard use.
  const uv = geometry.attributes.uv, ratio = w*image.height/(h*image.width);
  for (let i=0; i<uv.count; i++) {
    uv.setXY(i,.5+(uv.getX(i)/w-.5)*Math.min(1,ratio),.5+(uv.getY(i)/h-.5)*Math.min(1,1/ratio));
  }
  const map = new THREE.Texture(image);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  const display = new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map,color:0xd5cebf}));
  display.position.set(.151-w/2,.135-h/2,.001);
  return display;
}

export function addTelevision(parent, loader, posters) {
  const game = sitesIn('decks')[0];
  if (!game?.url) return null;
  const body = new THREE.Group();
  body.scale.setScalar(.75);
  body.position.set(-.029,.369,-.165);
  // The optional TV never holds up room startup or the sleeve gallery.
  loader.load('models/televisionVintage.glb', ({scene}) => {
    const colours = {metal:0xffd7b7,wood:0xd87b89,metalMedium:0xffa4ac,metalDark:0x462b38};
    scene.traverse(o => {
      if (o.isMesh) o.material = new THREE.MeshPhongMaterial({color:colours[o.material.name]});
    });
    body.add(scene,controls());
    parent.add(body);
    posters.then(() => { if (game.img) body.add(screen(game.img)); });
  },undefined,() => console.warn('The shelf TV could not load.'));
  return {body, open: () => go(game)};
}
