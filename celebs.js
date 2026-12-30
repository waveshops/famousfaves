// Celebrity Brand Rooms: one room per celebrity along a gallery. ?capture skips the render loop (window.__draw renders one frame).
import * as THREE from 'three';
import { ROOMS } from './rooms.js?v=amzimg1';
import { fillShelf } from './books.js?v=bake1';

const $ = (s) => document.querySelector(s), canvas = $('#c'), CAPTURE = new URLSearchParams(location.search).has('capture');
const FONT = 'Anton,Impact,sans-serif', BODY = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const RW = 3.5, RD = 2.3, RH = 4.0, GAP = 0.3, STEP = RW + GAP, FOV = 46;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#fff3e2');
const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o }), flat = (o) => new THREE.MeshBasicMaterial(o);
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// Draws text centred in a box: wraps to at most `lines`, then shrinks until every line fits, so nothing is ever cut off.
const fitText = (g, text, x, y, w, h, font, max, lines = 1) => {
  const words = text.split(' ');
  for (let s = max; s > 6; s--) {
    g.font = font.replace('$', s);
    const L = ['']; for (const k of words) { const t = L[L.length - 1] ? L[L.length - 1] + ' ' + k : k; if (g.measureText(t).width <= w || !L[L.length - 1]) L[L.length - 1] = t; else L.push(k); }
    if (L.length <= lines && L.length * s * 1.16 <= h && L.every((l) => g.measureText(l).width <= w)) { g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + (i - (L.length - 1) / 2) * s * 1.16)); return; }
  }
};

scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c7b4, 2.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); scene.add(sun, sun.target);

const hits = [], rooms = [];
const box = (p, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
const plane = (p, w, h, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); p.add(o); return o; };

