/* ================= GENTE: clientes que pasean por la tienda ================= */
const SKINS = [0x8d5a3b, 0xc68642, 0xe0ac69, 0x5c3a21, 0xf1c27d, 0x3d2314];
const HAIRS = [0x1a1110, 0x3b2314, 0x6b4423, 0x111111, 0x8b5a2b];
const TOPS = [0xdb2777, 0x2563eb, 0x16a34a, 0xf59e0b, 0x9333ea, 0xef4444, 0x0d9488, 0xf1f5f9, 0x1f2937, 0xfacc15];
const BOTTOMS = [0x1e3a8a, 0x1f2937, 0x374151, 0xa8895c, 0x111827, 0x475569];
const GEO = {
  leg: new THREE.CylinderGeometry(.062, .05, .86, 8), shoe: new THREE.BoxGeometry(.09, .06, .2),
  torso: new THREE.CylinderGeometry(.17, .15, .58, 12), neck: new THREE.CylinderGeometry(.045, .05, .1, 8),
  head: new THREE.SphereGeometry(.105, 14, 10), cap: new THREE.SphereGeometry(.112, 14, 8, 0, Math.PI * 2, 0, Math.PI * .55),
  sleeve: new THREE.CylinderGeometry(.052, .046, .3, 8), arm: new THREE.CylinderGeometry(.04, .034, .27, 8), hand: new THREE.SphereGeometry(.042, 8, 6),
  eye: new THREE.SphereGeometry(.013, 6, 4), skirt: new THREE.CylinderGeometry(.17, .28, .5, 14), long: new THREE.SphereGeometry(.1, 10, 8)
};
function meshP(geo, c, x, y, z, parent) { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); parent.add(m); return m; }
function randomLook(female) {
  const f = female === undefined ? Math.random() < .55 : female;
  return { f, skin: pick(SKINS), hair: pick(HAIRS), top: pick(TOPS), bottom: pick(BOTTOMS), skirt: f && Math.random() < .55, s: .93 + Math.random() * .1 };
}
/* Persona: mira hacia +z. Devuelve partes para animar al caminar */
function buildPerson(root, L) {
  while (root.children.length) root.remove(root.children[0]);
  const g = new THREE.Group(); root.add(g); g.scale.setScalar(L.s);
  const parts = { legs: [], arms: [] };
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .09, .92, 0); g.add(hip);
    meshP(GEO.leg, L.skirt ? L.skin : L.bottom, 0, -.43, 0, hip);
    meshP(GEO.shoe, 0x1f1f1f, 0, -.86, .04, hip);
    parts.legs.push(hip);
  }
  if (L.skirt) meshP(GEO.skirt, L.bottom, 0, .76, 0, g).scale.z = .8;
  const torso = meshP(GEO.torso, L.top, 0, 1.22, 0, g); torso.scale.z = .68;
  if (!L.skirt) { const belt = meshP(GEO.torso, L.bottom, 0, .97, 0, g); belt.scale.set(.93, .14, .66); }
  meshP(GEO.neck, L.skin, 0, 1.55, 0, g);
  const head = meshP(GEO.head, L.skin, 0, 1.69, 0, g); head.scale.set(.92, 1.06, .96);
  const cap = meshP(GEO.cap, L.hair, 0, 1.705, -.012, g); cap.scale.set(.95, 1, 1);
  if (L.f) { const lh = meshP(GEO.long, L.hair, 0, 1.58, -.07, g); lh.scale.set(1.05, 1.5, .6); }
  for (const s of [-1, 1]) meshP(GEO.eye, 0x111111, s * .037, 1.7, .096, g);
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .215, 1.47, 0); g.add(sh);
    meshP(GEO.sleeve, L.top, 0, -.14, 0, sh);
    meshP(GEO.arm, L.skin, 0, -.41, 0, sh);
    meshP(GEO.hand, L.skin, 0, -.56, 0, sh);
    sh.rotation.z = s * .06;
    parts.arms.push(sh);
  }
  return parts;
}
function animPerson(parts, phase, amount) {
  const a = Math.sin(phase) * amount;
  parts.legs[0].rotation.x = a * .55; parts.legs[1].rotation.x = -a * .55;
  parts.arms[0].rotation.x = -a * .45; parts.arms[1].rotation.x = a * .45;
}

/* La clienta que te sigue: ahora es una persona */
let custParts = buildPerson(cust, randomLook(true)), custPrev = null, custPhase = 0;
function redressCust() { custParts = buildPerson(cust, randomLook()); }

