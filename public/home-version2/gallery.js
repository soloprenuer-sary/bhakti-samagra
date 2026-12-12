import * as THREE from './lib/three.module.js';

const BASE = '/home-version2/';
// [slug, name, deity, finish, height cm, pose, short note] in walking order: five, five, four
const P = [
  ['vighnaharta-ganesha', 'Vighnaharta Ganesha', 'Lord Ganesha', 'Black', '', 'Seated', 'The remover of obstacles, greeting you at the door.'],
  ['shiva-mahayogi', 'Mahayogi Shiva', 'Lord Shiva', 'Black', '8.9', 'Meditation', 'Shiva in deep meditation, calm and still.'],
  ['shiva-standing', 'Mahayogi Shiva, Standing', 'Lord Shiva', 'Grey', '', 'Standing', 'Flowing drapes and the trident in stone grey.'],
  ['nataraja', 'Nataraja', 'Lord Shiva', 'Golden', '10.2', 'Cosmic dance', 'The cosmic dancer within an open ring of flames.'],
  ['krishna-shyamsundar', 'Shyamsundar Krishna', 'Lord Krishna', 'Black', '10.2', 'With flute', 'Krishna playing the flute beside his butter pot.'],
  ['ram-darbar', 'Ram Darbar', 'Lord Ram', 'Black', '8', 'Seated court', 'Ram, Sita and Lakshman enthroned, Hanuman at their feet.'],
  ['panchmukhi-hanuman', 'Panchmukhi Hanuman', 'Lord Hanuman', 'Orange black', '9', 'Blessing', 'The five-faced Hanuman on a carved throne.'],
  ['dhyanveer-hanuman', 'Dhyanveer Hanuman', 'Lord Hanuman', 'Black', '8.3', 'Meditation', 'Hanuman seated in meditation.'],
  ['ram-rasik-hanuman', 'Shri Ram Rasik Hanuman', 'Lord Hanuman', 'Orange black', '8', 'Bhajan', 'Hanuman kneeling, absorbed in bhajan.'],
  ['maa-kali', 'Maa Kali', 'Maa Kali', 'Black', '9', 'Boon-giving', 'The fierce mother, with many arms and a garland.'],
  ['ayyappa-swamy', 'Ayyappa Swamy', 'Lord Ayyappa', 'Black', '9', 'Blessing', 'Ayyappa seated within his arch.'],
  ['murugan-golden', 'Arulmigu Murugan, Golden', 'Lord Murugan', 'Golden', '10.2', 'Standing', 'Murugan standing tall with his vel.'],
  ['murugan-black', 'Arulmigu Murugan', 'Lord Murugan', 'Black', '', 'Standing', 'The same crowned figure in deep black.'],
  ['tian-tan-buddha', 'Tian Tan Buddha', 'Lord Buddha', 'Grey', '', 'On lotus', 'The serene Buddha on a lotus base.']
];

const $ = (id) => document.getElementById(id);
const R = 11, H = 8, GAP = 24, DOOR = .27;            // hall radius, wall height, hall spacing, half doorway (radians)
const halls = [0, -GAP, -GAP * 2];
const names = ['Hall of Beginnings', 'Hall of Devotion', 'Hall of Shakti and the South'];
const phone = () => innerWidth < 760;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = $('view');

/* ---------- panel and lists work even without 3D ---------- */
const panel = $('panel');
let at = -1, renderer = null;
function openPage(name) {
  const on = name !== 'museum';
  panel.classList.toggle('open', on); panel.inert = !on; panel.setAttribute('aria-hidden', String(!on)); document.body.classList.toggle('open', on);
  panel.querySelectorAll('[data-page]').forEach((d) => { d.hidden = d.dataset.page !== name; });
  document.querySelectorAll('nav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.go === name));
  panel.scrollTop = 0;
}
document.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', (e) => { e.preventDefault(); openPage(el.dataset.go); }));
P.forEach((p, i) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button"><img src="${BASE}img/${p[0]}.webp" alt="" loading="lazy"><b>${p[1]}</b><span>${p[2]}</span></button>`;
  li.firstChild.onclick = () => { if (!renderer) { location.href = '/product/' + p[0]; return; } openPage('museum'); go(i); };
  $('list').append(li);
  const t = document.createElement('li');
  t.innerHTML = `<button type="button" aria-label="${p[1]}" title="${p[1]}"><img src="${BASE}img/${p[0]}.webp" alt=""></button>`;
  t.firstChild.onclick = () => go(i);
  $('thumbs').append(t);
});