// ---------- products: original stand-in shapes in the room's colour, base at y = 0 ----------
const cyl = (p, rt, rb, h, m, y, seg = 28) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.y = y + h / 2; p.add(o); return o; };
const label = (r, w, h, dark) => flat({ map: ctex(Math.round(w * 1400), Math.round(h * 1400), (g, W, H) => { g.fillStyle = dark ? r.c : '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = dark ? r.ink : (r.ink === '#fff' ? r.c : r.ink); fitText(g, r.brand, W / 2, H / 2, W * 0.84, H * 0.8, `$px ${FONT}`, H * 0.7, 3); }) });
const SHAPES = {
  tube(g, r, m) { cyl(g, 0.055, 0.055, 0.07, m.dark, 0); const b = cyl(g, 0.085, 0.06, 0.3, m.main, 0.07); b.scale.z = 0.62; box(g, 0.17, 0.03, 0.02, m.main, 0, 0.385, 0); plane(g, 0.115, 0.1, label(r, 0.115, 0.1), 0, 0.23, 0.056); },
  stick(g, r, m) { cyl(g, 0.055, 0.055, 0.22, m.main, 0); cyl(g, 0.057, 0.057, 0.015, m.gold, 0.22); cyl(g, 0.055, 0.055, 0.19, m.dark, 0.235); plane(g, 0.09, 0.08, label(r, 0.09, 0.08), 0, 0.11, 0.057); },
  lipstick(g, r, m) { cyl(g, 0.06, 0.06, 0.18, m.dark, 0); cyl(g, 0.05, 0.05, 0.07, m.gold, 0.18); const t = cyl(g, 0.036, 0.036, 0.13, m.main, 0.25); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 20, 12), m.main); tip.position.y = 0.38; tip.scale.y = 1.2; g.add(tip); plane(g, 0.1, 0.08, label(r, 0.1, 0.08), 0, 0.09, 0.062); },
  jar(g, r, m) { cyl(g, 0.15, 0.14, 0.16, m.main, 0); cyl(g, 0.152, 0.152, 0.08, m.dark, 0.165); plane(g, 0.19, 0.09, label(r, 0.19, 0.09), 0, 0.08, 0.151); },
  jar2(g, r, m) { cyl(g, 0.115, 0.115, 0.25, m.main, 0); cyl(g, 0.12, 0.12, 0.08, m.white, 0.25); plane(g, 0.17, 0.13, label(r, 0.17, 0.13), 0, 0.125, 0.118); },
  perfume(g, r, m) { box(g, 0.23, 0.26, 0.1, m.main, 0, 0.13, 0); cyl(g, 0.03, 0.03, 0.03, m.gold, 0.26); cyl(g, 0.05, 0.05, 0.09, m.dark, 0.29); plane(g, 0.17, 0.12, label(r, 0.17, 0.12), 0, 0.13, 0.052); },
  palette(g, r, m) { box(g, 0.42, 0.03, 0.17, m.dark, 0, 0.015, 0.03); const l = box(g, 0.42, 0.24, 0.025, m.dark, 0, 0.14, -0.07); plane(g, 0.34, 0.15, label(r, 0.34, 0.15), 0, 0.15, -0.056); ['#7a4630', '#c98a6b', '#e8b7a0', '#a33f55', '#5c2b3a'].forEach((c, i) => box(g, 0.065, 0.012, 0.11, std(c), -0.16 + i * 0.08, 0.034, 0.03)); },
  compact(g, r, m) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 44), m.main); l.rotation.x = Math.PI / 2; l.position.set(0, 0.2, -0.1); g.add(l); cyl(g, 0.17, 0.17, 0.05, m.dark, 0, 44); cyl(g, 0.13, 0.13, 0.008, std('#f0b8a8'), 0.048, 44); plane(g, 0.2, 0.13, label(r, 0.2, 0.13), 0, 0.22, -0.083); },
  dropper(g, r, m) { cyl(g, 0.075, 0.075, 0.21, m.main, 0); cyl(g, 0.04, 0.04, 0.06, m.gold, 0.21); cyl(g, 0.025, 0.032, 0.1, m.dark, 0.27); plane(g, 0.11, 0.1, label(r, 0.11, 0.1), 0, 0.1, 0.077); },
  bar(g, r, m) { const b = box(g, 0.22, 0.42, 0.035, m.main, 0, 0.21, 0); box(g, 0.22, 0.05, 0.037, m.gold, 0, 0.025, 0); box(g, 0.22, 0.05, 0.037, m.gold, 0, 0.395, 0); plane(g, 0.2, 0.16, label(r, 0.2, 0.16), 0, 0.21, 0.019); g.rotation.x = -0.06; },
  box(g, r, m) { box(g, 0.42, 0.3, 0.16, m.main, 0, 0.15, 0); box(g, 0.43, 0.04, 0.17, m.gold, 0, 0.29, 0); plane(g, 0.34, 0.17, label(r, 0.34, 0.17), 0, 0.145, 0.082); },
  pouch(g, r, m) { const b = cyl(g, 0.15, 0.15, 0.36, m.main, 0, 4); b.rotation.y = Math.PI / 4; b.scale.z = 1; b.geometry.scale(1, 1, 1); b.scale.set(1, 1, 1); g.scale.z = 0.55; box(g, 0.215, 0.04, 0.2, m.gold, 0, 0.36, 0); plane(g, 0.19, 0.17, label(r, 0.19, 0.17), 0, 0.18, 0.109); },
  pump(g, r, m) { cyl(g, 0.09, 0.09, 0.27, m.main, 0); cyl(g, 0.045, 0.06, 0.04, m.white, 0.27); cyl(g, 0.014, 0.014, 0.05, m.white, 0.31); box(g, 0.13, 0.025, 0.045, m.white, -0.03, 0.37, 0); plane(g, 0.14, 0.13, label(r, 0.14, 0.13), 0, 0.14, 0.092); },
  deo(g, r, m) { const b = cyl(g, 0.09, 0.09, 0.22, m.main, 0); const t = cyl(g, 0.088, 0.09, 0.1, m.dark, 0.225); b.scale.z = t.scale.z = 0.6; plane(g, 0.12, 0.11, label(r, 0.12, 0.11), 0, 0.11, 0.056); },
  pack(g, r, m) { box(g, 0.42, 0.2, 0.2, m.main, 0, 0.1, 0); box(g, 0.2, 0.02, 0.11, m.white, 0, 0.21, 0); plane(g, 0.32, 0.13, label(r, 0.32, 0.13), 0, 0.1, 0.102); },
  duffel(g, r, m) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.24, 8, 24), m.main); b.rotation.z = Math.PI / 2; b.position.y = 0.13; g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 28, Math.PI), m.dark); h.position.set(0, 0.24, 0); g.add(h); plane(g, 0.17, 0.08, label(r, 0.17, 0.08), 0, 0.13, 0.133); },
  backpack(g, r, m) { box(g, 0.27, 0.33, 0.13, m.main, 0, 0.165, 0); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.13, 28, 1, false, 0, Math.PI), m.main); t.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'YXZ'); t.rotation.set(-Math.PI / 2, 0, 0); t.scale.z = 0.5; box(g, 0.21, 0.15, 0.04, m.dark, 0, 0.1, 0.08); const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.01, 8, 20, Math.PI), m.dark); h.position.y = 0.33; g.add(h); plane(g, 0.16, 0.08, label(r, 0.16, 0.08), 0, 0.1, 0.102); },
  case(g, r, m) { box(g, 0.27, 0.34, 0.14, m.main, 0, 0.2, 0); for (const x of [-0.08, 0, 0.08]) box(g, 0.012, 0.32, 0.146, m.dark, x, 0.2, 0); for (const x of [-0.1, 0.1]) { box(g, 0.035, 0.03, 0.05, m.dark, x, 0.015, 0.03); box(g, 0.012, 0.1, 0.012, m.gold, x * 0.6, 0.42, -0.04); } box(g, 0.14, 0.018, 0.02, m.dark, 0, 0.475, -0.04); plane(g, 0.17, 0.08, label(r, 0.17, 0.08), 0, 0.2, 0.076); },
};

