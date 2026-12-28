import * as THREE from '../lib/three.module.js';
import { GLTFLoader } from '../lib/addons/loaders/GLTFLoader.js';
import { A } from './audio.js';
import { createOS, W as OSW, H as OSH } from './os.js';
import { drawDecals, PINS } from './decals.js';
import { makePrinter } from './printer.js';
import { makePocket } from './pocket.js';
import { addDecks } from './decks.js';
import { makeBookshelf } from './bookshelf.js';
import { SITES, sitesIn, go, loadPosters } from './sites.js';

const Q = new URLSearchParams(location.search);
const FROZEN = Q.has('t') ? parseFloat(Q.get('t')) : null;
const PHONE = () => innerWidth < 700;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const B = (a) => new THREE.Vector3(a[0], a[2], -a[1]);       // Blender -> three
const $ = (id) => document.getElementById(id);
const gl = $('gl');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('plain'); throw e; }
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
let resScale = 1;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, 1, 0.03, 30);
const TL = new THREE.TextureLoader();
const tex = (url, mip = false) => new Promise((res, rej) => TL.load(url, t => { t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; res(t); }, undefined, rej));

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p*=2.03;a*=.5;}return s;}`;
const PROBE = `
uniform sampler2D tProbe; uniform vec3 uProbe, uBMin, uBMax;
vec3 envAt(vec3 P, vec3 R, float rough){
  vec3 a=(uBMax-P)/R, b=(uBMin-P)/R; vec3 m=max(a,b); float t=min(min(m.x,m.y),m.z);
  vec3 d=normalize(P+R*t-uProbe); vec3 db=vec3(d.x,-d.z,d.y);
  vec2 uv=vec2(.5+atan(db.x,db.y)/6.2831853, .5-asin(clamp(db.z,-1.,1.))/3.14159265);
  vec3 v=textureLod(tProbe,uv,rough*7.).rgb; return v*v*16.;
}`;
const VERT = `
attribute vec2 lmuv; varying vec2 vUv, vLm; varying vec3 vW, vN; uniform float uFlat, uFlatZ; uniform vec3 uMove;
void main(){ vUv=uv; vLm=lmuv; vec3 p=position+uMove;
#ifdef FLATTEN
  p.z=mix(p.z,uFlatZ,uFlat);
#endif
  vW=p; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const FRAG = `
precision highp float;
uniform sampler2D lmA, lmB, lmC, tAtlas, tFeed;
uniform vec3 uColor, uGlow, uCam; uniform float uSpec, uRough, uTime, uEmit, uOn, uFeed, uStreet, uLamp;
varying vec2 vUv, vLm; varying vec3 vW, vN;
${NOISE}${PROBE}
vec3 dec(sampler2D t, float r){ vec3 v=texture2D(t,vLm).rgb; return v*v*r; }
vec3 dec(sampler2D t, float r, vec2 o){ vec3 v=texture2D(t,vLm+o).rgb; return v*v*r; }
float rainShadow(vec3 P){
  vec3 d=normalize(vec3(1.,-0.2,-0.42)); vec3 q=P-d*((P.x+1.6)/d.x); vec2 p=vec2(q.z*9., q.y*9.);
  float s=0.; for(int i=0;i<2;i++){ float fi=float(i); vec2 g=p*(1.+fi*.7)+fi*7.3; float col=floor(g.x); float sp=.25+.5*h21(vec2(col,fi)); float y=g.y+uTime*sp+h21(vec2(col,3.+fi))*10.;
    float cell=floor(y); float on=step(.55,h21(vec2(col,cell))); float fy=fract(y); float fx=fract(g.x)-.5+.25*sin(y*3.+col);
    s+=on*smoothstep(.22,.0,abs(fx))*smoothstep(0.,.15,fy)*smoothstep(1.,.5,fy); }
  return 1.-.38*clamp(s,0.,1.)+.10*(n2(p*.6+vec2(0.,uTime*.25))-.5);
}
void main(){
  vec3 N=normalize(vN); vec3 V=normalize(uCam-vW); if(dot(N,V)<0.) N=-N;
  vec2 pc = abs(N.y)>.6 ? vW.xz : (abs(N.z)>.6 ? vW.xy : vW.zy);
  vec3 alb=uColor; float alpha=1.; float gloss=1.;
#if KIND==1
  float g1=fbm(vec2(pc.x*2.5, pc.y*46.)); float g2=n2(vec2(pc.x*9., pc.y*190.)); float ring=sin((pc.y*30.+fbm(pc*vec2(1.5,6.))*5.)*3.14159);
  alb*= .68+.42*g1+.10*g2+.07*ring; alb=mix(alb, alb*vec3(1.12,.92,.78), fbm(pc*3.+4.)); gloss=.75+.4*g1;
#elif KIND==2
  float chip=smoothstep(.62,.86,n2(vW.xy*150.+vW.zy*150.)*.6+n2(vW.xy*310.+vW.zy*290.)*.4);
  alb*= .93+.07*fbm(pc*5.)+.07*chip-.035*smoothstep(.45,.2,n2(pc*230.));
#elif KIND==3
  alb*= (.62+.6*n2(pc*780.)*n2(pc*333.+3.)*1.6)*(.86+.3*fbm(pc*5.));
#elif KIND==4
  vec4 t=texture2D(tAtlas,vUv); alb=pow(t.rgb,vec3(2.2));
#elif KIND==5
  vec4 t=texture2D(tAtlas,vUv); alb=pow(t.rgb/max(t.a,1e-3),vec3(2.2)); alpha=t.a;
#elif KIND==6
  alb*= .55+.75*n2(pc*210.)*fbm(pc*60.)*1.9; alb*= .9+.2*fbm(pc*9.);
#elif KIND==7
  alb*= (.8+.14*sin(pc.x*2600.)*sin(pc.y*2600.)+.16*fbm(pc*130.));
#elif KIND==8
  alb*= .95+.035*n2(pc*900.)+.05*fbm(pc*7.); alb=mix(alb, alb*vec3(1.03,.97,.86), fbm(pc*11.+2.));
#elif KIND==9
  alb*= .95+.06*n2(pc*500.)+.05*fbm(pc*20.);
#elif KIND==10
  vec2 fuv=vec2(vUv.x, ((1.-vUv.y)*FEEDLEN-uFeed)/0.482); alb=pow(texture2D(tFeed,fuv).rgb,vec3(2.2));
#endif
  vec3 LA=dec(lmA,8.)*uLamp, LB=dec(lmB,4.), LC=dec(lmC,2.);
  float sc=dot(LC,vec3(1.)); LC=mix(LC, vec3(dot(LC,vec3(.3,.59,.11))), .3)*.42;
#if KIND==10
  vec2 o=vec2(.0035,0.); LA=(LA*2.+dec(lmA,8.,o)+dec(lmA,8.,-o)+dec(lmA,8.,o.yx)+dec(lmA,8.,-o.yx))/6.*uLamp;
  alb=mix(alb, alb*vec3(1.04,1.02,.98), .5);
#endif
  vec3 L=LA+LB*uGlow+LC*uStreet*(sc>.004?rainShadow(vW):1.);
  vec3 col=alb*L;
  if(uSpec>0.05){ float nv=clamp(dot(N,V),0.,1.); float F=uSpec*gloss*(.04+.96*pow(1.-nv,5.)); F=min(F,.9);
    vec3 R=reflect(-V,N); col+=envAt(vW,R,uRough)*F*uLamp + uGlow*LB*F*.5; }
#if KIND==11
  col=uColor*uEmit*uOn;
#elif KIND==12
  col=pow(texture2D(tAtlas,vUv).rgb,vec3(2.2))*3.*uOn + alb*L*.2;
#endif
  gl_FragColor=vec4(col,alpha);
}`;
const KINDS = { flat: 0, wood: 1, wall: 2, carpet: 3, decal: 4, decalA: 5, cork: 6, fabric: 7, plastic: 8, paper: 9, feed: 10, emit: 11, decalE: 12 };

const SCREEN_FRAG = `
precision highp float;
uniform sampler2D tScreen, lmA; uniform float uTime, uOn, uFlat, uWob, uBright; uniform vec3 uCam;
varying vec2 vUv, vLm; varying vec3 vW, vN;
${NOISE}
void main(){
  vec2 uv=vUv; float t=uTime;
  uv.x+= uWob*(sin(uv.y*37.+t*31.)*.012+sin(uv.y*9.-t*13.)*.02);
  float vs=mix(.02,1.,smoothstep(0.,.5,uOn)); uv.y=(uv.y-.5)/vs+.5; uv.x=(uv.x-.5)/mix(.7,1.,smoothstep(0.,.35,uOn))+.5;
  float inside=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
  vec3 c=texture2D(tScreen,uv).rgb; vec3 blur=texture2D(tScreen,uv,3.5).rgb; vec3 wide=texture2D(tScreen,uv,6.).rgb;
  c=pow(c,vec3(2.2)); blur=pow(blur,vec3(2.2)); wide=pow(wide,vec3(2.2));
  float fw=fwidth(uv.y)*480.; float k=(1.-uFlat)*clamp(1.2-fw*1.6,0.,1.);
  float scan=1.-k*.34*(.5+.5*cos(uv.y*480.*6.2831853));
  float fx=fwidth(uv.x)*640.; float km=(1.-uFlat)*clamp(1.-fx*2.4,0.,1.);
  float ph=fract(uv.x*640.); vec3 mask=mix(vec3(1.), vec3(smoothstep(.5,.0,abs(ph-.17)), smoothstep(.5,0.,abs(ph-.5)), smoothstep(.5,0.,abs(ph-.83)))*1.9+.25, km*.55);
  vec3 col=c*scan*mask + (blur*.16+wide*.06)*(1.-uFlat*.9);
  float fl=1.+(1.-uFlat)*(.018*sin(t*52.)+.03*sin((uv.y-t*.37)*6.2831853));
  vec2 q=vUv-.5; float vg=1.-(1.-uFlat)*dot(q,q)*.55;
  float warm=smoothstep(.1,1.,uOn)*(1.+.9*smoothstep(.75,.45,uOn)*smoothstep(.2,.45,uOn));
  col*=fl*vg*warm*uBright*inside;
  col+=vec3(.9,1.,1.)*(1.-smoothstep(0.,.5,uOn))*step(0.001,uOn)*smoothstep(.02,0.,abs(vUv.y-.5))*4.;
  vec3 lam=texture2D(lmA,vLm).rgb; col+=lam*lam*8.*vec3(.035,.04,.038)*(1.-uFlat);
  gl_FragColor=vec4(col,1.);
}`;
const GLASS_FRAG = `
precision highp float; uniform vec3 uCam; uniform float uFlat, uLamp; varying vec3 vW, vN; varying vec2 vUv;
${NOISE}${PROBE}
void main(){ vec3 N=normalize(vN); vec3 V=normalize(uCam-vW); float nv=clamp(dot(N,V),0.,1.);
  float F=.045+.955*pow(1.-nv,5.); vec3 R=reflect(-V,N); vec3 e=envAt(vW,R,.03);
  vec3 N2=normalize(N+vec3(.012,.008,0.)); vec3 e2=envAt(vW+vec3(.004,.003,0.),reflect(-V,N2),.22);
  float dust=.5+.5*fbm(vUv*vec2(90.,70.)); vec3 smear=vec3(.006,.006,.007)*dust*(envAt(vW,N,.9)+.15);
  vec3 col=(e*F+e2*F*.35+smear)*(1.-uFlat)*uLamp;
  gl_FragColor=vec4(col,1.); }`;
const WINDOW_FRAG = `
precision highp float; uniform float uTime; uniform vec3 uCam; varying vec3 vW, vN; varying vec2 vUv;
${NOISE}
vec3 outside(vec2 p){ vec3 c=vec3(.006,.009,.02); float d=length((p-vec2(.2,.78))*vec2(1.,1.3)); c+=vec3(1.,.42,.1)*(.9*exp(-d*d*90.)+.16*exp(-d*3.2));
  float d2=length((p-vec2(.74,.6))*vec2(1.,1.2)); c+=vec3(1.,.55,.2)*.12*exp(-d2*d2*260.)+vec3(.9,.8,.5)*.05*exp(-pow(length(p-vec2(.55,.52)),2.)*900.);
  c+=vec3(.02,.03,.06)*smoothstep(.3,.9,p.y); return c; }
void main(){ vec2 p=vec2(1.-vUv.x, 1.-vUv.y); vec3 V=normalize(uCam-vW); p+=V.zy*vec2(-.25,.25);
  vec2 n=vec2(0.); float wet=0.;
  for(int i=0;i<3;i++){ float fi=float(i); vec2 g=p*vec2(14.,6.)*(1.+fi*.6)+fi*5.1; float col=floor(g.x); float sp=.12+.45*h21(vec2(col,fi+9.)); float y=g.y+uTime*sp+h21(vec2(col,2.+fi))*9.;
    float cell=floor(y); float on=step(.5,h21(vec2(col,cell+fi))); vec2 f=vec2(fract(g.x)-.5+.2*sin(y*2.+col), fract(y)-.25); float tr=smoothstep(.16,.0,abs(f.x))*smoothstep(-.25,.0,f.y)*smoothstep(.75,.1,f.y)*.5;
    float dr=smoothstep(.2,.02,length(f*vec2(1.,.6))); n+=on*(f*dr*2.2+vec2(f.x*tr,0.)); wet+=on*(dr+tr); }
  vec2 sd=vec2(n2(p*60.)-.5,n2(p*60.+9.)-.5)*.012;
  vec3 c=outside(p+n*.22+sd)*(1.+wet*.8)+outside(p+sd*4.)*.25;
  gl_FragColor=vec4(c*1.6,1.); }`;

const U = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Color(0, 0, 0) }, uFlat: { value: 0 }, uFlatZ: { value: 0 }, uStreet: { value: 1 }, uLamp: { value: 1 },
  tProbe: { value: null }, uProbe: { value: new THREE.Vector3() }, uBMin: { value: new THREE.Vector3() }, uBMax: { value: new THREE.Vector3() }, tAtlas: { value: null }, tFeed: { value: null }, uFeed: { value: 0 },
  tScreen: { value: null }, uOn: { value: 0 }, uWob: { value: 0 }, uBright: { value: 1.15 } };