try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch { document.body.classList.remove('loading'); openPage('collection'); }
if (renderer) await build();

async function build() {
await Promise.race([document.fonts.load('40px Marcellus'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, .1, 200);

/* ---------- painted surfaces, drawn here so nothing is downloaded ---------- */
function paint(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);
function grain(g, w, h, n) { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,250,238,.16)' : 'rgba(128,96,60,.12)'; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 3), rnd(1, 3)); } }
const stone = paint(1024, 1024, (g) => {
  g.fillStyle = '#e9d6b4'; g.fillRect(0, 0, 1024, 1024);
  for (let y = 0, row = 0; y < 1024; y += 128, row++) for (let x = (row % 2) * -128; x < 1024; x += 256) {
    g.fillStyle = `rgba(${Math.random() < .5 ? '255,246,225' : '160,120,74'},${rnd(0, .14)})`; g.fillRect(x, y, 256, 128);
    g.fillStyle = 'rgba(104,74,44,.34)'; g.fillRect(x, y, 256, 3); g.fillRect(x, y, 3, 128);
    g.fillStyle = 'rgba(255,250,235,.55)'; g.fillRect(x + 3, y + 3, 253, 3);
  }
  grain(g, 1024, 1024, 14000);
}, [7, 1.15]);
const carved = paint(256, 256, (g) => { g.fillStyle = '#e4cda4'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 2600); }, [1, 1]);
const floorTex = paint(2048, 2048, (g) => {
  g.fillStyle = '#e3cba2'; g.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 90; i++) {                        // marble veins
    g.strokeStyle = `rgba(150,108,66,${rnd(.05, .16)})`; g.lineWidth = rnd(1, 4); g.beginPath();
    let x = rnd(0, 2048), y = rnd(0, 2048); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) g.quadraticCurveTo(x + rnd(-90, 90), y + rnd(-90, 90), x += rnd(-140, 140), y += rnd(-140, 140));
    g.stroke();
  }
  g.translate(1024, 1024);
  const ring = (r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  ring(960, 56, '#8a4a3c'); ring(912, 8, '#b18a50'); ring(628, 26, '#8a4a3c'); ring(600, 6, '#b18a50'); ring(292, 14, '#8a4a3c');
  const petals = (n, r0, r1, wid, fill) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * Math.PI * 2); g.beginPath(); g.moveTo(0, -r0); g.quadraticCurveTo(wid, -(r0 + r1) / 2, 0, -r1); g.quadraticCurveTo(-wid, -(r0 + r1) / 2, 0, -r0); g.fillStyle = fill; g.fill(); g.strokeStyle = 'rgba(99,37,43,.5)'; g.lineWidth = 3; g.stroke(); g.restore(); } };
  petals(32, 640, 870, 62, 'rgba(177,138,80,.34)'); petals(24, 320, 580, 74, 'rgba(150,59,50,.3)'); petals(16, 330, 480, 58, 'rgba(232,194,120,.55)');
});
const vertical = (stops) => paint(4, 256, (g) => { const l = g.createLinearGradient(0, 0, 0, 256); stops.forEach(([o, c]) => l.addColorStop(o, c)); g.fillStyle = l; g.fillRect(0, 0, 4, 256); });
const radial = (inner, outer) => paint(256, 256, (g) => { const r = g.createRadialGradient(128, 118, 8, 128, 128, 180); r.addColorStop(0, inner); r.addColorStop(1, outer); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
const soft = radial('rgba(48,30,16,.62)', 'rgba(48,30,16,0)');
const glow = paint(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,128,.95)'); r.addColorStop(.35, 'rgba(255,170,60,.35)'); r.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const wallShade = vertical([[0, 'rgba(70,40,20,.42)'], [.2, 'rgba(70,40,20,0)'], [.72, 'rgba(70,40,20,0)'], [1, 'rgba(70,40,20,.5)']]);

const std = (o) => new THREE.MeshStandardMaterial({ roughness: .82, ...o });
const basic = (o) => new THREE.MeshBasicMaterial(o);
const stoneMat = std({ map: carved });
const paleMat = std({ color: '#f4e6c8', roughness: .6 });
const brass = std({ color: '#c99a4b', metalness: .65, roughness: .32, emissive: '#3a2408' });
const redMat = std({ color: '#7a2c30', roughness: .55 });

scene.add(new THREE.HemisphereLight('#fff6e4', '#b58a5c', 1.9));
const sun = new THREE.DirectionalLight('#ffd9a0', 2.3);
sun.position.set(14, 30, -GAP + 10); sun.target.position.set(0, 0, -GAP);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 30, bottom: -30, near: 5, far: 80 });
sun.shadow.mapSize.setScalar(phone() ? 2048 : 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
scene.add(sun, sun.target);

function add(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = !mat.isMeshBasicMaterial; parent.add(m); return m;
}
const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
const flames = [];
const marigold = [std({ color: '#ee9a1f' }), std({ color: '#f7c531' })], leaf = std({ color: '#3e7f54' });
const bead = new THREE.SphereGeometry(.13, 10, 8), blade = new THREE.ConeGeometry(.12, .5, 4);
function flame(x, y, z, parent, s = 1) {
  add(new THREE.SphereGeometry(.07 * s, 12, 10), basic({ color: '#ffd27a' }), x, y, z, parent, false).scale.y = 2;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.position.set(x, y + .03, z); sp.scale.setScalar(.9 * s); sp.userData.s = .9 * s; parent.add(sp); flames.push(sp);
}

/* ---------- sky ---------- */
const sky = paint(1024, 512, (g) => {
  const l = g.createLinearGradient(0, 0, 0, 512); l.addColorStop(0, '#7fb6d6'); l.addColorStop(.5, '#cfe4ea'); l.addColorStop(1, '#f6e2bc'); g.fillStyle = l; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 220; i++) { const x = rnd(0, 1024), y = rnd(20, 230), r = rnd(12, 46); const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, 'rgba(255,255,255,.42)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
});
scene.background = sky;

/* ---------- halls ---------- */
function arc(z, from, len, y, h, mat, r = R) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true, from, len), mat);
  m.position.set(0, y, z); m.receiveShadow = !mat.isMeshBasicMaterial; scene.add(m); return m;
}
const wallMat = std({ map: stone, side: THREE.BackSide });
const shadeMat = basic({ map: wallShade, transparent: true, depthWrite: false, side: THREE.BackSide });
const sunDir = sun.position.clone().sub(sun.target.position).normalize();
const shaftMat = basic({ map: vertical([[0, 'rgba(255,226,170,.55)'], [1, 'rgba(255,226,170,0)']]), transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

halls.forEach((z, i) => {
  // cylinder angle 0 faces +z and PI faces -z: leave a doorway wherever a neighbouring hall is
  const back = i > 0, ahead = i < 2;
  const a0 = back ? DOOR : 0, a1 = back ? Math.PI * 2 - DOOR : Math.PI * 2;
  const parts = ahead ? [[a0, Math.PI - DOOR - a0], [Math.PI + DOOR, a1 - Math.PI - DOOR]] : [[a0, a1 - a0]];
  parts.forEach(([f, l]) => { arc(z, f, l, H / 2, H, wallMat); arc(z, f, l, H / 2, H, shadeMat, R - .015); arc(z, f, l, .22, .44, std({ color: '#8a4a3c', side: THREE.BackSide }), R - .04); arc(z, f, l, .5, .08, brass, R - .05).material.side = THREE.DoubleSide; });
  arc(z, 0, Math.PI * 2, H - .9, .12, std({ color: '#8a4a3c', side: THREE.DoubleSide }), R - .05);
  arc(z, 0, Math.PI * 2, H + .35, .7, std({ color: '#d9bd8c', side: THREE.BackSide }));
  for (let c = 0; c < 72; c++) {                          // dentils under the cornice
    const a = c / 72 * Math.PI * 2;
    add(new THREE.BoxGeometry(.34, .26, .22), stoneMat, Math.sin(a) * (R - .12), H - .1, z + Math.cos(a) * (R - .12), scene, false).rotation.y = a;
  }

  const floor = add(new THREE.CircleGeometry(R, 72), std({ map: floorTex, transparent: true, opacity: .84, roughness: .35, depthWrite: false }), 0, 0, z, scene, false);
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = 2;

  // ceiling: a ring of stone around an open skylight with a carved lattice
  const roof = add(new THREE.RingGeometry(5.4, R + .1, 72), std({ color: '#efdfbd', side: THREE.DoubleSide, emissive: '#3b2c17' }), 0, H + .7, z);
  roof.rotation.x = Math.PI / 2; roof.receiveShadow = false;
  for (const [r, t] of [[5.4, .24], [6.6, .07], [9.2, .07], [3.2, .09], [1, .09]]) add(new THREE.TorusGeometry(r, t, 8, 96), brass, 0, H + .66, z).rotation.x = Math.PI / 2;
  for (let s = 0; s < 8; s++) add(new THREE.BoxGeometry(10.8, .09, .09), brass, 0, H + .72, z).rotation.y = s * Math.PI / 8;

  const shaft = add(new THREE.CylinderGeometry(4.6, 6.2, H + 1.4, 48, 1, true), shaftMat, 0, 0, z, scene, false);
  shaft.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP, sunDir);
  shaft.position.set(0, 0, z).addScaledVector(sunDir, (H + .7) / 2 / sunDir.y); shaft.position.x -= sunDir.x / sunDir.y * (H + .7); shaft.position.z -= sunDir.z / sunDir.y * (H + .7); shaft.renderOrder = 4;

  centrepiece(z);
});

/* passages and carved gateways */
const passage = std({ map: paint(256, 256, (g) => { g.fillStyle = '#d8bd91'; g.fillRect(0, 0, 256, 256); grain(g, 256, 256, 1800); }), side: THREE.DoubleSide });
function pointed(path, w, h, x = 0, y = 0) {             // temple arch outline, drawn into a Shape or a hole
  const k = w / 2, s = y + h - k * 1.15;
  path.moveTo(x - k, y); path.lineTo(x - k, s);
  path.bezierCurveTo(x - k, s + k * .7, x - k * .35, s + k * .7, x, y + h);
  path.bezierCurveTo(x + k * .35, s + k * .7, x + k, s + k * .7, x + k, s);
  path.lineTo(x + k, y); path.lineTo(x - k, y); return path;
}
function frameGeo(ow, oh, iw, ih, depth) {
  const s = pointed(new THREE.Shape(), ow, oh); s.holes.push(pointed(new THREE.Path(), iw, ih, 0, .02));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 24 });
}
function gateway(z, facing, title) {
  const g = new THREE.Group(); g.position.set(0, 0, z); g.rotation.y = facing; scene.add(g);
  const w = R * Math.sin(DOOR) * 2 + .5;
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, H); s.lineTo(-w / 2, H); s.closePath();
  s.holes.push(pointed(new THREE.Path(), 4.6, 6, 0, .001));
  add(new THREE.ExtrudeGeometry(s, { depth: .35, bevelEnabled: false, curveSegments: 24 }), std({ map: paint(256, 256, (c) => { c.fillStyle = '#e2c99c'; c.fillRect(0, 0, 256, 256); grain(c, 256, 256, 2200); }, [.25, .25]) }), 0, 0, -.2, g);
  add(frameGeo(5.2, 6.35, 4.6, 6, .3), redMat, 0, 0, .1, g);
  add(frameGeo(4.6, 6, 4.3, 5.8, .34), brass, 0, 0, .1, g);
  const plate = paint(1024, 128, (c) => { c.fillStyle = '#63252b'; c.fillRect(0, 0, 1024, 128); c.strokeStyle = '#d8b56a'; c.lineWidth = 6; c.strokeRect(10, 10, 1004, 108); c.fillStyle = '#f8ecd2'; c.font = '56px Marcellus, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, 512, 68, 960); });
  add(new THREE.PlaneGeometry(4.6, .575), basic({ map: plate }), 0, 6.95, .22, g, false);
  for (let i = 0; i <= 34; i++) {                        // marigold toran
    const t = i / 34, x = -2.35 + t * 4.7, y = 4.95 - Math.sin(t * Math.PI * 4) ** 2 * .34;
    add(bead, marigold[i % 2], x, y, .55, g, false);
    if (i % 3 === 1) add(blade, leaf, x, y - .36, .55, g, false).rotation.x = Math.PI;
  }
  for (const x of [-2.3, 2.3]) for (let j = 0; j < 12; j++) add(bead, marigold[j % 3 ? 0 : 1], x, 4.95 - j * .24, .55, g, false);
}
for (let h = 0; h < 2; h++) {
  const zA = halls[h] - R * Math.cos(DOOR), zB = halls[h + 1] + R * Math.cos(DOOR), mid = (zA + zB) / 2, len = zA - zB, w = R * Math.sin(DOOR);
  for (const x of [-w - .02, w + .02]) add(new THREE.PlaneGeometry(len, H), passage, x, H / 2, mid, scene, false).rotation.y = Math.PI / 2;
  add(new THREE.PlaneGeometry(w * 2, len + .4), std({ color: '#b9875c' }), 0, -.01, mid, scene, false).rotation.x = -Math.PI / 2;
  gateway(zA, 0, names[h + 1]); gateway(zB, Math.PI, names[h]);
}

/* the centrepiece: a lotus pool with a tall brass lamp */
function centrepiece(z) {
  const g = new THREE.Group(); g.position.set(0, 0, z); scene.add(g);
  add(lathe([[2.5, 0], [2.6, .12], [2.45, .26], [2.25, .3], [2.15, .18], [0, .18]], 64), paleMat, 0, 0, 0, g);
  const water = add(new THREE.CircleGeometry(2.17, 48), std({ color: '#2f6a6c', metalness: .5, roughness: .08, emissive: '#0e2b2e' }), 0, .2, 0, g, false); water.rotation.x = -Math.PI / 2;
  const petal = new THREE.SphereGeometry(.5, 18, 12); petal.scale(.6, 1.35, .14); petal.translate(0, .62, 0);
  const pink = std({ color: '#e9a9a6', roughness: .6 });
  for (const [n, tilt, s, m] of [[14, 1.2, .95, paleMat], [11, .8, .82, pink], [8, .42, .68, pink]]) for (let i = 0; i < n; i++) {
    const p = new THREE.Group(); p.rotation.y = i / n * Math.PI * 2 + n; p.position.y = .3;
    const q = add(petal, m, 0, 0, .2, p); q.rotation.x = tilt; q.scale.setScalar(s); g.add(p);
  }
  add(lathe([[0, 0], [.34, 0], [.14, .18], [.08, .5], [.14, .62], [.07, .74], [.07, 1.15], [.46, 1.32], [.5, 1.42], [.1, 1.38], [.06, 1.62], [.14, 1.72], [0, 1.95]], 40), brass, 0, .45, 0, g);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; flame(Math.sin(a) * .46, 1.98, Math.cos(a) * .46, g); }
  for (let i = 0; i < 9; i++) { const a = rnd(0, 7), r = rnd(1.3, 1.95); add(new THREE.SphereGeometry(.09, 10, 8), marigold[i % 2], Math.sin(a) * r, .22, Math.cos(a) * r, g, false).scale.y = .35; }
}