// ---------- rooms ----------
const loader = new THREE.TextureLoader(), GOLD = std('#d6a94a', { metalness: 0.35, roughness: 0.35 }), WHITE = std('#ffffff');
const CX = [-0.58, 0.58], SY = [2.02, 1.17, 0.32], UH = 2.87, SW = 2.5, SZ = -RD + 0.2;
const floorMat = flat({ map: ctex(256, 256, (g, w) => { g.fillStyle = '#f7e6cf'; g.fillRect(0, 0, w, w); g.fillStyle = '#efd9bb'; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); }) });
floorMat.map.wrapS = floorMat.map.wrapT = THREE.RepeatWrapping; floorMat.map.repeat.set(ROOMS.length * STEP / 1.2 + 8, 14);
const total = ROOMS.length * STEP, ground = plane(scene, total + 10, 16, floorMat, (total - STEP) / 2, -0.001, 5); ground.rotation.x = -Math.PI / 2;

ROOMS.forEach((r, i) => {
  const g = new THREE.Group(); g.position.x = i * STEP; scene.add(g); rooms.push(g);
  const wall = std(r.wall, { roughness: 0.9 }), main = std(r.c), dark = std(new THREE.Color(r.c).multiplyScalar(0.55));
  const m = { main, dark, gold: GOLD, white: WHITE };
  box(g, RW, RH, 0.1, wall, 0, RH / 2, -RD - 0.05);
  for (const s of [-1, 1]) box(g, GAP / 2, RH, RD + 0.1, wall, s * (RW / 2 + GAP / 4), RH / 2, -RD / 2);
  for (const s of [-1, 1]) box(g, GAP / 2, RH, 0.06, main, s * (RW / 2 + GAP / 4), RH / 2, 0.03);
  const rug = plane(g, RW, RD, flat({ color: new THREE.Color(r.wall).lerp(new THREE.Color(r.c), 0.35) }), 0, 0.004, -RD / 2); rug.rotation.x = -Math.PI / 2;
  // sign: on the back wall above the shelf, so it is in view whenever the shelf is
  const sw = 2.5, sh = 0.62; box(g, sw + 0.08, sh + 0.08, 0.06, GOLD, 0, 3.42, SZ - 0.05);
  plane(g, sw, sh, flat({ map: ctex(1250, 310, (k, w, h) => { k.fillStyle = r.c; k.fillRect(0, 0, w, h); k.fillStyle = r.ink; fitText(k, r.name.toUpperCase(), w / 2, h * 0.38, w * 0.9, h * 0.58, `$px ${FONT}`, 160); fitText(k, r.brand, w / 2, h * 0.8, w * 0.9, h * 0.28, `600 $px ${BODY}`, 66); }) }), 0, 3.42, SZ - 0.018);
  // shelf unit
  box(g, SW, UH, 0.05, std('#fffaf2', { roughness: 0.9 }), 0, UH / 2 + 0.02, -RD + 0.03);
  for (const x of [-SW / 2 - 0.03, 0, SW / 2 + 0.03]) box(g, 0.06, UH + 0.06, 0.36, main, x, UH / 2 + 0.03, SZ);
  box(g, SW + 0.12, 0.06, 0.36, main, 0, UH + 0.03, SZ); box(g, SW + 0.12, 0.3, 0.36, main, 0, 0.15, SZ);
  for (const y of SY) box(g, SW, 0.035, 0.36, main, 0, y - 0.0175, SZ);
  const slots = [['photo', 0], ['prod', 0], ['prod', 1], ['photo', 1], ['prod', 2], ['prod', 3]];
  slots.forEach(([kind, n], s) => {
    const x = CX[s % 2] * 1.06, y = SY[Math.floor(s / 2)], z = SZ;
    if (kind === 'photo') {
      const f = new THREE.Group(); f.position.set(x, y, z + 0.02); f.rotation.x = -0.05; g.add(f);
      const ph = 0.71, pw = ph * 0.8; box(f, pw + 0.07, ph + 0.07, 0.03, GOLD, 0, ph / 2 + 0.035, 0); box(f, pw + 0.03, ph + 0.03, 0.03, WHITE, 0, ph / 2 + 0.035, 0.003);
      const t = loader.load(`./photos/${r.id}-${n + 1}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const p = plane(f, pw, ph, flat({ map: t }), 0, ph / 2 + 0.035, 0.02); p.userData = { room: i, photo: n }; hits.push(p);
    } else {
      const pr = r.p[n], o = new THREE.Group(); SHAPES[pr.k](o, r, m); const bb = new THREE.Box3().setFromObject(o).getSize(V()), k = Math.min(0.56 / bb.y, 0.74 / bb.x, 0.3 / bb.z, 1.7); o.scale.multiplyScalar(k); o.position.set(x, y + 0.17, z - 0.02); g.add(o); pr.obj = o; pr.k = o.scale.clone(); pr.y = y; pr.x = x;
      const tw = 1.08, th = 0.18; plane(g, tw, th, flat({ map: ctex(864, 144, (k, w, h) => { k.fillStyle = '#fff'; k.fillRect(0, 0, w, h); k.strokeStyle = r.c; k.lineWidth = 6; k.strokeRect(3, 3, w - 6, h - 6); k.fillStyle = '#1d1420'; fitText(k, pr.t, w / 2, h / 2 + 2, w * 0.93, h * 0.86, `700 $px ${BODY}`, 64, 2); }) }), x, y + 0.075, SZ + 0.187);
      const hit = plane(g, 1.16, 0.8, flat({ transparent: true, opacity: 0, depthWrite: false }), x, y + 0.4, SZ + 0.2); hit.userData = { room: i, prod: n }; hits.push(hit);
    }
  });
});

// ---------- highlight: one product at a time glows, lifts and twinkles ----------
const LIT_S = 2.8, uT = { value: 0 }, CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const glowTex = ctex(256, 256, (g) => { const d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.45, 'rgba(255,255,255,.62)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); });
const magic = (parent, w, h, d, n, size) => {
  const glow = plane(parent, w, h, flat({ map: glowTex, transparent: true, depthWrite: false }), 0, h / 2, -d);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * w * 0.92; pos[i * 3 + 1] = Math.random() * h; pos[i * 3 + 2] = i % 3 ? d : -d * 0.8; seed[i] = Math.random(); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: uT, a: { value: 1 }, px: { value: 1 }, h: { value: h } },
    vertexShader: `attribute float seed;uniform float t,px,h;varying float tw;varying vec3 col;
void main(){vec3 p=position;p.y=mod(p.y-t*(.09+.1*seed)*h,h);p.x+=sin(t*1.3+seed*40.)*.03*h;tw=pow(.5+.5*sin(t*(3.+4.*seed)+seed*60.),2.)*smoothstep(0.,.12,p.y/h)*(1.-smoothstep(.86,1.,p.y/h));
col=seed<.55?vec3(1.):seed<.8?vec3(1.,.72,.12):vec3(.55,.83,1.);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.5+.8*fract(seed*7.))*(.55+.45*tw)/-m.z;}`,
    fragmentShader: `uniform float a;varying float tw;varying vec3 col;
void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float r=length(p),star=(1.-smoothstep(0.,.09,p.x*p.y*4.))*(1.-smoothstep(.25,1.,r)),core=1.-smoothstep(.12,.34,r),halo=(1.-smoothstep(0.,1.,r))*.3;gl_FragColor=vec4(col,clamp(star+core+halo,0.,1.)*tw*a);
#include <colorspace_fragment>
}`
  });
  const pts = new THREE.Points(geo, mat); pts.renderOrder = 5; pts.frustumCulled = false; parent.add(pts);
  return (color, a, pxScale) => { glow.material.color.set(color); glow.material.opacity = Math.min(1, a); mat.uniforms.a.value = a; mat.uniforms.px.value = size * pxScale; };
};
const fx = new THREE.Group(); scene.add(fx); const fxSet = magic(fx, 1.12, 0.66, 0.13, 80, 0.15);
let lit = 0, litT = 0;

// ---------- the lit product again, large and turning on a stand ----------
const spin = new THREE.Scene(), sCam = new THREE.PerspectiveCamera(26, 1, 0.1, 20), turn = new THREE.Group(), stand = std('#fff'), spinV = $('#spinV'); spin.add(turn);
spin.add(new THREE.HemisphereLight(0xffffff, 0xd9c7b4, 2.1)); const sKey = new THREE.DirectionalLight(0xffffff, 1.6); sKey.position.set(1.5, 3, 4); spin.add(sKey);
cyl(spin, 0.5, 0.54, 0.09, stand, -0.11, 56); cyl(spin, 0.51, 0.51, 0.018, flat({ color: '#f5d784' }), -0.019, 56);
const back = new THREE.Group(); spin.add(back); const backSet = magic(back, 1.5, 1.3, 0.55, 60, 0.19);
sCam.position.set(0, 0.95, 3.35); sCam.lookAt(0, 0.5, 0);
const setLit = (n) => {
  lit = n; litT = 0; const r = ROOMS[cur], p = r.p[n]; turn.clear(); const o = p.obj.clone(); o.scale.copy(p.k); o.position.set(0, 0, 0); o.rotation.y = 0;
  const bb = new THREE.Box3().setFromObject(o), s = bb.getSize(V()), c = bb.getCenter(V()), k = Math.min(0.98 / s.y, 0.98 / Math.hypot(s.x, s.z)); o.scale.multiplyScalar(k); o.position.set(-c.x * k, -bb.min.y * k, -c.z * k); turn.add(o);
  stand.color.set(r.c); $('#spin b').replaceChildren(p.t, Object.assign(document.createElement('i'), { textContent: 'Tap to see it' }));
};
$('#spin').onclick = () => open({ room: cur, prod: lit });
let spinR = null;
const drawAll = () => {
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); renderer.autoClear = true; renderer.render(scene, camera);
  const b = spinR; renderer.autoClear = false; renderer.setViewport(b.x, H - b.bottom, b.width, b.height); renderer.setScissor(b.x, H - b.bottom, b.width, b.height); renderer.setScissorTest(true); renderer.clearDepth(); renderer.render(spin, sCam);
};

// ---------- camera: frame the sign and the whole shelf at any screen shape ----------
let cur = 0, yaw = 0, pitch = 0, from = null, tw = 1, W = 1, H = 1;
const pose = { x: 0, back: 0 };
const bars = () => ({ top: $('#top').getBoundingClientRect().bottom, bot: innerHeight - $('#nav').getBoundingClientRect().top });
let dist = 5, midY = 1.9;
const mq = $('#mq'), small = () => innerWidth < 800, side = () => (document.body.classList.contains('mqoff') ? 0 : mq.offsetWidth + (small() ? 14 : 32));
const fit = () => {
  W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H;
  const { top, bot } = bars(), wide = W / H > 1.15, low = wide ? 0 : clamp(H * 0.17, 104, 170), shift = wide ? 0 : side(), free = Math.max(0.4, (H - top - bot - low) / H), vt = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const needH = 3.9, needW = 2.8; dist = Math.max(needH / (2 * vt * free), needW / (2 * vt * camera.aspect * (W - shift) / W));
  camera.setViewOffset(W, H, shift / 2, 0, W, H); // centre the room in the space left of the marquee
  mq.style.top = top + 'px'; mq.style.height = H - top - bot + 'px';
  camera.updateProjectionMatrix();
  midY = 1.88 + ((bot + low - top) / H) * -vt * dist; // centre the room in the space between the bars
  const sp = $('#spin'), room = W / 2 - 1.36 * H / (2 * vt * dist), boxW = Math.min(320, room - 16); sp.classList.toggle('low', !wide); // room: free width left of the shelf
  spinV.style.width = spinV.style.height = (wide ? Math.min(300, boxW - 8, (H - top - bot) * 0.62) : low) + 'px';
  sp.style.cssText = wide ? `width:${boxW}px;left:${(room - boxW) / 2}px;top:${(top + H - bot) / 2}px;transform:translateY(-50%)` : `left:4px;bottom:${bot}px;max-width:${W - side() - 8}px`;
  spinR = spinV.getBoundingClientRect();
};
const SHELF_Z = -RD + 0.38;
const place = () => {
  const cx = pose.x, z = SHELF_Z + dist + pose.back;
  camera.position.set(cx + Math.sin(yaw) * 1.1, midY + pitch, z); camera.lookAt(cx, midY, SHELF_Z - 0.2);
  sun.position.set(cx + 1.5, 4.5, 5); sun.target.position.set(cx, 1.2, -RD);
};
const names = $('#list');
ROOMS.forEach((r, i) => { const b = document.createElement('button'); b.style.cssText = `--c:${r.c};--k:${r.ink}`; b.innerHTML = `<b>${r.name}</b><i>${r.brand}</i>`; b.onclick = () => { go(i); $('#rooms').close(); }; names.append(b); });
const log = (n, p) => window.gtag && gtag('event', n, p);
const showStars = (on) => { document.body.classList.toggle('mqoff', !on); fit(); };
const go = (i, now) => {
  if (!now && small()) showStars(false);
  cur = (i + ROOMS.length) % ROOMS.length; const r = ROOMS[cur]; from = { x: pose.x }; tw = now ? 1 : 0; if (now) pose.x = cur * STEP;
  yaw = pitch = 0; setLit(0); $('#where').innerHTML = `<b>${r.name}</b><i>Room ${cur + 1} of ${ROOMS.length}</i>`; document.documentElement.style.setProperty('--c', r.c); document.documentElement.style.setProperty('--k', r.ink);
  history.replaceState(null, '', '#' + r.id); log('room_view', { room: r.id });
};
const step = (dt) => {
  if (tw < 1) { tw = Math.min(1, tw + dt / 0.9); const k = tw * tw * (3 - 2 * tw); pose.x = from.x + (cur * STEP - from.x) * k; pose.back = Math.sin(Math.PI * k) * 1.3; }
  const a = performance.now() / 1000; if (!CALM) uT.value += dt;
  if (tw === 1 && !document.querySelector('dialog[open]')) { litT += dt; if (litT > LIT_S) setLit((lit + 1) % 4); }
  const R0 = ROOMS[cur], on = clamp(Math.min(litT, LIT_S - litT) / 0.35, 0, 1), up = on * on * (3 - 2 * on);
  R0.p.forEach((p, i) => { const e = i === lit ? up : 0; p.obj.rotation.y = Math.sin(a * 1.1 + i) * 0.16; p.obj.scale.copy(p.k).multiplyScalar(1 + 0.03 * e); p.obj.position.y = p.y + 0.17 + 0.012 * e; });
  fx.position.set(cur * STEP + R0.p[lit].x, R0.p[lit].y + 0.16, SZ); const dpr = renderer.getPixelRatio(); fxSet(R0.c, up * (0.88 + 0.12 * Math.sin(a * 5)), H * dpr / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))));
  if (!CALM) turn.rotation.y += dt * 1.5; backSet(R0.c, 0.55, spinR.height * dpr / (2 * Math.tan(THREE.MathUtils.degToRad(13))));
  rooms.forEach((g, i) => { g.visible = i === cur || (tw < 1 && Math.abs(g.position.x - pose.x) < STEP * (1 + Math.ceil(camera.aspect * 1.4))); }); // only the current room at rest, so no neighbour's sign is cut by the screen edge
  scene.background.lerp(new THREE.Color(ROOMS[cur].wall).lerp(new THREE.Color('#ffffff'), 0.45), tw < 1 ? 0.12 : 1);
  place();
};

// ---------- cards ----------
const card = $('#card');
let CRED = {}; fetch('./credits.json').then((x) => x.json()).then((x) => { x.forEach((c) => { CRED[c.file] = c; }); });
const open = ({ room, prod, photo }) => {
  const r = ROOMS[room]; $('#cb').style.cssText = `--c:${r.c};--k:${r.ink}`;
  if (prod != null) {
    const p = r.p[prod]; if (room === cur) setLit(prod); const im = $('#cImg'); im.hidden = !p.img; if (p.img) { im.src = p.img; im.alt = p.t; } $('#cT').textContent = p.t; $('#cS').textContent = `${r.brand} · ${r.name}`; $('#cN').textContent = r.id === 'hailey' ? 'Rhode is sold on Amazon by outside sellers. Check the seller and price before you buy.' : p.img ? 'Photo from Amazon. See price and seller on Amazon.' : 'Shape shown is a stand-in. See real photos, price and seller on Amazon.';
    const a = $('#cA'); a.hidden = false; a.href = p.url; a.onclick = () => log('buy_click', { room: r.id, item: p.t, store: 'amazon' });
  } else {
    const f = `${r.id}-${photo + 1}.jpg`, c = CRED[f]; $('#cImg').hidden = false; $('#cImg').src = './photos/' + f; $('#cImg').alt = r.name; $('#cT').textContent = r.name; $('#cS').textContent = r.brand; $('#cA').hidden = true; $('#cN').textContent = c ? `Photo: ${c.by}, ${c.lic}. Background changed.` : '';
  }
  card.showModal();
};
for (const d of document.querySelectorAll('dialog')) { d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.x')) d.close(); }); }
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1); $('#where').onclick = () => $('#rooms').showModal(); fillShelf($('#shelf'), log); const openBooks = () => { $('#books').showModal(); log('books_open', {}); }; $('#shop').onclick = openBooks;
const linked = /^#book-[\w-]+$/.test(location.hash) && $(location.hash); // famousfaves.com/#book-baking opens the shelf at that book
if (linked) { openBooks(); linked.scrollIntoView({ block: 'center' }); }
$('#info').onclick = () => $('#about').showModal();
addEventListener('keydown', (e) => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });

// ---------- drag to look, swipe to change room, tap to shop ----------
const ray = new THREE.Raycaster(); let dn = null;
const pick = (x, y) => { ray.setFromCamera(new THREE.Vector2((x / W) * 2 - 1, 1 - (y / H) * 2), camera); const h = ray.intersectObjects(hits.filter((o) => o.userData.room === cur))[0]; return h && h.object.userData; };
canvas.addEventListener('pointerdown', (e) => { dn = { x: e.clientX, y: e.clientY, t: performance.now(), yaw, pitch }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!dn) { const h = pick(e.clientX, e.clientY); canvas.style.cursor = h ? 'pointer' : 'grab'; if (h && h.prod != null) { if (h.prod !== lit) setLit(h.prod); else litT = Math.min(litT, LIT_S / 2); } return; } yaw = clamp(dn.yaw - (e.clientX - dn.x) / W * 1.6, -0.7, 0.7); pitch = clamp(dn.pitch + (e.clientY - dn.y) / H * 1.2, -0.5, 0.5); });
canvas.addEventListener('pointerup', (e) => { if (!dn) return; const dx = e.clientX - dn.x, d = Math.hypot(dx, e.clientY - dn.y), q = performance.now() - dn.t; dn = null; if (d < 8) { const h = pick(e.clientX, e.clientY); if (h) open(h); } else if (q < 350 && Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); });
canvas.addEventListener('pointercancel', () => { dn = null; });

// ---------- marquee: the book, featured look pages, then every star; the second copy makes the loop seamless ----------
const BOOK = 'https://www.etsy.com/listing/4649578056/celebrity-brands-shopping-book-11-stars';
const PAGES = [
  ['./dress-like-them/', './dress-like-them/tile.jpg', 'Dress like them', '--c:#FF5C8A;--k:#2A1033', 'dress-like-them'],
  ['./paris-supernatural/', './paris-supernatural/tile.jpg', 'Paris @ Supernatural', '--c:#163B4D;--k:#fff', 'paris-supernatural'],
  ['./kardashian-looks/', './kardashian-looks/tile.jpg', 'Kardashian looks', '--c:#2A5C45;--k:#fff', 'kardashian-looks'],
];
for (const copy of [0, 1]) [null, ...ROOMS].forEach((r, i) => {
  const a = document.createElement('a'); a.draggable = false; if (copy) { a.tabIndex = -1; a.setAttribute('aria-hidden', 'true'); }
  a.style.cssText = r ? `--c:${r.c};--k:${r.ink}` : '--c:#FFD23F;--k:#2A1033'; a.href = r ? '#' + r.id : BOOK;
  a.innerHTML = r ? `<img src="./photos/${r.id}-1.jpg" width="600" height="750" alt=""><b>${r.name}</b>` : '<img src="./book/pages/01.jpg" width="850" height="1100" alt=""><b>Get the book</b>';
  if (r) a.onclick = (e) => { e.preventDefault(); a.blur(); log('marquee_click', { room: r.id }); go(i - 1); };
  else { a.target = '_blank'; a.rel = 'noopener'; a.onclick = () => log('buy_click', { item: 'Famous Faves book', store: 'etsy' }); }
  mq.firstElementChild.append(a);
  if (!r) {
    PAGES.forEach(([href, img, label, style, page]) => {
      const d = a.cloneNode(); d.removeAttribute('target'); d.removeAttribute('rel'); d.style.cssText = style; d.href = href;
      d.innerHTML = `<img src="${img}" width="600" height="750" alt=""><b>${label}</b>`; d.onclick = () => log('marquee_click', { page });
      d.draggable = false; mq.firstElementChild.append(d);
    });
  }
});
// It scrolls by itself; hovering pauses it, and a swipe, drag or wheel moves it either way.
{
  const strip = mq.firstElementChild, still = matchMedia('(prefers-reduced-motion: reduce)');
  let y = 0, v = 0, hover = false, grab = null, wait = 1200, last = performance.now();
  const place = () => { const half = strip.offsetHeight / 2; if (half) { y = ((y % half) + half) % half; strip.style.transform = `translateY(${-y}px)`; } };
  const tick = (now) => {
    const dt = Math.min(50, now - last); last = now;
    if (!grab) {
      if (Math.abs(v) > 0.02) { y += v * dt; v *= Math.exp(-dt / 280); wait = 900; }
      else if (wait > 0) wait -= dt;
      else if (!hover && !still.matches && !mq.querySelector(':focus-visible')) y += (strip.offsetHeight / 2 / 50000) * dt;
      place();
    }
    requestAnimationFrame(tick);
  };
  mq.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  mq.addEventListener('pointerleave', () => { hover = false; });
  mq.addEventListener('pointerdown', (e) => { if (e.button || grab) return; v = 0; grab = { id: e.pointerId, from: e.clientY, y, at: e.clientY, t: performance.now(), moved: false }; });
  addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    if (!grab.moved && Math.abs(e.clientY - grab.from) < 7) return;
    grab.moved = true; mq.classList.add('drag');
    const now = performance.now(), dt = Math.max(1, now - grab.t); v = v * 0.6 + ((grab.at - e.clientY) / dt) * 0.4; grab.at = e.clientY; grab.t = now;
    y = grab.y + grab.from - e.clientY; place();
  });
  const drop = (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    if (performance.now() - grab.t > 90) v = 0;
    v = clamp(v, -3, 3); wait = 900; mq.classList.remove('drag');
    if (grab.moved) { const stop = (c) => { c.preventDefault(); c.stopPropagation(); }; mq.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => mq.removeEventListener('click', stop, true), 60); }
    grab = null;
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  mq.addEventListener('dragstart', (e) => e.preventDefault());
  mq.addEventListener('wheel', (e) => { e.preventDefault(); v = 0; wait = 900; y += e.deltaY * (e.deltaMode === 1 ? 16 : 1); place(); }, { passive: false });
  mq.addEventListener('focusin', (e) => { if (!e.target.matches(':focus-visible')) return; mq.scrollTop = 0; y = Math.max(0, e.target.offsetTop - strip.offsetTop - 8); place(); });
  requestAnimationFrame(tick);
}
$('#mqT').onclick = () => showStars(true);

addEventListener('resize', fit);
const start = Math.max(0, ROOMS.findIndex((r) => '#' + r.id === location.hash));
document.fonts.load('40px Anton').finally(() => {});
fit(); go(start, true);
const draw = () => { step(1 / 60); drawAll(); };
window.__go = (i) => { go(i, true); fit(); draw(); }; window.__draw = draw; window.__pick = pick;
if (!CAPTURE) { let last = performance.now(); renderer.setAnimationLoop((t) => { step(Math.min(0.05, (t - last) / 1000)); last = t; drawAll(); }); } else draw();
window.__step = (s) => { for (let i = 0; i < s * 60; i++) step(1 / 60); drawAll(); }; window.__lit = () => lit;
window.__ready = true;