/* ---------- Caminos por la tienda (nodos) ---------- */
const NODES = {
  ent: [10, 14.2, 0], m1: [12.6, 12, 0], m2: [12.6, 8.8, 0], m4: [7.2, 8.8, 0], m5: [7.0, 5.0, 0], sb: [14, 7.0, 0],
  st: [14, .6, 1], ul: [12.75, .8, 1], ul2: [12.65, 5.7, 1], ur: [15.4, .8, 1], ur2: [15.5, 3.4, 1],
  hMuj: [5.8, 8.8, 0], hHom: [15.2, 9.3, 0], hHog: [9.9, 8.2, 0], hAcc: [10, 12.4, 0], hZap: [5.8, 4.8, 0],
  hEle: [9.75, 6.1, 1], hJug: [4.0, 6.2, 1], hNin: [15.5, 5.8, 1]
};
const EDGES = [['ent', 'm1'], ['ent', 'hAcc'], ['m1', 'hAcc'], ['m1', 'm2'], ['m2', 'hHog'], ['m2', 'sb'], ['m2', 'm4'], ['m4', 'hHog'], ['m4', 'hMuj'], ['m4', 'm5'],
  ['m5', 'hZap'], ['sb', 'hHom'], ['m2', 'hHom'], ['sb', 'st'], ['st', 'ul'], ['ul', 'ul2'], ['ul2', 'hEle'], ['hEle', 'hJug'], ['st', 'ur'], ['ur', 'ur2'], ['ur2', 'hNin']];
/* 3 lugares por sección (cada uno con el punto que miran) */
const SPOTS = {
  mujer: { hub: 'hMuj', look: [3.5, 7.0], at: [[2.3, 8.0], [3.6, 8.1], [4.9, 8.0]] },
  hombre: { hub: 'hHom', look: [17.6, 8.0], at: [[16.4, 9.1], [17.6, 9.2], [18.8, 9.1]] },
  hogar: { hub: 'hHog', look: [9.9, 6.0], at: [[8.6, 7.0], [9.9, 7.1], [11.2, 7.0]] },
  accesorios: { hub: 'hAcc', look: [10, 10.5], at: [[9.1, 11.6], [10.0, 11.7], [10.9, 11.6]] },
  zapatos: { hub: 'hZap', look: [3.5, 3.3], at: [[2.4, 4.4], [3.5, 4.5], [4.6, 4.4]] },
  electro: { hub: 'hEle', look: [9.75, 4.0], at: [[8.4, 5.1], [9.75, 5.2], [11.1, 5.1]] },
  juguetes: { hub: 'hJug', look: [3.5, 4.0], at: [[2.4, 5.2], [3.5, 5.3], [4.6, 5.2]] },
  ninos: { hub: 'hNin', look: [17.6, 4.6], at: [[16.4, 5.6], [17.6, 5.7], [18.8, 5.6]] }
};
const ADJ = {}; for (const [a, b] of EDGES) { (ADJ[a] = ADJ[a] || []).push(b); (ADJ[b] = ADJ[b] || []).push(a); }
function route(from, to) {
  const prev = { [from]: null }, q = [from];
  while (q.length) { const n = q.shift(); if (n === to) break; for (const m of ADJ[n] || []) if (!(m in prev)) { prev[m] = n; q.push(m); } }
  const out = []; for (let n = to; n; n = prev[n]) out.unshift(n); return out;
}
const taken = {}; for (const s in SPOTS) taken[s] = [null, null, null];

/* ---------- Clientes que pasean ---------- */
const NPCS = [];
function spotXZ(sec, i) { const a = SPOTS[sec].at[i]; return [a[0], a[1]]; }
function placeNpc(n, sec, i) {
  taken[sec][i] = n; n.sec = sec; n.spot = i;
  n.wait = 40 + Math.random() * 40; n.state = 'browse';
}
for (const sec of Object.keys(SPOTS)) for (let i = 0; i < 2; i++) {
  const root = new THREE.Group(); scene.add(root);
  const n = { g: root, parts: buildPerson(root, randomLook()), phase: Math.random() * 6, path: [], look: Math.random() * 6 };
  const [x, z] = spotXZ(sec, i);
  const up = ['electro', 'juguetes', 'ninos'].includes(sec);
  root.position.set(x, up ? FLOOR_Y : 0, z);
  placeNpc(n, sec, i);
  n.wait = 10 + Math.random() * 60;
  NPCS.push(n);
}
function sendNpc(n) {
  const opts = Object.keys(SPOTS).filter(s => s !== n.sec && taken[s].includes(null));
  if (!opts.length) { n.wait = 20; return; }
  const sec = pick(opts), i = taken[sec].indexOf(null);
  if (n.sec) taken[n.sec][n.spot] = null;
  taken[sec][i] = n;
  const path = route(SPOTS[n.sec].hub, SPOTS[sec].hub).map(k => [NODES[k][0], NODES[k][1]]);
  path.push(spotXZ(sec, i));
  n.path = path; n.sec = sec; n.spot = i; n.state = 'walk';
}
function faceTo(obj, x, z, k) { const target = Math.atan2(x - obj.position.x, z - obj.position.z); let d = target - obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); obj.rotation.y += d * Math.min(1, k); }