/* ---------- shrines ---------- */
const backWarm = radial('#fff6de', '#d5a662'), backDeep = radial('#8c3a40', '#3a1418');
const loader = new THREE.TextureLoader();
const frames = [], clickable = [];
const slots = [[.64, 1.58, 2.52, 4.22, 5.3], [.64, 1.58, 2.52, 4.22, 5.3], [.78, 1.95, 4.36, 5.5]];   // clear of both doorways
let done = 0;
const progress = () => { done++; $('bar').style.transform = `scaleX(${done / P.length})`; };
const waits = [];
let k = 0;
slots.forEach((angles, hall) => angles.forEach((a) => {
  const i = k++, p = P[i], g = new THREE.Group();
  const dir = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
  g.position.set(0, 0, halls[hall]).addScaledVector(dir, R - .5); g.lookAt(0, 0, halls[hall]);
  const deep = p[3] === 'Golden' || p[3] === 'Orange black';
  const hit = add(new THREE.ShapeGeometry(pointed(new THREE.Shape(), 2.9, 3.6), 32), basic({ color: '#fff' }), 0, 1.55, .02, g, false);
  const uv = hit.geometry.attributes.uv, xy = hit.geometry.attributes.position;
  for (let v = 0; v < uv.count; v++) uv.setXY(v, xy.getX(v) / 2.9 + .5, xy.getY(v) / 3.6);
  hit.material.map = deep ? backDeep : backWarm;
  add(frameGeo(3.5, 4.05, 2.9, 3.6, .34), stoneMat, 0, 1.55, .02, g);
  add(frameGeo(3.02, 3.68, 2.86, 3.57, .42), brass, 0, 1.55, .02, g);
  for (const x of [-1.95, 1.95]) {                       // pillars
    add(lathe([[.3, 0], [.3, .2], [.2, .3], [.17, .5], [.21, .62], [.15, .75], [.14, 3.3], [.2, 3.42], [.16, 3.55], [.28, 3.75], [.3, 3.9], [0, 3.9]], 20), paleMat, x, .5, .28, g);
    for (const y of [1.25, 3.4]) add(new THREE.TorusGeometry(.17, .04, 8, 24), brass, x, y + .5, .28, g).rotation.x = Math.PI / 2;
  }
  add(new THREE.BoxGeometry(4.6, .28, .7), stoneMat, 0, 4.56, .3, g);
  add(new THREE.BoxGeometry(4.3, .1, .62), redMat, 0, 4.76, .3, g);
  for (const [x, s] of [[0, 1], [-1.95, .6], [1.95, .6]]) add(lathe([[.34, 0], [.38, .12], [.22, .2], [.3, .36], [.14, .5], [.18, .6], [.06, .7], [.03, .95], [0, .97]], 24), brass, x, 4.8, .3, g).scale.setScalar(s);
  // pedestal: a stone plinth with a lotus-petal lip
  add(new THREE.BoxGeometry(4.5, .5, 1), stoneMat, 0, .25, .42, g);
  add(lathe([[1.25, 0], [1.3, .14], [1.05, .24], [.92, .55], [1.12, .7], [1.18, .86], [0, .86]], 48), paleMat, 0, .5, .5, g).scale.z = .55;
  add(new THREE.BoxGeometry(2.5, .2, 1.12), redMat, 0, 1.46, .52, g);
  add(new THREE.BoxGeometry(2.56, .05, 1.16), brass, 0, 1.575, .52, g);
  for (const x of [-1.62, 1.62]) { add(lathe([[0, 0], [.13, 0], [.04, .08], [.04, .6], [.17, .7], [0, .68]], 20), brass, x, .5, .82, g); flame(x, 1.3, .82, g, .9); }
  const shade = add(new THREE.PlaneGeometry(2.2, .8), basic({ map: soft, transparent: true, depthWrite: false }), 0, 1.605, .62, g, false); shade.rotation.x = -Math.PI / 2;
  const idol = add(new THREE.PlaneGeometry(1, 1), basic({ transparent: true, alphaTest: .03, opacity: 0 }), 0, 1.6, .66, g, false);
  waits.push(new Promise((res) => loader.load(`${BASE}img/${p[0]}.webp`, (t) => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const r = t.image.width / t.image.height, hh = Math.min(2.45, 2.3 / r);
    idol.scale.set(hh * r, hh, 1); idol.position.y = 1.6 + hh / 2; shade.scale.x = Math.min(1.1, hh * r / 1.7);
    idol.material.map = t; idol.material.opacity = 1; idol.material.needsUpdate = true;
    mirrorIdol.position.copy(idol.position); mirrorIdol.scale.copy(idol.scale); progress(); res();
  }, undefined, () => { progress(); res(); })));
  const plate = paint(640, 96, (c) => { c.fillStyle = '#c99a4b'; c.fillRect(0, 0, 640, 96); c.strokeStyle = '#5c3a14'; c.lineWidth = 4; c.strokeRect(8, 8, 624, 80); c.fillStyle = '#2f1d08'; c.font = '42px Marcellus, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p[1], 320, 52, 590); });
  add(new THREE.PlaneGeometry(2.1, .315), basic({ map: plate }), 0, .26, .94, g, false);
  g.traverse((o) => { if (o.isMesh) { o.userData.i = i; clickable.push(o); } });
  scene.add(g);
  const mirror = g.clone(); mirror.scale.y = -1;           // reflection under the polished floor
  mirror.traverse((o) => { o.castShadow = false; });
  const mirrorIdol = mirror.children[g.children.indexOf(idol)];
  scene.add(mirror);
  frames.push({ hall, pos: g.position.clone(), dir, idol });
}));

/* bells between the shrines */
slots.forEach((angles, hall) => {
  for (let i = 0; i < angles.length - 1; i++) {
    const a = (angles[i] + angles[i + 1]) / 2;
    if (angles[i + 1] - angles[i] > 1.2) continue;
    const x = Math.sin(a) * (R - .9), z = halls[hall] + Math.cos(a) * (R - .9), y = 4.7 + (i % 2) * .5;
    add(new THREE.CylinderGeometry(.02, .02, H - y, 6), brass, x, (H + y) / 2 + .2, z, scene, false);
    add(lathe([[.34, 0], [.3, .08], [.22, .16], [.19, .38], [.12, .5], [0, .54]], 24), brass, x, y - .1, z);
    add(new THREE.SphereGeometry(.07, 10, 8), brass, x, y - .14, z, scene, false);
  }
});

/* drifting motes in the sunlight */
const motes = new THREE.BufferGeometry();
const mp = new Float32Array(420 * 3);
for (let i = 0; i < 420; i++) mp.set([rnd(-6, 6), rnd(.5, 7.5), halls[i % 3] + rnd(-6, 6)], i * 3);
motes.setAttribute('position', new THREE.BufferAttribute(mp, 3));
const dust = new THREE.Points(motes, new THREE.PointsMaterial({ color: '#fff0cc', size: .035, transparent: true, opacity: .7, depthWrite: false }));
scene.add(dust);

/* ---------- walking ---------- */
const eyeY = () => (phone() ? 3.3 : 2.9);
function view(i) {
  if (i < 0) return { hall: 0, pos: new THREE.Vector3(1.6, 3.4, 10), look: new THREE.Vector3(-.2, 2.8, -4), shift: phone() ? 0 : .06 };
  const f = frames[i], dist = phone() ? 7.8 : 5.9;
  const pos = f.pos.clone().addScaledVector(f.dir, -dist); pos.y = eyeY();
  const look = f.pos.clone().addScaledVector(f.dir, -.5); look.y = phone() ? 2.1 : 2.75;
  return { hall: f.hall, pos, look, shift: phone() ? 0 : .11 };
}
let path = null, shift = view(-1).shift, yaw = 0, pitch = 0, hallNow = 0, hallTimer;
const look = new THREE.Vector3(), ahead = new THREE.Vector3(), mouse = new THREE.Vector2(), lean = new THREE.Vector2();
function lens() {
  camera.setViewOffset(innerWidth, innerHeight, -innerWidth * shift, 0, innerWidth, innerHeight);
}
go = (i) => {
  i = Math.max(-1, Math.min(P.length - 1, i));
  const from = view(at), to = view(i);
  const points = [camera.position.clone()];
  const here = halls.reduce((best, z, h) => (Math.abs(camera.position.z - z) < Math.abs(camera.position.z - halls[best]) ? h : best), 0);
  if (here !== to.hall) {                                 // walk through the gateways, not the walls
    const s = Math.sign(to.hall - here);
    for (let h = here; h !== to.hall; h += s) {
      const z = halls[h], y = eyeY();
      points.push(new THREE.Vector3(s > 0 ? 3.6 : -3.6, y, z - s * 4.5), new THREE.Vector3(0, y, z - s * (R - 1.6)), new THREE.Vector3(0, y, z - s * (GAP - R + 1.6)));
    }
  }
  points.push(to.pos);
  const long = points.length > 2;
  path = { curve: long ? new THREE.CatmullRomCurve3(points, false, 'centripetal') : new THREE.LineCurve3(...points), long, look: look.clone(), to: to.look, shift, toShift: to.shift, t: 0, secs: still ? .001 : long ? 2 + points.length * .22 : 1.5 };
  at = i; yaw = pitch = 0;
  show();
};

function announce(h) {
  const el = $('hall'); el.textContent = names[h]; el.classList.add('on');
  clearTimeout(hallTimer); hallTimer = setTimeout(() => el.classList.remove('on'), 2400);
}
function show() {
  const p = P[at];
  $('intro').hidden = at >= 0; $('piece').hidden = at < 0;
  $('where').textContent = at < 0 ? 'Entrance' : names[frames[at].hall];
  $('prev').disabled = at < 0; $('next').disabled = at === P.length - 1;
  [...$('thumbs').children].forEach((li, i) => {
    li.firstChild.toggleAttribute('aria-current', i === at);
    if (i === at) $('thumbs').scrollTo({ left: li.offsetLeft - $('thumbs').offsetLeft - $('thumbs').clientWidth / 2 + 24, behavior: 'smooth' });
  });
  if (!p) return;
  $('p-deity').textContent = p[2]; $('p-count').textContent = `${at + 1} of ${P.length}`; $('p-name').textContent = p[1]; $('p-note').textContent = p[6];
  $('p-finish').textContent = p[3]; $('p-pose').textContent = p[5]; $('p-height').textContent = p[4] ? p[4] + ' cm' : 'Ask us';
  $('p-link').href = '/product/' + p[0];
  const card = $('piece'); card.hidden = true; void card.offsetWidth; card.hidden = false;
}

/* ---------- small plan of the three halls ---------- */
const map = $('map').getContext('2d');
function drawMap() {
  const sx = (z) => 74 - z * 6.1, sy = (x) => 75 + x * 6.1;
  map.clearRect(0, 0, 440, 150);
  map.fillStyle = '#efe2c6'; map.strokeStyle = '#8a6a45'; map.lineWidth = 3;
  halls.forEach((z, h) => { map.beginPath(); map.arc(sx(z), 75, 66, 0, 7); map.fill(); map.stroke(); if (h < 2) { map.fillRect(sx(z) + 62, 60, 24, 30); } });
  halls.forEach((z) => { map.fillStyle = '#b9d0c8'; map.beginPath(); map.arc(sx(z), 75, 13, 0, 7); map.fill(); });
  frames.forEach((f, i) => { map.fillStyle = i === at ? '#63252b' : '#b18a50'; map.beginPath(); map.arc(sx(f.pos.z), sy(f.pos.x), i === at ? 10 : 6, 0, 7); map.fill(); });
  const dir = new THREE.Vector3(); camera.getWorldDirection(dir);
  map.save(); map.translate(sx(camera.position.z), sy(camera.position.x)); map.rotate(Math.atan2(dir.x, -dir.z));
  map.fillStyle = '#30231f'; map.beginPath(); map.moveTo(14, 0); map.lineTo(-8, -9); map.lineTo(-8, 9); map.fill(); map.restore();
}

/* ---------- controls ---------- */
$('enter').onclick = () => go(0);
$('next').onclick = () => go(at + 1);
$('prev').onclick = () => go(at - 1);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') openPage('museum');
  if (panel.classList.contains('open')) return;
  if (e.key === 'ArrowRight') go(at + 1);
  if (e.key === 'ArrowLeft') go(at - 1);
});
let wheelAt = 0;
canvas.addEventListener('wheel', (e) => { if (performance.now() - wheelAt > 1100 && Math.abs(e.deltaY) > 8) { wheelAt = performance.now(); go(at + Math.sign(e.deltaY)); } }, { passive: true });

