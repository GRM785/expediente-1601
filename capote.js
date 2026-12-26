// «Échale un capote» (día 27): Nany lanza preguntas al nen y Lucía las torea con la servilleta roja. Un Ferrero la tiene callada un rato.
// Paso `capote` del JSON: {t, dice, titulo, quien, olas: [{titulo, n, cada, viaje, quiebro}], preguntas: [], miura: [tres embestidas], respuestas: [], mmm: [], tomate, bombones, final, alFinal}
//   cada: segundos entre preguntas. viaje: lo que tarda en llegar. quiebro: cuánto cambian de rumbo por el camino.
// En corto (lo llama cocina.js al asomarse): {ola: 1-3, olas: [...], desde: barra, primera}; juega solo esa ola y devuelve {oles, fallos}.
// No se puede perder: si él se pone como un tomate, se le baja y sigue. Avance: sub.o (ola). Usa cena/mesa.webp (hb-mesa.webp en corto), cena/nany.webp y cena/bombon.webp.
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'cena/', AN = .78, CSS = `
.cap{position:fixed;inset:0;z-index:24;background:#2a1a10;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:"EB Garamond",Georgia,serif}
.cap.v{opacity:1}
.cap .cuadro{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%)}
.cap .cuadro>*{position:absolute}
.cap img{pointer-events:none;-webkit-user-drag:none}
.cap .pared{inset:0 -60%;background:linear-gradient(#b8a48c,#a08a72 31%,#e4dfd4 0)}
.cap .fondo,.cap .mesa{left:0;top:0;width:100%;height:100%}
.cap .suegra{height:125%;top:11%;left:50%;transform:translateX(-50%);transform-origin:50% 40%}
.cap.corto .suegra{height:97%;top:4%}
.cap.corto .guia{top:79%}
.cap .suegra.lanza{animation:cp-lanza .38s ease-out}
.cap .suegra.come{animation:cp-come .28s ease-in-out infinite alternate}
.cap .foco{inset:0 -60%;pointer-events:none;background:radial-gradient(ellipse 22% 30% at 50% 21%,#ffe9a800 0,#ffe9a800 50%,#0a0506a8 100%)}
.cap canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.cap .preg{position:absolute;left:0;top:0;width:max-content;max-width:250px;margin:0;padding:11px 17px 13px;border-radius:20px;background:#fffdf6;color:#2a1a12;font-size:24px;line-height:1.1;font-weight:700;text-align:center;box-shadow:0 10px 20px #0007;pointer-events:none;will-change:transform}
.cap .preg::before,.cap .preg::after{content:"";position:absolute;top:-17px;border:solid transparent;border-width:0 5px 20px;border-bottom-color:#e9dcc0}
.cap .preg::before{left:18px;transform:rotate(-24deg)}
.cap .preg::after{right:18px;transform:rotate(24deg)}
.cap .preg.miura{background:#2a1512;color:#fff;font-size:31px;max-width:300px;padding:18px 24px 20px;border-radius:26px}
.cap .preg.miura::before,.cap .preg.miura::after{border-width:0 9px 36px;top:-30px;border-bottom-color:#f4ead4}
.cap .nen{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 14px);transform:translateX(-50%);width:min(78vw,330px);display:flex;align-items:center;gap:12px;pointer-events:none;z-index:3}
.cap .nen .cara{position:relative;display:block;flex:none;border-radius:50%;overflow:hidden;background:#d8c9ad;border:2px solid #fff8e6;box-sizing:border-box;width:84px;height:84px}
.cap .nen .cara img{position:absolute;inset:0;width:100%;height:100%}
.cap .nen .roja{opacity:0}
.cap .nen .cara svg{position:absolute;inset:0;width:100%;height:100%}
.cap .nen.susto .cara{animation:cp-susto .4s}
.cap .nen.alto .cara{animation:cp-late .3s infinite alternate}
.cap .nen div{flex:1}
.cap .nen small{display:block;font-size:20px;line-height:1.1;margin-bottom:6px;min-height:22px;text-shadow:0 1px 5px #000}
.cap .nen b{display:block;height:13px;border-radius:7px;background:#0c0808b0;overflow:hidden;border:1px solid #ffffff60}
.cap .nen i{display:block;height:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#f6b9a4,#ee5a3c 60%,#c4140c)}
.cap .guia{position:absolute;left:50%;top:39%;width:max-content;max-width:88vw;transform:translateX(-50%);padding:9px 20px 11px;border-radius:16px;background:#170d08e0;font-size:23px;line-height:1.22;text-align:center;pointer-events:none;transition:opacity .3s;z-index:3}
.cap .guia:empty{opacity:0}
.cap .ole{position:absolute;left:0;top:0;font:700 40px/1 Cinzel,serif;color:#ffe08a;text-shadow:0 0 16px #a3121d,0 3px 7px #000;pointer-events:none;z-index:4}
.cap .grita{position:absolute;left:0;right:0;top:44%;text-align:center;font:700 40px/1.05 Cinzel,serif;color:#fff;text-shadow:0 0 18px #c4140c,0 3px 8px #000;pointer-events:none;animation:cp-grita 1.9s both;z-index:5}
.cap .rojo{position:absolute;inset:0;background:radial-gradient(circle,#c4140c00 30%,#c4140cb0);pointer-events:none;animation:cp-rojo 1.4s both;z-index:4}
.cap .ferr{position:absolute!important;width:96px;height:96px;margin:-48px;border:0;padding:0;border-radius:50%;background:none!important;box-shadow:none!important;min-height:0;opacity:0;pointer-events:none;transition:opacity .3s;z-index:3}
.cap .ferr::before,.cap .ferr::after{display:none}
.cap .ferr.v{opacity:1;pointer-events:auto}
.cap .ferr i{position:absolute;inset:6px;border-radius:50%;border:3px solid #ffe08a;box-shadow:0 0 22px #ffcf6b,inset 0 0 16px #ffcf6b80;animation:cp-late .5s infinite alternate}
.cap .ferr b{position:absolute;right:0;top:0;min-width:26px;height:26px;border-radius:13px;background:#a3121d;color:#fff;font:700 16px/26px system-ui}
.cap .dulce{position:absolute;left:0;top:0;width:58px;margin:-29px;z-index:4}
.cap .mano{position:absolute;left:0;top:0;width:58px;height:58px;margin:-8px 0 0 -20px;pointer-events:none;filter:drop-shadow(0 3px 5px #000a);opacity:0;z-index:5}
@keyframes cp-lanza{30%{transform:translateX(-50%) translateY(1.2%) scale(1.045)}}
@keyframes cp-come{to{transform:translateX(-50%) translateY(.4%) scaleY(.994)}}
@keyframes cp-susto{30%{transform:scale(1.25) rotate(-9deg)}60%{transform:scale(.95) rotate(7deg)}}
@keyframes cp-late{to{transform:scale(1.1)}}
@keyframes cp-grita{0%{transform:scale(.4);opacity:0}15%{transform:scale(1.1);opacity:1}25%,75%{transform:none;opacity:1}100%{opacity:0}}
@keyframes cp-rojo{30%{opacity:1}100%{opacity:0}}
@media(max-height:700px){.cap .preg{font-size:20px}.cap .nen .cara{width:62px;height:62px}.cap .guia{font-size:19px}}
@media(prefers-reduced-motion:reduce){.cap .nen .cara,.cap .ferr i,.cap .suegra{animation:none!important}}`;
  const CARA = '<span class="cara"><img src="cena/cara.webp" alt=""><img class="roja" src="cena/cara-roja.webp" alt=""><svg viewBox="0 0 48 48"><g class="hojas" opacity="0"><path d="M24 11c-3-6-10-6-12-3 3 0 6 2 8 4-5-1-8 1-9 4 5-2 9 0 13 0s8-2 13 0c-1-3-4-5-9-4 2-2 5-4 8-4-2-3-9-3-12 3z" fill="#4b8a2c"/></g></svg></span>';
  const MANO = '<svg viewBox="0 0 48 48"><path d="M17 5c2.600 0 4 1.900 4 4.500V22l1-.2c2-.5 3.700.3 4.300 1.900 2-.8 4 0 4.600 1.700 2.300-.6 4.600.8 4.800 3.300.3 4.400.2 7-1.200 10.300L32 45H18.500L8.700 32.800c-1.500-2-1.200-4.200.4-5.400 1.500-1.100 3.200-.7 4.500.7V9.500C13.600 7 14.700 5 17 5z" fill="#fff8e6" stroke="#3a2412" stroke-width="2" stroke-linejoin="round"/></svg>';
  const FERRERO = [.3347, .4773], BOCA = [.5, .235], CAPA_Y = .70;
  const cargarImg = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = mal; i.src = u; });

  window.PASOS_EXTRA.capote = async (p, sub, H) => {
    const {S} = H, esp = S.espera, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.getElementById('css-capote')) { const s = document.createElement('style'); s.id = 'css-capote'; s.textContent = CSS; document.head.appendChild(s); }
    const corto = !!p.ola, MESA = corto ? 'hb-mesa' : 'mesa'; // aún no hay cena en la mesa cuando ella se asoma
    if (corto) { if (p.primera && p.dice) await H.habla('sorpresa', p.dice); }
    else { if (sub.o == null) { await H.intro('sorpresa', p.dice); sub.o = 0; S.guardar(); } H.html(H.cabecera()); }
    const caja = document.createElement('div'); caja.className = 'cap' + (corto ? ' corto' : ''); document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const I = {};
    while (true) {
      const r = await Promise.all([MESA, 'nany', 'bombon', ...(p.fondo ? [p.fondo] : [])].filter(n => !I[n]).map(n => cargarImg(B + n + '.webp').then(i => { I[n] = i; return true; }, () => false))); if (r.every(Boolean)) break;
      if (corto) { caja.remove(); return {oles: 0, fallos: 0}; }
      H.html(H.cabecera() + '<p>No he podido poner la mesa. Mira si tienes conexión.</p>'); caja.style.display = 'none'; await H.boton('Volver a intentarlo'); caja.style.display = '';
    }
    const Q = pon('cuadro'); pon('pared', '', Q); if (p.fondo) { I[p.fondo].className = 'fondo'; Q.appendChild(I[p.fondo]); }
    I.nany.className = 'suegra'; Q.appendChild(I.nany); I[MESA].className = 'mesa'; Q.appendChild(I[MESA]); pon('foco', '', Q);
    const zona = pon('', '', caja), cv = pon('', '', caja, 'canvas'), g = cv.getContext('2d'), guia = pon('guia'), nen = pon('nen', CARA + '<div><small></small><b><i></i></b></div>'), barra = nen.querySelector('i'), dice = nen.querySelector('small'), ferr = pon('ferr', '<i></i><b></b>', caja, 'button'), mano = pon('mano', MANO);
    ferr.setAttribute('aria-label', 'Darle un Ferrero a ' + p.quien); const di = t => { guia.innerHTML = t || ''; }, cara = c => nen.querySelector(c);
    let W = 1, A = 1, D = 1; const mide = () => { W = caja.clientWidth; A = caja.clientHeight; Q.style.width = A * AN + 'px'; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = A * D; const f = pt(FERRERO); ferr.style.left = f[0] + 'px'; ferr.style.top = f[1] + 'px'; }, pt = ([x, y]) => [W / 2 + (x - .5) * A * AN, y * A]; mide(); addEventListener('resize', mide);

    // ---------- Sonidos ----------
    let ac = null; const audio = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const ruido = (dur, tipo, f, q, vol, cuando = 0, f2) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * Math.min(1, i / n * 1.02)); const s = a.createBufferSource(), l = a.createBiquadFilter(), v = a.createGain(); s.buffer = b; l.type = tipo; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + dur); l.Q.value = q; v.gain.value = vol; s.connect(l).connect(v).connect(a.destination); s.start(t); };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), v = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const metal = (f, dur, c, v = .09) => { nota('sawtooth', f, f, dur, v, c); nota('square', f * 1.003, f, dur, v * .35, c); };
    const son = {
      pregunta: () => { [0, .07, .14].forEach((c, i) => nota('triangle', 330 + 70 * (i % 2), 320 + 60 * (i % 2), .07, .12, c)); nota('triangle', 380, 660, .16, .14, .21); },
      ole: () => { ruido(.34, 'bandpass', 500, .8, .5, 0, 2400); ruido(.5, 'bandpass', 700, 2.2, .35, .08); nota('sawtooth', 300, 340, .16, .05, .08); nota('sawtooth', 340, 250, .32, .06, .24); }, golpe: () => { nota('sine', 160, 60, .22, .4); nota('triangle', 520, 300, .25, .1, .05); },
      clarin: () => [[392, .16, 0], [523, .16, .18], [659, .16, .36], [784, .5, .54], [659, .14, 1.08], [784, .8, 1.24]].forEach(([f, d, c]) => metal(f, d, c)), papel: () => [0, .07, .13, .22].forEach(c => ruido(.05, 'highpass', 4200, 1, .3, c)),
      mmm: () => { nota('sine', 260, 320, .3, .2); nota('sine', 320, 240, .45, .2, .3); }, tomate: () => { nota('sawtooth', 300, 90, .5, .12); nota('sine', 110, 45, .4, .5, .1); }, pezuna: () => [0, .3, .6].forEach(c => ruido(.13, 'lowpass', 340, .8, .9, c)), fin: () => [523, 659, 784, 1047].forEach((f, i) => metal(f, i === 3 ? .8 : .16, i * .15, .08))
    };

    // ---------- El capote: una tela de puntos que cuelga de dos manos ----------
    const NX = 11, NY = 8; let tela = [], capaX = .5, capaV = 0, metaX = .5, giro = 0, ancho = 150, alto = 140;
    const mideTela = () => { ancho = Math.min(172, W * .39); alto = Math.min(150, A * .16); tela = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = W / 2 + (i / (NX - 1) - .5) * ancho, y = CAPA_Y * A - alto / 2 + j / (NY - 1) * alto; tela.push({x, y, px: x, py: y}); } }; mideTela(); addEventListener('resize', mideTela);
    const mueveTela = dt => {
      const cx = W * capaX, y0 = CAPA_Y * A - alto / 2, inc = Math.max(-.35, Math.min(.35, capaV * .16)), s = performance.now() / 1000, dx = ancho / (NX - 1), dy = alto / (NY - 1);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const q = tela[j * NX + i]; if (!j) { const u = i / (NX - 1) - .5; q.px = q.x; q.py = q.y; q.x = cx + u * ancho * .92; q.y = y0 + u * ancho * inc + Math.abs(Math.sin(i * 1.55)) * 5; } else { const vx = (q.x - q.px) * .965, vy = (q.y - q.py) * .965; q.px = q.x; q.py = q.y; q.x += vx + Math.sin(s * 2.3 + j * .7 + i * .5) * .05; q.y += vy + 1500 * dt * dt; } }
      const une = (a, b, L, fija) => { const ex = b.x - a.x, ey = b.y - a.y, l = Math.hypot(ex, ey) || 1, k = (l - L) / l; if (fija) { b.x -= ex * k; b.y -= ey * k; } else { a.x += ex * k * .5; a.y += ey * k * .5; b.x -= ex * k * .5; b.y -= ey * k * .5; } };
      for (let n = 0; n < 7; n++) { for (let j = 1; j < NY; j++) for (let i = 0; i < NX; i++) { une(tela[(j - 1) * NX + i], tela[j * NX + i], dy, j === 1); if (i) une(tela[j * NX + i - 1], tela[j * NX + i], dx * (1 + j * .035)); } }
    };
    const pintaTela = () => {
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, A); const cara2 = giro > .5; g.save(); if (giro > 0 && giro < 1) { const c = W * capaX, k = Math.max(.08, Math.abs(Math.cos(giro * Math.PI))); g.translate(c, 0); g.scale(k, 1); g.translate(-c, 0); }
      const ab = tela[(NY - 1) * NX + (NX >> 1)], gr = g.createRadialGradient(ab.x, ab.y + 16, 4, ab.x, ab.y + 16, ancho * .55); gr.addColorStop(0, '#0008'); gr.addColorStop(1, '#0000'); g.save(); g.translate(0, (ab.y + 16) * .78); g.scale(1, .22); g.fillStyle = gr; g.fillRect(ab.x - ancho, ab.y - ancho, ancho * 2, ancho * 2.2); g.restore();
      for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = tela[j * NX + i], b = tela[j * NX + i + 1], c = tela[(j + 1) * NX + i + 1], d = tela[(j + 1) * NX + i], pl = Math.sin(i * 1.55 + (c.x - b.x) * .05 + j * .10), l = .74 + .24 * pl + (a.x - d.x) * .006 - j * .012, or = j >= NY - 2 || i === 0 || i === NX - 2, base = cara2 ? [236, 176, 52] : or ? [206, 158, 62] : [196, 30, 34];
        g.fillStyle = g.strokeStyle = `rgb(${base.map(v => Math.max(0, Math.min(255, v * l + 14))).join(',')})`; g.lineWidth = .8; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); g.stroke(); }
      const a = tela[0], b = tela[NX - 1]; g.lineCap = 'round'; g.strokeStyle = '#6b3d1c'; g.lineWidth = 7; g.beginPath(); g.moveTo(a.x - 12, a.y); g.lineTo(b.x + 12, b.y); g.stroke(); g.strokeStyle = '#c98a4e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(a.x - 11, a.y - 1.6); g.lineTo(b.x + 11, b.y - 1.6); g.stroke(); g.restore();
    };
    let dedo = null; const pone = e => { metaX = Math.max(.12, Math.min(.88, e.clientX / W)); movio = true; }; let movio = false;
    caja.addEventListener('pointerdown', e => { audio(); if (e.target.closest('button')) return; dedo = e.pointerId; try { caja.setPointerCapture(dedo); } catch (x) {} pone(e); }); caja.addEventListener('pointermove', e => { if (dedo === e.pointerId) pone(e); }); ['pointerup', 'pointercancel'].forEach(t => caja.addEventListener(t, e => { if (dedo === e.pointerId) dedo = null; }));

    // ---------- Preguntas que embisten ----------
    const M = {fallos: 0, rub: corto ? Math.min(.8, p.desde * .8) : 0, vivas: [], oles: 0, bomb: p.bombones || 3, calla: 0, i: 0, ultimo: .5, racha: 0};
    const cx = q => { const k = q.t; return q.x0 + (q.x1 - q.x0) * k + q.qu * Math.sin(Math.min(1, k * 1.15) * Math.PI * 2) * (1 - k); };
    const lanza = (txt, viaje, quiebro, miura) => { const e = pon('preg' + (miura ? ' miura' : ''), '', zona); e.textContent = txt; I.nany.classList.remove('lanza'); void I.nany.offsetWidth; I.nany.classList.add('lanza'); miura ? son.pezuna() : son.pregunta(); let x; do { x = .2 + Math.random() * .6; } while (Math.abs(x - M.ultimo) < .2); M.ultimo = x; const q = {e, t: 0, x0: .5, x1: x, qu: (Math.random() < .5 ? -1 : 1) * quiebro, v: 1 / viaje, miura, fin: null}; M.vivas.push(q); const pr = new Promise(ok => { q.fin = ok; }); return pr; };
    const lugar = q => { const k = q.t, s = .16 + .92 * k * k, y = BOCA[1] + (CAPA_Y - BOCA[1]) * (k * .35 + k * k * .65); return [cx(q) * W, y * A, s]; };
    const coloca = (q, x, y, s, r = 0, o = 1) => { q.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${r}deg)`; q.e.style.opacity = o; };
    const olé = (q, x, y) => {
      M.oles++; M.racha++; son.ole(); giroT = 0; if (navigator.vibrate) navigator.vibrate(20); M.rub = Math.max(0, M.rub - .06);
      const l = x < W / 2 ? -1 : 1, s = q.miura ? 1.2 : 1.08; q.e.animate([{transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})`}, {transform: `translate(${x + l * 70}px,${y + 20}px) translate(-50%,-50%) scale(${s}) rotate(${l * 16}deg)`, offset: .3}, {transform: `translate(${x + l * (W * .9)}px,${y - 90}px) translate(-50%,-50%) scale(.7) rotate(${l * 60}deg)`}], {duration: calma ? 250 : 620, easing: 'cubic-bezier(.4,.1,.8,.7)', fill: 'forwards'}).onfinish = () => q.e.remove();
      const o = pon('ole', M.racha > 4 ? '¡Oooolé!' : '¡Olé!'); o.animate([{transform: `translate(${W * capaX}px,${y - alto * .7}px) translate(-50%,-50%) scale(.4)`, opacity: 0}, {transform: `translate(${W * capaX}px,${y - alto}px) translate(-50%,-50%) scale(1.15)`, opacity: 1, offset: .25}, {transform: `translate(${W * capaX}px,${y - alto * 1.35}px) translate(-50%,-50%) scale(1)`, opacity: 0}], {duration: 950, fill: 'forwards'}).onfinish = () => o.remove(); S.rafaga(W * capaX, y - alto * .5, q.miura ? 50 : 16, q.miura ? 6 : 3.5);
    };
    let nR = 0, giroT = 9; const alcanza = (q, x, y) => { // le llega a él
      M.racha = 0; M.fallos++; son.golpe(); if (navigator.vibrate) navigator.vibrate(90); const r = nen.querySelector('svg').getBoundingClientRect(); q.e.animate([{transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(1.08)`}, {transform: `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px) translate(-50%,-50%) scale(.2)`}], {duration: 240, easing: 'ease-in', fill: 'forwards'}).onfinish = () => q.e.remove();
      M.rub += q.miura ? .34 : .24; dice.textContent = '«' + p.respuestas[nR++ % p.respuestas.length] + '»'; nen.classList.remove('susto'); void nen.offsetWidth; nen.classList.add('susto');
      if (M.rub >= 1) { M.rub = .35; cara('.hojas').setAttribute('opacity', 1); son.tomate(); const a = pon('rojo'), b = pon('grita', p.tomate); setTimeout(() => { a.remove(); b.remove(); cara('.hojas').setAttribute('opacity', 0); }, 1900); }
    };
    ferr.onclick = () => { if (M.calla > 0 || !M.bomb || !activa) return; M.bomb--; audio(); M.calla = 9; ferr.classList.remove('v'); son.papel(); const d = pon('dulce', '', caja, 'img'), a = pt(FERRERO), b = pt([.5, .235]); d.src = I.bombon.src; d.animate([{transform: `translate(${a[0]}px,${a[1]}px)`}, {transform: `translate(${(a[0] + b[0]) / 2}px,${b[1] - 40}px) rotate(200deg)`, offset: .6}, {transform: `translate(${b[0]}px,${b[1]}px) rotate(330deg) scale(.4)`}], {duration: 520, easing: 'ease-out'}).onfinish = () => { d.remove(); M.calla = 4.2; son.mmm(); I.nany.classList.remove('lanza'); I.nany.classList.add('come'); di('<b>' + p.quien + ':</b> ' + p.mmm[M.bomb % p.mmm.length]); for (const q of M.vivas) { q.e.animate([{opacity: 1}, {opacity: 0}], {duration: 300, fill: 'forwards'}).onfinish = () => q.e.remove(); q.fin(); } M.vivas = []; setTimeout(() => { I.nany.classList.remove('come'); di(''); }, 3600); }; };

    // ---------- Reloj ----------
    let vivo = true, t0 = performance.now(), activa = false, ac2 = 0;
    const cuadro = t => {
      if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, Math.max(0, (t - t0) / 1000)); t0 = t;
      const ant = capaX; capaX += (metaX - capaX) * Math.min(1, dt * 15); capaV += ((capaX - ant) / Math.max(.001, dt) - capaV) * .25; giroT += dt; giro = giroT < .5 && !calma ? giroT / .5 : 0; ac2 += dt; let pasos = 0; while (ac2 > 1 / 60 && pasos++ < 3) { mueveTela(1 / 60); ac2 -= 1 / 60; } if (pasos > 2) ac2 = 0; pintaTela();
      if (M.calla > 0) M.calla -= dt; else if (activa) for (const q of [...M.vivas]) { q.t += dt * q.v * (q.miura ? 1 : 1); const [x, y, s] = lugar(q); if (q.t >= 1) { M.vivas.splice(M.vivas.indexOf(q), 1); const ok = Math.abs(x - W * capaX) < ancho * .5 + 16; ok ? olé(q, x, y) : alcanza(q, x, y); setTimeout(() => q.fin(ok), 320); } else coloca(q, x, y, q.miura ? s * 1.1 : s, Math.sin(t / 90) * 3 * q.t); }
      const r = Math.min(1, M.rub); barra.style.transform = `scaleX(${r})`; cara('.roja').style.opacity = r; nen.classList.toggle('alto', r > .7);
      ferr.classList.toggle('v', activa && !corto && sub.o > 0 && M.bomb > 0 && M.calla <= 0); ferr.lastChild.textContent = M.bomb;
      if (!movio && activa && M.vivas.length) { const k = (Math.sin(t / 420) + 1) / 2, a = [W * (.28 + .44 * k), CAPA_Y * A + 6]; mano.style.transform = `translate(${a[0]}px,${a[1]}px)`; mano.style.opacity = 1; } else mano.style.opacity = 0;
    };
    requestAnimationFrame(cuadro);
    window.CAPOTE = {M, sub, pon: x => { metaX = x; movio = true; }, lugar, ferr};

    const cierra = async () => { vivo = false; removeEventListener('resize', mide); removeEventListener('resize', mideTela); caja.classList.remove('v'); await esp(500); caja.remove(); if (ac) { const a = ac; setTimeout(() => a.close().catch(() => {}), 1500); } delete window.CAPOTE; };
    if (corto) {
      void caja.offsetWidth; caja.classList.add('v'); son.clarin(); di(p.titulo); dice.textContent = 'Tu nen'; await esp(p.primera ? 1900 : 1200); const o = p.olas[p.ola - 1], prom = []; activa = true; M.i = [0, 4, 9][p.ola - 1];
      for (let k = 0; k < o.n; k++) { const pr = lanza(p.preguntas[M.i++ % p.preguntas.length], o.viaje, o.quiebro || 0); if (k) di(''); prom.push(pr); if (o.cada) await esp(o.cada * 1000); else await pr; }
      await Promise.all(prom); activa = false; son.fin(); di(M.fallos ? p.regular : p.bien); S.rafaga(W / 2, A * .4, M.fallos ? 20 : 70, 7); await esp(1500); await cierra(); return {oles: M.oles, fallos: M.fallos};
    }
    void caja.offsetWidth; caja.classList.add('v'); await esp(600); son.clarin(); di(p.titulo); dice.textContent = 'Tu nen'; await esp(2000);
    // ---------- Las olas ----------
    M.i = [0, ...p.olas].slice(1, sub.o + 1).reduce((a, o) => a + o.n, 0);
    while (sub.o < p.olas.length) {
      const o = p.olas[sub.o]; di(o.titulo); await esp(sub.o ? 2100 : 1500); activa = true; const prom = [];
      for (let k = 0; k < o.n; k++) { while (M.calla > 0) await esp(150); if (k === 0 || sub.o > 0) di(''); const pr = lanza(p.preguntas[M.i++ % p.preguntas.length], o.viaje, o.quiebro || 0); prom.push(pr); if (o.cada) await esp(o.cada * 1000); else await pr; if (!sub.o && k === 0) di(movio ? '' : o.titulo); }
      await Promise.all(prom); activa = false; await esp(700); sub.o++; S.guardar();
    }
    if (p.miura && !sub.m) { // la pregunta grande vuelve tres veces
      di(p.avisoMiura); son.pezuna(); await esp(2200); di(''); activa = true;
      for (let k = 0; k < p.miura.length; k++) { let bien = false, vez = 0; while (!bien) { while (M.calla > 0) await esp(150); bien = await lanza(p.miura[k], 2.3 - k * .22 + Math.min(1, vez * .4), .10 + k * .05, true); if (bien === false && vez++ === 0) di('¡Otra vez viene!'); if (vez > 2) bien = true; await esp(250); } di(''); }
      activa = false; sub.m = 1; S.guardar();
    }
    ferr.classList.remove('v'); son.fin(); S.rafaga(W / 2, A * .4, 90, 8); di(M.oles ? p.final.replace('#', M.oles) : p.finalCorto); await esp(3000);
    await cierra();
    await H.habla('celebra', p.alFinal);
  };
})();
