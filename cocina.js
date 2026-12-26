// «En la cocina» (día 27): Lucía prepara la cena mientras Nany interroga al nen en el salón. La barra de arriba es la vergüenza de él; asomarse a rescatarlo la baja.
// Paso `cocina` del JSON: {t, dice, quien, preguntas: [{q, r}], mirar, avisos: {...}, tareas: {tomate, queso, guacamole, tortillas}, visita: [], rescate: {paso capote en corto}, final, alFinal}
// Tareas, cada una con su gesto: repartir el pollo, cortar, rallar, sacar huesos y machacar, y dar la vuelta a las tortillas. Las dos sartenes piden que las remuevan todo el rato.
// No se puede perder: si la barra se llena, él se esconde en la cocina y se come algo. Avance: sub.k (tarea). Medidas en metros, como en escenarios/cocina.py (cámara sin perspectiva).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'cena/', AN = .78, ALM = 1.2, TH = 25 * Math.PI / 180, C25 = Math.cos(TH), S25 = Math.sin(TH), TB = [0, -.245];
  const SART = {peq: {x: -.148, y: .215, r: .098, seg: 17}, gra: {x: .118, y: .225, r: .138, seg: 22}};
  const CSS = `
.coc{position:fixed;inset:0;z-index:24;background:#cfcabd;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:"EB Garamond",Georgia,serif}
.coc.v{opacity:1}
.coc .fondo{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%);pointer-events:none;-webkit-user-drag:none}
.coc canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.coc button{font:inherit;margin:0;letter-spacing:0;text-transform:none}
.coc button::before,.coc button::after{display:none}
.coc .rubor{position:absolute;left:12px;right:66px;top:calc(env(safe-area-inset-top) + 8px);display:flex;align-items:center;gap:9px;pointer-events:none}
.coc .rubor .cara{position:relative;display:block;flex:none;border-radius:50%;overflow:hidden;background:#d8c9ad;border:2px solid #fff8e6;box-sizing:border-box;width:46px;height:46px}
.coc .rubor .cara img{position:absolute;inset:0;width:100%;height:100%}
.coc .rubor .roja{opacity:0}
.coc .rubor div{flex:1}
.coc .rubor small{display:block;font-size:17px;line-height:1;margin-bottom:5px;color:#2a1a12;font-weight:700}
.coc .rubor b{display:block;height:15px;border-radius:8px;background:#fff9;overflow:hidden;border:1.5px solid #6b4a34}
.coc .rubor i{display:block;height:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#f6b9a4,#ee5a3c 60%,#c4140c)}
.coc .rubor.alto .cara{animation:co-late .3s infinite alternate}
.coc .voz{position:absolute;left:12px;top:calc(env(safe-area-inset-top) + 72px);width:min(62vw,290px);transform:translateX(-112%);transition:transform .35s cubic-bezier(.3,1.3,.5,1);pointer-events:none;background:#fffdf6;color:#2a1a12;border-radius:4px 18px 18px 18px;padding:8px 15px 10px;box-shadow:0 6px 18px #0005;z-index:2}
.coc .voz.v{transform:none}
.coc .voz small{display:block;font-size:13px;color:#a3121d;letter-spacing:.03em}
.coc .voz b{display:block;font-size:22px;line-height:1.12}
.coc .voz em{display:block;font-size:17px;color:#b0412c;min-height:20px}
.coc .asoma{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 74px);width:88px;height:88px!important;min-height:0;padding:0!important;border-radius:50%;border:3px solid #ffe08a;background:#7a1220;color:#fff;font-size:17px!important;line-height:1.05!important;font-weight:700;box-shadow:0 5px 16px #0007!important;opacity:0;transform:scale(.5);pointer-events:none;transition:transform .35s cubic-bezier(.3,1.7,.5,1),opacity .2s;z-index:3}
.coc .asoma.v{opacity:1;transform:none;pointer-events:auto}
.coc .asoma.ya{animation:co-late .32s infinite alternate}
.coc .guia{position:absolute;left:50%;top:47%;width:max-content;max-width:90vw;transform:translate(-50%,-50%);padding:8px 19px 10px;border-radius:16px;background:#170d08e6;font-size:22px;line-height:1.2;text-align:center;pointer-events:none;transition:opacity .3s;z-index:2}
.coc .guia:empty,.coc:has(.aviso.v) .guia{opacity:0}
.coc .lista{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 14px);display:flex;justify-content:center;gap:10px;pointer-events:none}
.coc .lista span{position:relative;width:66px;height:66px;border-radius:50%;background:#fffdf6e8;box-shadow:0 3px 9px #0005;display:grid;place-items:center;filter:grayscale(1);opacity:.62;transition:filter .5s,opacity .5s,transform .3s}
.coc .lista span img{width:94px;margin:-14px;translate:0 -20%}
.coc .lista span.ahora{filter:none;opacity:1;transform:scale(1.14);box-shadow:0 0 0 3px #e3b04b,0 3px 9px #0005}
.coc .lista span.ya{filter:none;opacity:1}
.coc .lista span.ya::after{content:"✓";position:absolute;right:-5px;top:-5px;width:25px;height:25px;border-radius:50%;background:#3f8f2f;border:2px solid #fff;font:700 15px/22px system-ui;text-align:center}
.coc .aviso{position:absolute;left:10px;right:10px;top:25%;display:flex;align-items:center;gap:4px;transform:translateX(-112%);transition:transform .4s cubic-bezier(.3,1.3,.5,1);pointer-events:none;z-index:4}
.coc .aviso.v{transform:none}
.coc .aviso img{width:112px;flex:none;filter:drop-shadow(0 6px 10px #0009)}
.coc .aviso span{background:#fffdf6;color:#2a1a12;border-radius:18px;padding:11px 15px;font-size:20px;line-height:1.22;box-shadow:0 8px 24px #0007}
.coc .mano{position:absolute;left:0;top:0;width:58px;height:58px;margin:-8px 0 0 -20px;pointer-events:none;filter:drop-shadow(0 3px 5px #0009);opacity:0;z-index:4}
.coc .visita{position:absolute;right:-34px;bottom:-10px;width:min(84vw,370px);z-index:5;pointer-events:none;transform:translate(100%,20%) rotate(12deg);transition:transform .5s cubic-bezier(.3,1.3,.5,1)}
.coc .visita.v{transform:rotate(-7deg)}
.coc .visita img{width:100%;filter:drop-shadow(0 12px 22px #0008)}
.coc .dichov{position:absolute;left:50%;bottom:46%;width:min(84vw,380px);transform:translateX(-50%);background:#fffdf6;color:#2a1a12;border-radius:20px;padding:13px 18px;font-size:23px;line-height:1.2;text-align:center;z-index:5;box-shadow:0 8px 24px #0007;pointer-events:none}
.coc .timbre{position:absolute;inset:0;background:#0005;z-index:1;opacity:0;pointer-events:none;transition:opacity .4s}
@keyframes co-late{to{transform:scale(1.09)}}
@media(max-height:700px){.coc .guia{font-size:18px}.coc .voz b{font-size:18px}.coc .lista span{width:52px;height:52px}.coc .lista span img{width:74px}.coc .aviso span{font-size:17px}.coc .aviso img{width:86px}.coc .asoma{width:72px;height:72px!important;font-size:15px!important}}
@media(prefers-reduced-motion:reduce){.coc .rubor .cara,.coc .asoma{animation:none!important}}`;
  const CARA = '<span class="cara"><img src="cena/cara.webp" alt=""><img class="roja" src="cena/cara-roja.webp" alt=""></span>';
  const MANO = '<svg viewBox="0 0 48 48"><path d="M17 5c2.600 0 4 1.900 4 4.500V22l1-.2c2-.5 3.700.3 4.300 1.900 2-.8 4 0 4.600 1.700 2.300-.6 4.600.8 4.800 3.300.3 4.400.2 7-1.200 10.300L32 45H18.500L8.700 32.800c-1.500-2-1.200-4.200.4-5.400 1.500-1.100 3.200-.7 4.500.7V9.500C13.600 7 14.700 5 17 5z" fill="#fff8e6" stroke="#3a2412" stroke-width="2" stroke-linejoin="round"/></svg>';
  const cargarImg = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = mal; i.src = u; });
  const guion = u => new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s); });
  const TAREAS = ['pollo', 'tomate', 'queso', 'guacamole', 'tortillas'];

  window.PASOS_EXTRA.cocina = async (p, sub, H) => {
    const {S} = H, esp = S.espera, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.getElementById('css-cocina')) { const s = document.createElement('style'); s.id = 'css-cocina'; s.textContent = CSS; document.head.appendChild(s); }
    if (sub.k == null) { await H.intro('senala', p.dice); sub.k = 0; S.guardar(); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'coc'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const I = {}, faltan = ['co-fondo', ...['peq', 'gra'].flatMap(n => ['c0', 'c1', 'h0', 'h1'].map(v => `co-${n}-${v}`)), 'co-tomate', 'co-rallador', 'co-bloque', 'co-rallado0', 'co-rallado1', 'co-rallado2', 'co-agua0', 'co-agua1', 'co-hueso', 'co-guaca0', 'co-guaca1', 'co-guaca2', 'co-tenedor', 'co-plancha', 'co-tor0', 'co-tor1', 'co-tor2', 'tomate0', 'queso0', 'guacamole0'];
    while (true) {
      const r = await Promise.all([...faltan.filter(n => !I[n]).map(n => cargarImg(B + n + '.webp').then(i => { I[n] = i; return true; }, () => false)), window.PASOS_EXTRA.capote ? true : guion('capote.js')]); if (r.every(Boolean)) break;
      H.html(H.cabecera() + '<p>No he podido abrir la cocina. Mira si tienes conexión.</p>'); caja.style.display = 'none'; await H.boton('Volver a intentarlo'); caja.style.display = '';
    }
    I['co-fondo'].className = 'fondo'; caja.appendChild(I['co-fondo']);
    const cv = pon('', '', caja, 'canvas'), g = cv.getContext('2d'), rub = pon('rubor', CARA + '<div><small>Vergüenza de tu nen</small><b><i></i></b></div>'), barra = rub.querySelector('i'), voz = pon('voz'), aso = pon('asoma', p.mirar, caja, 'button'), guia = pon('guia'), aviso = pon('aviso', '<img src="bimbo/bimbo-sorpresa.png" alt="Bimbo"><span></span>'), mano = pon('mano', MANO);
    const lista = pon('lista', ['tomate0', 'queso0', 'guacamole0', 'co-tor1'].map(n => `<span><img src="${B + n}.webp" alt="" style="${n[0] === 'c' ? 'width:86%;margin:0;translate:none' : ''}"></span>`).join('')), di = t => { if (guia.innerHTML !== (t || '')) guia.innerHTML = t || ''; };
    let W = 1, A = 1, D = 1; const mide = () => { W = caja.clientWidth; A = caja.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = A * D; }; mide(); addEventListener('resize', mide);
    const px = (x, y, z = 0) => [W / 2 + x / ALM * A, (.5 - (y * C25 + z * S25) / ALM) * A], me = e => [(e.clientX - W / 2) / A * ALM, (.5 - e.clientY / A) * ALM / C25], K = () => A / ALM;

    // ---------- Sonidos ----------
    let ac = null, chis = null; const audio = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const ruido = (dur, tipo, f, q, vol, cuando = 0) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); const s = a.createBufferSource(), l = a.createBiquadFilter(), v = a.createGain(); s.buffer = b; l.type = tipo; l.frequency.value = f; l.Q.value = q; v.gain.value = vol; s.connect(l).connect(v).connect(a.destination); s.start(t); };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), v = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const chispea = v => { const a = v ? audio() : ac; if (!a) return; if (!chis && v) { const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); let z = 0; for (let i = 0; i < d.length; i++) { z = z * .5 + (Math.random() * 2 - 1) * .25; d[i] = z * .5 + (Math.random() < .004 ? (Math.random() - .5) * 1.8 : 0); } const s = a.createBufferSource(), l = a.createBiquadFilter(); s.buffer = b; s.loop = true; l.type = 'highpass'; l.frequency.value = 1900; chis = a.createGain(); chis.gain.value = 0; chis.s = s; s.connect(l).connect(chis).connect(a.destination); s.start(); } if (chis) chis.gain.setTargetAtTime(S.sonidoOn() ? v : 0, a.currentTime, .3); };
    const son = {
      corta: () => { ruido(.05, 'highpass', 2600, 1, .5); ruido(.07, 'bandpass', 420, 1.2, .8, .03); }, ralla: () => ruido(.10, 'bandpass', 2900, 1.3, .32), chof: () => { ruido(.13, 'lowpass', 620, 1, .55); nota('sine', 170, 80, .12, .15); }, hueso: () => { nota('sine', 240, 620, .12, .3); ruido(.05, 'bandpass', 1200, 1, .4, .05); }, clon: () => nota('triangle', 950, 700, .12, .15),
      echa: () => { ruido(.9, 'highpass', 2400, .6, .6); }, remueve: () => ruido(.16, 'bandpass', 1500, .8, .35), quema: () => { ruido(1.1, 'lowpass', 900, .7, .6); nota('sawtooth', 190, 90, .4, .12); }, vuelta: () => { ruido(.12, 'bandpass', 800, .7, .4); ruido(.25, 'highpass', 2800, .7, .25, .12); }, mal: () => nota('triangle', 240, 170, .18, .16), bien: () => [659, 784, 1047].forEach((f, i) => nota('triangle', f, f, .2, .12, i * .08)),
      pregunta: () => { const a = audio(); if (!a) return; [330, 392, 350, 410, 360].forEach((f, i) => nota('triangle', f, f * .96, .09, .05, i * .1)); nota('triangle', 380, 600, .2, .06, .52); }, guau: () => { nota('sawtooth', 340, 150, .11, .16); nota('sawtooth', 360, 140, .13, .18, .17); }, pasos: () => [0, .17, .34, .51].forEach(c => ruido(.08, 'lowpass', 380, .8, .8, c)), alarma: () => nota('sine', 1250, 1240, .1, .07), nam: () => { for (let i = 0; i < 5; i++) ruido(.06, 'bandpass', 900 + Math.random() * 1500, 1.3, .5, i * .12); }
    };
    let nAv = 0; const avisa = async (t, ms = 3600) => { const u = ++nAv; aviso.querySelector('span').innerHTML = t; aviso.classList.add('v'); son.guau(); if (navigator.vibrate) navigator.vibrate(50); await esp(ms); if (u === nAv) aviso.classList.remove('v'); };

    // ---------- Dibujo ----------
    const im = (n, x, y, r, o = {}) => { const i = I[n]; if (!i) return; const c = px(x, y, o.z || 0), w = 2 * r * K() * (o.k || 1), h = w * i.height / i.width; g.save(); g.globalAlpha = o.a == null ? 1 : o.a; g.translate(c[0], c[1]); if (o.g) g.rotate(o.g); if (o.sx) g.scale(o.sx, 1); if (o.sy) g.scale(1, o.sy); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); };
    const humo = [], trozos = []; const echaHumo = (x, y, n, osc) => { for (let i = 0; i < n; i++) humo.push({x: x + (Math.random() - .5) * .10, y: y + (Math.random() - .5) * .06, r: .018 + Math.random() * .02, v: 1, osc, dx: (Math.random() - .5) * .03}); };
    const E = {quieta: true, rub: sub.k ? .15 : 0, tarea: null, dedo: null, tq: 3, nq: 0, parada: 0, sart: {}};
    for (const n in SART) E.sart[n] = {h: 0, hecho: sub.k > 1 ? (sub.k - 1) / 4 : 0, puesta: sub.k > 0, alt: 0, mueve: 0, tuesta: 0};
    const pintaSartenes = t => {
      for (const n in SART) {
        const s = SART[n], q = E.sart[n]; if (!q.puesta) continue; const tem = q.h > .72 && !calma ? Math.sin(t * 47) * .0016 * (q.h - .6) * 4 : 0, x = s.x + tem + q.mueve * .010 * Math.sin(t * 31), y = s.y + q.mueve * .006 * Math.cos(t * 27);
        im(`co-${n}-c${q.alt}`, x, y, s.r * 1.05, {z: .02}); im(`co-${n}-h${q.alt}`, x, y, s.r * 1.05, {z: .02, a: Math.min(1, q.hecho * 1.05)}); if (q.tuesta > .02) { const c = px(s.x, s.y, .02); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(.6, q.tuesta); g.fillStyle = '#6b4022'; g.beginPath(); g.ellipse(c[0], c[1], s.r * .74 * K(), s.r * .70 * K(), 0, 0, 7); g.fill(); g.restore(); }
        const c = px(s.x, s.y, .04), R = s.r * 1.10 * K(), h = Math.min(1, q.h), col = h < .5 ? '#7ec850' : h < .72 ? '#f0b429' : '#e8321c'; g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = '#0006'; g.beginPath(); g.ellipse(c[0], c[1], R, R * .92, 0, 0, 7); g.stroke(); g.strokeStyle = col; g.lineWidth = h > .72 ? 9 + 2.5 * Math.sin(t * 14) : 7; g.beginPath(); g.ellipse(c[0], c[1], R, R * .92, 0, -Math.PI / 2, -Math.PI / 2 + 6.283 * h); g.stroke();
      }
    };
    const pintaHumo = dt => { for (const h of [...humo]) { h.v -= dt * .55; h.y += dt * .10; h.x += h.dx * dt; h.r += dt * .035; if (h.v <= 0) { humo.splice(humo.indexOf(h), 1); continue; } const c = px(h.x, h.y, .1), r = h.r * K(), gr = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], r), k = h.osc ? '40,34,32' : '235,235,232'; gr.addColorStop(0, `rgba(${k},${.5 * h.v})`); gr.addColorStop(1, `rgba(${k},0)`); g.fillStyle = gr; g.fillRect(c[0] - r, c[1] - r, 2 * r, 2 * r); } for (const q of [...trozos]) { q.t += dt; q.vy -= 1.6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.g += q.vg * dt; if (q.t > (q.dura || .7)) { trozos.splice(trozos.indexOf(q), 1); continue; } if (q.im) im(q.im, q.x, q.y, q.r, {g: q.g}); else { const c = px(q.x, q.y); g.save(); g.translate(...c); g.rotate(q.g); g.fillStyle = q.c; g.fillRect(-q.w / 2, -1.4, q.w, 2.8); g.restore(); } } };

    // ---------- Las tareas: cada una con {pinta, baja, mueve, sube, pista, roba, dentro} ----------
    const EN = (m, x, y, r) => Math.hypot(m[0] - x, m[1] - y) < r;
    const tarea = {
      pollo: ok => { // cada pollo a su sartén
        const F = {gra: {x: -.118, y: -.245, r: .115}, peq: {x: .135, y: -.245, r: .092}}; let c = null; const T = {n: 0};
        return {txt: p.avisos.pollo, pista: () => { const n = E.sart.gra.puesta ? 'peq' : 'gra', f = F[n]; return [[f.x, f.y], [SART[n].x, SART[n].y]]; },
          pinta: () => { for (const n in F) { const f = F[n]; if (E.sart[n].puesta) continue; const q = c && c.n === n ? c : f; im(`co-${n}-c0`, q.x, q.y, f.r * 1.15, {z: .03, k: c && c.n === n ? 1.08 : 1}); } },
          baja: m => { for (const n in F) if (!E.sart[n].puesta && EN(m, F[n].x, F[n].y, F[n].r)) { c = {n, x: m[0], y: m[1]}; son.clon(); return true; } }, mueve: m => { if (c) { c.x = m[0]; c.y = m[1]; } },
          sube: () => { if (!c) return; const q = c; c = null; const d = Object.keys(SART).find(n => EN([q.x, q.y], SART[n].x, SART[n].y, SART[n].r * 1.15)); if (!d) return; if (d !== q.n) { son.mal(); avisa(p.avisos[q.n === 'gra' ? 'mezclaEnPeq' : 'pequeEnGra']); return; } E.sart[d].puesta = true; son.echa(); echaHumo(SART[d].x, SART[d].y, 10); S.rafaga(...px(SART[d].x, SART[d].y), 14, 3); if (++T.n === 2) setTimeout(ok, 700); }, auto: () => { for (const n in F) E.sart[n].puesta = true; ok(); }};
      },
      tomate: ok => { // se corta por donde pasa el dedo
        const R = .098, META = 14; let falla = 0, ps = [], traza = null, ronda = 0, sale = 0, hecho = false, entra = 0;
        const nuevo = () => { const P = []; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; P.push([Math.cos(a) * R, Math.sin(a) * R]); } ps = [{P, x: 0, y: 0, tx: 0, ty: 0}]; sale = 0; entra = 0; hecho = false; falla = 0; };
        const area = P => { let s = 0; P.forEach((a, i) => { const b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(s / 2); }, cen = P => { let x = 0, y = 0; P.forEach(q => { x += q[0]; y += q[1]; }); return [x / P.length, y / P.length]; };
        const corta = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < .045 || hecho) return; const nx = -dy / l, ny = dx / l; let n = 0; const out = [], toca = Math.abs(a[0] * nx + a[1] * ny) < R * .95;
          for (const q of ps) { const d = q.P.map(v => (v[0] + q.x - a[0]) * nx + (v[1] + q.y - a[1]) * ny), u = q.P.map(v => ((v[0] + q.x - a[0]) * dx + (v[1] + q.y - a[1]) * dy) / l), A1 = [], A2 = [], cr = []; q.P.forEach((v, i) => { const j = (i + 1) % q.P.length, w = q.P[j]; (d[i] >= 0 ? A1 : A2).push(v); if (d[i] >= 0 !== d[j] >= 0) { const k = d[i] / (d[i] - d[j]), c = [v[0] + (w[0] - v[0]) * k, v[1] + (w[1] - v[1]) * k]; A1.push(c); A2.push(c); cr.push(u[i] + (u[j] - u[i]) * k); } });
            const med = cr.length === 2 ? (cr[0] + cr[1]) / 2 : -9; if (cr.length !== 2 || med < -.012 || med > l + .012 || area(A1) < .00022 || area(A2) < .00022) { out.push(q); continue; } n++; const s = .0042; out.push({P: A1, x: q.x, y: q.y, tx: q.tx + nx * s, ty: q.ty + ny * s}, {P: A2, x: q.x, y: q.y, tx: q.tx - nx * s, ty: q.ty - ny * s}); }
          if (!n && toca) falla++; if (n || (falla > 2 && ps.length > 8)) { ps = out; son.corta(); if (navigator.vibrate) navigator.vibrate(14); for (let i = 0; i < 5; i++) trozos.push({x: (a[0] + b[0]) / 2 + (Math.random() - .5) * .08 + TB[0], y: (a[1] + b[1]) / 2 + (Math.random() - .5) * .08 + TB[1], vx: (Math.random() - .5) * .3, vy: .2 + Math.random() * .2, g: 0, vg: 6, t: 0, w: 5, c: '#d6402a', dura: .4}); E.txt = null; if (ps.length >= META || falla > 2 && ps.length > 8) { hecho = true; setTimeout(async () => { son.bien(); await anima(420, k => { sale = k; }); if (++ronda < 2) nuevo(); else ok(); }, 420); } } };
        nuevo(); return {txt: p.tareas.tomate, cuenta: () => ps.length > 1 && !hecho ? Math.min(ps.length, META) + ' de ' + META + ' trozos' : null, pista: () => ps.length < 4 ? [[-.03, -.13], [-.03, -.36]] : [[-.12, -.21], [.12, -.21]],
          pinta: (t, dt) => { entra = Math.min(1, entra + dt * 4); const i = I['co-tomate'], k = K(), x0 = TB[0] + sale * .5, y0 = TB[1] + (1 - entra) * -.3, esc = R * 2 * k * 1.0; for (const pass of [0, 1]) for (const q of ps) { q.x += (q.tx - q.x) * .25; q.y += (q.ty - q.y) * .25; const o = px(x0 + q.x, y0 + q.y, .022 + (pass ? .016 : 0)); g.save(); g.globalAlpha = 1 - sale * .9; g.beginPath(); q.P.forEach((v, j) => { const X = o[0] + v[0] * k, Y = o[1] - v[1] * k * C25; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); if (!pass) { g.shadowColor = '#0007'; g.shadowBlur = 9; g.shadowOffsetY = 5 * D; g.fillStyle = '#a32313'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 6; g.strokeStyle = '#b52c18'; g.lineJoin = 'round'; g.stroke(); } else { g.clip(); g.drawImage(i, o[0] - esc / 2, o[1] - esc / 2 * C25, esc, esc * C25); g.lineWidth = 1.6; g.strokeStyle = '#ffd9c050'; g.stroke(); } g.restore(); }
            if (traza && traza.length > 1) { g.save(); g.lineCap = 'round'; g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 10; for (let j = 1; j < traza.length; j++) { g.globalAlpha = j / traza.length * .8; g.lineWidth = 1 + 4 * j / traza.length; g.beginPath(); g.moveTo(...px(...traza[j - 1], .04)); g.lineTo(...px(...traza[j], .04)); g.stroke(); } g.restore(); } },
          baja: m => { traza = [m]; return m[1] < -.02; }, mueve: m => { traza && traza.push(m); }, sube: () => { if (traza && traza.length > 1) corta([traza[0][0] - TB[0], traza[0][1] - TB[1]], [traza[traza.length - 1][0] - TB[0], traza[traza.length - 1][1] - TB[1]]); traza = null; },
          roba: () => { if (ps.length > 2 && !hecho) ps.splice(-2); return 'tomate0'; }, corta, auto: ok, piezas: () => ps.length};
      },
      queso: ok => { // arriba y abajo por el rallador
        const GX = -.075, META = 4.2; let y = .09, x = 0, c = null, pr = sub.pr || 0, ac3 = 0, fin = false, ult = 0;
        return {txt: p.tareas.queso, cuenta: () => pr > .1 ? Math.round(Math.min(1, pr / META) * 100) + ' %' : null, pista: () => { const k = Math.floor(performance.now() / 700) % 2; return [[GX, TB[1] + .10], [GX, TB[1] - .11]]; },
          pinta: () => { const f = Math.min(1, pr / META); if (f > .03) im('co-rallado' + (f < .33 ? 0 : f < .72 ? 1 : 2), .150, TB[1], .075 * [1.2, 1.25, 1.4][f < .33 ? 0 : f < .72 ? 1 : 2], {z: .03, a: Math.min(1, f * 8)}); im('co-rallador', GX, TB[1], .20, {z: .045}); if (!fin) im('co-bloque', GX + x, TB[1] + y, .09, {z: .07, sy: 1 - .5 * f, sx: 1 - .12 * f, a: 1}); },
          baja: m => { if (EN(m, GX, TB[1], .2)) { c = m; return true; } }, mueve: m => { if (!c || fin) return; const ny = Math.max(-.115, Math.min(.10, y + (m[1] - c[1]))), d = Math.abs(ny - y); x = Math.max(-.018, Math.min(.018, x + (m[0] - c[0]))); y = ny; c = m; pr += d; ac3 += d; if (ac3 > .045) { ac3 = 0; const t = performance.now(); if (t - ult > 70) { son.ralla(); ult = t; } for (let i = 0; i < 3; i++) trozos.push({x: GX + .06 + Math.random() * .03, y: TB[1] + y * .4, vx: .22 + Math.random() * .2, vy: .22 + Math.random() * .2, g: Math.random() * 6, vg: 7, t: 0, w: 13, c: ['#f4bd45', '#f6d27a', '#f0ad34'][i], dura: .38}); } if (pr >= META) { fin = true; son.bien(); setTimeout(ok, 600); } }, sube: () => { c = null; },
          roba: () => { pr = Math.max(0, pr - .7); return 'queso0'; }, mas: v => { pr += v; if (pr >= META && !fin) { fin = true; setTimeout(ok, 300); } }, auto: ok};
      },
      guacamole: ok => { // fuera los huesos y a machacar
        const L = [{x: -.125, h: 1}, {x: 0, h: 1}, {x: .125, h: 1}]; let c = null, fase = 0, pr = 0, ac3 = 0, entra = 0, f = [.09, -.04], fin = false; const META = 7;
        const saca = (q, d) => { q.h = 0; son.hueso(); trozos.push({im: 'co-hueso', r: .035, x: q.x, y: TB[1], vx: d[0] * 2.4, vy: Math.max(.5, d[1] * 2.4 + .5), g: 0, vg: 14, t: 0, dura: 1.1}); if (L.every(z => !z.h)) { E.txt = null; setTimeout(async () => { await anima(380, k => { entra = k; }); son.chof(); fase = 1; }, 380); } };
        return {txt: p.tareas.guacamole, get texto() { return fase ? p.tareas.machaca : p.tareas.guacamole; }, cuenta: () => fase && pr > .2 ? Math.round(Math.min(1, pr / META) * 100) + ' %' : null, pista: () => fase ? [[-.06, TB[1] + .04], [.06, TB[1] - .05]] : (q => [[q.x, TB[1] - .01], [q.x + .03, TB[1] + .16]])(L.find(q => q.h) || L[0]),
          pinta: t => { if (!fase) for (const q of L) im(q.h && !(c && c.q === q) ? 'co-agua1' : 'co-agua0', q.x * (1 - entra), TB[1], .075, {z: .02, k: 1.12 * (1 - entra * .5), a: 1 - entra * .6}); if (c && c.q) im('co-hueso', c.m[0], c.m[1], .035, {k: 1.15}); if (entra > 0) { const k = Math.min(1, pr / META), a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1), o = {z: .03, k: 1.12, a: fase ? 1 : entra}; im('co-guaca0', 0, TB[1], .15, o); if (a > 0) im('co-guaca1', 0, TB[1], .15, {...o, a}); if (b > 0) im('co-guaca2', 0, TB[1], .15, {...o, a: b}); if (fase) im('co-tenedor', f[0], TB[1] + f[1] + .062, .13, {z: .06, k: 1.5}); } },
          baja: m => { if (!fase) { const q = L.find(q => q.h && EN(m, q.x, TB[1], .068)); if (q) { c = {q, m, de: m}; return true; } return; } if (EN(m, 0, TB[1], .2)) { c = {m}; return true; } }, mueve: m => { if (!c) return; if (c.q) { c.m = m; return; } if (!fase || fin) return; const d = Math.hypot(m[0] - c.m[0], m[1] - c.m[1]), x = m[0], y = m[1] - TB[1], r = Math.hypot(x, y), k = r > .085 ? .085 / r : 1; f = [x * k, y * k]; c.m = m; if (r < .15) { pr += d; ac3 += d; if (ac3 > .09) { ac3 = 0; son.chof(); } if (pr >= META) { fin = true; son.bien(); setTimeout(ok, 700); } } },
          sube: () => { if (c && c.q) { const d = [c.m[0] - c.de[0], c.m[1] - c.de[1]]; if (Math.hypot(...d) > .05) saca(c.q, d.map(v => v * 1.4)); } c = null; }, roba: () => { pr = Math.max(0, pr - 1.2); return 'guacamole0'; }, saca: () => { const q = L.find(z => z.h); q && saca(q, [.1, .2]); }, mas: v => { if (!fase) return; pr += v; if (pr >= META && !fin) { fin = true; setTimeout(ok, 300); } }, fase: () => fase, auto: ok};
      },
      tortillas: ok => { // tocar cuando se hincha: primero una cara, luego la otra
        const META = 6, P = [[-.118, TB[1]], [.118, TB[1]]]; let hechas = 0, entra = 0, fin = false; const T = P.map((q, i) => ({x: q[0], y: q[1], t: -.35 * i - .1, cara: 0, g: i, gira: 0, sale: 0, entra: 0})), vel = [.17, .20];
        const nueva = q => Object.assign(q, {t: -.05, cara: 0, gira: 0, sale: 0, entra: 0, g: Math.random() * 6, quemada: false});
        const toca = q => { if (q.sale || q.gira || q.entra < 1 || fin) return; if (q.t < .52) { son.mal(); E.nota = [p.avisos.cruda, 1.4]; return; } if (q.t < 1) { son.vuelta(); if (navigator.vibrate) navigator.vibrate(15); if (!q.cara) { q.gira = .001; } else { q.sale = .001; hechas++; S.rafaga(...px(q.x, q.y), 14, 3); if (hechas >= META) { fin = true; son.bien(); setTimeout(ok, 800); } } } };
        return {txt: p.tareas.tortillas, cuenta: () => hechas ? hechas + ' de ' + META : null, pista: () => { const q = T.find(q => q.t > .52 && q.t < 1 && !q.gira && !q.sale); return q ? [[q.x, q.y], [q.x, q.y]] : null; },
          pinta: (t, dt) => { entra = Math.min(1, entra + dt * 3); im('co-plancha', 0, TB[1] - (1 - entra) * .5, .27, {z: .025}); if (entra < 1) return;
            for (const q of T) { q.entra = Math.min(1, q.entra + dt * 4); if (!E.quieta && !q.gira && !q.sale) q.t += dt * vel[q.cara] * (fin ? 0 : 1); if (q.gira) { q.gira += dt * 3; if (q.gira >= 1) { q.gira = 0; q.cara = 1; q.t = .12; q.g += 1; } } if (q.sale) { q.sale += dt * 2.4; if (q.sale >= 1 && !fin && hechas + T.filter(z => !z.sale).length < META + 1) nueva(q); }
              if (q.t >= 1 && !q.quemada) { q.quemada = true; son.quema(); echaHumo(q.x, q.y, 14, true); avisa(p.avisos.quemada, 2600); q.fuera = .001; } if (q.fuera) { q.fuera += dt * 1.1; if (q.fuera >= 1) { q.fuera = 0; nueva(q); } }
              if (q.sale >= 1) continue; const f = Math.max(0, Math.min(1, q.t)), lista = f > .52 && f < 1 && !q.gira, k = 1 + (lista ? .035 * Math.sin(t * 9) : 0), sx = q.gira ? Math.cos(q.gira * 3.1416) : 1, alto = q.gira ? Math.sin(q.gira * 3.1416) * .10 : 0, x = q.x, y = q.y + alto + q.sale * q.sale * .1 - (1 - q.entra) * .12, a = (1 - Math.max(0, q.sale * 1.4 - .4)) * q.entra * (q.fuera ? 1 - Math.max(0, q.fuera - .5) * 2 : 1), o = {z: .035, k: k * (1 + alto), g: q.g, a: Math.max(0, a)};
              g.save(); if (q.gira) { const c = px(x, y, .035); g.translate(c[0], 0); g.scale(Math.max(.06, Math.abs(sx)), 1); g.translate(-c[0], 0); } im('co-tor0', x, y, .10, o); const c1 = q.cara ? Math.max(.35, Math.min(1, f / .55)) : Math.min(1, f / .55); im('co-tor1', x, y, .10, {...o, a: o.a * (q.gira > .5 ? 1 : c1)}); if (f > .80) im('co-tor2', x, y, .10, {...o, a: o.a * Math.min(1, (f - .8) / .2)}); g.restore();
              if (lista && !q.sale) { const c = px(x, y, .035), r = .092 * K(); g.strokeStyle = f > .82 ? '#e8321c' : '#ffd257'; g.lineWidth = 6; g.shadowColor = g.strokeStyle; g.shadowBlur = 14; g.beginPath(); g.ellipse(c[0], c[1], r, r * .92, 0, -1.571, -1.571 + 6.283 * (1 - (f - .52) / .48)); g.stroke(); g.shadowBlur = 0; } } },
          baja: m => { const q = T.find(q => EN(m, q.x, q.y, .11)); if (q) { toca(q); return true; } }, mueve: () => {}, sube: () => {}, roba: () => { hechas = Math.max(0, hechas - 1); return 'co-tor1'; }, lista: () => T.findIndex(q => q.t > .56 && q.t < .95 && !q.gira && !q.sale && q.entra >= 1), toca: i => toca(T[i]), auto: ok};
      }
    };

    // ---------- Dedo ----------
    let dedo = null; // {id, sarten | tarea, m}
    cv.addEventListener('pointerdown', e => { audio(); if (dedo || E.quieta) return; const m = me(e); E.parada = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} for (const n in SART) if (E.sart[n].puesta && EN(m, SART[n].x, SART[n].y, SART[n].r * 1.12)) { dedo = {id: e.pointerId, sarten: n, m}; remueve(n, .05); return; } if (E.tarea && E.tarea.baja(m)) dedo = {id: e.pointerId, m}; });
    const remueve = (n, d) => { const q = E.sart[n]; q.h = Math.max(0, q.h - d * 2.6); q.mueve = Math.min(1, q.mueve + d * 5); q.ac = (q.ac || 0) + d; if (q.ac > .09) { q.ac = 0; q.alt = 1 - q.alt; son.remueve(); } };
    cv.addEventListener('pointermove', e => { if (!dedo || dedo.id !== e.pointerId || E.quieta) return; E.parada = 0; for (const z of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) { const m = me(z); if (dedo.sarten) { remueve(dedo.sarten, Math.min(.05, Math.hypot(m[0] - dedo.m[0], m[1] - dedo.m[1]))); E.removio = true; } else E.tarea && E.tarea.mueve(m); dedo.m = m; } });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, e => { if (!dedo || dedo.id !== e.pointerId) return; const d = dedo; dedo = null; if (!d.sarten && E.tarea) E.tarea.sube(); }));

    // ---------- Nany en el salón, y el nen que se pone rojo ----------
    const pregunta = () => { const q = p.preguntas[E.nq++ % p.preguntas.length]; voz.innerHTML = '<small>' + p.quien + ', desde el salón</small><b>' + q.q + '</b><em></em>'; voz.classList.add('v'); son.pregunta(); const yo = E.nq; setTimeout(() => { if (yo === E.nq) voz.querySelector('em').textContent = 'Él: «' + q.r + '»'; }, 1500); setTimeout(() => { if (yo === E.nq) voz.classList.remove('v'); }, 4300); E.sube = .075; };
    aso.onclick = async () => { // asomarse: un rescate corto con el capote
      if (E.quieta || !aso.classList.contains('v')) return; E.quieta = true; E.fuera = true; dedo && E.tarea && !dedo.sarten && E.tarea.sube(); dedo = null; aso.classList.remove('v', 'ya'); voz.classList.remove('v'); chispea(0); S.SFX.paso(); E.nresc = (E.nresc || 0) + 1;
      const r = await window.PASOS_EXTRA.capote({...p.rescate, ola: Math.min(E.nresc, 3), desde: E.rub, primera: !sub.torero}, {}, H); sub.torero = 1; S.guardar(); E.rub = Math.min(.45, Math.max(.04, .08 + r.fallos * .09)); E.tq = 5; E.quieta = false; E.fuera = false; chispea(.05); if (r.fallos === 0) { E.nota = [p.avisos.salvado, 2.2]; }
    };
    const visita = async () => { // la barra llena: se esconde en la cocina y pica algo
      E.quieta = true; di(''); if (dedo && !dedo.sarten && E.tarea) E.tarea.sube(); dedo = null; aso.classList.remove('v', 'ya'); voz.classList.remove('v'); son.pasos(); const v = pon('visita', '<img src="cena/nen-rojo.webp" alt="">'); void v.offsetWidth; v.classList.add('v'); const q = p.visita[(E.nv = (E.nv || 0) + 1) - 1 < p.visita.length ? E.nv - 1 : p.visita.length - 1], d = pon('dichov', q[0]); await esp(2300); if (E.tarea && E.tarea.roba) E.tarea.roba(); son.nam(); d.innerHTML = q[1]; v.animate([{translate: '0 0'}, {translate: '0 -8px'}, {translate: '0 0'}], {duration: 260, iterations: 4}); await esp(2600); v.classList.remove('v'); d.remove(); E.rub = .3; E.tq = 4; await esp(450); v.remove(); E.quieta = false;
    };

    // ---------- Reloj ----------
    let vivo = true, t0 = performance.now(); const anima = (ms, f) => new Promise(ok => { const i = performance.now(), h = () => { const k = Math.min(1, (performance.now() - i) / ms); f(k); k < 1 && vivo ? requestAnimationFrame(h) : ok(); }; h(); });
    const cuadro = t => {
      if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, Math.max(0, (t - t0) / 1000)), s = t / 1000; t0 = t; if (E.fuera) return; E.parada += dt;
      if (!E.quieta) {
        const pri = TAREAS.indexOf(E.nombre); let peor = 0;
        for (const n in SART) { const q = E.sart[n]; q.mueve = Math.max(0, q.mueve - dt * 3); q.tuesta = Math.max(0, q.tuesta - dt * .05); if (!q.puesta || pri < 1) continue; if (!(dedo && dedo.sarten === n)) q.h += dt / SART[n].seg * (.9 + .07 * pri); q.hecho = Math.min(1, q.hecho + dt * .012); peor = Math.max(peor, q.h); if (q.h > .72 && Math.random() < dt * 14) echaHumo(SART[n].x, SART[n].y, 1); if (q.h > .72 && !q.av) { q.av = 1; son.alarma(); setTimeout(son.alarma, 160); } if (q.h < .6) q.av = 0; if (q.h >= 1) { q.h = .25; q.tuesta = .55; son.quema(); echaHumo(SART[n].x, SART[n].y, 22, true); avisa(p.avisos.quema[(E.nqm = (E.nqm || 0) + 1) % p.avisos.quema.length]); } }
        if (pri >= 1) { E.tq -= dt; if (E.tq <= 0) { E.tq = 8.2; pregunta(); } const a = Math.min(E.sube || 0, dt * .06); E.sube = (E.sube || 0) - a; E.rub += a + dt * .0062; if (E.rub >= 1) visita(); }
        aso.classList.toggle('v', pri >= 1 && E.rub > .42); aso.classList.toggle('ya', E.rub > .7);
        if (E.nota) { di(E.nota[0]); if ((E.nota[1] -= dt) <= 0) E.nota = null; } else if (E.tarea) { const c = E.tarea.cuenta && E.tarea.cuenta(); const rm = peor > .72 && (!E.removio || peor > .85); di(rm ? p.avisos.remueve : E.rub > .72 && !sub.torero ? p.avisos.asomate : c && E.parada < 6 ? c : E.tarea.texto || E.tarea.txt); }
      }
      const r = Math.min(1, E.rub); barra.style.transform = `scaleX(${r})`; rub.querySelector('.roja').style.opacity = r; rub.classList.toggle('alto', r > .7);
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, A); pintaSartenes(s); if (E.tarea) E.tarea.pinta(s, dt); pintaHumo(dt);
      // La mano: qué hacer si se queda parada, o remover la primera vez que una sartén se calienta
      let gm = null; if (!E.quieta && !dedo && !aviso.classList.contains('v')) { const cal = Object.keys(SART).find(n => E.sart[n].h > .72); if (cal && !E.removio) gm = [[SART[cal].x - .05, SART[cal].y + .03], [SART[cal].x + .05, SART[cal].y - .03]]; else if (E.tarea && E.parada > (E.nueva ? .8 : 5)) gm = E.tarea.pista(); }
      if (gm) { const k = (s % 1.5) / 1.15, q = Math.min(1, k), e = q * q * (3 - 2 * q), a = px(...gm[0], .03), b = px(...gm[1], .03); mano.style.transform = `translate(${a[0] + (b[0] - a[0]) * e}px,${a[1] + (b[1] - a[1]) * e}px)`; mano.style.opacity = k < 1.05 ? Math.min(1, k * 6) : 0; } else mano.style.opacity = 0;
    };
    requestAnimationFrame(cuadro);
    window.COCINA = {E, sub, SART, remueve, asoma: () => { aso.onclick(); }, boton: aso};

    void caja.offsetWidth; caja.classList.add('v'); await esp(700);
    while (sub.k < TAREAS.length) {
      const n = TAREAS[sub.k]; E.nombre = n; [...lista.children].forEach((e, i) => { e.className = i < sub.k - 1 ? 'ya' : i === sub.k - 1 ? 'ahora' : ''; }); E.nueva = true; E.parada = 0; if (sub.k === 1) { chispea(.05); if (E.tq > 2) E.tq = 2.5; } else if (sub.k) chispea(.05);
      await new Promise(ok => { let ya = false; E.tarea = tarea[n](() => { if (!ya) { ya = true; ok(); } }); E.quieta = false; });
      dedo = null; E.nueva = false; sub.k++; delete sub.pr; for (const q in E.sart) E.sart[q].hecho = Math.max(E.sart[q].hecho, (sub.k - 1) / 4); S.guardar(); if (sub.k > 1) { const e = lista.children[sub.k - 2]; e.className = 'ya'; S.rafaga(...S.centro(e), 22, 4); } E.tarea = null; while (E.fuera || E.quieta) await esp(100); await esp(250);
    }
    E.quieta = true; aso.classList.remove('v', 'ya'); voz.classList.remove('v'); chispea(0); son.bien(); S.rafaga(W / 2, A * .4, 80, 7); di(p.final); await esp(2800);
    vivo = false; removeEventListener('resize', mide); caja.classList.remove('v'); await esp(600); caja.remove(); if (chis) { try { chis.s.stop(); } catch (e) {} } if (ac) { const a = ac; setTimeout(() => a.close().catch(() => {}), 1200); } delete window.COCINA;
    await H.habla('celebra', p.alFinal);
  };
})();
