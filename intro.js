/* Intro animada del portafolio (canvas). Una sola bola que escribe, salta y hace las transiciones.
   Se muestra una vez por visita. Forzar: index.html?intro=1 */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var force = /[?&]intro=1/.test(location.search);
  var seen = false;
  try { seen = sessionStorage.getItem('ah-intro') === '1'; } catch (e) {}
  if (!force && (reduce || seen)) return;
  try { sessionStorage.setItem('ah-intro', '1'); } catch (e) {}

  var lang = 'en';
  try { if (localStorage.getItem('ah-lang') === 'es') lang = 'es'; } catch (e) {}
  var TX = {
    en: { big: 'Hi', tittle: true, line1: 'Hi, I\u2019m', role: 'Full-stack developer', l3: 'PLATFORMS IN PRODUCTION',
          what: 'WHAT I DO', skills: ['Full-stack apps', 'Databases', 'DevOps & deploys', 'Payment integrations', 'Mobile apps', 'Automated reports'],
          across: 'I WORK ACROSS', every: 'every stage', stages: ['Requirements', 'Design', 'Build', 'Deploy', 'Maintain'],
          sub: 'FULL-STACK DEVELOPER', skip: 'Skip \u2192' },
    es: { big: 'Hola', tittle: false, line1: 'Hola, soy', role: 'Desarrollador full-stack', l3: 'PLATAFORMAS EN PRODUCCI\u00d3N',
          what: 'LO QUE HAGO', skills: ['Apps full-stack', 'Bases de datos', 'DevOps y despliegues', 'Integraci\u00f3n de pagos', 'Apps m\u00f3viles', 'Reportes autom\u00e1ticos'],
          across: 'TRABAJO EN', every: 'cada etapa', stages: ['Requisitos', 'Dise\u00f1o', 'Desarrollo', 'Despliegue', 'Mantenimiento'],
          sub: 'DESARROLLADOR FULL-STACK', skip: 'Saltar \u2192' }
  }[lang];
  var NAME = 'Alcide Hinojosa', LINE2 = 'Nomina \u00b7 Zippy\u2019s \u00b7 Livity';

  var LIGHT = '#F3F6FC', DARK = '#05070D', INK = '#05070D', MUTED = '#4E5A70', DMUTED = '#8C98B2';
  var BLUE = '#1F5BFF', BLUE2 = '#4C82FF';
  var SANS = 'Manrope, "Segoe UI", system-ui, sans-serif', MONO = '"JetBrains Mono", Consolas, monospace';

  /* ---------- overlay ---------- */
  var root = document.documentElement;
  var ov = document.createElement('div');
  ov.setAttribute('aria-hidden', 'true');
  ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:' + LIGHT + ';opacity:1';
  var cv = document.createElement('canvas');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  var skip = document.createElement('button');
  skip.type = 'button';
  skip.textContent = TX.skip;
  skip.style.cssText = 'position:absolute;top:16px;right:16px;z-index:2;cursor:pointer;font:500 12px ' + MONO +
    ';letter-spacing:.06em;color:#fff;mix-blend-mode:difference;background:transparent;border:1px solid #fff;border-radius:999px;padding:7px 14px';
  ov.appendChild(cv); ov.appendChild(skip);
  (document.body || root).appendChild(ov);
  var prevOverflow = root.style.overflow;
  root.style.overflow = 'hidden';
  var ctx = cv.getContext('2d');

  /* ---------- layout: marco logico 720x1280 centrado ---------- */
  var FW = 720, FH = 1280, L = 50, S = 1, LW = FW, LH = FH, FX = 0, FY = 0, DPR = 1;
  function resize() {
    var vw = innerWidth, vh = innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(vw * DPR); cv.height = Math.round(vh * DPR);
    S = Math.min(vw / FW, vh / FH);
    LW = vw / S; LH = vh / S; FX = (LW - FW) / 2; FY = (LH - FH) / 2;
  }
  resize();
  addEventListener('resize', resize);

  /* ---------- utilidades ---------- */
  function clamp(x, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.max(a, Math.min(b, x)); }
  function prog(t, a, b) { return clamp((t - a) / (b - a)); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  function ei(x) { x = clamp(x); return x * x * x; }
  function eio(x) { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, u) { a = hex(a); b = hex(b); return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(lerp(a[k], b[k], u)); }).join(',') + ')'; }

  function font(size, mono, weight) { ctx.font = (mono ? '400 ' : (weight || 700) + ' ') + size + 'px ' + (mono ? MONO : SANS); }
  function tw(s, size, mono, weight) { font(size, mono, weight); return ctx.measureText(s).width; }
  function text(s, x, y, size, col, a, o) {
    o = o || {};
    if (a === undefined) a = 1;
    if (a <= 0.003 || !s) return;
    font(size, o.mono, o.weight);
    ctx.textAlign = o.anchor || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.globalAlpha = a; ctx.fillStyle = col;
    if (o.blur > .6) ctx.filter = 'blur(' + o.blur.toFixed(1) + 'px)';
    ctx.fillText(s, x, y);
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  function label(s, x, y, a, col, size, anchor) { text(s, x, y, size || 12, col || MUTED, a === undefined ? 1 : a, { mono: true, anchor: anchor }); }
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function bg(col) { ctx.fillStyle = col; ctx.fillRect(-FX - 2, -FY - 2, LW + 4, LH + 4); }
  function rad(size) { return Math.max(4.5, size * 0.115); }
  function jump(t, t0, t1, p0, p1, h) {
    var u = prog(t, t0, t1);
    return [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u) - 4 * h * u * (1 - u)];
  }
  function squash(t, tl, amt, dur) {
    amt = amt === undefined ? .55 : amt; dur = dur || .2;
    var d = t - tl;
    if (d < 0 || d > dur) return 0;
    var u = d / dur;
    return amt * Math.sin(u * Math.PI) * (1 - u) * 1.6;
  }
  function period(s, x, y, size) { var r = rad(size); return [x + tw(s, size) + r + 3, y - r]; }
  function typed(s, x, y, size, t, t0, t1, col) {
    var r = rad(size);
    if (t < t0) return [x + r, y - r];
    var n = s.length, k = prog(t, t0, t1) * n, nv = Math.min(n, Math.floor(k)), fr = k - nv;
    text(s.slice(0, nv), x, y, size, col);
    if (nv >= n) return [x + tw(s, size) + r + 3, y - r];
    var end = x + tw(s.slice(0, nv), size);
    return [end + r + 2, y - r - Math.abs(Math.sin(fr * Math.PI)) * size * 0.32];
  }
  function B(p, r, sq, a) { return { x: p[0], y: p[1], r: r, sq: sq || 0, a: a === undefined ? 1 : a }; }

  /* ---------- escena 1: "3" ---------- */
  function threeL() {
    var size = 300, w = tw('3', size), x = FW / 2 - w / 2 - 18, y = 720, r = 22;
    return { x: x, y: y, size: size, P: [x + w + r + 6, y - r], r: r };
  }
  function bigL() {
    var y = 720;
    if (TX.tittle) {
      var size = 200, wH = tw('H', size);
      font(size); var m = ctx.measureText('\u0131');
      var x = FW / 2 - (wH + m.width) / 2;
      var ix = x + wH + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
      return { x: x, y: y, size: size, wH: wH, T: [ix, y - m.actualBoundingBoxAscent - size * 0.13], r: size * 0.085 };
    }
    var s2 = 170, w = tw(TX.big, s2), r2 = s2 * 0.085, x2 = FW / 2 - (w + r2 * 2) / 2;
    return { x: x2, y: y, size: s2, T: [x2 + w + r2 + 6, y - r2], r: r2 };
  }
  function drawBig(x, y, size, blur) {
    if (TX.tittle) {
      text('H', x, y, size, INK, 1, { blur: blur });
      text('\u0131', x + tw('H', size), y, size, INK, 1, { blur: blur });
    } else text(TX.big, x, y, size, INK, 1, { blur: blur });
  }

  function S0(t) {
    var g = threeL();
    if (t < 1.9) {
      bg(LIGHT);
      text('3', g.x, g.y, g.size, INK);
      label(TX.l3, FW / 2, g.y + 58, 1, MUTED, 14, 'center');
      var sq = 0;
      [0.25, 1.0].forEach(function (td) {
        if (t > td && t < td + .28) {
          var u = prog(t, td, td + .28), yy = lerp(-FY - 30, g.P[1] - g.r, u * u);
          ctx.fillStyle = BLUE; ctx.globalAlpha = .5; ctx.fillRect(g.P[0] - 2, Math.max(-FY, yy - 120), 4, 120);
          ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(g.P[0], yy, 4, 0, 7); ctx.fill();
        }
        sq += squash(t, td + .28, .7);
      });
      if (t < 1.55) return B(g.P, g.r, sq);
      return B(g.P, lerp(g.r, 2600, ei(prog(t, 1.55, 1.9))));
    }
    bg(LIGHT);
    var h = bigL();
    drawBig(h.x, h.y, h.size, 0);
    var u = eo(prog(t, 1.95, 2.3));
    return B([lerp(FW / 2 + 120, h.T[0], u), lerp(FH / 2, h.T[1], u)], lerp(2600, h.r, u));
  }

  var SM = 46, Y0 = 470, LH0 = 54;
  function S1(t) {
    bg(LIGHT);
    var h = bigL(), u = eio(prog(t, 3.05, 3.3));
    var sz = lerp(h.size, SM, u), hx = lerp(h.x, L, u), hy = lerp(h.y, Y0, u), blur = Math.sin(u * Math.PI) * 9;
    if (u >= 1) text(TX.big, L, Y0, SM, INK); else drawBig(hx, hy, sz, blur);
    var rest = TX.line1.slice(TX.big.length);
    text(rest, L + tw(TX.big, SM), Y0, SM, INK, prog(t, 3.42, 3.5));
    var rs = rad(SM), Pend = period(TX.line1, L, Y0, SM);
    if (t < 2.62) return B(jump(t, 2.3, 2.62, h.T, h.T, 120), h.r, squash(t, 2.3, .5));
    if (t < 2.85) return B(jump(t, 2.67, 2.85, h.T, h.T, 40), h.r, squash(t, 2.62, .6));
    if (t < 3.05) return B(h.T, h.r, squash(t, 2.85, .45));
    if (t < 3.45) return B(jump(t, 3.05, 3.45, h.T, Pend, 260), lerp(h.r, rs, eo(prog(t, 3.05, 3.4))));
    return B(Pend, rs, squash(t, 3.45, .6));
  }

  function S2(t) {
    bg(LIGHT);
    var fade = 1 - prog(t, 5.2, 5.3), r = rad(SM);
    ctx.globalAlpha = 1;
    text(TX.line1, L, Y0, SM, INK, fade);
    var P1 = period(TX.line1, L, Y0, SM);
    var b2, b3;
    if (fade < 1) {
      text(NAME, L, Y0 + LH0, SM, INK, fade);
      text(TX.role, L, Y0 + 2 * LH0, SM, INK, fade);
      var Pr = period(TX.role, L, Y0 + 2 * LH0, SM);
      return B(jump(t, 5.2, 5.5, Pr, skillP(0), 80), r);
    }
    b2 = typed(NAME, L, Y0 + LH0, SM, t, 3.95, 4.45, INK);
    b3 = typed(TX.role, L, Y0 + 2 * LH0, SM, t, 4.6, 5.05, INK);
    if (t < 3.95) return B(jump(t, 3.75, 3.95, P1, [L + r, Y0 + LH0 - r], 45), r);
    if (t < 4.45) return B(b2, r);
    var P2 = period(NAME, L, Y0 + LH0, SM);
    if (t < 4.6) return B(jump(t, 4.47, 4.6, P2, [L + r, Y0 + 2 * LH0 - r], 35), r, squash(t, 4.45, .5));
    return B(b3, r, squash(t, 5.05, .6));
  }

  /* ---------- escena: what I do ---------- */
  var SKY = 600, SKS = 44, SK0 = 5.5, SKST = .42, SKEND = 8.0;
  function skillP(i) { return period(TX.skills[i], L, SKY, SKS); }
  function S3(t) {
    bg(LIGHT);
    var r = rad(SKS);
    label(TX.what, L, SKY - 46, prog(t, 5.45, 5.6));
    var i = Math.min(5, Math.floor((t - SK0) / SKST)), lt = t - SK0 - i * SKST, end = t > SKEND;
    if (i > 0 || end) {
      var gi = end ? 5 : i - 1, g = end ? eo(prog(t, SKEND, SKEND + .3)) : eo(prog(lt, 0, .3));
      text(TX.skills[gi], L - 4 * g, SKY - 34 * g, lerp(SKS, SKS * .6, g), mix(INK, MUTED, g), 1 - g * .85, { blur: 5 * g });
    }
    if (!end) {
      var p = eo(prog(lt, 0, .18));
      text(TX.skills[i], L, SKY + (1 - p) * 26, SKS, INK, p, { blur: (1 - p) * 8 });
      label(TX.skills[i].toUpperCase(), FW - L - 74, 1010, 1, MUTED, 12, 'right');
      text(('0' + (i + 1)), FW - L - 56, 1010, 12, INK, 1, { mono: true });
      label('/ 06', FW - L - 30, 1010);
      if (i === 0) return B(skillP(0), r, squash(t, SK0, .6));
      return B(jump(t, SK0 + i * SKST - .02, SK0 + i * SKST + .18, skillP(i - 1), skillP(i), 60), r, squash(t, SK0 + i * SKST + .18, .6));
    }
    return B(jump(t, SKEND, 8.2, skillP(5), [FW / 2, 600], 90), r);
  }

  function S4(t) { /* rebote grande y circulo oscuro */
    bg(LIGHT);
    var fl = 674;
    if (t < 8.4) return B(jump(t, 8.2, 8.4, [FW / 2, 600], [FW / 2, fl], 40), lerp(rad(SKS), 26, prog(t, 8.2, 8.4)));
    if (t < 8.7) return B(jump(t, 8.45, 8.7, [FW / 2, fl], [FW / 2, fl], 170), 26, squash(t, 8.4, .8));
    if (t < 8.85) { var u = eio(prog(t, 8.72, 8.85)); return B([FW / 2, lerp(fl, 640, u)], lerp(26, 9, u), squash(t, 8.7, .6)); }
    var R = lerp(10, 2600, ei(prog(t, 8.85, 9.1)));
    ctx.fillStyle = DARK; ctx.beginPath(); ctx.arc(FW / 2, 640, R, 0, 7); ctx.fill();
    return B([FW / 2, 640], 9);
  }

  /* ---------- escena: every stage ---------- */
  var HY = 420, HS = 30, LY = 480, LLH = 30, LS = 22, BIG = 56, ST0 = 9.6, STS = .52;
  function bigY(i) { return LY + i * LLH + 52; }
  function S5(t) {
    bg(DARK);
    var fade = eo(prog(t, 12.6, 12.85)), rh = rad(HS), Ph = period(TX.every, L, HY, HS);
    var n = Math.ceil(prog(t, 9.1, 9.25) * TX.across.length);
    label(TX.across.slice(0, n), L, HY - 34, 1 - fade, DMUTED);
    var hb = null;
    if (t < 9.5) hb = typed(TX.every, L, HY, HS, t, 9.25, 9.5, '#FFFFFF');
    else {
      text(TX.every, L, HY, HS, '#FFFFFF', 1 - fade, { blur: fade * 8 });
      ctx.globalAlpha = 1 - fade; ctx.fillStyle = BLUE2; ctx.beginPath(); ctx.arc(Ph[0], Ph[1], rh, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (t < 9.25) return B(jump(t, 9.1, 9.25, [FW / 2, 640], [L + rh, HY - rh], 60), lerp(9, rh, prog(t, 9.1, 9.25)));
    if (t < 9.5) return B(hb, rh);
    var j, rb = rad(BIG), lastDone = ST0 + 4 * STS + .65;
    for (j = 0; j < 5; j++) {
      var tj = ST0 + j * STS, done = j < 4 ? tj + .44 : lastDone;
      if (t < done) continue;
      var u = eo(prog(t, done, done + .18)), yl = LY + j * LLH;
      text(TX.stages[j], L, lerp(bigY(j), yl, u), lerp(BIG, LS, u), mix('#FFFFFF', '#6B7690', u), 1 - fade,
           { blur: Math.sin(u * Math.PI) * 4 + fade * 8 });
      if (u >= 1) {
        var pp = period(TX.stages[j], L, yl, LS);
        ctx.globalAlpha = 1 - fade; ctx.fillStyle = '#6B7690'; ctx.beginPath(); ctx.arc(pp[0], pp[1], rad(LS) * .8, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    if (t < ST0) return B(jump(t, 9.5, ST0, Ph, [L + rb, bigY(0) - rb], 50), lerp(rh, rb, prog(t, 9.5, ST0)), squash(t, 9.5, .5));
    var i = Math.min(4, Math.floor((t - ST0) / STS));
    if (t < lastDone || i < 4) {
      var tj2 = ST0 + i * STS, lt = t - tj2;
      var b = (t < tj2 + .44 || i === 4) ? typed(TX.stages[i], L, bigY(i), BIG, t, tj2 + .05, tj2 + .28, '#FFFFFF') : null;
      if (lt < .05) return B(i > 0 ? [L + 8, bigY(i - 1) + 40] : [L + rb, bigY(0) - rb], rb);
      if (lt < .3) return B(b, rb);
      var P = period(TX.stages[i], L, bigY(i), BIG);
      if (i === 4) return B(P, rb, squash(t, tj2 + .28, .6));
      return B(jump(lt, .3, .52, P, [L + 8, bigY(i) + 40], 50), rb, squash(lt, .28, .6));
    }
    var pts = TX.stages.map(function (s, k) { return period(s, L, LY + k * LLH, LS); });
    var P4 = period(TX.stages[4], L, bigY(4), BIG), rl = rad(LS);
    if (t < lastDone + .15) return B(jump(t, lastDone, lastDone + .15, P4, pts[0], 80), lerp(rb, rl, prog(t, lastDone, lastDone + .15)));
    var hs0 = lastDone + .15, hs1 = hs0 + .28;
    if (t < hs1) {
      var seg = (t - hs0) / (hs1 - hs0) * 4, k = Math.min(3, Math.floor(seg));
      return B(jump(seg - k, 0, 1, pts[k], pts[k + 1], 14), rl, squash(seg, k, .5, .4));
    }
    var rn = rad(NM);
    return B(jump(t, hs1, hs1 + .3, pts[4], [L + rn, NY - rn], 70), lerp(rl, rn, prog(t, hs1, hs1 + .3)));
  }
  var NM = 42, NY = 660;
  var T_NAME = ST0 + 4 * STS + .65 + .43 + .3; /* = 13.06 */

  /* ---------- escena final: nombre + olas ---------- */
  function S6(t) {
    bg(DARK);
    var a = eo(prog(t, T_NAME - .1, T_NAME + .15)), x = L, y = 560, s = 64;
    ctx.globalAlpha = a;
    var g = ctx.createLinearGradient(x, y, x, y + s); g.addColorStop(0, BLUE2); g.addColorStop(1, '#0B2A80');
    ctx.fillStyle = g; rr(x, y + (1 - a) * 16, s, s, 8); ctx.fill(); ctx.globalAlpha = 1;
    text('AH', x + s / 2, y + s / 2 + 10 + (1 - a) * 16, 28, '#FFFFFF', a, { anchor: 'center' });
    var r = rad(NM), t0 = T_NAME, t1 = t0 + .75;
    var b = typed(NAME, L, NY, NM, t, t0, t1, '#FFFFFF');
    var n = Math.ceil(prog(t, t1 + .05, t1 + .25) * TX.sub.length);
    label(TX.sub.slice(0, n), L, NY + 26, 1, DMUTED);
    var n2 = Math.ceil(prog(t, t1 + .2, t1 + .4) * LINE2.length);
    text(LINE2.slice(0, n2), L, NY + 52, 15, '#FFFFFF', 1, { weight: 500 });
    var P = period(NAME, L, NY, NM), res;
    if (t < t1) res = B(b, r);
    else if (t < t1 + .55) res = B(P, r, squash(t, t1, .6));
    else {
      font(NM); var cap = ctx.measureText('H').actualBoundingBoxAscent;
      var pts = [P];
      for (var k = NAME.length - 1; k >= 0; k -= 3) pts.push([L + tw(NAME.slice(0, k), NM) + tw(NAME[k], NM) / 2, NY - cap - r]);
      var hop0 = t1 + .55, seg = (t - hop0) / .07, j = Math.floor(seg);
      if (j < pts.length - 1) res = B(jump(seg - j, 0, 1, pts[j], pts[j + 1], 20), r, squash(seg - j, 0, .5, .35));
      else { var te = hop0 + (pts.length - 1) * .07; res = B(jump(t, te, te + .3, pts[pts.length - 1], [L + 80, FH + 200], 60), r); }
    }
    var w0 = t1 + .95, q = eio(prog(t, w0, w0 + .45));
    if (q > 0) {
      ['#DCE6FF', '#A9C2FF', '#6F98FF', BLUE].forEach(function (col, k) {
        var lvl = FH + 60 - q * (LH + 300) + k * 60 + FY;
        ctx.beginPath(); ctx.moveTo(-FX, LH);
        for (var xx = -FX; xx <= LW - FX + 12; xx += 12) ctx.lineTo(xx, lvl + 30 * Math.sin(xx / 120 + t * 5 + k * .8));
        ctx.lineTo(LW - FX, LH); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      });
    }
    return res;
  }
  var T_WAVES = T_NAME + .75 + .95, T_END = T_WAVES + .45; /* fundido despues */

  function scene(t) {
    if (t < 2.3) return S0(t);
    if (t < 3.75) return S1(t);
    if (t < 5.5) return S2(t);
    if (t < 8.2) return S3(t);
    if (t < 9.1) return S4(t);
    if (t < T_NAME) return S5(t);
    return S6(t);
  }

  /* ---------- bola ---------- */
  var pv = null, vx = 0, vy = 0;
  function drawBall(b, t, dt) {
    if (pv && dt > 0) {
      var nvx = (b.x - pv.x) / dt, nvy = (b.y - pv.y) / dt;
      if (Math.hypot(nvx, nvy) > 6000) { nvx = 0; nvy = 0; }
      vx = lerp(vx, nvx, .6); vy = lerp(vy, nvy, .6);
    }
    pv = { x: b.x, y: b.y };
    if (b.a <= 0 || b.r <= 0) return;
    var r = b.r, sp = Math.hypot(vx, vy), k = r < 60 ? Math.min(sp / 1600, .9) : 0;
    ctx.save(); ctx.translate(b.x, b.y);
    if (k > .02) { var ang = Math.atan2(vy, vx); ctx.rotate(ang); ctx.scale(1 + k, 1 / (1 + k * .6)); ctx.rotate(-ang); }
    if (b.sq > 0) { ctx.translate(0, r * b.sq * .45); ctx.scale(1 + b.sq, 1 / (1 + b.sq)); }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7);
    ctx.fillStyle = (t > 9.0 && t < T_WAVES) ? BLUE2 : BLUE; ctx.globalAlpha = b.a; ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }

  /* ---------- bucle ---------- */
  var start = null, last = 0, raf = 0, done = false;
  function frame(now) {
    if (done) return;
    if (start === null) { start = now; last = now; }
    var t = (now - start) / 1000, dt = (now - last) / 1000; last = now;
    if (t >= T_END) { finish(); return; }
    ctx.setTransform(DPR * S, 0, 0, DPR * S, DPR * S * FX, DPR * S * FY);
    ctx.filter = 'none'; ctx.globalAlpha = 1;
    var b = scene(t);
    drawBall(b, t, dt);
    raf = requestAnimationFrame(frame);
  }

  function replayHero() {
    document.querySelectorAll('.hero .w, .hero .eyebrow, .hero .lede, .hero .cta').forEach(function (el) {
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    });
    var eb = document.querySelector('.hero .eyebrow');
    if (eb) eb.dispatchEvent(new Event('mouseenter'));
  }
  function finish() {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    removeEventListener('keydown', onKey);
    root.style.overflow = prevOverflow;
    replayHero();
    ov.style.transition = 'opacity .45s ease';
    ov.style.opacity = '0';
    ov.style.pointerEvents = 'none';
    setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); removeEventListener('resize', resize); }, 500);
  }
  function onKey(e) { if (e.key === 'Escape') finish(); }
  skip.addEventListener('click', finish);
  addEventListener('keydown', onKey);

  /* esperar fuentes (max. 1.5 s) y arrancar */
  var go = function () { if (!raf && !done) raf = requestAnimationFrame(frame); };
  var loads = [];
  if (document.fonts && document.fonts.load) {
    loads = [document.fonts.load('700 46px Manrope', 'Hi\u0131 \u00f3\u00f1'), document.fonts.load('500 15px Manrope'),
             document.fonts.load('400 12px "JetBrains Mono"')];
    Promise.all(loads).then(go, go);
  } else go();
  setTimeout(go, 1500);
})();