const mats = {};
const state = { mode: 'room', view: 'wide', power: 0, powerT: -1, t: 0 };
let meta, os, syncPocket, bookshelf, printer, post, dust, cord, halo, screenHalo, feedLen = 0.77;

function roomMat(m, lm) {
  const ud = m.userData || {}, k = ud.k || 'flat';
  const common = { vertexShader: VERT };
  if (k === 'screen') return new THREE.ShaderMaterial({ ...common, fragmentShader: SCREEN_FRAG, defines: { FLATTEN: 1 }, uniforms: { ...U, lmA: { value: lm.A }, uMove: { value: new THREE.Vector3() } } });
  if (k === 'glass') return new THREE.ShaderMaterial({ ...common, fragmentShader: GLASS_FRAG, defines: { FLATTEN: 1 }, uniforms: { ...U, uMove: { value: new THREE.Vector3() } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  if (k === 'window') return new THREE.ShaderMaterial({ ...common, fragmentShader: WINDOW_FRAG, uniforms: { ...U, uMove: { value: new THREE.Vector3() } }, side: THREE.DoubleSide });
  const mat = new THREE.ShaderMaterial({ ...common, fragmentShader: FRAG, defines: { KIND: KINDS[k] ?? 0, FEEDLEN: feedLen.toFixed(4) }, side: THREE.DoubleSide,
    uniforms: { ...U, lmA: { value: lm.A }, lmB: { value: lm.B }, lmC: { value: lm.C }, uColor: { value: m.color ? m.color.clone() : new THREE.Color(1, 1, 1) }, uSpec: { value: ud.spec ?? 0.04 }, uRough: { value: ud.rough ?? 0.6 }, uEmit: { value: ud.emit ?? 0 }, uOn: { value: 1 }, uMove: { value: new THREE.Vector3() } } });
  if (k === 'decalA') { mat.transparent = true; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2; }
  if (k === 'decal' || k === 'decalE') { mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -1; }
  if (k === 'emit' && m.name === 'bulb') { mat.uniforms.uEmit.value = 7; }
  if (m.name === 'lamp_inner') mat.uniforms.uColor.value.multiplyScalar(0.32);
  return mat;
}

// ---------------------------------------------------------------- camera
const V3 = THREE.Vector3;
const cam = { pos: new V3(), tgt: new V3(), fov: 44, from: null, to: null, k: 1, dur: 1.6, cb: null, par: new V3(), px: 0, py: 0, dolly: 0 };
const orbit = { yaw: 0, pitch: 0, vy: 0, vp: 0, dragging: false };
const CHAIR = new V3(0, 1.38, -0.25);
const _baseFwd = new V3(), _orbDir = new V3(), _roomPos = new V3(), _roomTgt = new V3();
const views = {};
const wallMods = [];
const wallSites = {};
const ROOM_ORDER = ['decks', 'window', 'disks', 'shelf', 'desk', 'post', 'board', 'printer', 'walls', 'arcade', 'mapwall', 'reel'];
const TIPS = { screen: 'All the sites', decks: 'The 1210s · Artwork', printer: 'The printer', board: 'The corkboard', shelf: 'The bookshelf · Always learning', disks: 'The disks', post: 'The post', window: 'Out of the window', desk: 'The desk' };
const NAV_LABELS = { screen: 'Computer', board: 'Corkboard', shelf: 'Bookshelf', decks: '1210s', disks: 'Disks', post: 'Post', printer: 'Printer', window: 'Window', desk: 'Desk', walls: 'Right Wall', arcade: 'Arcade', mapwall: 'Map Wall', reel: 'Reel-to-Reel' };
const wrapYaw = a => ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
function applyRoomOrbit(basePos, baseTgt, outPos, outTgt) {
  if (Math.abs(orbit.yaw) < 1e-5 && Math.abs(orbit.pitch) < 1e-5) {
    outPos.copy(basePos);
    outTgt.copy(baseTgt);
    return;
  }
  const dist = basePos.distanceTo(baseTgt);
  _baseFwd.subVectors(baseTgt, basePos).normalize();
  const baseYaw = Math.atan2(_baseFwd.x, _baseFwd.z);
  const basePitch = Math.asin(Math.max(-0.99, Math.min(0.99, _baseFwd.y)));
  // Smoothly shift from landing pose toward the seated chair center when looking at side/back walls
  const k = (1 - Math.cos(orbit.yaw)) * 0.5;
  outPos.lerpVectors(basePos, CHAIR, k);
  const levelPitch = basePitch * (1 - k * 0.85);
  const yaw = baseYaw + orbit.yaw;
  const pitch = Math.max(-0.55, Math.min(0.45, levelPitch + orbit.pitch));
  const cp = Math.cos(pitch);
  _orbDir.set(Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp);
  outTgt.copy(outPos).addScaledVector(_orbDir, Math.min(dist, 2.2));
}
function bakeOrbit() {
  if (Math.abs(orbit.yaw) > 1e-5 || Math.abs(orbit.pitch) > 1e-5) {
    applyRoomOrbit(cam.pos, cam.tgt, _roomPos, _roomTgt);
    cam.pos.copy(_roomPos);
    cam.tgt.copy(_roomTgt);
  }
  orbit.yaw = 0; orbit.pitch = 0; orbit.vy = 0; orbit.vp = 0; orbit.dragging = false;
}
function registerWall(mod) {
  if (!mod) return;
  wallMods.push(mod);
  if (mod.views) {
    for (const [k, v] of Object.entries(mod.views)) views[k] = v;
  }
  if (mod.hotspots) {
    for (const h of mod.hotspots) {
      meta.hot.push(h);
      if (h.tip) TIPS[h.name] = h.tip;
      const key = h.view || h.name;
      if (h.caption) CAPTIONS[key] = h.caption;
      if (h.siteNames?.length) {
        wallSites[key] = h.siteNames.map(n => SITES.find(s => s.name === n)).filter(Boolean);
      }
    }
  }
  buildRoomNav();
}
function sitesFor(name) {
  const base = sitesIn(name), extra = wallSites[name] || [];
  if (!extra.length) return base;
  const seen = new Set(base);
  return [...base, ...extra.filter(s => !seen.has(s))];
}
function roomStations() { return ROOM_ORDER.filter(v => views[v]); }
function stepStation(dir) {
  const list = roomStations();
  if (!list.length) return;
  const i = list.indexOf(state.view);
  const next = list[(i < 0 ? 0 : i + dir + list.length) % list.length];
  goView(next, 1.35);
}
function osPose() {
  const s = meta.anch.screen, c = B(s.c); const scale = osScale(); const f = Math.min(1, OSH * scale / innerHeight); const fov = 30;
  const d = s.h / (2 * f * Math.tan(fov * Math.PI / 360));
  return { pos: new V3(c.x, c.y, c.z + d), tgt: c.clone(), fov };
}
const portrait = matchMedia('(max-width: 639px) and (orientation: portrait)');
const landscape = matchMedia('(max-height: 500px) and (min-aspect-ratio: 2/1)');
function osScale() {
  const available = innerHeight - (portrait.matches ? 228 : landscape.matches ? 0 : 68);
  const s = Math.min(innerWidth / OSW, Math.max(1, available) / OSH);
  return s >= 1 ? Math.floor(s) : s;
}
function fly(to, dur = 1.6, cb = null) { bakeOrbit(); cam.from = { pos: cam.pos.clone(), tgt: cam.tgt.clone(), fov: cam.fov }; cam.to = to; cam.k = 0; cam.dur = dur; cam.cb = cb; }
const home = () => PHONE() ? 'phone' : 'wide';
// On a narrow screen, open the lens so an object still fits across it
function fitted(v) {
  const a = innerWidth / innerHeight;
  if (v === views.decks && a < 1.24) {
    // Keep the full mixer and both decks in shot without an extreme wide-angle lens.
    const distance = Math.max(1.28, .86 / a);
    const tgt = new V3(-1.21, .85, -.70);
    const pos = tgt.clone().addScaledVector(new V3(.81, .586, 0), distance);
    return { pos, tgt, fov: 77 };
  }
  return a >= 0.95 || v === views.phone ? v : { ...v, fov: Math.min(82, 2 * Math.atan(Math.tan(v.fov * Math.PI / 360) * 0.95 / a) * 180 / Math.PI) };
}
function syncRoomNav() {
  const nav = $('roomNav');
  if (!nav) return;
  const show = state.mode === 'room';
  nav.classList.toggle('on', show);
  nav.inert = !show;
}
function buildRoomNav() {
  const nav = $('roomNav');
  if (!nav) return;
  const items = [
    { key: 'screen', label: 'Computer', run: () => enterOS() },
    { key: 'board', label: 'Corkboard', view: 'board' },
    { key: 'shelf', label: 'Bookshelf', view: 'shelf' },
    { key: 'decks', label: '1210s', view: 'decks' },
    { key: 'disks', label: 'Disks', view: 'disks' },
    { key: 'post', label: 'Post', view: 'post' },
    { key: 'printer', label: 'Printer', view: 'printer' },
    { key: 'window', label: 'Window', view: 'window' },
  ];
  const added = new Set(items.map(it => it.key));
  for (const key of ['walls', 'arcade', 'mapwall', 'reel']) {
    if (views[key] && !added.has(key)) {
      items.push({ key, label: NAV_LABELS[key] || key, view: key });
      added.add(key);
    }
  }
  for (const w of wallMods) {
    for (const h of w.hotspots || []) {
      const key = h.view || h.name;
      if (views[key] && !added.has(key)) {
        items.push({ key, label: NAV_LABELS[key] || h.label || key, view: key });
        added.add(key);
      }
    }
  }
  nav.replaceChildren();
  for (const it of items) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = it.label;
    b.addEventListener('click', () => {
      closeMenu();
      hideHints();
      b.blur();
      if (it.run) it.run();
      else goView(it.view);
    });
    nav.append(b);
  }
  syncRoomNav();
}
function goView(name, dur = 1.7) { if (name === 'wide' || !views[name]) name = home(); state.view = name; state.mode = name === home() ? 'room' : 'close'; cam.dolly = 0; hideHints(); fly(fitted(views[name]), CALM ? 0.01 : dur); $('hud').classList.toggle('dim', state.mode === 'close'); showCaption(state.mode === 'close' ? name : null); syncRoomNav(); }
const CAPTIONS = {
  printer: 'Nine pins and a lot of noise. It will print you a list of everything.',
  board: 'Six pins. The rest are on the computer.',
  decks: 'Tap a sleeve for the artwork or the TV for Danceoff.',
  shelf: 'Always learning. Click any book to see badges & credentials, or try the radio.',
  disks: 'Programs, mostly. Every label is in the same felt-tip.',
  post: 'Photos of walls, and some work for local shops.',
  window: 'It has rained since nine. The city is out there somewhere.',
  desk: 'One desk, one lamp, too many projects.',
};
const PRINTS = { sprite: 'Your sprite, nine pins at a time.', listing: 'Your listing, line by line.', label: 'A label for tomorrow\u2019s post.', sites: 'The whole list, on paper.' };
function showCaption(name) {
  const el = $('caption'), j = printer && printer.job, t = name === 'printer' && j ? PRINTS[j.kind] || CAPTIONS.printer : CAPTIONS[name];
  el.dataset.view = name || '';
  el.classList.toggle('on', !!t);
  el.inert = !t;
  if (!t) return;
  $('capText').textContent = t;
  const list = roomStations(), idx = list.indexOf(name);
  const prevName = list.length ? list[(idx < 0 ? 0 : idx - 1 + list.length) % list.length] : '';
  const nextName = list.length ? list[(idx < 0 ? 0 : idx + 1) % list.length] : '';
  const prevBtn = $('capPrev'), nextBtn = $('capNext');
  prevBtn.title = prevName ? 'Previous: ' + (NAV_LABELS[prevName] || prevName) : 'Previous station';
  prevBtn.setAttribute('aria-label', prevBtn.title);
  nextBtn.title = nextName ? 'Next: ' + (NAV_LABELS[nextName] || nextName) : 'Next station';
  nextBtn.setAttribute('aria-label', nextBtn.title);
  const box = $('capActions'); box.replaceChildren();
  for (const s of sitesFor(name)) { const b = document.createElement(s.url ? 'a' : 'span'); b.className = s.url ? 'go' : 'soon'; b.textContent = s.url ? s.name : s.name + ', coming soon'; if (s.url) b.href = s.url; box.append(b); }
  const add = (text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', fn); box.append(b); };
  if (name === 'decks') add('Browse sleeves', () => $('sleeves').showModal());
  if (name === 'shelf') add('Browse credentials', () => bookshelf.open());
  if (name === 'desk') add('Use the computer', enterOS);
  if (name === 'printer' && !(printer && printer.busy)) add('Print the list', () => { wake(); os.print('sites'); showCaption('printer'); });
  add('Back to the room', () => goView('wide'));
}
// Nobody should have to wait for the computer to warm up
function wake() { if (state.power > 0.5) return; if (state.powerT < 0) os.power(); state.powerT = state.t - 1.7; }
function enterOS() { wake(); os.skipBoot(); if (state.mode === 'os' || state.mode === 'flyin') return; state.mode = 'flyin'; hideHints(); showCaption(null); syncRoomNav(); $('hud').classList.add('dim');
  fly(osPose(), CALM ? 0.01 : PHONE() ? 0.9 : 1.9, () => { state.mode = 'os'; $('osWrap').classList.add('on'); document.body.classList.add('using'); layoutOS(); closeMenu(); }); }
function exitOS(toView = 'wide') { if (state.mode !== 'os') return; $('osWrap').classList.remove('on'); document.body.classList.remove('using'); $('hud').classList.remove('dim'); state.mode = 'room'; goView(toView, 2.0); }

// ---------------------------------------------------------------- boot
async function boot() {
  meta = await (await fetch('baked/scene.json')).json();
  feedLen = meta.anch.printer.feed_len;
  for (const [k, v] of Object.entries(meta.views)) views[k] = { pos: B(v.pos), tgt: B(v.tgt), fov: v.fov };
  views.wide.pos.set(.26, 1.46, 1.55);
  views.wide.tgt.x = -.19;
  views.wide.fov = 50;
  views.phone = { pos: B([0.15, -1.2, 1.45]), tgt: B([-0.05, 1.4, 1.02]), fov: 58 };
  views.shelf = { pos: B([-0.34, 0.35, 1.72]), tgt: B([-0.36, 1.42, 1.71]), fov: 49 };
  views.decks = { pos: B([-0.20, 0.58, 1.60]), tgt: B([-1.21, 0.69, 0.96]), fov: 57 };
  meta.hot.push(...[0.36, 0.7, 1.04].map(y => ({ name: 'decks', view: 'decks', pos: [-1.21, y, 0.84], r: 0.25 })));
  const r = meta.room; U.uBMin.value.set(r[0], r[2], -r[4]); U.uBMax.value.set(r[3], r[5], -r[1]); U.uProbe.value.copy(B(meta.probe));
  U.uFlatZ.value = -(meta.anch.screen.c[1]) ;
  os = createOS({ go, print: (job) => { printer.start(job); if (state.mode === 'os' && !Q.has('stay')) setTimeout(() => exitOS('printer'), 700); } });
  window.__os = os;
  const st = new THREE.CanvasTexture(os.canvas); st.flipY = false; st.colorSpace = THREE.NoColorSpace; st.generateMipmaps = true; st.minFilter = THREE.LinearMipmapLinearFilter; st.magFilter = THREE.LinearFilter; st.anisotropy = 8; U.tScreen.value = st;
  const dc = drawDecals(meta); const at = new THREE.CanvasTexture(dc.canvas); at.flipY = false; at.colorSpace = THREE.NoColorSpace; at.anisotropy = 8; at.generateMipmaps = true; at.minFilter = THREE.LinearMipmapLinearFilter; U.tAtlas.value = at;
  if (document.fonts) Promise.all(['24px Caveat', 'bold 24px Caveat', '24px "Permanent Marker"', '24px "Special Elite"', '24px "Archivo Narrow"', 'bold 24px "Archivo Narrow"'].map(f => document.fonts.load(f))).then(() => { dc.redraw(); at.needsUpdate = true; }).catch(() => {});
  const posters = loadPosters();
  posters.then(() => { dc.redraw(); at.needsUpdate = true; });
  printer = makePrinter(meta, os, A); U.tFeed.value = printer.texture;
  const groups = ['shell', 'furn', 'items', 'decals'];
  const loader = new GLTFLoader();
  const load = (g) => new Promise((res, rej) => loader.load(`baked/${g}.glb`, res, undefined, rej));
  const [probe, ...rest] = await Promise.all([tex('baked/probe.webp', true), ...groups.flatMap(g => ['A', 'B', 'C'].map(s => tex(`baked/lm_${g}_${s}.webp`))), ...groups.map(load), load('live')]);
  probe.wrapS = THREE.RepeatWrapping; U.tProbe.value = probe;
  [...groups, 'live'].forEach((g, gi) => {
    const lm = gi < 4 ? { A: rest[gi * 3], B: rest[gi * 3 + 1], C: rest[gi * 3 + 2] } : { A: rest[0], B: rest[1], C: rest[2] };
    const root = rest[12 + gi].scene;
    root.traverse(o => { if (!o.isMesh) return; const ge = o.geometry; ge.setAttribute('lmuv', ge.attributes.uv1 || ge.attributes.uv || new THREE.BufferAttribute(new Float32Array(ge.attributes.position.count * 2), 2));
      if (!ge.attributes.uv) ge.setAttribute('uv', ge.attributes.lmuv);
      const name = o.material.name; o.material = roomMat(o.material, lm); mats[name] = o.material; o.frustumCulled = false; o.matrixAutoUpdate = false; if (g === 'decals' || g === 'items') decalMeshes.push(o);
      if (g === 'items' && (name === 'ceramic' || name === 'tea')) mugMeshes.push(o);
      if (o.material.transparent) o.renderOrder = name === 'glass_crt' ? 5 : 2; });
    scene.add(root);
  });
  buildLive();
  const deckAction = addDecks(scene, loader, posters);
  const walls = await Promise.all(['./rightwall.js', './backwall.js'].map(p => import(p).catch(() => null)));
  for (const w of walls) {
    if (!w) continue;
    if (typeof w.addRightWall === 'function') registerWall(w.addRightWall(scene, { go, SITES }));
    if (typeof w.addBackWall === 'function') registerWall(w.addBackWall(scene, { go, SITES }));
  }
  $('artBtn').hidden = false;
  $('artBtn').onclick = () => { closeMenu(); $('artBtn').blur(); goView('decks'); };
  post = makePost();
  const v = Q.get('view');
  const start = v && views[v] && v !== 'wide' ? v : home(), sv = fitted(views[start]);
  cam.pos.copy(sv.pos); cam.tgt.copy(sv.tgt); cam.fov = sv.fov; state.view = start; state.mode = start === 'wide' || start === 'phone' ? 'room' : 'close';
  if (state.mode === 'close') { showCaption(start); $('hud').classList.add('dim'); }
  const wantOS = Q.get('os') === '1' || (Q.has('app') && !v) || v === 'screen' && Q.get('os') === '1';
  if (FROZEN != null) { const steps = Math.min(1500, Math.max(0, Math.round((FROZEN - 1.6) * 30))); if (FROZEN > 1.6) { state.powerT = 1.6; os.power(); } if (wantOS || Q.has('app')) os.skipBoot(); if (Q.has('app')) { os.update(1 / 30, 0); os.openOnly(Q.get('app')); } for (let i = 0; i < steps; i++) os.update(1 / 30, 1.6 + i / 30);
    if (Q.has('print')) { os.print(Q.get('print')); const pt = parseFloat(Q.get('pt') || '4'); for (let i = 0; i < pt * 60; i++) printer.update(1 / 60); os.update(1 / 30, FROZEN); } }
  else if (wantOS || Q.has('app')) { state.powerT = 0; os.power(); os.skipBoot(); os.update(0.02, 0); if (Q.has('app')) os.openOnly(Q.get('app')); }
  if (wantOS) { const p = osPose(); cam.pos.copy(p.pos); cam.tgt.copy(p.tgt); cam.fov = p.fov; state.mode = 'os'; $('osWrap').classList.add('on'); document.body.classList.add('using'); $('hud').classList.add('dim'); state.power = 1; }
  buildRoomNav();
  if (Q.has('print') && FROZEN == null) setTimeout(() => os.print(Q.get('print')), 2500);
  $('display').appendChild(os.canvas); os.canvas.id = 'os';
  syncPocket = makePocket(os, layoutOS);
  bookshelf = makeBookshelf();
  resize(); bindInput(deckAction);
  $('loading').classList.add('off');
  requestAnimationFrame(frame);
  window.__ready = true;
}

function buildLive() {
  // dust in the lamp beam
  const L = meta.anch.lamp, lp = B(L.pos), ld = B(L.dir).normalize(); const n = 150, pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { const d = 0.08 + Math.random() * 0.62, a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * d * 0.85; const u = new V3(1, 0, 0).cross(ld).normalize(), w = ld.clone().cross(u);
    const p = lp.clone().addScaledVector(ld, d).addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r); pos.set([p.x, p.y, p.z], i * 3); seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  dust = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uLp: { value: lp }, uLd: { value: ld }, uPx: { value: 1 }, uLamp: U.uLamp, uFade: { value: 1 } },
    vertexShader: `attribute float seed; uniform float uTime, uPx; uniform vec3 uLp, uLd; varying float vA;
      void main(){ vec3 p=position; float t=uTime*.05+seed*40.; p+=vec3(sin(t*1.3+seed*9.),sin(t*.7+seed*5.)*.6-fract(t*.08+seed)*.05,cos(t*1.1+seed*7.))*.035;
      vec3 d=p-uLp; float l=length(d); float c=dot(d/l,uLd); vA=smoothstep(.8,.95,c)/(1.+l*l*14.)*(.1+.22*seed)*(.6+.4*sin(uTime*(.6+seed)+seed*30.));
      vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; vA*=smoothstep(.25,.9,-mv.z); gl_PointSize=min(uPx*(0.5+0.7*seed)/max(.5,-mv.z), uPx*1.0); }`,
    fragmentShader: `precision highp float; varying float vA; uniform float uLamp, uFade; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.8,.55)*vA*smoothstep(.5,.1,d)*2.2*uLamp*uFade,1.); }` }));
  dust.frustumCulled = false; scene.add(dust);
  // glow around the bulb and in front of the screen
  const glowMat = (col) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, uniforms: { uCol: { value: col }, uK: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz)),0.,0.)); }`,
    fragmentShader: `precision highp float; varying vec2 vUv; uniform vec3 uCol; uniform float uK; void main(){ float d=length(vUv-.5)*2.; float a=exp(-d*d*9.)*.7+exp(-d*2.6)*.12; a*=smoothstep(1.,.6,d); gl_FragColor=vec4(uCol*a*uK,1.); }` });
  halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat(new THREE.Color(1.0, 0.6, 0.28))); halo.position.copy(lp).addScaledVector(ld, 0.02); halo.scale.setScalar(0.34); halo.renderOrder = 8; scene.add(halo);
  if (meta.anch.clip) { const ch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat(new THREE.Color(0.9, 0.55, 0.25))); ch.position.copy(B(meta.anch.clip.pos)).addScaledVector(B(meta.anch.clip.dir).normalize(), 0.01); ch.scale.setScalar(0.12); ch.renderOrder = 8; scene.add(ch); }
  screenHalo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat(new THREE.Color(0, 0, 0))); screenHalo.position.copy(B(meta.anch.screen.c)).add(new V3(0, 0, 0.012)); screenHalo.scale.set(0.62, 0.5, 1); screenHalo.renderOrder = 7; scene.add(screenHalo);
  // blind cord that sways
  const c = meta.anch.cord; cord = new THREE.Group(); cord.position.copy(B(c));
  const cm = new THREE.MeshBasicMaterial({ color: 0x3a3428 }); const line = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, c[3], 5), cm); line.position.y = -c[3] / 2; cord.add(line);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.007, 0.03, 10), cm); knob.position.y = -c[3]; cord.add(knob); scene.add(cord);
}

// ---------------------------------------------------------------- post: tonemap, grain, bloom
function makePost() {
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2, depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const sc = new THREE.Scene(), cm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const m = new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, uTime: U.uTime, uExp: { value: 1.0 }, uRes: { value: new THREE.Vector2() }, uFlat: U.uFlat },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `precision highp float; uniform sampler2D t; uniform float uTime, uExp, uFlat; uniform vec2 uRes; varying vec2 vUv;
      float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 q=vUv-.5; float r2=dot(q,q); vec2 ca=q*r2*.006*(1.-uFlat);
        vec3 c=vec3(texture2D(t,vUv+ca).r, texture2D(t,vUv).g, texture2D(t,vUv-ca).b);
        vec3 bl=textureLod(t,vUv,3.5).rgb*.25+textureLod(t,vUv,5.).rgb*.35+textureLod(t,vUv,6.5).rgb*.4; c+=max(bl-.25,0.)*.11+bl*.035;
        c*=uExp*(1.-r2*.85*(1.-uFlat)); c=aces(c*vec3(1.02,1.,.97)); c=pow(c,vec3(1./2.2));
        float lum=dot(c,vec3(.3,.59,.11)); float g=(h(gl_FragCoord.xy+floor(uTime*24.)*17.)-.5)+(h(gl_FragCoord.xy*.5+floor(uTime*24.)*5.)-.5)*.6; c+=g*(.05-.03*lum)*(1.-uFlat*.8);
        c=mix(c, c*vec3(1.03,1.,.94)+vec3(.012,.008,.0), .5);
        gl_FragColor=vec4(c,1.); }` });
  sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  return { rt, m, render() { renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.render(sc, cm); } };
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2) * resScale; const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h;
  const pw = Math.round(w * dpr), ph = Math.round(h * dpr); post.rt.setSize(pw, ph); post.m.uniforms.uRes.value.set(pw, ph); if (dust) dust.material.uniforms.uPx.value = ph / 500;
  if (state.mode === 'os') { const p = osPose(); cam.pos.copy(p.pos); cam.tgt.copy(p.tgt); cam.fov = p.fov; }
  else if (state.mode === 'flyin') cam.to = osPose();
  else {
    if (state.view === 'wide' || state.view === 'phone') state.view = home();
    const p = fitted(views[state.view]);
    if (cam.k < 1) cam.to = p;
    else { cam.pos.copy(p.pos); cam.tgt.copy(p.tgt); cam.fov = p.fov; }
  }
  layoutOS();
}
function layoutOS() {
  // Crop the desktop to the active program on phones. The original canvas
  // still handles input, so its bounding rect gives the correct coordinates.
  const c = os.canvas, display = $('display'), w = os.wins.at(-1);
  const crop = portrait.matches && w && w.id !== 'sites';
  let s = osScale();
  if (crop) {
    w.x = Math.max(0, Math.min(OSW - w.w, w.x));
    w.y = Math.max(0, Math.min(OSH - w.h, w.y));
    const available = innerHeight - $('pocket').offsetHeight - 82;
    s = Math.min((innerWidth - 16) / w.w, Math.max(1, available) / w.h);
  }
  display.hidden = portrait.matches && !w;
  display.style.width = (crop ? w.w : OSW) * s + 'px';
  display.style.height = (crop ? w.h : OSH) * s + 'px';
  c.style.left = (crop ? -w.x * s : 0) + 'px';
  c.style.top = (crop ? -w.y * s : 0) + 'px';
  c.style.width = OSW * s + 'px';
  c.style.height = OSH * s + 'px';
  c.style.imageRendering = s >= 1 ? 'pixelated' : 'auto';
}

// ---------------------------------------------------------------- input
let hover = null; const ptr = { x: 0, y: 0 };
const _camFwd = new V3(), _toH = new V3();
function hotAt(x, y, isTouch = false) {
  let best = null, bd = 1e9; const v = new V3();
  const touch = isTouch || PHONE();
  camera.getWorldDirection(_camFwd);
  for (const hsp of meta.hot) {
    v.copy(B(hsp.pos));
    _toH.subVectors(v, camera.position);
    if (_toH.dot(_camFwd) <= 0.08) continue;
    const dist = _toH.length();
    v.project(camera);
    if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.15 || Math.abs(v.y) > 1.15) continue;
    const sx = (v.x * 0.5 + 0.5) * innerWidth, sy = (-v.y * 0.5 + 0.5) * innerHeight;
    let pr = hsp.r / dist / Math.tan(camera.fov * Math.PI / 360) * innerHeight * 0.5;
    if (touch) {
      if (hsp.r <= 0.22) pr *= 1.35;
      pr = Math.max(44, pr);
    }
    const d = Math.hypot(sx - x, sy - y);
    if (d < pr && d / pr < bd) { bd = d / pr; best = hsp; }
  }
  return best;
}
let hintsTimer = null, hintNodes = [];
function uniqueHotspots() {
  const byName = new Map();
  for (const h of meta.hot) {
    let entry = byName.get(h.name);
    if (!entry) { entry = { name: h.name, sum: new V3(), n: 0 }; byName.set(h.name, entry); }
    entry.sum.add(B(h.pos)); entry.n++;
  }
  return [...byName.values()].map(e => ({ name: e.name, pos: e.sum.divideScalar(e.n), label: NAV_LABELS[e.name] || TIPS[e.name] || e.name }));
}
function positionHints() {
  if (!hintNodes.length) return;
  camera.getWorldDirection(_camFwd);
  const v = new V3(), placed = [];
  const minY = PHONE() ? 142 : 84, maxY = innerHeight - 86;
  for (const item of hintNodes) {
    v.copy(item.pos);
    _toH.subVectors(v, camera.position);
    if (_toH.dot(_camFwd) <= 0.12) { item.el.style.display = 'none'; continue; }
    v.project(camera);
    if (v.z > 1 || v.z < -1) { item.el.style.display = 'none'; continue; }
    const sx = (v.x * 0.5 + 0.5) * innerWidth;
    let sy = (-v.y * 0.5 + 0.5) * innerHeight;
    if (sx < 44 || sx > innerWidth - 44 || sy < minY || sy > maxY) { item.el.style.display = 'none'; continue; }
    for (const p of placed) {
      if (Math.abs(p.x - sx) < 88 && Math.abs(p.y - sy) < 30) {
        sy = p.y < sy ? Math.min(maxY, p.y + 32) : Math.max(minY, p.y - 32);
      }
    }
    placed.push({ x: sx, y: sy });
    item.el.style.display = '';
    item.el.style.left = Math.round(sx) + 'px';
    item.el.style.top = Math.round(sy) + 'px';
  }
}
function hideHints() {
  if (hintsTimer != null) { clearTimeout(hintsTimer); hintsTimer = null; }
  const el = $('hints');
  if (el) el.classList.remove('on');
}
function showHints() {
  const el = $('hints');
  if (!el || state.mode !== 'room') return;
  hideHints();
  el.replaceChildren();
  hintNodes = uniqueHotspots().map(h => {
    const span = document.createElement('span');
    span.className = 'hintTag';
    span.textContent = h.label;
    el.append(span);
    return { pos: h.pos, el: span };
  });
  positionHints();
  el.classList.add('on');
  hintsTimer = setTimeout(hideHints, 2600);
}
// Which poster is under the pointer: find the decal that was hit, then look its place up in the atlas
const ray = new THREE.Raycaster(), rayAt = new THREE.Vector2(), decalMeshes = [], mugMeshes = [];
function posterAt(x, y) {
  if (state.view !== 'board' || state.mode !== 'close') return null;
  ray.setFromCamera(rayAt.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  for (const h of ray.intersectObjects(decalMeshes, false)) { if (!h.uv) continue; const u = h.uv.x * meta.atlas, v = h.uv.y * meta.atlas;
    const i = PINS.findIndex(n => { const [a, b, w, k] = meta.decals[n].rect; return u >= a && v >= b && u <= a + w && v <= b + k; }); if (i >= 0 && SITES[i]) return SITES[i]; }
  return null;
}
function bookAt(x, y) {
  if (state.view !== 'shelf' || state.mode !== 'close') return false;
  ray.setFromCamera(rayAt.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  for (const h of ray.intersectObjects(decalMeshes, false)) { if (!h.uv) continue; const u = h.uv.x * meta.atlas, v = h.uv.y * meta.atlas;
    for (const [name, d] of Object.entries(meta.decals)) {
      if (d.kind !== 'spine') continue;
      const [a, b, w, k] = d.rect;
      if (u >= a && v >= b && u <= a + w && v <= b + k) return true;
    }
  }
  return false;
}
function wallHitAt(x, y) {
  if ((state.mode !== 'room' && state.mode !== 'close') || !wallMods.length) return null;
  ray.setFromCamera(rayAt.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  for (const w of wallMods) {
    const hit = w.hitTest?.(ray, state.mode, state.view);
    if (hit) return hit;
  }
  return null;
}
function showTipAt(x, y, text) {
  const tip = $('tip');
  tip.textContent = text;
  tip.classList.add('on');
  const tw = tip.offsetWidth || 160, th = tip.offsetHeight || 28;
  tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - tw - 10)) + 'px';
  tip.style.top = Math.max(8, Math.min(y + 12, innerHeight - th - 10)) + 'px';
}
function bindInput(deckAction) {
  function actionAt(x, y) {
    if (state.mode !== 'room' && !(state.mode === 'close' && state.view === 'decks')) return null;
    ray.setFromCamera(rayAt.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
    return deckAction(ray, state.mode === 'room');
  }
  function mugAt(x, y) {
  if (!mugMeshes.length) return null;
  if (state.mode !== 'room' && !(state.mode === 'close' && (state.view === 'desk' || state.view === 'disks'))) return null;
  ray.setFromCamera(rayAt.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), camera);
  if (!ray.intersectObjects(mugMeshes, false).length) return null;
  return SITES.find(s => s.name === 'Buy Me a Coffee') || null;
}
function handleTap(x, y, pType) {
    if (state.mode === 'flyin' || state.mode === 'os') return;
    const isTouch = pType === 'touch';
    const hs = hotAt(x, y, isTouch);
    $('tip').classList.remove('on');
    const action = actionAt(x, y); if (action) { hideHints(); action(); return; }
    const wh = wallHitAt(x, y); if (wh?.run) { hideHints(); wh.run(); return; }
    if (hs?.view === 'decks' && state.view === 'decks') { $('sleeves').showModal(); return; }
    if (bookAt(x, y)) { bookshelf.open(); return; }
    const pin = posterAt(x, y); if (pin) { go(pin); return; }
    const mug = mugAt(x, y); if (mug) { hideHints(); go(mug); return; }
    if (hs && hs.name === 'screen') { enterOS(); return; }
    if (hs && hs.view !== state.view) { goView(hs.view); return; }
    if (state.mode === 'close') { goView('wide'); return; }
    if (state.mode === 'room') showHints();
  }
  const pointers = new Map();
  let gesture = null, pinchDist = 0, pinchDolly = 0;
  function clearPointers() {
    pointers.clear();
    gesture = null;
    pinchDist = 0;
    orbit.dragging = false;
  }
  addEventListener('resize', resize);
  addEventListener('blur', clearPointers);
  addEventListener('pointermove', e => {
    ptr.x = e.clientX; ptr.y = e.clientY;
    if (!orbit.dragging && e.pointerType !== 'touch') {
      cam.px = (e.clientX / innerWidth - 0.5) * 2;
      cam.py = (e.clientY / innerHeight - 0.5) * 2;
    }
    if (orbit.dragging || pointers.size >= 2) { $('tip').classList.remove('on'); return; }
    if (state.mode !== 'room' && state.mode !== 'close') return;
    if (e.target !== gl) { $('tip').classList.remove('on'); return; }
    if (actionAt(e.clientX, e.clientY)) { gl.style.cursor = 'pointer'; $('tip').classList.remove('on'); return; }
    const wh = wallHitAt(e.clientX, e.clientY);
    if (wh) {
      gl.style.cursor = 'pointer';
      if (wh.tip && e.pointerType !== 'touch') showTipAt(e.clientX, e.clientY, wh.tip);
      else $('tip').classList.remove('on');
      return;
    }
    hover = hotAt(e.clientX, e.clientY, e.pointerType === 'touch');
    if (hover && hover.view === state.view) hover = null;
    const pin = posterAt(e.clientX, e.clientY);
    const book = bookAt(e.clientX, e.clientY);
    const mug = mugAt(e.clientX, e.clientY);
    gl.style.cursor = hover || (pin && pin.url) || book || mug ? 'pointer' : (state.mode === 'room' ? 'grab' : 'default');
    if ((hover || pin || book || mug) && e.pointerType !== 'touch') {
      const one = hover ? sitesFor(hover.name) : [];
      const text = book ? 'Always learning · See badges & credentials' : pin ? (pin.url ? 'Open ' + pin.name : pin.name + ', coming soon') : mug ? 'Buy Me a Coffee · Keep the desk lamp on' : (TIPS[hover.name] || hover.name) + (one.length === 1 ? ': ' + one[0].name : '');
      showTipAt(e.clientX, e.clientY, text);
    } else $('tip').classList.remove('on');
  });
  gl.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (state.mode === 'flyin' || state.mode === 'os') return;
    $('tip').classList.remove('on');
    closeMenu();
    const now = performance.now();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    try { gl.setPointerCapture(e.pointerId); } catch {}
    if (pointers.size === 1) {
      gesture = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: now, moved: false, pinched: false, type: e.pointerType };
      orbit.vy = 0; orbit.vp = 0;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      pinchDolly = cam.dolly;
      if (gesture) { gesture.pinched = true; gesture.moved = true; }
      orbit.dragging = false; orbit.vy = 0; orbit.vp = 0;
      hideHints();
    }
  });
  gl.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0 && state.mode !== 'os' && state.mode !== 'flyin') {
        const delta = (d - pinchDist) / Math.min(innerWidth, innerHeight);
        cam.dolly = Math.max(-0.25, Math.min(0.55, pinchDolly + delta * 1.15));
      }
      if (gesture) { gesture.pinched = true; gesture.moved = true; }
      return;
    }
    if (!gesture || gesture.id !== e.pointerId || gesture.pinched) return;
    const now = performance.now();
    const total = Math.hypot(e.clientX - gesture.sx, e.clientY - gesture.sy);
    if (total >= 10) gesture.moved = true;
    if (state.mode === 'room' && cam.k >= 1 && (orbit.dragging || total >= 8)) {
      if (!orbit.dragging) {
        orbit.dragging = true;
        hideHints();
        $('tip').classList.remove('on');
        gl.style.cursor = 'grabbing';
        gesture.lx = e.clientX; gesture.ly = e.clientY; gesture.lt = now;
        return;
      }
      const dx = e.clientX - gesture.lx, dy = e.clientY - gesture.ly;
      const dtMove = Math.max(0.004, (now - gesture.lt) / 1000);
      const sx = 2.6 / Math.min(innerWidth, 900), sy = 1.6 / Math.min(innerHeight, 800);
      const dyaw = dx * sx, dpitch = dy * sy;
      orbit.yaw = wrapYaw(orbit.yaw + dyaw);
      orbit.pitch = Math.max(-0.35, Math.min(0.35, orbit.pitch + dpitch));
      orbit.vy = Math.max(-8, Math.min(8, orbit.vy * 0.45 + (dyaw / dtMove) * 0.55));
      orbit.vp = Math.max(-4, Math.min(4, orbit.vp * 0.45 + (dpitch / dtMove) * 0.55));
    }
    gesture.lx = e.clientX; gesture.ly = e.clientY; gesture.lt = now;
  });
  function onPointerEnd(e) {
    const had = pointers.delete(e.pointerId);
    try { gl.releasePointerCapture(e.pointerId); } catch {}
    if (pointers.size < 2) pinchDist = 0;
    if (!had && (!gesture || gesture.id !== e.pointerId)) return;
    if (e.type === 'pointercancel') {
      orbit.dragging = false; orbit.vy = 0; orbit.vp = 0;
      if (pointers.size === 0) gesture = null;
      return;
    }
    if (gesture && gesture.id === e.pointerId) {
      const dx = e.clientX - gesture.sx, dy = e.clientY - gesture.sy;
      const distMoved = Math.hypot(dx, dy);
      const wasDrag = gesture.moved || distMoved >= 10;
      const wasPinch = gesture.pinched;
      const pType = gesture.type || e.pointerType;
      const sinceMove = performance.now() - gesture.lt;
      if (orbit.dragging) {
        orbit.dragging = false;
        gl.style.cursor = state.mode === 'room' ? 'grab' : 'default';
        if (sinceMove > 90 || CALM) { orbit.vy = 0; orbit.vp = 0; }
      }
      if (pointers.size === 0) gesture = null;
      if (wasPinch) return;
      if (!wasDrag) {
        handleTap(e.clientX, e.clientY, pType);
      } else if (state.mode === 'close') {
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepStation(dx < 0 ? 1 : -1);
        } else if (dy > 75 && Math.abs(dy) > Math.abs(dx) * 1.4) {
          goView('wide');
        }
      }
    }
  }
  gl.addEventListener('pointerup', onPointerEnd);
  gl.addEventListener('pointercancel', onPointerEnd);
  gl.addEventListener('wheel', e => { e.preventDefault(); if (state.mode !== 'os') cam.dolly = Math.max(-0.25, Math.min(0.55, cam.dolly - e.deltaY * 0.0012)); }, { passive: false });
  $('capPrev').addEventListener('click', () => { $('capPrev').blur(); stepStation(-1); });
  $('capNext').addEventListener('click', () => { $('capNext').blur(); stepStation(1); });
  const oc = os.canvas, map = e => { const r = oc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * OSW, (e.clientY - r.top) / r.height * OSH]; };
  oc.addEventListener('pointerdown', e => {
    e.preventDefault();
    const [x, y] = map(e), w = os.wins.at(-1);
    // A cropped window has nowhere to drag its title bar. Keep Close working.
    if (portrait.matches && w && y < w.y + 14 && x >= w.x + 14) return;
    oc.setPointerCapture(e.pointerId);
    os.pointer('move', x, y);
    os.pointer('down', x, y);
  });
  oc.addEventListener('pointermove', e => os.pointer('move', ...map(e)));
  oc.addEventListener('pointerup', e => os.pointer('up', ...map(e)));
  oc.addEventListener('pointercancel', e => os.pointer('up', ...map(e)));
  oc.addEventListener('contextmenu', e => e.preventDefault());
  $('osBack').addEventListener('click', () => { $('osBack').blur(); exitOS(); });
  addEventListener('keydown', e => {
    if ($('sleeves').open || $('bookshelf').open) return;
    if (e.key === 'Escape') { if (closeMenu()) return; if (state.mode === 'os') exitOS(os.printing ? 'printer' : 'wide'); else if (state.mode === 'close') goView('wide'); return; }
    if ($('menu').classList.contains('on')) return;
    if (e.target.closest?.('a, button') && !/^[1-9]$/.test(e.key)) return;
    if (state.mode === 'os') { if (os.key(e, true) || e.key === ' ' || e.key.startsWith('Arrow') || e.key === 'Backspace' || e.key === 'F5' || e.key === "'" || e.key === '/') e.preventDefault(); return; }
    if (state.mode === 'close' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); stepStation(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (e.key === 'Enter') enterOS();
    const vk = { 1: 'wide', 2: 'desk', 3: 'printer', 4: 'board', 5: 'shelf', 6: 'disks', 7: 'post', 8: 'window', 9: 'decks' }[e.key]; if (vk) goView(vk);
  });
  addEventListener('keyup', e => { if (state.mode === 'os') os.key(e, false); });
  $('sound').addEventListener('click', () => { if (A.on) A.disable(); else { A.enable(); if (state.power > 0) A.hum(); A.tone(660, 0, 0.08, 'triangle', 0.08); } $('sound').textContent = A.on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', !!A.on); $('sound').blur(); });
}

function closeMenu() { const was = $('menu').classList.contains('on'); $('menu').classList.remove('on'); $('menuBtn').setAttribute('aria-expanded', false); return was; }
$('menuBtn').addEventListener('click', () => { if (!closeMenu()) { $('menu').classList.add('on'); $('menuBtn').setAttribute('aria-expanded', true); } });

// ---------------------------------------------------------------- frame
if (Q.has('dbgfix')) resScale = 1;
let last = performance.now(), acc = 0, frames = 0, slow = 0, glowT = 0; const gc = document.createElement('canvas'); gc.width = 8; gc.height = 6; const gx = gc.getContext('2d', { willReadFrequently: true }); const glow = new THREE.Color();
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
let lift = 0; const right = new V3(), up = new V3(), fwd = new V3();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (FROZEN == null) { state.t += dt; frames++; acc += dt; if (acc > 1) { window.__fps = frames / acc; if (!Q.has('dbgfix') && state.t > 5 && state.mode !== 'flyin') { if (frames / acc < 45) { if (++slow > 2 && resScale > 0.55) { resScale *= 0.85; slow = 0; resize(); } } else slow = 0; } frames = 0; acc = 0; } } else { state.t = FROZEN; dt = 0; }
  const t = state.t; U.uTime.value = t;
  // power-up
  if (state.powerT < 0 && t > 1.6) { state.powerT = t; os.power(); A.crtOn(); }
  if (state.powerT >= 0) state.power = Math.min(1, (t - state.powerT) / 1.7); if (state.mode === 'os') state.power = 1;
  U.uOn.value = state.power; U.uWob.value = state.power < 1 ? Math.max(0, 1 - state.power) * Math.exp(-Math.max(0, state.power - 0.3) * 5) : 0;
  if (FROZEN == null) { os.update(dt, t); printer.update(dt); }
  for (const w of wallMods) w.update?.(t, dt);
  if (state.mode === 'os' && portrait.matches) syncPocket();
  if (os.on && !Q.has('dbgnoscr')) U.tScreen.value.needsUpdate = true;
  U.uFeed.value = printer.feed;
  // screen glow follows the picture
  if (os.on && (glowT -= 1) <= 0) { glowT = 5; gx.drawImage(os.canvas, 0, 0, 8, 6); const d = gx.getImageData(0, 0, 8, 6).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += Math.pow(d[i] / 255, 2.2); g += Math.pow(d[i + 1] / 255, 2.2); b += Math.pow(d[i + 2] / 255, 2.2); } glow.setRGB(r / 48, g / 48, b / 48); }
  const gk = state.power * (1 + 0.02 * Math.sin(t * 52)) * 2.6; const ug = U.uGlow.value; const lerp = FROZEN != null ? 1 : 0.2; ug.r += (glow.r * gk - ug.r) * lerp; ug.g += (glow.g * gk - ug.g) * lerp; ug.b += (glow.b * gk - ug.b) * lerp;
  screenHalo.material.uniforms.uCol.value.setRGB(ug.r * 0.1, ug.g * 0.1, ug.b * 0.1);
  // LEDs
  const led = (n, v) => { if (mats[n]) mats[n].uniforms.uOn.value = v; };
  const p1 = state.power > 0 ? 1 : 0; led('led_power', p1); led('led_turbo', p1); led('led_monitor', p1); led('decal_emit', p1); led('led_hdd', p1 && (Math.sin(t * 37) + Math.sin(t * 13.7) > 0.9 || (state.power < 1)) ? 1 : 0.04); led('led_fdd0', 0.03); led('led_fdd1', 0.03);
  led('led_printer', 1); led('led_printer2', printer.busy ? ((t * 6 | 0) & 1) : 0.03); led('led_radio', 1);
  const md = os.modem, fl = (s) => (Math.sin(t * 61 + s) + Math.sin(t * 23.3 + s * 2) > 0.3 ? 1 : 0.05);
  [md.carrier ? 1 : 0.04, 0.04, md.carrier ? 1 : 0.04, md.on ? 1 : 0.04, md.on && (md.rx > 0.1 || md.carrier && fl(1) > 0.5 && md.rx > 0.01) ? fl(1) : 0.04, md.on && md.tx > 0.1 ? fl(4) : 0.04, p1 ? 1 : 0.04, 1].forEach((v, i) => led('led_modem' + i, v));
  if (md.on && !md.carrier) { led('led_modem5', fl(2)); }
  if (mats.printhead) mats.printhead.uniforms.uMove.value.x = printer.headX;
  cord.rotation.z = Math.sin(t * 1.25) * 0.035 + Math.sin(t * 0.37) * 0.02; cord.rotation.x = Math.sin(t * 0.9 + 1) * 0.02;
  // camera
  if (cam.k < 1 && cam.to) { cam.k = FROZEN != null ? 1 : Math.min(1, cam.k + dt / cam.dur); const k = ease(cam.k); cam.pos.lerpVectors(cam.from.pos, cam.to.pos, k); cam.tgt.lerpVectors(cam.from.tgt, cam.to.tgt, k); cam.fov = cam.from.fov + (cam.to.fov - cam.from.fov) * k;
    if (cam.k >= 1 && cam.cb) { const cb = cam.cb; cam.cb = null; cb(); } }
  if (state.mode === 'room' && cam.k >= 1 && !orbit.dragging && FROZEN == null && !CALM && (Math.abs(orbit.vy) > 0.001 || Math.abs(orbit.vp) > 0.001)) {
    orbit.yaw = wrapYaw(orbit.yaw + orbit.vy * dt);
    orbit.pitch = Math.max(-0.35, Math.min(0.35, orbit.pitch + orbit.vp * dt));
    const damp = Math.exp(-5.5 * dt);
    orbit.vy *= damp; orbit.vp *= damp;
    if (Math.abs(orbit.vy) < 0.002) orbit.vy = 0;
    if (Math.abs(orbit.vp) < 0.002) orbit.vp = 0;
  }
  const inOS = state.mode === 'os', flying = state.mode === 'flyin';
  const flatGoal = inOS ? 1 : flying ? Math.max(0, (cam.k - 0.45) / 0.55) : 0; U.uFlat.value += (flatGoal - U.uFlat.value) * (FROZEN != null || inOS ? 1 : 0.25); if (!inOS && !flying && cam.k >= 1) U.uFlat.value *= 0.9;
  const amp = inOS || flying || orbit.dragging ? 0 : (state.mode === 'close' ? 0.02 : 0.055) * (PHONE() || CALM ? 0 : 1);
  const tx = cam.px * amp + Math.sin(t * 0.21) * 0.012 * (amp > 0 ? 1 : 0), ty = -cam.py * amp * 0.6 + Math.sin(t * 0.17 + 1) * 0.006 * (amp > 0 ? 1 : 0);
  const pl = FROZEN != null ? 1 : 0.06; cam.par.x += (tx - cam.par.x) * pl; cam.par.y += (ty - cam.par.y) * pl; const push = state.view === 'printer' && state.mode === 'close' && printer.busy ? 0.16 : 0; cam.par.z += ((inOS || flying ? 0 : cam.dolly + push) - cam.par.z) * (push ? pl * 0.12 : pl);
  if (state.mode === 'room' && cam.k >= 1) applyRoomOrbit(cam.pos, cam.tgt, _roomPos, _roomTgt);
  else { _roomPos.copy(cam.pos); _roomTgt.copy(cam.tgt); }
  fwd.subVectors(_roomTgt, _roomPos).normalize(); right.crossVectors(fwd, camera.up).normalize(); up.crossVectors(right, fwd);
  camera.position.copy(_roomPos).addScaledVector(right, cam.par.x).addScaledVector(up, cam.par.y).addScaledVector(fwd, cam.par.z);
  if (state.mode === 'room') {
    camera.position.x = Math.max(-1.42, Math.min(1.42, camera.position.x));
    camera.position.y = Math.max(0.35, Math.min(2.20, camera.position.y));
    camera.position.z = Math.max(-1.42, Math.min(1.56, camera.position.z));
  }
  camera.fov = cam.fov * (innerWidth / innerHeight < 1.2 && !inOS && !flying ? 1.0 : 1); camera.lookAt(_roomTgt.clone().addScaledVector(right, cam.par.x * 0.35).addScaledVector(up, cam.par.y * 0.35));
  // In a close-up, lift the picture so the caption and its links sit underneath
  const closeLift = state.view === 'decks' ? .025 : PHONE() ? .12 : .09;
  lift += ((state.mode === 'close' ? closeLift : 0) - lift) * (FROZEN != null || CALM ? 1 : Math.min(1, dt * 3));
  if (lift > 0.001) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * lift, innerWidth, innerHeight); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  if (hintsTimer != null) positionHints();
  U.uCam.value.copy(camera.position);
  halo.material.uniforms.uK.value = 1 - U.uFlat.value;
  const EXP = { printer: 1.7, board: 1.9, shelf: 1.75, window: 1.7, post: 1.7, disks: 1.6, walls: 1.65, arcade: 1.6, mapwall: 1.65, reel: 1.65 }; const eg = state.mode === 'room' || state.mode === 'flyin' || inOS ? 1.55 : (EXP[state.view] || 1.55);
  post.m.uniforms.uExp.value += (eg - post.m.uniforms.uExp.value) * (FROZEN != null ? 1 : Math.min(1, dt * 1.5));
  dust.material.uniforms.uFade.value = 1 - Math.min(1, U.uFlat.value * 3 + (flying ? 0.7 : 0));
  if (Q.has('dbgnopost')) renderer.render(scene, camera); else if (!(inOS && FROZEN == null && U.uFlat.value > 0.999)) post.render();
}
// If the room cannot load, the list of sites becomes the page
boot().catch(e => { console.error(e); document.body.classList.add('plain'); });