let drag = null;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const under = (e) => { ray.setFromCamera(ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera); return ray.intersectObjects(clickable, false)[0]; };
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yaw, pitch, touch: e.pointerType === 'touch' }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  mouse.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
  if (!drag) { if (e.pointerType === 'mouse') canvas.classList.toggle('over', !!under(e)); return; }
  yaw = drag.yaw + (e.clientX - drag.x) * .003; pitch = Math.max(-.3, Math.min(.5, drag.pitch + (e.clientY - drag.y) * .002));
});
canvas.addEventListener('pointerup', (e) => {
  const d = drag; drag = null;
  if (!d) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (d.touch && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { go(at + (dx < 0 ? 1 : -1)); return; }
  if (Math.hypot(dx, dy) > 8) return;
  const hit = under(e);
  if (hit) go(hit.object.userData.i);
});
canvas.addEventListener('pointercancel', () => { drag = null; });

/* ---------- render ---------- */
function size() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone() ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.fov = phone() ? 66 : 55; shift = view(at).shift; lens(); camera.updateProjectionMatrix();
  if (!path) { camera.position.copy(view(at).pos); look.copy(view(at).look); }
}
addEventListener('resize', size);
size(); show();

await Promise.race([Promise.all(waits), new Promise((r) => setTimeout(r, 8000))]);
renderer.shadowMap.needsUpdate = true;
document.body.classList.remove('loading');

