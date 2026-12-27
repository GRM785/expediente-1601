// «La clase de ballet» (día 28): arriba, Lucía sigue los pasos con el dedo al compás del vals; abajo, él ronca cada vez más fuerte.
// Paso `ballet` del JSON: {t, dice, pasos: [{m, n, x}], series: [[m, …]], profe: {…}, suenos: [], alarma, alFinal}. m = plie | tendu | rond | releve | batt | arab.
// Imágenes en ballet/: base.webp, <m>.webp (lámina con todos los fotogramas del paso, solo el trozo que cambia) y datos.js con su sitio y el camino del dedo, medido en la escena 3D (escenarios/dos-pantallas-28/).
// No se puede perder: si no sigue la luz, la clase continúa igual. Avance: sub.f (paso, serie o final).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
window.PASOS_EXTRA.ballet = async (p, sub, H) => {
  const {S} = H, B = 'ballet/', IW = 900, IH = 1212, COMPAS = 2;
  if (!window.Dos) { const s = document.createElement('script'); s.src = 'dos.js'; await new Promise(ok => { s.onload = s.onerror = ok; document.head.appendChild(s); }); }
  if (sub.f == null) { await H.intro('lupa', p.dice); sub.f = 0; S.guardar(); }
  const D = window.Dos.crear(H, {corte: .665}), {F, esp} = D, U = D.arriba, L = D.abajo, im = {}, el = [];
  S.musica(.0001); D.di('Preparando la sala…'); D.caja.classList.add('v');
  await D.reintenta(async () => {
    if (!window.BALLET) await D.guion(B + 'datos.js'); const N = window.BALLET, jobs = [['base', B + 'base.webp']];
    for (const m in N.f) jobs.push([m, B + m + '.webp']);
    for (let i = 0; i < 5; i++) jobs.push(['el', B + 'el-duerme-' + i + '.webp', i]); jobs.push(['cae', B + 'el-cae.webp']);
    let q = 0; const tira = async () => { while (q < jobs.length) { const [m, u, i] = jobs[q++]; if (i != null ? (m === 'el' ? el[i] : im[m][i]) : im[m]) continue; const x = await D.carga(u); if (m === 'el') el[i] = x; else if (i != null) im[m][i] = x; else im[m] = x; } };
    await Promise.all([...Array(8)].map(tira)); await Promise.all([F.trae('vals', B + 'vals.mp3'), F.trae('final', B + 'final.mp3')]);
  });
  const N = window.BALLET, NOM = Object.fromEntries(p.pasos.map(x => [x.m, x])), E = {m: 'plie', q: 0, meta: 0, giro: 0, w: 0, modo: 'nada', gracia: 0, u: null, cintas: {}, chispa: [], zzz: [], res: 0, ronq: 0, cae: 0, hora: 605, serie: null, hechos: 0, brillo: 0, seg: 0, dedo: null, tr: []};
  window.BALLETE = {E, sub, p, D};
  const marco = () => D.cubre(U, IW, IH, .47, .62), camino = {};
  for (const m in N.g) { const g = N.g[m], d = [0]; for (let i = 1; i < g.length; i++) d.push(d[i - 1] + Math.hypot((g[i][0] - g[i - 1][0]) * IW, (g[i][1] - g[i - 1][1]) * IH)); camino[m] = {g, d, l: d[d.length - 1]}; }
  const punto = (m, q) => { const g = camino[m].g, x = Math.max(0, Math.min(1, q)) * (g.length - 1), i = Math.min(g.length - 2, Math.floor(x)), k = x - i; return [g[i][0] + (g[i + 1][0] - g[i][0]) * k, g[i][1] + (g[i + 1][1] - g[i][1]) * k]; };
  const cerca = (m, x, y, q0, abre = 1) => { const M = marco(); let b = 1e9, bq = 0; for (let i = 0; i <= 60; i++) { const q = i / 60; if (Math.abs(q - q0) > abre) continue; const a = punto(m, q), [px, py] = M.px(...a), d = Math.hypot(px - x, py - y); if (d < b) { b = d; bq = q; } } return [bq, b]; };

  // En las series, el grand battement y el arabesque empiezan más arriba: desde el pie, sus cintas pisaban la del tendu y no había manera de elegirlos
  const INI = {batt: .5, arab: .3}, ini = m => E.modo === 'serie' ? INI[m] || 0 : 0;
  const cual = (x, y) => Object.keys(camino).filter(m => NOM[m] && m !== 'rond').map(m => { let q = 0, d = 1e9; const M = marco(); for (let i = 0; i <= 60; i++) { const k = ini(m) + (1 - ini(m)) * i / 60, [a, b] = M.px(...punto(m, k)), z = Math.hypot(a - x, b - y); if (z < d) { d = z; q = k; } } return {m, q, d}; }).sort((a, b) => a.d - b.d);

  // ---------- Pintar ----------
  const cinta = (m, a, fuerza, hecho) => { // cinta de raso por donde va el pie o la mano
    const M = marco(), g = U.g, P = []; const i0 = Math.round(ini(m) * 40); for (let i = 0; i <= 40; i++) P.push(M.px(...punto(m, i / 40))); const traza = (n = 41) => { g.beginPath(); P.slice(i0, Math.max(i0 + 2, n)).forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); };
    g.save(); g.lineCap = g.lineJoin = 'round'; g.globalAlpha = a; traza(); g.strokeStyle = 'rgba(60,8,22,.45)'; g.lineWidth = 25; g.stroke(); traza(); g.strokeStyle = fuerza ? '#ff9db0' : '#f3b9c0'; g.lineWidth = 19; g.stroke(); traza(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.stroke();
    if (hecho > .02) { traza(Math.max(2, Math.round(hecho * 40) + 1)); g.strokeStyle = '#ffd76a'; g.lineWidth = 19; g.stroke(); traza(Math.max(2, Math.round(hecho * 40) + 1)); g.strokeStyle = '#fff6cf'; g.lineWidth = 6; g.stroke(); }
    const f = P[40], h = P[37], an = Math.atan2(f[1] - h[1], f[0] - h[0]); g.translate(...f); g.rotate(an); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, 8); g.lineTo(-6, -8); g.fill(); g.restore();
  };
  const luz = (x, y, r, c, a = 1) => { const g = U.g, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,220,130,0)'); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
  const pintaArriba = (dt, t) => {
    const g = U.g, M = marco(); g.drawImage(im.base, M.x, M.y, M.w, M.h);
    let m = E.m, i = Math.round(E.q * (N.f[m].length - 1));
    if (E.m === 'giro' && E.q > .98) { m = 'vuelta'; const n = N.f.vuelta.length; i = ((Math.round(E.giro * n) % n) + n) % n; }
    const c = N.f[m][i]; g.drawImage(im[m], c[4], c[5], c[6], c[7], M.x + c[0] * M.w, M.y + c[1] * M.h, c[2] * M.w, c[3] * M.h);
    for (let k = 0; k < 9; k++) { const a = (t * .013 * (1 + k % 3) + k * .37) % 1; g.fillStyle = 'rgba(255,236,190,' + (.35 * Math.sin(a * Math.PI)) + ')'; g.beginPath(); g.arc(U.w * ((k * .23 + .1 * Math.sin(t * .2 + k)) % 1), U.h * (.95 - a * .7), 1.7, 0, 7); g.fill(); } // polvo al sol
    if (E.brillo > .01) { const gr = g.createRadialGradient(U.w * .5, U.h * .6, 20, U.w * .5, U.h * .6, U.h * .7); gr.addColorStop(0, 'rgba(255,214,130,' + .28 * E.brillo + ')'); gr.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gr; g.fillRect(0, 0, U.w, U.h); }
    for (const k in E.cintas) { const v = E.cintas[k]; if (v.a > .01) cinta(k, v.a, v.f, k === E.m && E.dedo ? E.q : 0); }
    if (E.u != null) { const [x, y] = M.px(...punto(E.m, E.u)), ok = E.dedo && Math.abs(E.q - E.u) < .26; luz(x, y, ok ? 46 : 38, 'rgba(255,240,180,.95)'); g.fillStyle = ok ? '#ffd23f' : '#fff'; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#b5662a'; g.stroke(); }
    if (E.modo === 'giro') { const [x, y] = M.px(.475, .47), rx = U.w * .36, ry = U.h * .085; g.save(); g.lineWidth = 17; g.lineCap = 'round'; g.strokeStyle = 'rgba(243,185,192,.75)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, .15, Math.PI - .15); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff9'; g.stroke(); const a = E.angDedo != null ? E.angDedo : t * 3; luz(x + Math.cos(a) * rx, y + Math.sin(a) * ry, 40, 'rgba(255,240,180,.95)', E.angDedo != null || E.seg < 5 ? 1 : .5); g.restore(); }
    E.chispa = E.chispa.filter(q => { q.v -= dt * q.k; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; if (q.v <= 0) return false; g.save(); g.translate(q.x, q.y); g.rotate(q.g += dt * 3); g.globalAlpha = Math.min(1, q.v * 1.6); g.fillStyle = q.c; g.beginPath(); g.ellipse(0, 0, q.r, q.r * .55, 0, 0, 7); g.fill(); g.restore(); return true; });
    if (E.serie) { const n = E.serie.length, an = Math.min(74, (U.w - 40) / n), x0 = U.w / 2 - an * (n - 1) / 2, y = U.h - 62; for (let i = 0; i < n; i++) { const h = i < E.hechos; g.fillStyle = h ? '#ffd76a' : 'rgba(23,13,8,.72)'; g.strokeStyle = '#ffe9a8'; g.lineWidth = i === E.hechos ? 3 : 1.5; g.beginPath(); g.arc(x0 + i * an, y, i === E.hechos ? 17 + Math.sin(t * 5) : 14, 0, 7); g.fill(); g.stroke(); g.fillStyle = h ? '#3a2412' : '#ffe9a8'; g.font = '700 17px Cinzel,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(h ? '✓' : i + 1, x0 + i * an, y + 1); } }
  };
  const pintaAbajo = (dt, t) => {
    const g = L.g; if (E.cae) { const M = D.cubre(L, 1100, 858, .75, .72); g.drawImage(im.cae, M.x, M.y, M.w, M.h); E.zzz = []; return; }
    const M = D.cubre(L, 1100, 858, .82, .42), T = 2 * COMPAS, f = ((E.mt / T) % 1 + 1) % 1, a = f < .3 ? Math.sin(f / .3 * Math.PI / 2) : Math.max(0, Math.cos((f - .3) / .45 * Math.PI / 2)) * (f < .75 ? 1 : 0), i = Math.round(a * 4);
    g.drawImage(el[i], M.x, M.y, M.w, M.h); if (N.reloj) { const [p, q, r] = N.reloj.map(v => M.px(...v)), m = Math.min(719, Math.floor(E.hora)); g.save(); g.transform((q[0] - p[0]) / 100, (q[1] - p[1]) / 100, (r[0] - p[0]) / 45, (r[1] - p[1]) / 45, p[0], p[1]); g.font = '700 34px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff5238'; g.fillText(Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), 50, 24); g.restore(); } const n = Math.floor(E.mt / T); if (n !== E.ronq && E.mt > 0) { E.ronq = n; F.ronca(E.gracia); for (let k = 0; k < 3; k++) E.zzz.push({n: k, v: 1 + k * .22, x: 0, s: 1 + E.gracia * 1.7}); if (E.gracia > .72) { E.temb = .5; } }
    const [bx, by] = M.px(...N.boca); E.temb = Math.max(0, (E.temb || 0) - dt); if (E.temb && !D.calma) L.c.style.transform = 'translate(' + Math.sin(t * 90) * 2.2 + 'px,' + Math.cos(t * 77) * 1.6 + 'px)'; else L.c.style.transform = '';
    E.zzz = E.zzz.filter(z => { z.v -= dt * .42; if (z.v <= 0) return false; if (z.v > 1) return true; const k = 1 - z.v; g.save(); g.globalAlpha = Math.min(1, z.v * 2.2) * .95; g.translate(bx - 8 + Math.sin(k * 7 + z.n) * 10 + k * 46, by - 14 - k * 74); g.rotate(.2 * Math.sin(k * 5 + z.n)); g.font = '700 ' + (17 + 13 * k) * z.s + 'px Cinzel,serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1b2438'; g.strokeText('Z', 0, 0); g.fillStyle = '#e9f1ff'; g.fillText('Z', 0, 0); g.restore(); return true; });
  };
  const petalos = (x, y, n = 14, f = 1) => { if (D.calma) n = 4; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = (40 + Math.random() * 130) * f; E.chispa.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, v: 1, k: .8 + Math.random() * .6, r: 4 + Math.random() * 5, g: a, c: ['#ffd76a', '#ffb3c0', '#fff3d6', '#ff8fa6'][i % 4]}); } };

  // ---------- Dedo ----------
  const pos = e => { const r = U.c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const baja = e => {
    F.listo(); if (E.dedo) return; const [x, y] = pos(e); E.quieta = 0;
    if (E.modo === 'giro') { E.dedo = {id: e.pointerId, a: null}; mueve(e); }
    else if (E.modo === 'guia') { const [q, d] = cerca(E.m, x, y, .5, 1); if (d > 96) return; E.dedo = {id: e.pointerId}; E.meta = q; }
    else if (E.modo === 'serie') { const c = cual(x, y)[0]; if (c.d > 80) return; E.dedo = {id: e.pointerId, serie: true, q0: 1}; toma(c, x, y); }
    else return;
    try { U.c.setPointerCapture(e.pointerId); } catch (x) {}
  };
  // Series: el dedo manda. Si se aparta hacia otra cinta, cambia de paso; el tendu se da por hecho al soltar o al parar, porque por su punta se pasa camino del grand battement
  const hecho = d => { clearTimeout(d.t); if (d.hecho || E.dedo !== d) return; d.hecho = true; E.alHacer && E.alHacer(E.m); };
  const toma = (c, x, y) => {
    const d = E.dedo; if (E.m !== c.m) { E.m = c.m; E.q = 0; d.q0 = 1; clearTimeout(d.t); d.t = 0; } E.meta = c.q; d.q0 = Math.min(d.q0, c.q); d.lista = c.q > (c.m === 'tendu' ? .68 : .86) && c.q - d.q0 > (1 - ini(c.m)) * .4;
    if (!d.lista) { clearTimeout(d.t); d.t = 0; } else if (c.m !== 'tendu') hecho(d); else if (!d.t || Math.hypot(x - d.x, y - d.y) > 6) { clearTimeout(d.t); d.x = x; d.y = y; d.t = setTimeout(() => hecho(d), 420); }
  };
  const mueve = e => {
    const d = E.dedo; if (!d || d.id !== e.pointerId) return; const [x, y] = pos(e); E.quieta = 0;
    if (E.modo === 'giro') { const M = marco(), [cx, cy] = M.px(.475, .47), a = Math.atan2((y - cy) * 2.2, x - cx); if (d.a != null) { let k = a - d.a; k = Math.atan2(Math.sin(k), Math.cos(k)); if (Math.abs(k) < 2) E.imp = (E.imp || 0) + k; } d.a = a; E.angDedo = a; return; }
    if (d.serie) { if (d.hecho) return; const L_ = cual(x, y), c = L_[0], a = L_.find(v => v.m === E.m); toma(c.m !== E.m && c.d < 60 && c.d < a.d - 14 ? c : a, x, y); return; }
    const [q] = cerca(E.m, x, y, E.meta, .34); E.meta = q;
  };
  const sube = e => { if (!E.dedo || E.dedo.id !== e.pointerId) return; if (E.dedo.serie && E.dedo.lista) hecho(E.dedo); clearTimeout(E.dedo.t); E.dedo = null; E.angDedo = null; if (E.modo !== 'giro') E.meta = 0; };
  U.c.addEventListener('pointerdown', baja); U.c.addEventListener('pointermove', mueve); ['pointerup', 'pointercancel'].forEach(t => U.c.addEventListener(t, sube));

  // ---------- Bucle ----------
  let alCuadro = null; E.mt = -1; E.quieta = 0;
  D.bucle((dt, t) => {
    E.mt = F.M.t(); E.seg += dt; E.quieta += dt; if (alCuadro) alCuadro(dt, t);
    const v = E.modo === 'demo' ? 99 : E.dedo ? 9 : 3.2; E.q += Math.max(-v * dt, Math.min(v * dt, (E.meta - E.q) * (E.modo === 'demo' ? 1 : Math.min(1, dt * 16)))); if (Math.abs(E.meta - E.q) < .004) E.q = E.meta;
    for (const k in E.cintas) { const c = E.cintas[k]; c.a += (c.v - c.a) * Math.min(1, dt * 6); } E.brillo *= Math.exp(-dt * 1.4);
    if (E.dedo && E.modo === 'guia' && Math.abs(E.q - E.u) < .26 && Math.random() < dt * 22) { const [x, y] = marco().px(...punto(E.m, E.q)); petalos(x, y, 1, .5); }
    const mh = E.hora; D.hora(mh); pintaArriba(dt, t); pintaAbajo(dt, t);
  });
  const cintas = (...ms) => { for (const m in camino) E.cintas[m] = E.cintas[m] || {a: 0, v: 0}; for (const m in E.cintas) { E.cintas[m].v = ms.includes(m) ? 1 : 0; E.cintas[m].f = false; } };
  const compas = async (n = 1) => { const T = COMPAS, a = Math.ceil(F.M.t() / T + .08) + n - 1; while (F.M.t() < a * T - .012 && D.vivo) await esp(12); return a * T; };
  const boca = D.boca(D.pb), sueno = () => { const L_ = p.suenos; boca.di(L_[E.res++ % L_.length], 2600, 'right:14px;top:14px'); };
  const total = p.pasos.length, FIN = total + p.series.length, reloj = f => { E.hora = 605 + 110 * f / (FIN + 1); };

  // Un paso con la luz de guía, varias veces
  const conGuia = async x => {
    D.di(x.x, x.n); E.modo = 'nada'; E.meta = 0; while (E.q > .05) await esp(30); E.m = x.m; cintas(x.m); let t0 = await compas(1); const cp = x.c || 2, R = x.r || 3, bien = []; E.u = 0; E.modo = 'guia'; let g = 0, n = 0, rep = 0;
    alCuadro = dt => {
      const k = (F.M.t() - t0) / (cp * COMPAS); if (k < 0) return; const f = k % 1; E.u = .5 - .5 * Math.cos(f * 2 * Math.PI);
      if (E.dedo) { n += dt; if (Math.abs(E.q - E.u) < .26) g += dt; }
      const cur = Math.floor(k); if (cur > rep) { const nota = g / (cp * COMPAS); bien.push(nota); E.gracia = Math.min(1, E.gracia * .72 + nota * .38); if (nota > .3) { E.brillo = 1; F.bien(cur % 3 * 2); const [a, b] = marco().px(...punto(E.m, .5)); petalos(a, b, 22); } if (rep < R) D.di(nota > .62 ? p.profe.bien[(E.res + rep) % p.profe.bien.length] : nota > .3 ? p.profe.casi[rep % p.profe.casi.length] : p.profe.nada[rep % p.profe.nada.length], x.n); g = n = 0; rep = cur; }
      if (!E.dedo && E.quieta > (sub.f ? 3 : .2)) { const [a, b] = marco().px(...punto(E.m, E.u)); D.mano.style.transform = `translate(${a}px,${b}px)`; D.mano.style.opacity = 1; } else D.mano.style.opacity = 0;
    };
    while (rep < R && D.vivo) await esp(40); alCuadro = null; D.mano.style.opacity = 0; E.modo = 'nada'; E.dedo = null; E.u = null; E.meta = 0; cintas(); sueno(); sub.g = E.gracia; await esp(500);
  };
  // Una serie de memoria: la profesora la enseña y Lucía la repite
  const serie = async (ms, vez) => {
    E.serie = ms; E.hechos = 0; D.di(p.profe.mira[vez % p.profe.mira.length]); E.modo = 'demo'; E.meta = E.q = 0; await esp(1100); let t = await compas(1);
    const ensena = async () => { for (const m of ms) { E.m = m; D.di('', NOM[m].n); F.nota('sine', 880, 880, .12, .05); const t0 = t; while (F.M.t() < t0 + COMPAS) { const k = Math.max(0, (F.M.t() - t0) / COMPAS); E.meta = Math.pow(Math.sin(Math.min(1, k) * Math.PI), .8); await esp(16); } E.meta = E.q = 0; t += COMPAS; } }; await ensena();
    E.modo = 'serie'; E.quieta = 0; let malos = 0; cintas(...p.pasos.map(x => x.m).filter(m => m !== 'rond')); for (const m in E.cintas) E.cintas[m].v = E.cintas[m].v ? .5 : 0; D.di(p.profe.tu[vez % p.profe.tu.length]);
    const pista = m => { for (const k in E.cintas) E.cintas[k].v = k === m ? 1 : k === 'rond' ? 0 : .22; E.cintas[m].f = true; }, limpia = () => { for (const k in E.cintas) { E.cintas[k].v = k === 'rond' ? 0 : .5; E.cintas[k].f = false; } };
    await new Promise(ok => {
      E.alHacer = m => {
        const [a, b] = marco().px(...punto(m, 1)); if (m === ms[E.hechos]) { E.hechos++; malos = 0; F.bien(E.hechos * 2); petalos(a, b, 26); E.brillo = 1; E.gracia = Math.min(1, E.gracia + .07); limpia(); D.di(E.hechos < ms.length ? '¡Eso es!' : p.profe.serie[vez % p.profe.serie.length], NOM[m].n); if (E.hechos === ms.length) setTimeout(ok, 700); }
        else { malos++; F.mal(); D.di('Eso era ' + NOM[m].art + '. ' + (malos > 1 ? 'Ahora toca ' + NOM[ms[E.hechos]].art + ': sigue la cinta que brilla.' : 'Haz memoria…')); if (malos > 1) pista(ms[E.hechos]); }
      };
      alCuadro = () => { const m = ms[E.hechos]; if (!m) return; if (!E.dedo && E.quieta > 6.5) { pista(m); const k = (F.M.t() % 2) / 1.5, [a, b] = marco().px(...punto(m, ini(m) + (1 - ini(m)) * Math.min(1, k))); D.mano.style.transform = `translate(${a}px,${b}px)`; D.mano.style.opacity = k < 1.1 ? 1 : 0; D.di('Toca ' + NOM[m].art + '. Arrastra por la cinta que brilla.'); } else D.mano.style.opacity = 0; };
    });
    E.alHacer = null; alCuadro = null; D.mano.style.opacity = 0; E.modo = 'nada'; E.dedo = null; E.meta = 0; cintas(); sueno(); sub.g = E.gracia; await esp(900); E.serie = null;
  };
  // Las piruetas: el dedo hace círculos y ella gira hasta el acorde final
  const final = async () => {
    E.modo = 'nada'; E.meta = 0; D.di(p.profe.final, 'Pirouettes'); F.M.quita(1.4); await esp(2200); E.m = 'giro'; E.modo = 'demo'; await D.anima(700, k => { E.meta = E.q = k; }); E.q = E.meta = 1; await F.M.pon('final', .6); E.modo = 'giro'; E.seg = 0; E.w = 0; E.giro = 0; let vu = 0, imp = 0, dichas = 0; const DUR = 21.9;
    alCuadro = dt => {
      const t = F.M.t(), d = E.imp || 0; E.imp = 0; E.w += (d / 6.283) * 1.05; E.w = Math.max(-2.1, Math.min(2.1, E.w)); E.w *= Math.exp(-dt * .75); if (!E.dedo && t > 4) E.w += (Math.sign(E.w || 1) * .55 - E.w) * dt * .5; E.giro += E.w * dt; imp += Math.abs(E.w) * dt;
      E.gracia = Math.max(E.gracia, Math.min(1, .55 + t / DUR * .5)); if (Math.floor(imp) > vu) { vu = Math.floor(imp); F.bien(vu % 6 * 2); const [a, b] = marco().px(.475, .5); petalos(a, b, 8 + vu, 1.5); E.brillo = 1; D.di(vu === 1 ? 'Una vuelta' : vu + ' vueltas', 'Pirouettes'); }
      E.hora = 704 + 16 * Math.min(1, t / DUR); if (E.seg > .4 && !E.dedo && E.quieta > 1.2) { const a = t * 4, [x, y] = marco().px(.475, .47); D.mano.style.transform = `translate(${x + Math.cos(a) * U.w * .36}px,${y + Math.sin(a) * U.h * .085}px)`; D.mano.style.opacity = 1; if (!vu && !dichas) { dichas = 1; D.di('Haz círculos con el dedo alrededor de ella', 'Pirouettes'); } } else D.mano.style.opacity = 0;
    };
    while (F.M.t() < DUR && D.vivo) await esp(20);
    alCuadro = null; E.modo = 'nada'; E.dedo = null; D.mano.style.opacity = 0; D.di(''); const w = Math.round(E.giro) || 1, g0 = E.giro; await D.anima(500, k => { E.giro = g0 + (Math.ceil(g0) - g0) * k; }); E.m = 'rever'; E.q = E.meta = 0; E.modo = 'demo'; E.brillo = 1; petalos(U.w * .5, U.h * .45, 70, 2.2); D.anima(1300, k => { E.meta = E.q = k; }); sub.v = vu; await esp(2100);
    E.hora = 720; boca.calla(); for (let i = 0; i < 3; i++) { F.pip(); boca.di('¡PI-PI-PI-PI!', 900, 'right:14px;top:14px'); E.temb = .5; await esp(850); } E.cae = 1; F.pum(); D.tiembla(); boca.di(p.alarma, 3400, 'left:14px;top:46px'); D.di(p.profe.adios.replace('{v}', vu > 1 ? vu + ' vueltas' : 'una vuelta')); await esp(3900);
  };

  E.gracia = sub.g || 0; D.di(''); F.listo(); await F.M.pon('vals', .42, 64); await esp(500);
  while (sub.f <= FIN) { reloj(sub.f); if (sub.f < total) await conGuia(p.pasos[sub.f]); else if (sub.f < FIN) await serie(p.series[sub.f - total], sub.f - total); else await final(); sub.f++; S.guardar(); }
  await D.fin(); delete window.BALLETE; await H.habla('celebra', p.alFinal);
};
