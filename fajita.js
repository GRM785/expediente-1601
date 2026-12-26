// «Tu fajita» (día 27): Lucía llena su tortilla con el dedo y la dobla; después le hace una a él.
// Paso `fajita` del JSON: {t, dice, rondas: [{titulo, min, quiere: [ingredientes obligatorios], no: {ingrediente: frase}, frases: {poco, bien, mucho}, pasa, tras}], alFinal}
//   no: lo que Bimbo no deja poner en esa ronda. pasa: si está, la fajita se entrega en vez de comérsela.
// Imágenes en cena/ (hechas con escenarios/cena.py). Todo va en tanto por uno del cuadro, que mide .78 de ancho por 1 de alto.
// Avance: sub.r (ronda). Dentro de una ronda no se guarda: dura menos de un minuto.
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'cena/', AN = .78, CSS = `
.faj{position:fixed;inset:0;z-index:24;background:#2a1a10;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:"EB Garamond",Georgia,serif}
.faj.v{opacity:1}
.faj .cuadro{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%)}
.faj .cuadro>*{position:absolute}
.faj .cuadro img{pointer-events:none;-webkit-user-drag:none}
.faj .pared{inset:0 -60%;background:linear-gradient(#b8a48c,#a08a72 45%,#e4dfd4 0)}
.faj .fondo,.faj .mesa{left:0;top:0;width:100%;height:100%}
.faj canvas{left:0;top:0;width:100%;height:100%;touch-action:none}
.faj button{font:inherit;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}
.faj button::before,.faj button::after{display:none}
.faj .aviso{position:absolute;left:10px;right:10px;top:6%;display:flex;align-items:center;gap:4px;transform:translateX(-110%);transition:transform .4s cubic-bezier(.3,1.3,.5,1);pointer-events:none;z-index:4}
.faj .aviso.v{transform:none}
.faj .aviso img{width:118px;flex:none;filter:drop-shadow(0 6px 10px #0009)}
.faj .aviso span{background:#fffdf6;color:#2a1a12;border-radius:18px;padding:12px 16px;font-size:21px;line-height:1.22;box-shadow:0 8px 24px #0008}
.faj .guia{position:absolute;left:50%;top:15%;width:max-content;max-width:88vw;transform:translateX(-50%);padding:9px 20px 11px;border-radius:16px;background:#170d08d8;font-size:22px;line-height:1.25;text-align:center;pointer-events:none;transition:opacity .3s}
.faj .guia:empty,.faj:has(.aviso.v) .guia,.faj .guia.no{opacity:0}
.faj .ok{position:absolute;width:26px;height:26px;margin:-13px;border-radius:50%;background:#3f8f2f;border:2px solid #fff;font:700 15px/22px system-ui;text-align:center;transform:scale(0);transition:transform .3s cubic-bezier(.3,1.8,.5,1);pointer-events:none}
.faj .ok.v{transform:none}
.faj .mano{position:absolute;left:0;top:0;width:58px;height:58px;margin:-8px 0 0 -20px;pointer-events:none;filter:drop-shadow(0 3px 5px #000a);opacity:0}
.faj .doblar{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 20px);transform:translate(-50%,90px);opacity:0;transition:transform .4s cubic-bezier(.3,1.4,.5,1),opacity .3s;border:0;border-radius:28px;padding:14px 34px!important;min-height:54px;background:linear-gradient(#ffe9a8,#e0ab3f)!important;color:#3a2412!important;font-size:24px!important;font-weight:700!important;box-shadow:0 8px 22px #000a!important;pointer-events:none}
.faj .doblar.v{transform:translateX(-50%);opacity:1;pointer-events:auto}
@media(max-height:700px){.faj .guia{font-size:19px}.faj .aviso span{font-size:18px}.faj .aviso img{width:90px}}
@media(prefers-reduced-motion:reduce){.faj .aviso{transition:none}}`;
  const NOMBRE = {pollo: 'tu pollo', mezcla: 'pollo con pimientos', lechuga: 'lechuga', tomate: 'tomate', yogur: 'salsa de yogur', queso: 'queso', guacamole: 'guacamole'};
  const MANO = '<svg viewBox="0 0 48 48"><path d="M17 5c2.600 0 4 1.900 4 4.500V22l1-.2c2-.5 3.700.3 4.300 1.900 2-.8 4 0 4.600 1.700 2.300-.6 4.600.8 4.800 3.300.3 4.400.2 7-1.200 10.300L32 45H18.500L8.700 32.800c-1.500-2-1.200-4.200.4-5.400 1.500-1.100 3.200-.7 4.500.7V9.500C13.600 7 14.700 5 17 5z" fill="#fff8e6" stroke="#3a2412" stroke-width="2" stroke-linejoin="round"/></svg>';
  // Centro de cada cuenco y de lo demás, medidos con `cena.py medidas`
  const SITIO = {pollo: [.305, .6293], lechuga: [.4846, .6225], queso: [.6819, .6225], mezcla: [.3316, .544], tomate: [.5386, .5459], yogur: [.6992, .5459], guacamole: [.4631, .4918], nacho: [.6378, .4904]};
  const FERRERO = [.3347, .4773], REC = [.13, .50, .74, .485], PIEZA = [.28, .20], CEN = [.5, .7987], NF = 28;
  const yDe = v => .8056 + (v < 0 ? v * -1.188 : v * -.900); // metros desde el centro del plato -> alto en el cuadro
  const xDe = (x, v) => .5 + x * (1.711 + v * -1.9); // más lejos, más junto

  const cargarImg = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = mal; i.src = u; });

  window.PASOS_EXTRA.fajita = async (p, sub, H) => {
    const {S} = H, esp = S.espera, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, NOM = Object.keys(SITIO);
    if (!document.getElementById('css-fajita')) { const s = document.createElement('style'); s.id = 'css-fajita'; s.textContent = CSS; document.head.appendChild(s); }
    if (sub.r == null) { await H.intro('senala', p.dice); sub.r = 0; S.guardar(); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'faj'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const I = {}, faltan = [...(p.fondo ? [p.fondo] : []), 'mesa-fam', 'entera', 'base', ...Array.from({length: NF}, (_, i) => 't' + i), ...NOM.flatMap(n => [0, 1, 2, 3].map(v => n + v))];
    while (true) { // si falla la conexión, se reintenta lo que falte
      const r = await Promise.all(faltan.filter(n => !I[n]).map(n => cargarImg(B + n + '.webp').then(i => { I[n] = i; return true; }, () => false))); if (r.every(Boolean)) break;
      H.html(H.cabecera() + '<p>No he podido poner la mesa. Mira si tienes conexión.</p>'); caja.style.display = 'none'; await H.boton('Volver a intentarlo'); caja.style.display = '';
    }
    const Q = pon('cuadro'); pon('pared', '', Q); if (p.fondo) { I[p.fondo].className = 'fondo'; Q.appendChild(I[p.fondo]); }
    I['mesa-fam'].className = 'mesa'; Q.appendChild(I['mesa-fam']);
    const cv = pon('', '', Q, 'canvas'), g = cv.getContext('2d');
    const oks = Object.fromEntries(NOM.map(n => { const e = pon('ok', '✓', Q); e.style.left = (SITIO[n][0] + .045) * 100 + '%'; e.style.top = (SITIO[n][1] - .026) * 100 + '%'; return [n, e]; }));
    const aviso = pon('aviso', '<img src="bimbo/bimbo-sorpresa.png" alt="Bimbo"><span></span>'), guia = pon('guia'), mano = pon('mano', MANO), bd = pon('doblar', 'Doblarla', caja, 'button');
    const di = t => { guia.innerHTML = t || ''; };
    let W = 1, A = 1, D = 1; const mide = () => { A = caja.clientHeight; W = A * AN; if (W < caja.clientWidth && caja.clientWidth / A < 1) { /* pantalla ancha: sobra pared a los lados */ } Q.style.width = W + 'px'; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = A * D; }; mide(); addEventListener('resize', mide);
    const enCuadro = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }, enPantalla = ([x, y]) => { const r = cv.getBoundingClientRect(); return [r.left + x * r.width, r.top + y * r.height]; };

    // ---------- Sonidos ----------
    let ac = null; const audio = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const ruido = (dur, tipo, f, q, vol, cuando = 0) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5); const s = a.createBufferSource(), l = a.createBiquadFilter(), v = a.createGain(); s.buffer = b; l.type = tipo; l.frequency.value = f; l.Q.value = q; v.gain.value = vol; s.connect(l).connect(v).connect(a.destination); s.start(t); };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), v = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const son = {
      plof: n => n === 'guacamole' ? (nota('sine', 190, 70, .16, .3), ruido(.12, 'lowpass', 700, 1, .5)) : n === 'lechuga' || n === 'queso' ? ruido(.16, 'highpass', 3200, .6, .22) : (ruido(.10, 'bandpass', 900, .8, .5), nota('sine', 150, 80, .1, .2)),
      coge: () => nota('sine', 420, 620, .07, .10), guau: () => { nota('sawtooth', 340, 150, .11, .16); nota('sawtooth', 360, 140, .13, .18, .17); },
      crunch: () => { for (let i = 0; i < 7; i++) ruido(.05, 'bandpass', 1400 + Math.random() * 2200, 1.4, .6, i * .034 + Math.random() * .02); }, dobla: () => ruido(.28, 'bandpass', 1100, .5, .3), sube: () => [523, 659, 784, 1047].forEach((f, i) => nota('triangle', f, f, .22, .12, i * .08))
    };

    // ---------- Dibujo ----------
    const E = {fase: 'llena', piezas: [], vuelan: [], coge: null, pl: 0, muestra: 0, mordiscos: [], llega: 1, sale: 0, asoman: 0, caen: []};
    const pieza = (q, x, y, k = 1, giro = 0, a = 1) => { const im = I[q.n + q.v], w = PIEZA[0] * W * k, h = PIEZA[1] * A * k; g.save(); g.globalAlpha = a; g.translate(x * W, y * A); if (q.esp) g.scale(-1, 1); if (giro) g.rotate(giro); g.drawImage(im, -w / 2, -h * .7283, w, h); g.restore(); }; // el ancla es el centro del plato dentro del recorte
    const capa = (im, dx = 0, dy = 0) => g.drawImage(im, (REC[0] + dx) * W, (REC[1] + dy) * A, REC[2] * W, REC[3] * A);
    const pinta = () => {
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, A);
      const dx = E.sale * .9, dy = -.35 * Math.pow(1 - E.llega, 1.6) - Math.sin(E.sale * 3.1) * .05;
      if (E.llega > 0 && E.sale < 1) {
        g.save(); g.globalAlpha = Math.min(1, E.llega * 2.5); if (dx || dy) g.translate(dx * W, dy * A);
        const abierta = E.fase === 'llena'; capa(abierta ? I.entera : I.base);
        const orden = [...E.piezas].sort((a, b) => b.v2 - a.v2 || a.i - b.i);
        for (const q of orden) { if (q.fuera) continue; const s = q.asoma ? E.asoman : 0, v2 = q.v2 + ((q.asoma || 0) - q.v2) * s, k = q.k * (1 - v2 * .7) * (1 - .22 * E.cierra * (1 - s)); pieza(q, xDe(q.x * (1 - .35 * E.cierra), v2), yDe(v2) - q.z * (1 - .3 * E.cierra), k * (1 + .12 * Math.max(0, 1 - q.t * 4)), q.g); }
        if (!abierta) capa(I['t' + Math.max(0, Math.min(NF - 1, Math.round(E.muestra)))]);
        if (E.mordiscos.length) { g.globalCompositeOperation = 'destination-out'; for (const m of E.mordiscos) for (const c of m) { g.beginPath(); g.arc(c[0] * W, c[1] * A, c[2] * A, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; }
        g.restore();
      }
      for (const c of E.caen) pieza(c.q, c.x, c.y, .95, c.g, c.a);
      for (const f of E.vuelan) { const k = f.t, x = f.de[0] + (f.a[0] - f.de[0]) * k, y = f.de[1] + (f.a[1] - f.de[1]) * k - Math.sin(k * Math.PI) * .10; pieza(f.q, x, y, 1.05, (1 - k) * .5); }
      if (E.coge) pieza(E.coge.q, E.coge.x, E.coge.y - .03, 1.15);
    };
    E.cierra = 0;

    // ---------- Bimbo avisa desde la esquina ----------
    const T = {quieto: true}; let nAv = 0;
    const avisa = async t => { const u = ++nAv; aviso.querySelector('span').innerHTML = t; aviso.classList.add('v'); son.guau(); if (navigator.vibrate) navigator.vibrate(60); await esp(3800); if (u === nAv) aviso.classList.remove('v'); };

    // ---------- Llenar ----------
    let ronda = null, cuenta = {}, quieto = 0, nPieza = 0;
    const listoPara = () => E.piezas.length >= ronda.min && (ronda.quiere || []).every(n => cuenta[n]);
    const estado = () => {
      const f = (ronda.quiere || []).filter(n => !cuenta[n]);
      di(f.length && E.piezas.length ? (E.piezas.length < 3 && f.length > 2 ? ronda.titulo : 'Falta: ' + f.map(n => NOMBRE[n]).join(', ')) : E.piezas.length === 0 ? ronda.titulo : E.piezas.length < ronda.min ? 'Ponle más cosas.' : E.piezas.length < 9 ? 'Sigue, o dóblala ya.' : E.piezas.length < 12 ? 'Eso se va a desbordar…' : 'No cabe nada más.');
      bd.classList.toggle('v', E.fase === 'llena' && listoPara());
    };
    const cae = (n, de, en) => { // una ración va por el aire hasta la tortilla
      const no = ronda.no && ronda.no[n]; if (no) { if (E.fase !== 'llena') return; const q = {n, v: 0, g: 0}; E.vuelan.push({q, de, a: SITIO[n], t: 0, v: 2.2, fin: () => son.plof(n)}); avisa(no); return; }
      if (E.fase !== 'llena' || E.piezas.length + E.vuelan.filter(v => v.q).length >= 12) { S.SFX.metal(); return; }
      const q = {n, v: Math.floor(Math.random() * 4), esp: Math.random() < .5, g: Math.random() * .5 - .25}, i = nPieza++;
      let v2, x; if (en) { v2 = (.8056 - en[1]) / (en[1] > .8056 ? 1.188 : .900); x = (en[0] - .5) / (1.711 - v2 * 1.9); v2 = Math.max(-.055, Math.min(.085, v2)); x = Math.max(-.026, Math.min(.026, x)); } else { v2 = [-.03, .06, .015, -.045, .08, .04, -.01][i % 7]; x = (i % 3 - 1) * .013; }
      E.vuelan.push({q, de, a: [xDe(x, v2), yDe(v2)], t: 0, v: en ? 5.5 : 2.6, fin: () => { const cerca = E.piezas.filter(o => Math.hypot(o.x - x, o.v2 - v2) < .032).length; E.piezas.push(Object.assign(q, {x, v2, i, k: 1, z: Math.min(5, cerca) * .0050, t: 0})); cuenta[n] = (cuenta[n] || 0) + 1; oks[n].classList.add('v'); son.plof(n); if (navigator.vibrate) navigator.vibrate(12); estado(); }});
    };
    const queHay = ([x, y]) => { if (Math.hypot((x - FERRERO[0]) * AN, y - FERRERO[1]) < .034) return 'ferrero'; let m = null, d = .062; for (const n of NOM) { const e = Math.hypot((x - SITIO[n][0]) * AN, (y - SITIO[n][1]) * 1.25); if (e < d) { d = e; m = n; } } return m; };

    // ---------- Doblar y morder ----------
    let dedo = null, tope = null, alMorder = null;
    const DIR = [[0, -1, .15], [1, 0, .20], [-1, 0, .20]], DICE = ['Dobla el borde de abajo hacia arriba', 'Ahora el lado izquierdo', 'Y el derecho, para cerrarla'];
    cv.addEventListener('pointerdown', e => {
      if (dedo) return; const xy = enCuadro(e); quieto = 0; audio(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      if (E.fase === 'llena' && !T.quieto) { const n = queHay(xy); if (!n) return; if (n === 'ferrero') { S.SFX.tic(); avisa('Los Ferrero son para el final, agente.'); return; } son.coge(); dedo = {id: e.pointerId, n, de: xy, mov: 0}; E.coge = {q: {n, v: Math.floor(Math.random() * 4), g: 0}, x: xy[0], y: xy[1]}; }
      else if (E.fase === 'dobla' && tope) dedo = {id: e.pointerId, dobla: true, de: xy, k: 0};
      else if (E.fase === 'come' && alMorder) alMorder(xy);
    });
    cv.addEventListener('pointermove', e => { if (!dedo || e.pointerId !== dedo.id) return; const xy = enCuadro(e); quieto = 0; if (dedo.dobla) { const d = DIR[E.pl], dx = (xy[0] - dedo.de[0]) * AN, dy = xy[1] - dedo.de[1]; dedo.k = Math.max(0, Math.min(1, (dx * d[0] + dy * d[1]) / d[2])); } else { dedo.mov = Math.max(dedo.mov, Math.hypot((xy[0] - dedo.de[0]) * AN, xy[1] - dedo.de[1])); E.coge.x = xy[0]; E.coge.y = xy[1]; } });
    const suelta = e => {
      if (!dedo || e.pointerId !== dedo.id) return; const d = dedo; dedo = null; if (d.dobla) { if (d.k > .5 && tope) tope(); return; }
      const c = E.coge; E.coge = null; if (!c || e.type === 'pointercancel') return; const de = [c.x, c.y - .03], toque = d.mov < .02;
      if (toque) cae(d.n, de); else if (Math.hypot((c.x - .5) * AN, (c.y - .815) * 1.1) < .215) cae(d.n, de, [c.x, c.y - .03]); else S.SFX.tic();
    };
    cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta);
    const guiaMano = (de, a, t) => { const k = (t % 1.9) / 1.5, s = Math.min(1, Math.max(0, k)), q = s * s * (3 - 2 * s), [x, y] = enPantalla([de[0] + (a[0] - de[0]) * q, de[1] + (a[1] - de[1]) * q]); mano.style.transform = `translate(${x}px,${y}px)`; mano.style.opacity = k < 1.05 ? Math.min(1, k * 6) : 0; };

    // ---------- Reloj ----------
    let vivo = true, t0 = performance.now();
    const cuadro = t => {
      if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, Math.max(0, (t - t0) / 1000)); t0 = t; quieto += dt;
      E.vuelan = E.vuelan.filter(f => { f.t += dt * f.v; if (f.t < 1) return true; f.fin(); return false; }); for (const q of E.piezas) q.t += dt;
      E.caen = E.caen.filter(c => { c.t += dt; if (c.t < 0) return true; if (!c.q.fuera) c.q.fuera = true; c.vy += 1.1 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.g += c.vg * dt; if (c.y > c.suelo) { c.y = c.suelo; if (c.vy > .12) son.plof(c.q.n); c.vy *= -.25; c.vx *= .4; c.vg *= .2; } return true; });
      if (E.fase === 'dobla') { const base = E.pl * 9, m = tope ? base + (dedo && dedo.dobla ? dedo.k * 9 : 0) : base + 9; E.muestra += (m - E.muestra) * Math.min(1, dt * 16); E.cierra = Math.min(1, Math.max(0, (E.muestra - 9) / 18)); }
      // La mano enseña qué hacer: al principio y si se queda parada
      const s = t / 1000; if (T.quieto) mano.style.opacity = 0;
      else if (E.fase === 'llena' && !dedo && !E.piezas.length && !E.vuelan.length && quieto > (sub.r ? 4 : .6)) guiaMano(SITIO.pollo, [.5, .80], s);
      else if (E.fase === 'dobla' && tope && !dedo && quieto > .5) guiaMano([[.5, .96], [.30, .80], [.70, .80]][E.pl], [[.5, .80], [.54, .80], [.46, .80]][E.pl], s);
      else mano.style.opacity = 0;
      pinta();
    };
    requestAnimationFrame(cuadro);
    const anima = (ms, f) => new Promise(ok => { const i = performance.now(), h = () => { const k = Math.min(1, (performance.now() - i) / ms); f(k); k < 1 && vivo ? requestAnimationFrame(h) : ok(); }; h(); });
    window.FAJITA = {E, T, sub, cae, pon: n => cae(n, SITIO[n]), dobla: () => tope && tope(), muerde: () => alMorder && alMorder([.5, .75])};

    void caja.offsetWidth; caja.classList.add('v'); await esp(500);
    // ---------- Partida ----------
    while (sub.r < p.rondas.length) {
      ronda = p.rondas[sub.r]; cuenta = {}; nPieza = 0; Object.assign(E, {fase: 'llena', piezas: [], vuelan: [], caen: [], pl: 0, muestra: 0, cierra: 0, mordiscos: [], asoman: 0, llega: 0, sale: 0}); NOM.forEach(n => oks[n].classList.remove('v'));
      estado(); await anima(420, k => { E.llega = k; }); son.plof('pollo'); T.quieto = false; quieto = 0;
      await new Promise(ok => { bd.onclick = () => { if (!listoPara() || E.vuelan.some(f => f.q)) return; bd.classList.remove('v'); ok(); }; });
      T.quieto = true; E.coge = null; dedo = null; S.SFX.tic(); NOM.forEach(n => oks[n].classList.remove('v'));
      const n = E.piezas.length, sobra = Math.max(0, n - 8); [...E.piezas].sort((a, b) => b.v2 - a.v2).slice(0, 3).forEach((q, i) => { q.asoma = .128 - i * .004; q.x = (i - 1) * .022; });
      E.fase = 'dobla'; T.quieto = false;
      for (E.pl = 0; E.pl < 3; E.pl++) {
        di(DICE[E.pl]); quieto = 0; await new Promise(ok => { tope = () => { tope = null; ok(); }; }); son.dobla();
        if (E.pl === 2 && sobra) [...E.piezas].filter(q => !q.asoma).slice(-Math.min(4, sobra)).forEach((q, i) => E.caen.push({q, x: .5 + (i % 2 ? .06 : -.06), y: .74, vx: (i % 2 ? 1 : -1) * (.16 + .05 * i), vy: -.28 - .05 * i, g: 0, vg: 3 * (i % 2 ? 1 : -1), a: 1, t: -.12 * i, suelo: .845 + .03 * (i % 3)}));
        await esp(330); if (E.pl === 2) break;
      }
      E.muestra = NF - 1; T.quieto = true; await anima(300, k => { E.asoman = k; }); son.sube(); S.rafaga(...enPantalla([.5, .78]), 50, 5);
      di(sobra ? ronda.frases.mucho : n < 7 ? ronda.frases.poco : ronda.frases.bien); await esp(2300);
      if (ronda.pasa) { di(ronda.pasa); await esp(900); S.SFX.papel(); await anima(700, k => { E.sale = k * k; }); await esp(500); }
      else { // tres mordiscos
        E.fase = 'come'; di('Toca para darle un mordisco');
        for (let m = 0; m < 3; m++) { await new Promise(ok => { alMorder = () => { alMorder = null; ok(); }; }); son.crunch(); if (navigator.vibrate) navigator.vibrate([20, 30, 20]); const y = .690 + m * .062, c = []; for (let k = 0; k < 6; k++) c.push([.405 + k * .038, y + (k % 2 ? .012 : 0) + Math.random() * .006, .036]); if (m) c.push([.41, y - .05, .05], [.5, y - .05, .05], [.59, y - .05, .05]); else c.push([.45, y - .04, .05], [.55, y - .04, .05]); E.mordiscos.push(c); S.rafaga(...enPantalla([.5, y]), 14, 3); di(['Mmm…', 'Qué rica.', ''][m]); await esp(420); }
        await anima(260, k => { E.sale = k; }); E.sale = 1;
      }
      di(''); sub.r++; S.guardar(); E.fase = 'nada'; if (sub.r < p.rondas.length && ronda.tras) await H.habla('sorpresa', ronda.tras);
    }
    vivo = false; removeEventListener('resize', mide); caja.classList.remove('v'); await esp(600); caja.remove(); if (ac) { const a = ac; setTimeout(() => a.close().catch(() => {}), 1200); } delete window.FAJITA;
    await H.habla('celebra', p.alFinal);
  };
})();
