
/* Objetos 3D de la tienda: aquí se dibuja cada artículo */
const HIT_MAT = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
const an = w => /^[aeiou]/i.test(w) ? 'an' : 'a';
const darker = c => { const col = new THREE.Color(c); col.multiplyScalar(.7); return col.getHex(); };
function addBox(g, w, h, d, x, y, z, c, rz = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); m.rotation.z = rz; g.add(m); return m; }
function addSph(g, r, x, y, z, c, sx = 1, sy = 1, sz = 1) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; }
function addCyl(g, rt, rb, h, x, y, z, c, seg = 16) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c)); m.position.set(x, y, z); g.add(m); return m; }
/* ---------- ayudas para dibujar la ropa ---------- */
const METAL = 0x9ca3af;
function addExt(g, shape, c, z = 0, depth = .02) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2, curveSegments: 10 });
  const m = new THREE.Mesh(geo, mat(c)); m.position.z = z - depth / 2; g.add(m); return m;
}
function shapeOf(pts) { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 4) sh.quadraticCurveTo(p[0], p[1], p[2], p[3]); else sh.lineTo(p[0], p[1]); } return sh; }
function tube(g, pts, r, c) { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2] || 0))); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 6, false), mat(c)); g.add(m); return m; }
/* percha de alambre para camisas, blusas y vestidos (cuello a la altura y0) */
function hangerTop(g, y0 = -.1, w = .19) {
  tube(g, [[-w, y0 - .05, -.02], [-.08, y0 + .0, -.02], [0, y0 + .07, -.02], [.08, y0 + .0, -.02], [w, y0 - .05, -.02], [-w, y0 - .05, -.02]], .006, METAL);
  tube(g, [[0, y0 + .07, -.02], [0, .03, -.02], [.03, .055, -.02], [.0, .07, -.02], [-.02, .05, -.02]], .006, METAL);
}
/* percha con pinzas para pantalones, shorts, faldas y blúmers */
function hangerClip(g, half = .2, y0 = -.08) {
  addBox(g, half * 2 + .06, .015, .015, 0, y0 + .05, -.01, METAL);
  tube(g, [[0, y0 + .05, -.01], [0, .03, -.01], [.03, .055, -.01], [0, .07, -.01], [-.02, .05, -.01]], .006, METAL);
  for (const x of [-half + .03, half - .03]) addBox(g, .03, .05, .03, x, y0 + .02, 0, 0x374151);
}
function buttons(g, x, y0, y1, n, c = 0xffffff, z = .021) { for (let i = 0; i < n; i++) { const b = addCyl(g, .009, .009, .006, x, y0 + (y1 - y0) * i / (n - 1), z, c, 10); b.rotation.x = Math.PI / 2; } }
function lineBox(g, x0, y0, x1, y1, w, c, z = .02) { const dx = x1 - x0, dy = y1 - y0; addBox(g, Math.hypot(dx, dy), w, .004, (x0 + x1) / 2, (y0 + y1) / 2, z, c, Math.atan2(dy, dx)); }
function addLathe(g, pts, c, x = 0, y = 0, z = 0, seg = 28) { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), mat(c)); m.position.set(x, y, z); g.add(m); return m; }
/* forma dibujada vista desde arriba: x hacia la derecha, y del dibujo = z de la escena */
function addFlat(g, shape, c, y, depth = .02) { const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 2, curveSegments: 12 }); const m = new THREE.Mesh(geo, mat(c)); m.rotation.x = Math.PI / 2; m.position.y = y + depth; g.add(m); return m; }
/* zapatos de perfil (punta hacia +x) */
function sneaker(g, c, z) {
  addExt(g, shapeOf([[-.15, .02], [.12, .02], [.17, .025, .165, .06], [.15, .1, .05, .11], [-.02, .15], [-.1, .17, -.14, .15], [-.165, .1, -.15, .02]]), c, z, .075);
  addExt(g, shapeOf([[-.155, 0], [.13, 0], [.185, 0, .18, .03], [-.16, .03], [-.155, 0]]), 0xf4f4f4, z, .1);
  addBox(g, .09, .012, .08, -.08, .165, z, 0x222222);
  for (let i = 0; i < 3; i++) addBox(g, .008, .006, .07, i * .025, .12 - i * .012, z, 0xffffff);
  const sw = new THREE.Mesh(new THREE.TorusGeometry(.05, .006, 6, 16, Math.PI * .7), mat(0xffffff)); sw.position.set(-.03, .07, z + .052); sw.rotation.z = 3.6; g.add(sw);
}
function sandal(g, c, z) {
  const sole = addFlat(g, shapeOf([[-.14, 0], [-.15, -.05, -.1, -.05], [.08, -.055], [.16, -.05, .15, 0], [.16, .05, .08, .055], [-.1, .05], [-.15, .05, -.14, 0]]), darker(c), 0, .02); sole.position.z = z;
  for (const x of [.06, -.06]) tube(g, [[x, .025, z - .05], [x + .01, .07, z], [x, .025, z + .05]], .012, c);
  tube(g, [[.12, .025, z], [.09, .045, z - .02], [.05, .05, z]], .006, c);
}
function boot(g, c, z) {
  addExt(g, shapeOf([[-.13, .02], [.1, .02], [.15, .02, .14, .07], [.12, .11, .04, .11], [.0, .13], [.0, .34], [-.12, .34], [-.12, .1], [-.14, .06, -.13, .02]]), c, z, .08);
  addExt(g, shapeOf([[-.14, 0], [.12, 0], [.16, 0, .15, .03], [-.14, .03], [-.14, 0]]), 0x3b2f2a, z, .1);
  addBox(g, .13, .025, .1, -.06, .335, z, darker(c));
  for (let i = 0; i < 4; i++) addBox(g, .006, .006, .09, .005, .15 + i * .045, z, 0xd6d3d1);
}
/* cuerpo de camisa / pulóver (mangas cortas incluidas) */
function shirtBody(g, c, longSleeve) {
  const sh = new THREE.Shape(); sh.moveTo(-.07, -.1); sh.quadraticCurveTo(0, -.16, .07, -.1); sh.lineTo(.17, -.12);
  if (longSleeve) sh.lineTo(.2, -.16); else { sh.lineTo(.34, -.23); sh.lineTo(.27, -.37); sh.lineTo(.2, -.32); }
  sh.lineTo(.2, -.76); sh.quadraticCurveTo(0, -.78, -.2, -.76);
  if (longSleeve) sh.lineTo(-.2, -.16); else { sh.lineTo(-.2, -.32); sh.lineTo(-.27, -.37); sh.lineTo(-.34, -.23); }
  sh.lineTo(-.17, -.12); sh.lineTo(-.07, -.1);
  addExt(g, sh, c);
}
function makeItem(type, c, kid) {
  const g = new THREE.Group(), d = .05, dk = darker(c);
  switch (type) {
    case 'tshirt': {
      hangerTop(g); shirtBody(g, c, false);
      const neck = new THREE.Mesh(new THREE.TorusGeometry(.072, .012, 8, 20, Math.PI), mat(dk)); neck.position.set(0, -.105, .02); neck.rotation.z = Math.PI; neck.scale.y = .8; g.add(neck);
      lineBox(g, .335, -.24, .275, -.36, .014, dk); lineBox(g, -.335, -.24, -.275, -.36, .014, dk);
      lineBox(g, -.2, -.745, .2, -.745, .012, dk);
      break;
    }
    case 'shirtShort': case 'shirtLong': {
      const L = type === 'shirtLong';
      hangerTop(g); shirtBody(g, c, L);
      if (L) for (const s of [-1, 1]) {
        addExt(g, shapeOf([[s * .16, -.12], [s * .23, -.14], [s * .33, -.7], [s * .25, -.72]]), c, .012, .018);
        lineBox(g, s * .25, -.68, s * .33, -.66, .04, dk, .03);
        buttons(g, s * .29, -.69, -.69, 1, 0xffffff, .034);
      } else { lineBox(g, .335, -.24, .275, -.36, .014, dk); lineBox(g, -.335, -.24, -.275, -.36, .014, dk); }
      for (const s of [-1, 1]) addExt(g, shapeOf([[s * .005, -.12], [s * .085, -.095], [s * .1, -.2]]), c === 0xf1f5f9 ? 0xe2e8f0 : dk, .02, .008);
      lineBox(g, 0, -.13, 0, -.76, .006, dk);
      buttons(g, .012, -.18, -.68, 6);
      addBox(g, .09, .1, .004, -.1, -.27, .02, dk);
      break;
    }
    case 'blouse': {
      hangerTop(g, -.1, .17);
      const sh = shapeOf([[-.1, -.1], [-.04, -.2, .04, -.2], [.1, -.1], [.17, -.12], [.15, -.25], [.13, -.42], [.18, -.56], [0, -.6, -.18, -.56], [-.13, -.42], [-.15, -.25], [-.17, -.12], [-.1, -.1]]);
      addExt(g, sh, c);
      addSph(g, .07, -.2, -.17, .005, c, 1, .9, .35); addSph(g, .07, .2, -.17, .005, c, 1, .9, .35);
      lineBox(g, -.135, -.42, .135, -.42, .018, dk);
      addSph(g, .022, -.025, -.205, .02, dk, 1, .7, .5); addSph(g, .022, .025, -.205, .02, dk, 1, .7, .5); addSph(g, .012, 0, -.205, .025, dk);
      break;
    }
    case 'dress': {
      hangerTop(g, -.1, .16);
      const sh = shapeOf([[-.08, -.1], [0, -.17, .08, -.1], [.15, -.13], [.13, -.3], [.11, -.42], [.34, -.95], [0, -1.0, -.34, -.95], [-.11, -.42], [-.13, -.3], [-.15, -.13], [-.08, -.1]]);
      addExt(g, sh, c);
      addBox(g, .25, .035, .006, 0, -.42, .02, dk);
      for (const x of [-.18, -.06, .06, .18]) lineBox(g, x * .45, -.45, x, -.94, .006, dk);
      break;
    }
    case 'skirt': {
      hangerClip(g, .17);
      addBox(g, .34, .05, .03, 0, -.08, 0, dk);
      const sh = shapeOf([[-.17, -.1], [.17, -.1], [.3, -.52], [0, -.56, -.3, -.52], [-.17, -.1]]);
      addExt(g, sh, c);
      for (const x of [-.2, -.1, 0, .1, .2]) lineBox(g, x * .55, -.12, x, -.52, .007, dk);
      break;
    }
    case 'bra': {
      hangerClip(g, .2, -.1);
      for (const s of [-1, 1]) {
        const cup = new THREE.Mesh(new THREE.SphereGeometry(.095, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(c)); cup.rotation.x = Math.PI / 2; cup.position.set(s * .1, -.25, 0); cup.scale.set(1, .5, .95); g.add(cup);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(.095, .008, 6, 24, Math.PI), mat(dk)); rim.position.set(s * .1, -.25, .005); rim.scale.y = .95; g.add(rim);
        tube(g, [[s * .14, -.18, .01], [s * .17, -.12, 0], [s * .17, -.08, -.01]], .006, c);
      }
      tube(g, [[-.28, -.27, -.01], [-.19, -.3, .01], [0, -.26, .03], [.19, -.3, .01], [.28, -.27, -.01]], .012, c);
      addSph(g, .013, 0, -.25, .04, dk);
      break;
    }
    case 'panties': {
      hangerClip(g, .17);
      const sh = shapeOf([[-.17, -.1], [.17, -.1], [.17, -.15], [.07, -.2, .05, -.33], [-.05, -.33], [-.07, -.2, -.17, -.15], [-.17, -.1]]);
      addExt(g, sh, c);
      addBox(g, .35, .025, .03, 0, -.105, .005, dk);
      addSph(g, .015, -.012, -.13, .022, dk, 1, .6, .5); addSph(g, .015, .012, -.13, .022, dk, 1, .6, .5);
      break;
    }
    case 'pants': case 'shorts': {
      const P = type === 'pants', hem = P ? -.92 : -.44, crotch = P ? -.36 : -.3;
      hangerClip(g, .21);
      const sh = shapeOf([[-.21, -.1], [.21, -.1], [.23, hem], [.025, hem], [0, crotch], [-.025, hem], [-.23, hem], [-.21, -.1]]);
      addExt(g, sh, c);
      addBox(g, .43, .04, .03, 0, -.11, .005, dk);
      for (const x of [-.15, -.05, .05, .15]) addBox(g, .015, .045, .008, x, -.11, .024, dk);
      addBox(g, .03, .03, .006, 0, -.11, .028, METAL);
      lineBox(g, .02, -.13, .02, -.27, .006, dk);
      lineBox(g, .12, -.13, .21, -.2, .007, dk); lineBox(g, -.12, -.13, -.21, -.2, .007, dk);
      lineBox(g, .025, hem + .03, .23, hem + .03, .012, dk); lineBox(g, -.025, hem + .03, -.23, hem + .03, .012, dk);
      break;
    }
    case 'ball': {
      for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 14, k * Math.PI / 3, Math.PI / 3), mat(k % 2 ? 0xffffff : c)); m.position.y = .13; g.add(m); }
      addSph(g, .02, 0, .26, 0, 0xffffff); break;
    }
    case 'doll': {
      addLathe(g, [[0, 0], [.1, 0], [.095, .04], [.06, .14], [.04, .2], [0, .2]], c, 0, .06);
      addLathe(g, [[0, 0], [.035, 0], [.03, .07], [0, .07]], 0xf1c9a5, 0, .26, 0, 12);
      addSph(g, .065, 0, .37, 0, 0xf1c9a5);
      const hair = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), mat(0x4b2e1a)); hair.position.set(0, .375, -.005); g.add(hair);
      addSph(g, .03, -.07, .36, -.01, 0x4b2e1a); addSph(g, .03, .07, .36, -.01, 0x4b2e1a);
      addSph(g, .009, -.022, .375, .058, 0x111111); addSph(g, .009, .022, .375, .058, 0x111111); addSph(g, .01, 0, .345, .06, 0xe07a7a, 1.5, .6, .6);
      for (const s of [-1, 1]) { const a = addCyl(g, .015, .015, .13, s * .07, .2, 0, 0xf1c9a5, 8); a.rotation.z = s * .35; addCyl(g, .018, .018, .07, s * .03, .03, 0, 0xf1c9a5, 8); }
      break;
    }
    case 'plane': {
      const f = addLathe(g, [[0, -.23], [.03, -.21], [.045, -.12], [.05, .1], [.04, .2], [0, .23]], c, 0, .13, 0, 16); f.rotation.z = -Math.PI / 2;
      const w = addFlat(g, shapeOf([[-.04, -.27], [.05, -.27], [.06, .27], [-.04, .27], [-.04, -.27]]), 0xffffff, .12, .015); w.position.x = .02;
      addFlat(g, shapeOf([[-.2, -.09], [-.15, -.09], [-.15, .09], [-.2, .09], [-.2, -.09]]), 0xffffff, .14, .012);
      addExt(g, shapeOf([[-.22, .15], [-.15, .15], [-.2, .26], [-.23, .26], [-.22, .15]]), c, 0, .012);
      for (let i = 0; i < 4; i++) { addSph(g, .012, .1 - i * .06, .155, .045, 0x1e3a8a); addSph(g, .012, .1 - i * .06, .155, -.045, 0x1e3a8a); }
      addSph(g, .018, .235, .13, 0, 0x111111);
      for (const a of [0, Math.PI / 2]) { const p = addBox(g, .008, .16, .02, .245, .13, 0, 0x374151); p.rotation.x = a; }
      break;
    }
    case 'teddy': {
      const light = new THREE.Color(c).lerp(new THREE.Color(0xffffff), .45).getHex();
      addSph(g, .11, 0, .12, 0, c, 1, 1.1, .9);
      addSph(g, .065, 0, .12, .07, light, 1, 1.2, .4);
      addSph(g, .085, 0, .29, 0, c);
      addSph(g, .04, 0, .27, .07, light, 1, .8, .7); addSph(g, .013, 0, .285, .105, 0x111111);
      addSph(g, .012, -.03, .315, .075, 0x111111); addSph(g, .012, .03, .315, .075, 0x111111);
      for (const s of [-1, 1]) {
        addSph(g, .035, s * .07, .365, 0, c, 1, 1, .6); addSph(g, .02, s * .07, .365, .015, light, 1, 1, .4);
        addSph(g, .04, s * .11, .15, .02, c, .9, 1.4, .9);
        addSph(g, .045, s * .065, .035, .05, c, 1, .8, 1.3); addSph(g, .025, s * .065, .035, .1, light, 1, 1, .3);
      }
      const bow = new THREE.Mesh(new THREE.TorusGeometry(.06, .012, 6, 20), mat(0xe11d48)); bow.position.set(0, .215, 0); bow.rotation.x = Math.PI / 2; bow.scale.set(1.25, 1.1, 1); g.add(bow);
      break;
    }
    case 'car': {
      addExt(g, shapeOf([[-.17, .04], [.17, .04], [.18, .08, .17, .11], [.07, .12], [.03, .19], [-.08, .19], [-.12, .12], [-.17, .11], [-.18, .08, -.17, .04]]), c, 0, .15);
      for (const zz of [.09, -.09]) {
        addExt(g, shapeOf([[.06, .125], [.025, .18], [-.025, .18], [-.025, .125]]), 0x1e293b, zz, .005);
        addExt(g, shapeOf([[-.035, .125], [-.035, .18], [-.075, .18], [-.105, .125]]), 0x1e293b, zz, .005);
      }
      for (const [x, z] of [[-.105, .085], [.105, .085], [-.105, -.085], [.105, -.085]]) {
        const w = addCyl(g, .045, .045, .035, x, .045, z, 0x111111, 18); w.rotation.x = Math.PI / 2;
        const h = addCyl(g, .022, .022, .037, x, .045, z, 0xd1d5db, 12); h.rotation.x = Math.PI / 2;
      }
      addBox(g, .01, .02, .03, .185, .085, .05, 0xfef08a); addBox(g, .01, .02, .03, .185, .085, -.05, 0xfef08a);
      addBox(g, .01, .02, .03, -.185, .085, .05, 0xdc2626); addBox(g, .01, .02, .03, -.185, .085, -.05, 0xdc2626);
      break;
    }
    case 'sneakers': sneaker(g, c, -.075); sneaker(g, c, .075); break;
    case 'sandals': sandal(g, c, -.065); sandal(g, c, .065); break;
    case 'boots': boot(g, c, -.07); boot(g, c, .07); break;
    case 'hat': {
      addLathe(g, [[0, 0], [.2, 0], [.21, .012], [.12, .02], [.11, .14], [.06, .155], [0, .155]], c, 0, 0, 0, 36);
      addLathe(g, [[.114, .03], [.118, .03], [.115, .065], [.111, .065]], darker(c), 0, 0, 0, 36);
      break;
    }
    case 'cap': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(.11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(c)); dome.scale.y = .85; g.add(dome);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; tube(g, [[0, .093, 0], [Math.sin(a) * .08, .065, Math.cos(a) * .08], [Math.sin(a) * .11, 0, Math.cos(a) * .11]], .002, darker(c)); }
      addSph(g, .012, 0, .095, 0, darker(c));
      addFlat(g, shapeOf([[-.11, .06], [.11, .06], [.1, .25, 0, .25], [-.1, .25, -.11, .06]]), darker(c), .015, .012);
      break;
    }
    case 'bag': {
      addExt(g, shapeOf([[-.15, 0], [.15, 0], [.13, .19], [.1, .21, .07, .21], [-.07, .21], [-.1, .21, -.13, .19], [-.15, 0]]), c, 0, .08);
      addExt(g, shapeOf([[-.135, .21], [.135, .21], [.13, .12], [.02, .09], [-.02, .09], [-.13, .12], [-.135, .21]]), darker(c), .052, .006);
      addBox(g, .035, .025, .01, 0, .095, .06, 0xd4af37);
      tube(g, [[-.08, .2, 0], [-.07, .3, 0], [0, .33, 0], [.07, .3, 0], [.08, .2, 0]], .01, darker(c));
      break;
    }
    case 'fan': {
      addCyl(g, .11, .12, .03, 0, .015, 0, c, 20); addCyl(g, .015, .015, .36, 0, .2, 0, darker(c), 8);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.15, .012, 8, 24), mat(c)); ring.position.set(0, .5, 0); g.add(ring);
      addSph(g, .035, 0, .5, .01, darker(c));
      for (let k = 0; k < 3; k++) { const a = k * 2.094; addBox(g, .06, .12, .01, -Math.sin(a) * .07, .5 + Math.cos(a) * .07, 0, 0xcbd5e1, a); }
      break;
    }
    case 'ac': addBox(g, .64, .2, .2, 0, .1, 0, c); addBox(g, .54, .025, .01, 0, .04, .101, darker(c)); addBox(g, .05, .02, .01, .25, .16, .101, 0x22c55e); break;
    case 'microwave': addBox(g, .46, .28, .32, 0, .14, 0, c); addBox(g, .28, .19, .012, -.06, .14, .162, 0x334155); addBox(g, .08, .2, .012, .17, .14, .162, darker(c)); break;
    case 'blender': addBox(g, .16, .12, .16, 0, .06, 0, c); addCyl(g, .08, .06, .24, 0, .24, 0, 0xdbeafe, 14); addCyl(g, .085, .085, .03, 0, .375, 0, c, 14); break;
    case 'riceCooker': addCyl(g, .15, .14, .18, 0, .09, 0, c, 20); addCyl(g, .14, .15, .05, 0, .205, 0, darker(c), 20); addBox(g, .12, .025, .04, 0, .24, 0, 0x333333); addBox(g, .06, .04, .01, 0, .08, .15, 0x22c55e); break;
    case 'iron': addBox(g, .24, .03, .13, 0, .015, 0, 0xcbd5e1); addBox(g, .2, .08, .11, -.01, .07, 0, c); addBox(g, .15, .03, .04, -.02, .15, 0, c); addBox(g, .03, .06, .04, -.08, .12, 0, c); break;
    case 'kettle': {
      addCyl(g, .07, .1, .22, 0, .11, 0, c, 16); addCyl(g, .04, .04, .03, 0, .235, 0, darker(c), 12);
      const h = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 8, 16, Math.PI), mat(darker(c))); h.position.set(-.08, .12, 0); h.rotation.z = Math.PI / 2; g.add(h);
      addBox(g, .08, .03, .03, .11, .17, 0, c, -.6); break;
    }
    case 'broom': addBox(g, .26, .1, .06, 0, .05, 0, darker(c)); addBox(g, .24, .04, .07, 0, .12, 0, c); addCyl(g, .014, .014, .7, 0, .49, 0, c, 8); break;
    case 'rug': { const r = addCyl(g, .08, .08, .6, 0, .08, 0, c, 16); r.rotation.z = Math.PI / 2; addBox(g, .6, .008, .25, 0, .004, .2, c); addBox(g, .6, .01, .04, 0, .006, .2, darker(c)); break; }
    case 'pot': addCyl(g, .14, .13, .16, 0, .08, 0, c, 20); addCyl(g, .145, .145, .02, 0, .17, 0, darker(c), 20); addSph(g, .02, 0, .19, 0, 0x222222); addBox(g, .05, .02, .03, -.16, .13, 0, 0x222222); addBox(g, .05, .02, .03, .16, .13, 0, 0x222222); break;
    case 'pan': addCyl(g, .15, .13, .045, 0, .0225, 0, c, 20); addBox(g, .24, .02, .035, .26, .04, 0, 0x222222, .15); break;
    case 'plate': { const pl = addCyl(g, .15, .15, .02, 0, .16, 0, c, 24); pl.rotation.x = Math.PI / 2; const q = addCyl(g, .1, .1, .022, 0, .16, .002, darker(c), 24); q.rotation.x = Math.PI / 2; addBox(g, .12, .02, .08, 0, .01, 0, 0x9ca3af); break; }
    case 'bowl': {
      const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
      b.position.set(0, .085, 0); b.scale.y = .7; g.add(b); break;
    }
    case 'glass': { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .04, .14, 14), new THREE.MeshLambertMaterial({ color: c, transparent: true, opacity: .65 })); m.position.set(0, .07, 0); g.add(m); break; }
    case 'cup': {
      addCyl(g, .09, .08, .012, 0, .006, 0, c, 20); addCyl(g, .055, .045, .09, 0, .057, 0, c, 16);
      const h = new THREE.Mesh(new THREE.TorusGeometry(.03, .01, 8, 16), mat(c)); h.position.set(.065, .06, 0); g.add(h); break;
    }
    case 'spoon': addCyl(g, .05, .05, .02, 0, .01, 0, 0x9ca3af, 12); addBox(g, .025, .2, .012, 0, .12, 0, c); addSph(g, .04, 0, .26, 0, c, 1, 1.3, .35); break;
    case 'fork': addCyl(g, .05, .05, .02, 0, .01, 0, 0x9ca3af, 12); addBox(g, .025, .2, .012, 0, .12, 0, c); addBox(g, .07, .03, .012, 0, .235, 0, c); for (const x of [-.026, 0, .026]) addBox(g, .012, .07, .012, x, .285, 0, c); break;
  }
  /* caja invisible para que sea fácil tocarlo con el dedo */
  const bb = new THREE.Box3().setFromObject(g), sz = bb.getSize(new THREE.Vector3()), ct = bb.getCenter(new THREE.Vector3());
  const hit = new THREE.Mesh(new THREE.BoxGeometry(sz.x + .08, sz.y + .08, Math.max(sz.z, .1) + .08), HIT_MAT);
  hit.position.copy(ct); g.add(hit);
  if (kid) g.scale.setScalar(.75);
  return g;
}