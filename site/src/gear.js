import * as THREE from '../lib/three.module.js';
import { mergeGeometries } from '../lib/addons/utils/BufferGeometryUtils.js';

// Bake each group of static parts into one vertex-coloured draw call.
export function partsBatch() {
  const parts = [];
  function add(geometry, x, y, z, tint) {
    geometry.translate(x,y,z);
    const colour = new THREE.Color(tint);
    const colours = new Float32Array(geometry.attributes.position.count * 3);
    for (let i=0; i<colours.length; i+=3) colour.toArray(colours,i);
    geometry.setAttribute('color',new THREE.BufferAttribute(colours,3));
    parts.push(geometry);
  }
  function mesh() {
    return new THREE.Mesh(mergeGeometries(parts), new THREE.MeshPhongMaterial({
      vertexColors:true, specular:0x161412, shininess:22
    }));
  }
  return {add, mesh};
}

const black = 0x17181d, rubber = 0x292a31, graphite = 0x41434b, silver = 0xbab9b6;
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const drum = (r, h, n = 20) => new THREE.CylinderGeometry(r, r, h, n);
const face = (r, d) => drum(r, d).rotateX(Math.PI / 2);

// Local origin on the shelf under the centre of the fan. The grille faces +Z.
export function addFan(part) {
  part(drum(.067, .011, 32).scale(1, 1, .8), 0, .0055, -.007, black);
  part(new THREE.CylinderGeometry(.061, .067, .006, 32).scale(1, 1, .8), 0, .014, -.007, rubber);
  part(drum(.011, .115), 0, .072, -.041, black);
  part(drum(.014, .009), 0, .021, -.041, graphite);
  part(drum(.006, .003, 12), .039, .018, .009, graphite);

  // Tip the whole assembly back at the motor, including the blade sweep.
  function head(geometry, z, colour) {
    part(geometry.translate(0, 0, z).rotateX(-.14), 0, .134, 0, colour);
  }
  head(face(.028, .049), -.027, black);
  head(new THREE.CylinderGeometry(.093, .093, .036, 40, 1, true).rotateX(Math.PI / 2), 0, rubber);
  head(new THREE.TorusGeometry(.091, .004, 6, 40), .018, graphite);
  head(new THREE.TorusGeometry(.091, .003, 4, 40), -.018, black);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    const blade = drum(1, .003, 14).scale(.021, 1, .039).rotateX(Math.PI / 2);
    head(blade.rotateY(.34).rotateZ(-.39).translate(0, .046, 0).rotateZ(a), 0, 0x595b66);
    head(box(.005, .068, .003).translate(0, .058, 0).rotateZ(a), -.018, black);
  }
  for (let i = 0; i < 36; i++) {
    const wire = box(.0017, .075, .003).rotateX(-.135).translate(0, .055, 0);
    head(wire.rotateZ(i * Math.PI / 18), .023, rubber);
  }
  head(face(.021, .006), .028, black);
  head(face(.0185, .003), .032, graphite);
}

// Wall mount at the origin. The padded band rests on the peg between wall and lip.
export function addPhones(part) {
  part(face(.016, .006), 0, 0, .003, graphite);
  part(face(.005, .084), 0, 0, .046, silver);
  part(face(.011, .006), 0, 0, .09, graphite);

  const band = new THREE.TorusGeometry(.072, .005, 8, 24, Math.PI);
  part(band.scale(1, 1, 3.7), 0, -.062, .058, rubber);
  const trim = new THREE.TorusGeometry(.075, .0016, 4, 24, Math.PI);
  part(trim, 0, -.062, .072, silver);
  for (const side of [-1, 1]) {
    const x = side * .072;
    part(box(.007, .056, .022), x, -.088, .058, silver);
    part(box(.012, .021, .038), x, -.065, .058, black);
    part(box(.009, .039, .013), x, -.126, .058, graphite);
    part(face(.008, .027), x, -.113, .058, black);
    part(face(.004, .029), x, -.113, .058, silver);

    // Cant the two cups inward at the bottom, with separate soft inner cushions.
    function cup(geometry, offset, colour) {
      geometry.translate(0, 0, offset).rotateY(side * (Math.PI / 2 - .12)).rotateZ(-side * .12);
      part(geometry, side * .052, -.149, .058, colour);
    }
    cup(new THREE.TorusGeometry(.032, .011, 8, 22), -.016, rubber);
    cup(face(.039, .019), .003, black);
    cup(face(.04, .003), .006, silver);
    cup(new THREE.CylinderGeometry(.028, .036, .009, 20).rotateX(Math.PI / 2), .017, graphite);
    cup(face(.025, .003), .023, black);
    cup(face(.014, .001), .025, silver);
  }
}
