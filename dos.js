// Base de «Un día de 2021, a dos pantallas» (día 28): arriba, el día de Lucía; abajo, el de él a la misma hora. La usan ballet.js, clase.js y salida.js.
// Dos.crear(H, {corte}) -> {caja, arriba, abajo, di, bocadillo, hora, son, carga, guion, esp, anima, bucle, cubre, fin}. `corte` es la parte de pantalla que ocupa ella.
window.Dos = (() => {
  const CSS = `
.dos{position:fixed;inset:0;z-index:24;background:#120d10;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:"EB Garamond",Georgia,serif}
.dos.v{opacity:1}
.dos button{font:inherit;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}
.dos button::before,.dos button::after{display:none}
.dos .pan{position:absolute;left:0;right:0;overflow:hidden}
.dos .pan>canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.dos .raya{position:absolute;left:0;right:0;height:5px;margin-top:-2px;background:linear-gradient(90deg,#a8721f,#f7dc93 30%,#e3b04b 60%,#a8721f);box-shadow:0 0 14px #000a;z-index:4;pointer-events:none}
.dos .chapa{position:absolute;z-index:5;transition:opacity .2s;left:12px;padding:3px 13px 4px;border-radius:14px;background:#170d08e6;border:1px solid #e3b04b90;font-size:18px;line-height:1.3;pointer-events:none;white-space:nowrap}
.dos .chapa b{color:#ffe9a8;font-weight:700;font-variant-numeric:tabular-nums}
.dos .di{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 12px);transform:translateX(-50%);width:max-content;max-width:calc(100vw - 128px);padding:8px 18px 10px;border-radius:16px;background:#170d08d9;font-size:21px;line-height:1.22;text-align:center;pointer-events:none;transition:opacity .25s;z-index:5}
.dos .di:empty{opacity:0}
.dos .di b{display:block;font:700 27px/1.15 Cinzel,serif;color:#ffe9a8}
.dos .boca{position:absolute;max-width:62vw;padding:8px 16px 10px;border-radius:18px;background:#fffdf6;color:#2a1a12;font-size:20px;line-height:1.2;font-weight:500;box-shadow:0 6px 20px #0008;opacity:0;transform:scale(.7);transition:transform .3s cubic-bezier(.3,1.6,.5,1),opacity .2s;pointer-events:none;z-index:5}
.dos .boca.v{opacity:1;transform:none}
.dos .carton{position:absolute;inset:0;z-index:8;display:grid;place-content:center;gap:14px;text-align:center;background:#0c0709e0;opacity:0;transition:opacity .45s;pointer-events:none}
.dos .carton.v{opacity:1;pointer-events:auto}
.dos .carton b{font:700 44px/1.1 Cinzel,serif;color:#ffe9a8}
.dos .carton span{font-size:23px;line-height:1.3;max-width:80vw}
.dos .carton button{justify-self:center;padding:11px 26px;border:0;border-radius:24px;background:#fff8e6;color:#3a2412;font-weight:700;font-size:20px}
.dos .mano{position:absolute;left:0;top:0;width:58px;height:58px;margin:-8px 0 0 -20px;pointer-events:none;filter:drop-shadow(0 3px 5px #000a);opacity:0;z-index:6}
.dos.tiembla .bajo{animation:dos-t .09s linear 7}
@keyframes dos-t{0%{transform:translate(-5px,4px)}50%{transform:translate(5px,-5px)}}
@media(max-height:700px){.dos .di{font-size:18px}.dos .di b{font-size:22px}.dos .boca{font-size:17px}.dos .chapa{font-size:15px}}`;
  const MANO = '<svg viewBox="0 0 48 48"><path d="M17 5c2.600 0 4 1.900 4 4.500V22l1-.2c2-.5 3.700.3 4.300 1.900 2-.8 4 0 4.600 1.700 2.300-.6 4.600.8 4.800 3.300.3 4.400.2 7-1.200 10.300L32 45H18.500L8.700 32.800c-1.500-2-1.200-4.200.4-5.400 1.500-1.100 3.200-.7 4.500.7V9.500C13.600 7 14.700 5 17 5z" fill="#fff8e6" stroke="#3a2412" stroke-width="2" stroke-linejoin="round"/></svg>';
  let ac = null;
  // ---------- Sonido: todo hecho con código, salvo las pistas de música ----------
  const sonido = S => {
    const listo = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0, lado = 0) => { const a = listo(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), g = a.createGain(), p = a.createStereoPanner(); p.pan.value = lado; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(p).connect(a.destination); o.start(t); o.stop(t + dur + .02); };
    const ruido = (dur, tipo, f0, f1, q, vol, cuando = 0, trem = 0, ataque = .2) => { const a = listo(); if (!a) return; const t = a.currentTime + cuando, n = Math.ceil(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const s = i / a.sampleRate, k = i / n; d[i] = (Math.random() * 2 - 1) * Math.min(1, k / ataque) * Math.min(1, (1 - k) / .3) * (trem ? Math.pow(.5 + .5 * Math.sin(s * 2 * Math.PI * trem), 2) : 1); } const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; fl.type = tipo; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.linearRampToValueAtTime(f1, t + dur); g.gain.value = vol; s.connect(fl).connect(g).connect(a.destination); s.start(t); };
    const pistas = {}, trae = (n, u) => fetch(u).then(r => r.arrayBuffer()).then(b => { pistas[n] = {bruto: b}; }).catch(() => {}); let suena = null;
    const abre = async n => { const p = pistas[n], a = listo(); if (!p || !a) return null; if (!p.buf) p.buf = await new Promise((ok, mal) => a.decodeAudioData(p.bruto.slice(0), ok, mal)).catch(() => null); return p.buf; };
    // Música con reloj: `t()` son los segundos de música, aunque el sonido esté apagado.
    const M = {vol: .5, t0: 0, src: null,
      async pon(n, vol = .5, bucle = 0) { M.quita(.05); const b = await abre(n); M.vol = vol; M.t0 = performance.now() / 1000; if (!b || !ac) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (bucle) { s.loop = true; s.loopStart = .06; s.loopEnd = .06 + bucle; } g.gain.value = S.sonidoOn() ? vol : .0001; s.connect(g).connect(ac.destination); s.start(ac.currentTime + .05, .03); M.src = s; M.g = g; M.a0 = ac.currentTime + .05; suena = s; },
      t: () => M.src && ac && ac.state === 'running' ? Math.max(0, ac.currentTime - M.a0) : performance.now() / 1000 - M.t0,
      quita(seg = .8) { if (M.src) { const s = M.src, g = M.g; M.src = null; try { g.gain.setTargetAtTime(.0001, ac.currentTime, seg / 3); s.stop(ac.currentTime + seg); } catch (e) {} } },
      mira() { if (M.src) M.g.gain.setTargetAtTime(S.sonidoOn() ? M.vol : .0001, ac.currentTime, .15); }};
    return {listo, nota, ruido, trae, M,
      ronca: v => { ruido(1.05, 'lowpass', 260 + 200 * v, 620 + 500 * v, 5, .16 + .75 * v, 0, 27); ruido(1.1, 'bandpass', 900, 480, 2.2, .05 + .13 * v, 1.25, 0, .5); },
      bien: (k = 0) => { [0, 4, 7].forEach((s, i) => nota('sine', 1174.7 * 2 ** ((s + k) / 12), 1174.7 * 2 ** ((s + k) / 12), .7, .055, i * .07)); }, mal: () => nota('triangle', 330, 262, .3, .10),
      pum: () => { nota('sine', 130, 34, .5, .75); ruido(.35, 'lowpass', 900, 160, .7, .8, 0, 0, .01); }, pip: () => { for (let i = 0; i < 4; i++) nota('square', 1890, 1890, .07, .045, i * .12); }, vibra: () => { for (let i = 0; i < 2; i++) nota('sawtooth', 164, 160, .24, .07, i * .36); }, tecla: () => nota('square', 1500 + Math.random() * 500, 900, .025, .018)};
  };
  const espera = ms => new Promise(ok => setTimeout(ok, ms));
  const crear = (H, {corte = .66} = {}) => {
    const {S} = H; if (!document.getElementById('css-dos')) { const s = document.createElement('style'); s.id = 'css-dos'; s.textContent = CSS; document.head.appendChild(s); }
    H.html(H.cabecera()); const caja = document.createElement('div'); caja.className = 'dos'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const pa = pon('pan alto'), pb = pon('pan bajo'), raya = pon('raya'), ca = document.createElement('canvas'), cb = document.createElement('canvas'); pa.appendChild(ca); pb.appendChild(cb);
    const cha = pon('chapa', '', pa), chb = pon('chapa', '', pb), di = pon('di'), F = sonido(S), D = {S, caja, pa, pb, raya, F, pon, esp: espera, corte, vivo: true};
    chb.style.top = '10px'; cha.style.bottom = '10px';
    D.arriba = {c: ca, g: ca.getContext('2d'), w: 0, h: 0}; D.abajo = {c: cb, g: cb.getContext('2d'), w: 0, h: 0};
    D.mide = () => { const W = caja.clientWidth, A = caja.clientHeight, y = Math.round(A * D.corte), dpr = Math.min(3, devicePixelRatio || 1); pa.style.top = 0; pa.style.height = y + 'px'; pb.style.top = y + 'px'; pb.style.bottom = 0; raya.style.top = y + 'px'; raya.style.opacity = D.corte > .995 ? 0 : 1; for (const [p, h] of [[D.arriba, y], [D.abajo, A - y]]) if (p.w !== W || p.h !== h) { p.w = W; p.h = h; p.c.width = Math.round(W * dpr); p.c.height = Math.max(1, Math.round(h * dpr)); } D.dpr = dpr; };
    D.mide(); D.alMedir = () => D.mide(); addEventListener('resize', D.alMedir);
    // Imagen que llena el panel: devuelve la función que pasa de tanto por uno de la imagen a píxeles del panel
    D.cubre = (P, iw, ih, fx = .5, fy = .5) => { const e = Math.max(P.w / iw, P.h / ih), w = iw * e, h = ih * e, x = (P.w - w) * fx, y = (P.h - h) * fy; return {x, y, w, h, px: (a, b) => [x + a * w, y + b * h]}; };
    D.di = (t = '', titulo = '') => { const s = (titulo ? '<b>' + titulo + '</b>' : '') + t; if (di.innerHTML !== s) di.innerHTML = s; };
    D.hora = (h, ella = 'Lucía', el = 'Tu nen') => { const x = Math.floor(h / 60) + ':' + String(Math.floor(h % 60)).padStart(2, '0'); if (D._h === x + ella + el) return; D._h = x + ella + el; cha.innerHTML = ella + ' · <b>' + x + '</b>'; chb.innerHTML = el + ' · <b>' + x + '</b>'; };
    D.boca = donde => { const e = pon('boca', '', donde); let q = 0; return {e, di: (t, ms = 2600, x, y) => { clearTimeout(q); e.textContent = t; if (x != null) e.style.cssText = x; e.classList.add('v'); q = setTimeout(() => e.classList.remove('v'), ms); }, calla: () => { clearTimeout(q); e.classList.remove('v'); }}; };
    D.carga = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = mal; i.src = u; });
    D.guion = u => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); mal(); }; document.head.appendChild(s); });
    D.reintenta = async f => { while (true) { try { return await f(); } catch (e) { const a = pon('carton v', '<span>No he podido cargar esta parte. Mira si tienes conexión.</span><button type="button">Volver a intentarlo</button>'); caja.classList.add('v'); await new Promise(ok => { a.querySelector('button').onclick = ok; }); a.remove(); } } };
    D.carton = async (t, s, b) => { const c = pon('carton', '<b>' + t + '</b><span>' + s + '</span>' + (b ? '<button type="button">' + b + '</button>' : '')); void c.offsetWidth; c.classList.add('v'); await (b ? new Promise(ok => { c.querySelector('button').onclick = () => { F.listo(); ok(); }; }) : espera(2300)); c.classList.remove('v'); await espera(420); c.remove(); };
    D.mano = pon('mano', MANO);
    D.anima = (ms, f) => new Promise(ok => { const i = performance.now(), h = () => { const k = Math.min(1, (performance.now() - i) / ms); f(k); k < 1 && D.vivo ? requestAnimationFrame(h) : ok(); }; h(); });
    D.bucle = f => { let t0 = performance.now(), n = 0; const c = t => { if (!D.vivo) return; requestAnimationFrame(c); const dt = Math.min(.05, Math.max(0, (t - t0) / 1000)); t0 = t; if (!(n++ % 20)) F.M.mira(); for (const p of [D.arriba, D.abajo]) p.g.setTransform(D.dpr, 0, 0, D.dpr, 0, 0); f(dt, t / 1000); }; requestAnimationFrame(c); };
    D.tiembla = () => { caja.classList.remove('tiembla'); void caja.offsetWidth; caja.classList.add('tiembla'); };
    D.calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    D.fin = async () => { F.M.quita(1); caja.classList.remove('v'); await espera(620); D.vivo = false; removeEventListener('resize', D.alMedir); caja.remove(); S.musica(); };
    caja.addEventListener('pointerup', F.listo, true);
    return D;
  };
  return {crear};
})();
