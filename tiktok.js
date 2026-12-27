// «El TikTok» (día 29): Laura marca los pasos y Lucía los copia llevando sus dos manos con los dedos. Primero ensayan paso a paso, luego graban con la música.
// Paso `tiktok` del JSON: {t, dice, dir, fondo, bpm, musica, ensayo, pasos: [{l: [x, y], r: [x, y], cl, cr, cad, inc, x, tiempos}], tandas: [[índices]], tomas: [textos], graba, animos: [], fallos: [], repetir, publicado: {...}, alFinal}
//   Las manos van en píxeles de la muñeca (358 x 1232, el suelo abajo). l = mano a la izquierda de la pantalla. cl/cr: hacia dónde va el codo (1 abajo, 0 a un lado, -1 arriba). dl/dr: 1 = ese brazo va por detrás del cuerpo. cad: cadera a un lado. inc: inclinación en grados.
// No se puede perder: si no llega a una mano, el paso sigue. Con una toma floja puede repetir o publicarla igual. Avance: sub.f (0 ensayo, 1 grabar), sub.n (tanda).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const CSS = `
.tik{position:fixed;inset:0;z-index:24;background:#101014;overflow:hidden;touch-action:none;opacity:0;transition:opacity .5s;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:-apple-system,system-ui,"Segoe UI",sans-serif}
.tik.v{opacity:1}
.tik canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.tik button{font:inherit;margin:0;letter-spacing:0;text-transform:none;box-shadow:none}
.tik button::before,.tik button::after{display:none}
.tik .rot{position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 14px);display:flex;align-items:center;gap:8px;padding:6px 14px;border-radius:16px;background:#0009;font-size:17px;font-weight:600;pointer-events:none}
.tik .rot i{width:11px;height:11px;border-radius:50%;background:#aaa}
.tik.graba .rot i{background:#ff3b52;animation:tik-l .5s infinite alternate}
.tik .linea{position:absolute;left:14px;right:14px;top:calc(env(safe-area-inset-top) + 60px);height:5px;border-radius:3px;background:#fff4;pointer-events:none}
.tik .linea b{display:block;height:100%;width:0;border-radius:3px;background:#ff3b52}
.tik .txt{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 80px);transform:translateX(-50%);width:max-content;max-width:88vw;padding:9px 18px 11px;border-radius:16px;background:#0c0c10dd;font-size:20px;line-height:1.25;text-align:center;pointer-events:none;transition:opacity .25s}
.tik .txt:empty{opacity:0}
.tik .cuenta3{position:absolute;inset:0;display:grid;place-items:center;font-size:150px;font-weight:800;text-shadow:0 6px 40px #000;pointer-events:none}
.tik .fin{position:absolute;left:0;right:0;bottom:0;padding:30px 18px calc(env(safe-area-inset-bottom) + 24px);display:grid;gap:10px;background:linear-gradient(transparent,#000c 30%)}
.tik .fin p{margin:0 74px 6px 0;font-size:19px;line-height:1.3}
.tik .fin p b{display:block;font-size:20px}
.tik .fin button{padding:14px 20px;border:0;border-radius:14px;background:#ff3b52;color:#fff;font-weight:700;font-size:20px}
.tik .fin button.dos{background:#ffffff26}
.tik .lado{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom) + 120px);display:grid;gap:18px;justify-items:center;font-size:15px;font-weight:600;text-shadow:0 1px 6px #000;pointer-events:none}
.tik .lado span{display:grid;justify-items:center;gap:2px}
.tik .lado em{font-style:normal;font-size:38px;line-height:1}
@keyframes tik-l{to{opacity:.25}}
@media(prefers-reduced-motion:reduce){.tik *{animation:none!important}}`;
  const carga = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = mal; i.src = u; });
  // Medidas de cada muñeca, en sus píxeles (358 x 1232). ancho = medio grosor del brazo en hombro, medio brazo, codo, antebrazo y muñeca. piel = borde, sombra, base y luz.
  const HUESO = {W: 358, H: 1232, hombro: [79, 264], palma: [30, 655], muneca: [34, 596], escMano: 1.08, cintura: 443, brazo: 172, ante: 166, ancho: [32, 24.5, 22.5, 22.5, 14], piel: ['#6e3a16', '#a4602a', '#c87a38', '#d98f4c']};
  const tinta = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');

  // Muñeca articulada. El brazo se calcula en 3D (x fuera, y abajo, z hacia la cámara): el codo cae siempre hacia fuera y abajo, o hacia arriba si el paso lo pide, y nunca se dobla al revés.
  const muneca = (im, B) => {
    const h = {...HUESO, ...B}, L1 = h.brazo, Lm = Math.hypot(h.palma[0] - h.muneca[0], h.palma[1] - h.muneca[1]), L2 = h.ante + Lm, [bo, so, ba, lu] = h.piel;
    const codo = (tx, ty, alza) => { // en el lado izquierdo de la imagen; fuera = -x
      let dx = tx - h.hombro[0], dy = ty - h.hombro[1], d = Math.hypot(dx, dy); const mx = (L1 + L2) * .992, centro = Math.max(0, 1 - Math.hypot((tx - 179) / 190, (ty - 200) / 330)); if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
      const zq = 40 + 85 * centro, dz = Math.min(zq, Math.sqrt(Math.max(0, mx * mx - d * d))), D = Math.max(Math.hypot(d, dz), Math.abs(L1 - L2) + 25), u = [dx / D, dy / D, dz / D], c = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), al = L1 * c, ra = L1 * Math.sqrt(Math.max(0, 1 - c * c));
      const q = alza >= 0 ? [-.42 - .9 * (1 - alza), alza, -.2] : [-1.2, alza * 1.1, 0], k = q[0] * u[0] + q[1] * u[1] + q[2] * u[2]; let w = q.map((v, i) => v - k * u[i]); const n = Math.hypot(...w) || 1; w = w.map(v => v / n);
      return {c: [h.hombro[0] + u[0] * al + w[0] * ra, h.hombro[1] + u[1] * al + w[1] * ra, u[2] * al + w[2] * ra], p: [h.hombro[0] + dx, h.hombro[1] + dy, dz]}; };
    const brazo = (g, tx, ty, alza, parte) => { // parte: 0 todo, 1 de hombro a codo (detrás del pelo y del tronco), 2 de codo a mano (delante)
      const {c, p} = codo(tx, ty, alza), k = h.ante / L2, m = c.map((v, i) => v + (p[i] - v) * k), s = [...h.hombro, 0], an = h.ancho, gz = z => 1 + z / 1400, mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), dis = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      // línea central con el codo redondeado
      const r1 = Math.min(.24, 26 / Math.max(30, dis(s, c))), r2 = Math.min(.24, 26 / Math.max(30, dis(c, m))), e0 = mez(c, s, r1), e1 = mez(c, m, r2), P = []; const an2 = t => { const q = t * 2, i = Math.min(1, Math.floor(q)), f = q - i, z = f * f * (3 - 2 * f); return z; };
      for (let i = 0; i <= 26; i++) { const t = i / 26 * (1 - r1), z = an2(t); P.push([...mez(s, c, t), t < .5 ? an[0] + (an[1] - an[0]) * z : an[1] + (an[2] - an[1]) * z]); } const nc = P.length; for (let i = 1; i < 10; i++) { const t = i / 10, a = mez(e0, c, t), b = mez(c, e1, t); P.push([...mez(a, b, t), an[2]]); } const n2 = P.length; for (let i = 0; i <= 30; i++) { const t = r2 + (1 - r2) * i / 30, z = an2(t); P.push([...mez(c, m, t), t < .5 ? an[2] + (an[3] - an[2]) * z : an[3] + (an[4] - an[3]) * z]); }
      const F = P.length, N = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(F - 1, i + 1)], l = dis(a, b) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
      const bola = (i, col, mas) => { const q = P[i]; g.fillStyle = col; g.beginPath(); g.arc(q[0], q[1], q[3] * gz(q[2]) + mas, 0, 7); g.fill(); }, bordes = (i0, i1) => { g.fillStyle = bo; g.beginPath(); for (let i = i0; i < i1; i++) { const q = P[i], R = q[3] * gz(q[2]) + 1.3; g.moveTo(q[0] + R, q[1]); g.arc(q[0], q[1], R, 0, 7); } g.fill(); };
      // piel: tiras con el degradado de lado a lado; la luz viene de fuera y arriba
      const luz = (nx, ny) => { const k = nx * -.8 + ny * -.6; return tinta(ba, k < 0 ? so : lu, Math.min(1, Math.abs(k) * (k < 0 ? .95 : .55))); };
      const piel = (i0, i1) => { for (let i = i0; i < i1 - 1; i++) { const q = P[i], w = P[i + 1], R = q[3] * gz(q[2]), T = w[3] * gz(w[2]), n = N[i], m = N[i + 1], ux = -n[1] * .9, uy = n[0] * .9; const gr = g.createLinearGradient(q[0] - n[0] * R, q[1] - n[1] * R, q[0] + n[0] * R, q[1] + n[1] * R); gr.addColorStop(0, luz(-n[0], -n[1])); gr.addColorStop(.42, tinta(ba, lu, .55)); gr.addColorStop(.6, tinta(ba, lu, .4)); gr.addColorStop(1, luz(n[0], n[1])); g.fillStyle = gr; g.beginPath(); g.moveTo(q[0] - n[0] * R - ux, q[1] - n[1] * R - uy); g.lineTo(q[0] + n[0] * R - ux, q[1] + n[1] * R - uy); g.lineTo(w[0] + m[0] * T, w[1] + m[1] * T); g.lineTo(w[0] - m[0] * T, w[1] - m[1] * T); g.fill(); } };
      const doblado = ((s[0] - c[0]) * (m[0] - c[0]) + (s[1] - c[1]) * (m[1] - c[1])) / (dis(s, c) * dis(m, c) || 1) > .1; const cruza = c[0] > h.hombro[0] + 45; if (parte === 1 && cruza) return; if (parte === 2 && cruza) parte = 0;
      // el antebrazo tapa el borde del codo para que no se vea la unión; si está muy doblado, se marca el pliegue
      const dentro = tinta(ba, lu, .45), codoLiso = () => { for (let i = nc - 5; i < n2 + 2; i++) bola(i, dentro, 0); };
      if (parte !== 2) { bordes(parte ? 0 : 7, doblado || parte ? n2 : F); bola(0, dentro, 0); if (doblado || parte) for (let i = nc; i < n2; i++) bola(i, dentro, 0); piel(0, n2); if (parte) return; }
      if (parte === 2 || doblado) { bordes(doblado ? n2 + 6 : nc, F); if (parte === 2 && doblado) bordes(nc, n2 + 6); codoLiso(); } piel(parte === 2 || doblado ? nc - 5 : 0, F);
      mano(g, m, p, an[4] * gz(m[2]), h.escMano * gz(p[2])); };
    // Mano dibujada: dedos juntos y un poco abiertos, pulgar hacia el cuerpo con el brazo caído
    const mano = (g, m, p, an, e) => { g.save(); g.translate(m[0], m[1]); g.transform(...(() => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]) || 1, x = (p[0] - m[0]) / l, y = (p[1] - m[1]) / l; return [x, y, y, -x, 0, 0]; })()); g.scale(e, e); an /= e; g.lineCap = g.lineJoin = 'round'; const cl = tinta(ba, lu, .45), os = tinta(so, bo, .45);
      const dedo = (x0, y0, x1, y1, x2, y2, w0) => { for (const [col, mas] of [[bo, 2], [cl, 0]]) { g.strokeStyle = col; g.lineWidth = w0 + mas; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); } g.fillStyle = tinta(lu, '#ffe9dc', .45); g.save(); g.translate(x2, y2); g.rotate(Math.atan2(y2 - y1, x2 - x1)); g.beginPath(); g.ellipse(.6, 0, w0 * .34, w0 * .27, 0, 0, 7); g.fill(); g.restore(); };
      const palma = mas => { const a = mas ? 3 : -9; g.beginPath(); g.moveTo(a, -an - mas); g.bezierCurveTo(14, -an - mas, 24, -18 - mas, 40, -18 - mas); g.quadraticCurveTo(57 + mas, -17 - mas, 57 + mas, 0); g.quadraticCurveTo(57 + mas, 17 + mas, 42, 17 + mas); g.bezierCurveTo(26, 18 + mas, 14, an + mas, a, an + mas); g.fill(); };
      dedo(16, 9, 32, 25, 50, 26, 10); g.fillStyle = bo; palma(1.2); dedo(48, -12.5, 66, -16, 80, -14, 8.6); dedo(50, 11.5, 70, 14, 90, 10, 9.2); dedo(50, -4.5, 72, -6, 93, -5.5, 9); dedo(50, 3.6, 74, 4.5, 97, 2.5, 9.2);
      const gr = g.createLinearGradient(0, -18, 0, 18); gr.addColorStop(0, tinta(ba, lu, .7)); gr.addColorStop(.5, cl); gr.addColorStop(1, tinta(ba, so, .35)); g.fillStyle = gr; palma(0); g.strokeStyle = os; g.globalAlpha = .55; g.lineWidth = 1.1; g.beginPath(); for (const y of [-8.5, -.5, 7.5]) { g.moveTo(51, y); g.lineTo(58, y * 1.05); } g.stroke(); g.restore(); };
    // P: {l, r, cl, cr, dl, dr, cad, inc}; cl/cr: 1 codo abajo, 0 a un lado, -1 arriba; dl/dr: 1 = brazo por detrás del cuerpo. x, y = suelo entre los pies; e = escala
    return {h, codo, pinta: (g, P, x, y, e, bote = 0) => {
      g.save(); y += (P.baja || 0) * e; g.translate(x, y); g.scale(e, e); g.translate(-h.W / 2, -h.H); const c = P.cad || 0, k = c / (h.H - h.cintura), cy = h.cintura + bote * (h.H - h.cintura), A = (P.inc || 0) * Math.PI / 180;
      const inv = q => { const X = q[0] - h.W / 2 - c, Y = q[1] - cy; return [X * Math.cos(A) + Y * Math.sin(A) + h.W / 2, -X * Math.sin(A) + Y * Math.cos(A) + h.cintura]; }, l = inv(P.l), r = inv(P.r), cl = P.cl == null ? 1 : P.cl, cr = P.cr == null ? 1 : P.cr;
      const tor = f => { g.save(); g.translate(h.W / 2 + c, cy); g.rotate(A); g.translate(-h.W / 2, -h.cintura); f(); g.restore(); }, BL = q => brazo(g, l[0], l[1], cl, q), BR = q => { g.save(); g.translate(h.W, 0); g.scale(-1, 1); brazo(g, h.W - r[0], r[1], cr, q); g.restore(); };
      tor(() => { BL(P.dl > .5 ? 0 : 1); BR(P.dr > .5 ? 0 : 1); });
      g.save(); g.transform(1, 0, -k, 1 - bote, k * h.H, bote * h.H); g.drawImage(im.piernas, 0, 0, h.W, h.H); g.restore();
      tor(() => { g.drawImage(im.tronco, 0, 0, h.W, h.H); if (!(P.dl > .5)) BL(2); if (!(P.dr > .5)) BR(2); }); g.restore(); }};
  };
  window.MUNECA = muneca;

  window.PASOS_EXTRA.tiktok = async (p, sub, H) => {
    const {S} = H, esp = S.espera, B = p.dir || 'coia/', NEG = 60 / p.bpm;
    if (!document.getElementById('css-tiktok')) { const s = document.createElement('style'); s.id = 'css-tiktok'; s.textContent = CSS; document.head.appendChild(s); }
    if (sub.f == null) { await H.intro('sorpresa', p.dice); sub.f = 0; sub.n = 0; S.guardar(); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'tik'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const cv = pon('', '', caja, 'canvas'), g = cv.getContext('2d'), rot = pon('rot', '<i></i><span></span>'), linea = pon('linea', '<b></b>'), txt = pon('txt'), di = t => { txt.textContent = t || ''; }, pone = t => { rot.lastChild.textContent = t; };
    const I = {}, nom = ['tronco', 'piernas'];
    while (true) { try { I.fondo = await carga(B + p.fondo + '.webp'); if (p.frente) I.frente = await carga(B + p.frente + '.webp'); for (const q of ['lucia', p.laura]) { I[q] = {}; await Promise.all(nom.map(async n => { I[q][n] = await carga(B + q + '-' + n + '.webp'); })); } break; } catch (e) { di('No he podido cargar el vídeo. Mira si tienes conexión.'); caja.classList.add('v'); const b = pon('fin', '<button>Volver a intentarlo</button>'); await new Promise(ok => { b.firstChild.onclick = ok; }); b.remove(); di(''); } }
    const LU = muneca(I.lucia), LA = muneca(I[p.laura], p.hueso), RE = {l: [40, 655], r: [318, 655], cl: 1, cr: 1, dl: 1, dr: 1, cad: 0, inc: 0, baja: 0};
    let W, HH, DP; const mide = () => { DP = Math.min(devicePixelRatio || 1, 2); W = caja.clientWidth; HH = caja.clientHeight; cv.width = W * DP; cv.height = HH * DP; }; mide(); addEventListener('resize', mide);
    const ESC = () => HH * .335 / 600, LUC = () => ({x: W * .66, y: HH * .735 + (1232 - 600) * ESC() + E.luc.baja * ESC(), y0: HH * .735 + (1232 - 600) * ESC(), e: ESC()}), LAU = () => ({x: W * .245, y: HH * .725 + (1232 - 600) * ESC() * .97, e: ESC() * .97}); // la encimera las tapa por debajo de la cadera
    const E = {luc: JSON.parse(JSON.stringify(RE)), lau: JSON.parse(JSON.stringify(RE)), meta: null, anillo: 0, ok: {l: 0, r: 0}, dedos: new Map(), pulso: 0, likes: [], vivo: true, auto: 0, noches: 0, libre: false}; window.TIKTOK = {E, sub, p, LUC, LU};
    const mezcla = (a, b, k) => { for (const m of ['l', 'r']) for (const i of [0, 1]) a[m][i] += (b[m][i] - a[m][i]) * k; for (const q of ['cad', 'inc', 'cl', 'cr', 'dl', 'dr', 'baja']) a[q] = (a[q] || 0) + ((b[q] == null ? RE[q] : b[q]) - (a[q] || 0)) * k; };
    const px = (q, D) => [D.x + (q[0] - 179) * D.e, D.y + (q[1] - 1232) * D.e];
    // ---------- Sonido: una base sencilla hecha con código (o un archivo, si p.musica) ----------
    let ac = null; const oye = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const nota = (f0, f1, dur, vol, tipo = 'sine', en = 0) => { const a = oye(); if (!a) return; const t = a.currentTime + en, o = a.createOscillator(), v = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .008); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const plas = (vol, corte, dur) => { const a = oye(); if (!a) return; const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 6); n.buffer = b; const f = a.createBiquadFilter(), v = a.createGain(); f.type = 'highpass'; f.frequency.value = corte; v.gain.value = vol; n.connect(f).connect(v).connect(a.destination); n.start(); };
    const BAJO = [55, 55, 65.4, 49], MEL = [440, 523, 659, 523, 440, 392, 523, 587];
    const golpe = i => { nota(130, 42, .16, .5); if (i % 2) plas(.22, 1500, .14); plas(.07, 7000, .05); nota(BAJO[(i >> 2) % 4] * 2, BAJO[(i >> 2) % 4] * 2, NEG * .8, .13, 'triangle'); nota(MEL[i % 8], MEL[i % 8], .18, .05, 'square'); nota(MEL[(i + 3) % 8] * 2, MEL[(i + 3) % 8] * 2, .1, .025, 'square', NEG / 2); };
    // ---------- Dibujo ----------
    const corazon = (x, y, r, a) => { g.save(); g.translate(x, y); g.scale(r, r); g.globalAlpha = a; g.fillStyle = '#ff3b52'; g.beginPath(); g.moveTo(0, .35); g.bezierCurveTo(-1.1, -.35, -.5, -1.05, 0, -.45); g.bezierCurveTo(.5, -1.05, 1.1, -.35, 0, .35); g.fill(); g.restore(); };
    let t0 = performance.now(); const cuadro = t => {
      if (!E.vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, (t - t0) / 1000); t0 = t; g.setTransform(DP, 0, 0, DP, 0, 0); const f = I.fondo, z = Math.max(W / f.width, HH / f.height); g.drawImage(f, (W - f.width * z) / 2, (HH - f.height * z) / 2, f.width * z, f.height * z);
      E.pulso *= Math.exp(-dt * 7); const bo = .018 * E.pulso, M = E.meta, A = LUC(), C = LAU(); if (E.guia) mezcla(E.lau, E.guia, Math.min(1, dt * 11)); if (E.auto && M) mezcla(E.luc, M, Math.min(1, dt * 11));
      else if (M) { for (const q of ['cad', 'inc', 'cl', 'cr', 'dl', 'dr', 'baja']) E.luc[q] += ((M[q] == null ? RE[q] : M[q]) - E.luc[q]) * Math.min(1, dt * 7); for (const d of E.dedos.values()) { const h = E.luc[d.m]; h[0] += (d.x - h[0]) * Math.min(1, dt * 26); h[1] += (d.y - h[1]) * Math.min(1, dt * 26); } }
      LA.pinta(g, E.lau, C.x, C.y, C.e, bo); LU.pinta(g, E.luc, A.x, A.y0, A.e, bo); if (I.frente) g.drawImage(I.frente, (W - f.width * z) / 2, (HH - f.height * z) / 2, f.width * z, f.height * z);
      if (M && !E.auto && E.dianas) for (const m of ['l', 'r']) { const [x, y] = px(M[m], A), [hx, hy] = px(E.luc[m], A), ok = E.ok[m]; const col = m === 'l' ? '#3fe0e8' : '#ff5a86';
        g.lineWidth = 4; g.strokeStyle = ok ? '#8dff9c' : col; g.fillStyle = ok ? '#8dff9c55' : col + '38'; g.beginPath(); g.arc(x, y, 32, 0, 7); g.fill(); g.stroke(); if (E.anillo > 0 && !ok) { g.globalAlpha = .9; g.beginPath(); g.arc(x, y, 32 + 62 * E.anillo, 0, 7); g.stroke(); g.globalAlpha = 1; }
        if (!ok && ![...E.dedos.values()].some(d => d.m === m)) { const r = 24 + 3 * Math.sin(t / 160); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.stroke(); g.setLineDash([3, 9]); g.strokeStyle = col; g.beginPath(); g.moveTo(hx, hy); g.lineTo(x, y); g.stroke(); g.setLineDash([]); } }
      E.likes = E.likes.filter(q => (q.t += dt) < 2.2); for (const q of E.likes) corazon(q.x + Math.sin(q.t * 3 + q.f) * 16, q.y - q.t * 170, q.r, Math.min(1, 2.2 - q.t));
      E.tic && E.tic(dt, t);
    }; requestAnimationFrame(cuadro);
    const like = n => { for (let i = 0; i < n; i++) E.likes.push({x: W * (.78 + Math.random() * .16), y: HH * (.72 + Math.random() * .1), r: 12 + Math.random() * 14, f: Math.random() * 6, t: -Math.random() * .5}); };
    // ---------- Manos: cada dedo lleva la mano más cercana ----------
    const pos = e => { const A = LUC(); return [(e.clientX - A.x) / A.e + 179, (e.clientY - A.y) / A.e + 1232]; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); oye(); if (E.auto || !E.meta) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} const [x, y] = pos(e), usa = [...E.dedos.values()].map(d => d.m), lib = ['l', 'r'].filter(m => !usa.includes(m) && !(E.ok[m] && !E.libre)); if (!lib.length) return; const m = lib.sort((a, b) => Math.hypot(x - E.luc[a][0], y - E.luc[a][1]) - Math.hypot(x - E.luc[b][0], y - E.luc[b][1]))[0]; E.dedos.set(e.pointerId, {m, x, y}); });
    cv.addEventListener('pointermove', e => { const d = E.dedos.get(e.pointerId); if (d) [d.x, d.y] = pos(e); }); const suelta = e => E.dedos.delete(e.pointerId); cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
    const cerca = m => { const A = LUC(); return Math.hypot(E.luc[m][0] - E.meta[m][0], E.luc[m][1] - E.meta[m][1]) * A.e < 34; };
    const acierta = m => { if (E.ok[m] || !cerca(m)) return; E.ok[m] = 1; const [x, y] = px(E.meta[m], LUC()); S.rafaga(x, y, 12, 3); nota(m === 'l' ? 784 : 988, m === 'l' ? 784 : 988, .12, .1); if (navigator.vibrate) navigator.vibrate(12); if (!E.libre) { E.luc[m] = [...E.meta[m]]; for (const [k, d] of E.dedos) if (d.m === m) E.dedos.delete(k); } };

    // Ensayo: sin prisa, un paso cada vez. A los 9 segundos la mano que falta va sola.
    const ensaya = i => new Promise(ok => { const q = p.pasos[i]; E.guia = q.lau || q; E.libre = false; let seg = 0, fin = false; setTimeout(() => { E.ok = {l: 0, r: 0}; E.meta = q; E.dianas = true; di(q.x); }, 380); E.tic = dt => { if (E.meta !== q || fin) return; seg += dt; for (const m of ['l', 'r']) { if (seg > 12 && !E.ok[m] && !E.dedos.size) { E.luc[m][0] += (q[m][0] - E.luc[m][0]) * dt * 3; E.luc[m][1] += (q[m][1] - E.luc[m][1]) * dt * 3; } acierta(m); } if (E.ok.l && E.ok.r) { fin = true; E.tic = null; E.pulso = 1; nota(1319, 1319, .2, .09); setTimeout(ok, 420); } }; });
    // Con música: el aro se cierra al compás
    const baila = (lista, solo, vel = 1) => new Promise(ok => { E.libre = true; E.auto = solo; E.dianas = !solo; const dur = lista.map(i => ((solo ? p.pasos[i].tiempos : p.pasos[i].juego) || 2) * NEG / vel), tot = dur.reduce((a, b) => a + b, 0); let t = -NEG * 2 / vel, k = -1, ini = 0, bien = 0, gol = -99;
      E.meta = p.pasos[lista[0]]; E.guia = E.meta.lau || E.meta; E.ok = {l: 0, r: 0}; E.tic = dt => { t += dt; const go = Math.floor(t / (NEG / vel)); if (go !== gol) { gol = go; golpe(((go % 16) + 16) % 16); E.pulso = 1; } if (t < 0) { E.anillo = Math.min(1, -t / NEG / 2); return; } linea.firstChild.style.width = Math.min(100, t / tot * 100) + '%';
        if (k < 0 || t >= ini + dur[k]) { if (k >= 0) { bien += E.ok.l + E.ok.r; ini += dur[k]; if (E.ok.l && E.ok.r) like(3); } k++; if (k >= lista.length) { E.tic = null; E.meta = null; E.auto = 0; E.dedos.clear(); ok(bien / lista.length / 2); return; } E.meta = p.pasos[lista[k]]; E.guia = E.meta.lau || E.meta; E.ok = {l: 0, r: 0}; if (!solo) di(p.pasos[lista[k]].x); }
        E.anillo = Math.max(0, 1 - (t - ini) / (dur[k] * .8)); if (!solo) { acierta('l'); acierta('r'); } }; });
    const cuenta = async () => { const c = pon('cuenta3'); for (const n of ['3', '2', '1']) { c.textContent = n; nota(700, 700, .12, .12); await esp(620); } nota(1100, 1100, .3, .12); c.remove(); };

    S.musica(.0001); caja.classList.add('v'); const todos = p.tandas.flat();
    if (!sub.f) for (let n = sub.n; n < p.tandas.length; n++) { pone(p.tomas[n]); linea.style.opacity = 0; for (const i of p.tandas[n]) await ensaya(i); E.meta = null; di(p.ahora); await esp(1100); linea.style.opacity = 1; const r = await baila(p.tandas[n], 0, .8); di(r > .6 ? p.animos[n % p.animos.length] : p.fallos[n % p.fallos.length]); linea.firstChild.style.width = 0; await esp(1500); sub.n = n + 1; S.guardar(); }
    sub.f = 1; S.guardar(); let nota1 = 0, toma = 0;
    while (true) { E.guia = RE; pone(p.graba[0]); di(p.graba[1]); await esp(1500); di(''); await cuenta(); caja.classList.add('graba'); linea.style.opacity = 1; nota1 = await baila([...todos, ...(p.repite ? todos : [])], 0); caja.classList.remove('graba'); linea.firstChild.style.width = 0; di(''); if (nota1 >= .7) break; const f = pon('fin', '<p>' + p.repetir[toma++ % p.repetir.length] + '</p><button>Otra toma</button><button class="dos">Publicarlo así</button>'); const otra = await new Promise(ok => { f.onclick = e => { const b = e.target.closest('button'); if (b) ok(!b.classList.contains('dos')); }; }); f.remove(); if (!otra) break; }
    // ---------- Publicado: se ve el baile entero, sin tocar nada ----------
    const U = p.publicado; rot.style.display = 'none'; linea.style.opacity = 0; const la = pon('lado', '<span><em>❤</em><b>0</b></span><span><em>💬</em><b>' + U.comentarios + '</b></span>'), f = pon('fin', '<p><b>' + U.cuenta + '</b>' + U.texto + '</p>'); let li = 0; const v = setInterval(() => { li += Math.ceil((U.likes - li) * .06); la.querySelector('b').textContent = li; like(1); }, 120); await baila(todos, 1); E.guia = RE; clearInterval(v); la.querySelector('b').textContent = U.likes; S.SFX.magia(); const b = pon('', U.boton, f, 'button'); await new Promise(ok => { b.onclick = ok; });
    caja.classList.remove('v'); await esp(500); E.vivo = false; removeEventListener('resize', mide); caja.remove(); delete window.TIKTOK; S.musica(); await H.habla('celebra', p.alFinal);
  };
})();
