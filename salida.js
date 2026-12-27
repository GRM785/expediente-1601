// «A la salida» (día 28): son las diez, Lucía sale del Santa Irene y lo busca entre la gente; abajo se ve lo que ve él. Al acercarse, las dos pantallas se juntan.
// Paso `salida` del JSON: {t, dice, busca, pistas: [], otros: [], gente: [], hallado, pasos, coche, sube, alFinal}
// Imágenes en salida/: ella.webp (panorámica), el-nada, el-saluda, cerca-nen, cerca-fondo, lucia, abrazo, abrazo-coche, coche, ge-<persona>-<0..2>.webp y datos.js. Usa dos.js y escenario.js.
// No se puede perder: las pistas acaban señalándolo. Avance: sub.f = 1 cuando ya lo ha encontrado.
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
window.PASOS_EXTRA.salida = async (p, sub, H) => {
  const {S} = H, B = 'salida/', R = Math.PI / 180;
  if (!window.Dos) { const s = document.createElement('script'); s.src = 'dos.js'; await new Promise(ok => { s.onload = s.onerror = ok; document.head.appendChild(s); }); }
  if (sub.f == null) { await H.intro('lupa', p.dice); sub.f = 0; S.guardar(); }
  const D = window.Dos.crear(H, {corte: .62}), {F, esp, pon} = D, U = D.arriba, L = D.abajo, im = {};
  if (!document.getElementById('css-salida')) { const s = document.createElement('style'); s.id = 'css-salida'; s.textContent = `
.dos .pies{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 16px);display:flex;justify-content:space-between;padding:0 7vw;z-index:7;pointer-events:none}
.dos .pies button{pointer-events:auto;width:104px;height:104px;border-radius:50%;border:3px solid #ffe9a8;background:#170d08c4;color:#ffe9a8;display:grid;place-items:center;touch-action:none;transition:transform .12s,background .2s;opacity:.55}
.dos .pies button.toca{opacity:1;background:#7a1f33e8;animation:sal-l .5s infinite alternate}
.dos .pies button:active{transform:scale(.92)}
.dos .pies svg{width:52px;height:52px}
@keyframes sal-l{to{box-shadow:0 0 26px #ffcf6b}}
.dos .subir{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 34px);transform:translate(-50%,20px);opacity:0;transition:.5s;padding:14px 32px!important;border:0;border-radius:28px;background:#fff8e6;color:#3a2412;font-weight:700!important;font-size:22px!important;box-shadow:0 8px 26px #000a!important;z-index:7}
.dos .subir.v{opacity:1;transform:translate(-50%,0)}
@media(max-height:700px){.dos .pies button{width:84px;height:84px}}`; document.head.appendChild(s); }
  S.musica(.07); D.di('Las diez menos un minuto…'); D.caja.classList.add('v'); U.c.style.pointerEvents = 'none';
  await D.reintenta(async () => { if (!window.SALIDA) await D.guion(B + 'datos.js'); if (!window.Visor) await D.guion('escenario.js'); const n = ['el-nada', 'el-saluda', 'cerca-nen', 'cerca-fondo', 'lucia', 'abrazo', 'abrazo-coche', 'coche']; for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) n.push('ge-' + i + '-' + k); await Promise.all(n.map(async x => { im[x] = im[x] || await D.carga(B + x + '.webp'); })); });
  const N = window.SALIDA, V = await window.Visor.crear(D.pa, {lon: [-85, 85], lat: [-40, 46], fov: 62}); await D.reintenta(() => V.carga('noche', B + 'ella.webp')); V.pon('noche'); V.lon = -32; V.lat = 2; V.quieto = true;
  const E = {gente: [], k: 0, kv: 0, modo: 'busca', cor: [], luces: 0, coche: 0, seg: 0, halo: 0, nivel: 0, bote: 0, abr: 0}; window.SALIDAE = {E, V, sub, D, N, p};
  const nace = (lejos) => { const i = Math.floor(Math.random() * 5), s = i % 2 ? 1 : -1, d = 2.6 + Math.random() * 4; E.gente.push({i, s: -s, d, lon: lejos ? -30 + Math.random() * 100 : s > 0 ? 82 : -14, f: Math.random() * 4}); }; for (let i = 0; i < 4; i++) nace(true);
  const corazon = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.scale(r, r); g.globalAlpha = a; g.fillStyle = '#ff5a7a'; g.beginPath(); g.moveTo(0, .35); g.bezierCurveTo(-1.1, -.35, -.5, -1.05, 0, -.45); g.bezierCurveTo(.5, -1.05, 1.1, -.35, 0, .35); g.fill(); g.restore(); };
  const halo = (g, x, y, r, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,240,205,' + a + ')'); q.addColorStop(.25, 'rgba(255,225,165,' + a * .4 + ')'); q.addColorStop(1, 'rgba(255,215,150,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const cerca = (P, i, z, fx, fy) => { const e = Math.max(P.w / i.width, P.h / i.height) * z, w = i.width * e, h = i.height * e, x = Math.min(0, Math.max(P.w - w, P.w / 2 - fx * w)), y = Math.min(0, Math.max(P.h - h, P.h * .5 - fy * h)); return {x, y, w, h, px: (a, b) => [x + a * w, y + b * h]}; };
  const pinta = (g, i, M, a = 1) => { g.globalAlpha = a; g.drawImage(i, M.x, M.y, M.w, M.h); g.globalAlpha = 1; };
  D.bucle((dt, t) => {
    D.hora(1320); const g = U.g, h = L.g; g.clearRect(0, 0, U.w, U.h); E.seg += dt; E.kv += (E.k - E.kv) * Math.min(1, dt * 5); E.bote *= Math.exp(-dt * 6); const k = E.kv;
    if (E.modo !== 'final') {
      if (E.modo === 'anda' || k > .001) { const a = Math.min(1, k / .5); V.lon = E.l0 + (N.nen[0] - E.l0) * Math.min(1, a * 1.6); V.lat = E.b0 + (N.nen[1] - E.b0) * Math.min(1, a * 1.6); V.zoom = 1 + 1.7 * a; }
      if (k < .5) { // paseantes por delante, solo mientras lo busca
        const [cx, cy, ve] = V.donde(...N.nen); if (E.halo > .01 && ve) { g.strokeStyle = 'rgba(255,224,138,' + E.halo + ')'; g.lineWidth = 4; const r = (46 + 6 * Math.sin(t * 5)) * V.zoom; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); }
        E.gente.sort((a, b) => b.d - a.d); for (const q of E.gente) { q.lon += q.s * dt * 1.25 / q.d / R * (E.modo === 'busca' ? 1 : 1.6); q.f += dt * 4.4; const pie = -Math.atan(1.56 / q.d) / R, cab = Math.atan(.18 / q.d) / R, [x0, y0, v0] = V.donde(q.lon, pie), [x1, y1] = V.donde(q.lon, cab); if (!v0 || q.lon < -16) continue; const al = (y0 - y1) * 1.02, fr = im['ge-' + q.i + '-' + [0, 1, 2, 1][Math.floor(q.f) % 4]], w = al * fr.width / fr.height, b = Math.abs(Math.sin(q.f * Math.PI / 2)) * al * .012; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x0, y0 - 2, w * .42, al * .025, 0, 0, 7); g.fill(); g.drawImage(fr, x0 - w / 2, y0 - al - b, w, al); q.caja = [x0 - w / 2, y0 - al, w, al]; }
        E.gente = E.gente.filter(q => q.lon < 86 && q.lon > -18); while (E.gente.length < (E.nivel > 1 ? 2 : 5)) nace();
      }
      if (k > .42) { const a = Math.min(1, (k - .42) / .16), z = 1 + .35 * (k - .42) / .58, M = cerca(U, im['cerca-nen'], z, .5, .45); M.y += Math.abs(E.bote) * 8; pinta(g, im['cerca-nen'], {x: M.x, y: M.y - 8, w: M.w, h: M.h + 16}, a); }
      const el = im[sub.f ? 'el-saluda' : 'el-nada'], ze = 1.12 + 2.1 * Math.min(1, k / .5), Q = cerca(L, el, ze, N.ella[0] * Math.min(1, .5 + k * 1.6) + .5 * Math.max(0, .5 - k * 1.6), k > 0 ? N.ella[1] : .5); pinta(h, el, Q);
      if (k > .42) { const a = Math.min(1, (k - .42) / .16), M = D.cubre(L, im['cerca-fondo'].width, im['cerca-fondo'].height); pinta(h, im['cerca-fondo'], M, a); const l = im.lucia, al = L.h * (1.25 + 1.5 * (k - .42) / .58), w = al * l.width / l.height; h.globalAlpha = a; h.drawImage(l, L.w * .5 - w / 2, L.h * (.10 - .05 * k) - E.bote * 9, w, al); h.globalAlpha = 1; }
    } else {
      const P = U, i1 = im.abrazo, z = 1.06 - .06 * Math.min(1, E.seg / 5), M = cerca(P, i1, z, .5, .5); pinta(g, i1, M); if (E.luces > 0) pinta(g, im['abrazo-coche'], M, E.coche >= 1 ? 1 : 0);
      if (E.luces > 0 && E.coche < 1) { g.fillStyle = 'rgba(255,232,190,' + .13 * E.luces + ')'; g.fillRect(0, 0, P.w, P.h); const s = 1 - (1 - E.coche) ** 3, x = (1 - s) * P.w * .75; g.drawImage(im.coche, M.x + x, M.y, M.w, M.h); N.faros.forEach(f => { const [a, b] = M.px(...f); halo(g, a + x, b, P.w * .55, .75 * E.luces); }); }
      if (E.coche >= 1) N.faros.forEach(f => { const [a, b] = M.px(...f); halo(g, a, b, P.w * (.42 + .012 * Math.sin(t * 9)), .7); });
      const [sx, sy] = M.px(...N.semaforo); halo(g, sx, sy, P.w * .16, .25);
      if (!D.calma || E.cor.length < 4) if (Math.random() < dt * (E.seg < 2 ? 9 : 1.6)) { const [x, y] = M.px(...N.corazon); E.cor.push({x: x + (Math.random() - .5) * P.w * .16, y, v: 1, r: 9 + Math.random() * 13, f: Math.random() * 6}); }
      E.cor = E.cor.filter(c => { c.v -= dt * .34; c.y -= dt * 62; if (c.v <= 0) return false; corazon(g, c.x + Math.sin(t * 2 + c.f) * 9, c.y, c.r, Math.min(1, c.v * 1.7)); return true; });
      if (E.blanco > 0) { E.blanco = Math.max(0, E.blanco - dt * 1.1); g.fillStyle = 'rgba(255,244,222,' + E.blanco + ')'; g.fillRect(0, 0, P.w, P.h); }
    }
  });
  const bocaB = D.boca(D.pb), bocaA = D.boca(D.pa), NEN = 'left:12px;bottom:14px;max-width:62vw';
  if (!sub.f) {
    D.di(''); F.nota('square', 660, 660, .9, .03); F.nota('square', 660, 660, .9, .03, 1.1); await D.carton('22:00', p.carton, 'Salir'); D.di(p.busca); V.gira(8, 0, 2200); await esp(2200); V.quieto = false; E.seg = 0; let malos = 0;
    await new Promise(ok => {
      const di = (t, ms = 2600) => { bocaA.di(t, ms, 'left:50%;translate:-50% 0;top:24%;width:max-content;text-align:center'); };
      const v = setInterval(() => { if (!D.vivo) return clearInterval(v); const s = E.seg + malos * 3; if (s > 9 && E.nivel < 1) { E.nivel = 1; F.vibra(); bocaB.di(p.pistas[0], 5200, NEN); } if (s > 20 && E.nivel < 2) { E.nivel = 2; F.vibra(); bocaB.di(p.pistas[1], 6000, NEN); D.di(p.pistaBimbo); } if (s > 31 && E.nivel < 3) { E.nivel = 3; bocaB.di(p.pistas[2], 6000, NEN); V.gira(N.nen[0], 0, 1400); } if (E.nivel > 2) E.halo += (.95 - E.halo) * .12; }, 100);
      V.alToque = (x, y, lo, la) => {
        F.listo(); if (Math.hypot(lo - N.nen[0], (la - N.nen[1]) * .6) < 4.6) { clearInterval(v); V.alToque = null; ok(); return; }
        const g = E.gente.find(q => q.caja && x > q.caja[0] && x < q.caja[0] + q.caja[2] && y > q.caja[1] && y < q.caja[1] + q.caja[3]), i = N.deco.findIndex(d => Math.hypot(lo - d[0], (la - d[1]) * .5) < 4.5);
        if (i >= 0 && !(g && g.d < 4)) { malos++; F.mal(); di(p.otros[i % p.otros.length]); } else if (g) { malos++; F.mal(); di(p.gente[malos % p.gente.length]); }
      };
    });
    sub.f = 1; S.guardar(); F.bien(5); E.halo = 0; V.quieto = true; bocaA.calla(); const [x, y] = V.donde(...N.nen); S.rafaga(x, y, 40, 5); E.nivel = 9; bocaB.di(p.hallado, 3000, NEN); D.di(''); await V.gira(N.nen[0], N.nen[1], 700); await esp(1300);
  } else { V.lon = N.nen[0]; V.lat = 0; V.quieto = true; }
  // Acercarse: pie izquierdo, pie derecho
  E.l0 = V.lon; E.b0 = V.lat; E.modo = 'anda'; D.di(p.pasos); const PIE = '<svg viewBox="0 0 48 48" fill="currentColor"><path d="M20 4c7 0 10 7 9 15-.6 5-2 8-1.500 12H14c-1-5-4-8-4-15C10 9 14 4 20 4zM14 34h13c.5 6-1.500 10-6 10s-7-4-7-10z"/></svg>', pies = pon('pies', '<button type="button" aria-label="Pie izquierdo">' + PIE + '</button><button type="button" aria-label="Pie derecho">' + PIE.replace('<svg', '<svg style="transform:scaleX(-1)"') + '</button>'), [iz, de] = pies.children, TOT = 14; let n = 0, toca = 0;
  const marca = () => { iz.classList.toggle('toca', !toca); de.classList.toggle('toca', !!toca); }; marca();
  await new Promise(ok => { [iz, de].forEach((b, i) => { b.addEventListener('pointerdown', e => { e.preventDefault(); F.listo(); if (n >= TOT) return; if (i !== toca) { n = Math.max(0, n - .0); return; } toca = 1 - toca; marca(); n++; E.k = n / TOT; E.bote = 1; S.SFX.paso(); if (n % 2) F.nota('sine', 62 + n, 44, .14, .32); if (n === TOT) setTimeout(ok, 650); }); }); });
  pies.remove(); D.di(''); chapas(false); bocaB.calla();
  function chapas(v) { D.caja.querySelectorAll('.chapa').forEach(e => { e.style.display = v ? '' : 'none'; }); }
  await D.anima(650, k => { D.corte = .62 + .38 * k * k * (3 - 2 * k); D.mide(); }); D.corte = 1; D.mide(); V.pausa = true; E.modo = 'final'; E.blanco = 1; E.seg = 0; F.bien(0); F.bien(5); S.musica(.3); await esp(4200);
  D.di(p.coche); F.ruido(3.2, 'lowpass', 180, 420, 1.2, .35, 0, 0, .7); await D.anima(900, k => { E.luces = k; }); await D.anima(2100, k => { E.coche = Math.min(.999, k); }); E.coche = 1; F.nota('square', 392, 392, .13, .05); F.nota('square', 494, 494, .13, .05); F.nota('square', 392, 392, .2, .05, .22); F.nota('square', 494, 494, .2, .05, .22); await esp(900);
  const b = pon('subir', p.sube, D.caja, 'button'); void b.offsetWidth; b.classList.add('v'); await new Promise(ok => { b.onclick = ok; }); F.pum(); b.classList.remove('v');
  await D.fin(); V.fin(); delete window.SALIDAE; await H.habla('celebra', p.alFinal);
};