/* ---------- Hablar con un cliente ---------- */
const talkBtn = document.createElement('button');
talkBtn.className = 'b1 hidden'; talkBtn.id = 'talk';
talkBtn.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:8;font-size:17px;padding:12px 18px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.4)';
talkBtn.innerHTML = '🙋 Excuse me, can I help you?<br><small style="font-weight:500">¿Disculpe, le puedo ayudar?</small>';
document.body.appendChild(talkBtn);
let nearNpc = null;
talkBtn.onclick = async () => {
  const n = nearNpc; if (!n || (mission && !mission.done)) return;
  talkBtn.classList.add('hidden');
  n.state = 'talk'; n.path = [];
  mission = { standalone: true, target: n.sec, phase: 'pick', npc: n };
  $('#views').classList.add('hidden'); $('#cap').classList.add('hidden');
  await speak('Excuse me, can I help you?');
  if (mission && mission.npc === n) startPick(n.sec);
};
function releaseNpc() {
  if (mission && mission.npc) { const n = mission.npc; n.state = 'browse'; n.wait = 3 + Math.random() * 3; }
}
const _endMission = endMission;
endMission = function () { releaseNpc(); return _endMission.apply(this, arguments); };
const _startMission = startMission;
startMission = function () { releaseNpc(); redressCust(); return _startMission.apply(this, arguments); };
const _serveHere = serveHere;
serveHere = function () { redressCust(); return _serveHere.apply(this, arguments); };
const _finishPick = finishPick;
finishPick = function () { const r = _finishPick.apply(this, arguments); releaseNpc(); return r; };

/* ---------- Bucle de la gente ---------- */
let gLast = performance.now();
function peopleLoop(now) {
  const dt = Math.min(.05, (now - gLast) / 1000); gLast = now;
  /* clienta que te sigue: mover piernas si se desplaza */
  if (cust.visible) {
    const p = cust.position;
    const sp = custPrev ? Math.hypot(p.x - custPrev.x, p.z - custPrev.z) / Math.max(dt, .001) : 0;
    custPrev = { x: p.x, z: p.z };
    custPhase += sp * dt * 5.5;
    animPerson(custParts, custPhase, Math.min(1, sp / 1.2));
  }
  nearNpc = null; let best = 1.9;
  for (const n of NPCS) {
    const o = n.g, pos = o.position;
    if (n.state === 'browse') {
      n.wait -= dt;
      n.look += dt * .4;
      const L = SPOTS[n.sec].look;
      faceTo(o, L[0] + Math.sin(n.look) * 1.2, L[1], dt * 2);
      animPerson(n.parts, 0, 0);
      if (n.wait <= 0) sendNpc(n);
    } else if (n.state === 'walk') {
      const t = n.path[0];
      if (!t) { n.state = 'browse'; n.wait = 50 + Math.random() * 20; continue; }
      const dx = t[0] - pos.x, dz = t[1] - pos.z, d = Math.hypot(dx, dz), step = 1.1 * dt;
      if (d <= step) { pos.x = t[0]; pos.z = t[1]; n.path.shift(); }
      else { pos.x += dx / d * step; pos.z += dz / d * step; faceTo(o, t[0], t[1], dt * 8); }
      n.phase += dt * 6.5; animPerson(n.parts, n.phase, 1);
    } else if (n.state === 'talk') {
      faceTo(o, P.x, P.z, dt * 6); animPerson(n.parts, 0, 0);
    }
    pos.y += (groundAt(pos.x, pos.z, pos.y) - pos.y) * Math.min(1, dt * 10);
    if (n.state !== 'talk' && Math.abs(pos.y - P.y) < 1) {
      const d = Math.hypot(pos.x - P.x, pos.z - P.z);
      if (d < best) { best = d; nearNpc = n; }
    }
  }
  const canTalk = active && nearNpc && !(mission && !mission.done);
  talkBtn.classList.toggle('hidden', !canTalk);
  requestAnimationFrame(peopleLoop);
}
requestAnimationFrame(peopleLoop);