let last = performance.now(), clock = 0;
renderer.setAnimationLoop((now) => {
  const dt = Math.min(Math.max(now - last, 0) / 1000, .25); last = now;
  if (path) {
    path.t = Math.min(1, path.t + dt / path.secs);
    const e = path.t < .5 ? 4 * path.t ** 3 : 1 - (-2 * path.t + 2) ** 3 / 2;
    path.curve.getPointAt(e, camera.position); look.lerpVectors(path.look, path.to, e);
    if (path.long) {                                       // between halls, look where you are walking
      path.curve.getPointAt(Math.min(1, e + .12), ahead); ahead.y = look.y;
      look.lerp(ahead, THREE.MathUtils.smoothstep(e, 0, .18) * (1 - THREE.MathUtils.smoothstep(e, .68, 1)));
    }
    shift = THREE.MathUtils.lerp(path.shift, path.toShift, e); lens();
    const h = halls.reduce((b, z, n) => (Math.abs(camera.position.z - z) < Math.abs(camera.position.z - halls[b]) ? n : b), 0);
    if (h !== hallNow) { hallNow = h; announce(h); }
    if (path.t === 1) path = null;
  }
  if (!still) {
    clock += dt;
    flames.forEach((f, i) => f.scale.setScalar(f.userData.s * (1 + Math.sin(clock * 9 + i * 1.7) * .07 + Math.sin(clock * 23 + i) * .04)));
    dust.position.y = Math.sin(clock * .25) * .35; dust.position.x = Math.sin(clock * .13) * .4;
    lean.lerp(mouse, 1 - Math.exp(-dt * 4));
  }
  camera.lookAt(look);
  camera.rotateOnWorldAxis(THREE.Object3D.DEFAULT_UP, yaw - lean.x * .05); camera.rotateX(pitch - lean.y * .03);
  renderer.render(scene, camera);
  drawMap();
});
}

var go;
