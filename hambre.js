// «¿Todavía tienes hambre?» (día 27): todos han acabado menos él. Lucía le lanza por la mesa lo que queda; cada fuente se vacía y la barriga crece hasta que salta el botón del pantalón.
// Paso `hambre` del JSON: {t, dice, platos: [{n, dice, estorbos: [[x, y]]}], ultimo: 'ferrero', dudas: [], corto: [], final, alFinal}
//   x va de -.3 a .3 (metros desde el centro) e y de 0 (el borde de Lucía) a 1 (el de él). Cámara y profundidades: las mismas que en escenarios/hambre.py.
// No se puede perder: si una fuente se queda corta, se vuelve a empujar desde donde esté. Avance: sub.n (fuentes comidas).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'cena/', AN = .78, CY = -.60, CZ = .66, INC = 36 * Math.PI / 180, FV = 64 * Math.PI / 180, PROF = [-.05, .25, .55, .85], RAD = {pollo: .050, lechuga: .066, queso: .060, mezcla: .088, tomate: .060, yogur: .050, guacamole: .060, nacho: .082, ferrero: .083, vaso: .035};
  const CSS = `
.ham{position:fixed;inset:0;z-index:24;background:#2a1a10;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:"EB Garamond",Georgia,serif}
.ham.v{opacity:1}
.ham .cuadro{position:absolute;left:50%;top:0;height:100%;transform:translateX(-50%)}
.ham .cuadro>*{position:absolute}
.ham img{pointer-events:none;-webkit-user-drag:none}
.ham .pared{inset:0 -60%;background:linear-gradient(#b8a48c,#a08a72 31%,#e4dfd4 0)}
.ham .fondo,.ham .mesa{left:0;top:0;width:100%;height:100%}
.ham canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.ham .globo{position:absolute;left:auto;bottom:auto;white-space:normal;right:calc(50% + min(13vw,6vh));top:calc(env(safe-area-inset-top) + 26px);width:max-content;max-width:min(33vw,190px);transform:scale(.7);transform-origin:100% 60%;opacity:0;transition:transform .3s cubic-bezier(.3,1.6,.5,1),opacity .2s;pointer-events:none;background:#fffdf6;color:#2a1a12;border-radius:20px;padding:9px 13px 11px;text-align:center;font-size:21px;line-height:1.15;font-weight:600;box-shadow:0 8px 24px #0008;z-index:3}
.ham .globo.v{transform:none;opacity:1}
.ham .globo::after{content:"";position:absolute;right:-13px;left:auto;bottom:auto;top:calc(50% - 8px);transform:none;border:8px solid transparent;border-left-color:#fffdf6;border-right:0;border-left-width:14px}
.ham .guia{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 22px);width:max-content;max-width:88vw;transform:translateX(-50%);padding:9px 20px 11px;border-radius:16px;background:#170d08e0;font-size:22px;line-height:1.25;text-align:center;pointer-events:none;transition:opacity .3s;z-index:3}
.ham .guia:empty{opacity:0}
.ham .mano{position:absolute;left:0;top:0;width:58px;height:58px;margin:-8px 0 0 -20px;pointer-events:none;filter:drop-shadow(0 3px 5px #000a);opacity:0;z-index:4}
.ham .cristal{position:absolute;inset:0;pointer-events:none;z-index:5}
.ham .boton-loco{position:absolute;left:0;top:0;width:120px;height:120px;margin:-60px;z-index:6;pointer-events:none;filter:drop-shadow(0 8px 14px #0009)}
@media(max-height:700px){.ham .guia{font-size:19px}.ham .globo{font-size:20px}}`;
  const MANO = '<svg viewBox="0 0 48 48"><path d="M17 5c2.600 0 4 1.900 4 4.500V22l1-.2c2-.5 3.700.3 4.300 1.900 2-.8 4 0 4.600 1.700 2.300-.6 4.600.8 4.800 3.300.3 4.400.2 7-1.200 10.300L32 45H18.500L8.700 32.800c-1.500-2-1.200-4.200.4-5.400 1.500-1.100 3.200-.7 4.500.7V9.500C13.600 7 14.700 5 17 5z" fill="#fff8e6" stroke="#3a2412" stroke-width="2" stroke-linejoin="round"/></svg>';
  const BOTON = '<svg viewBox="0 0 120 120"><defs><radialGradient id="hb-g" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#c9a677"/><stop offset=".6" stop-color="#a47c4e"/><stop offset="1" stop-color="#6d4c2b"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="url(#hb-g)"/><circle cx="60" cy="60" r="42" fill="none" stroke="#8a6438" stroke-width="4"/><g fill="#4a3018"><circle cx="48" cy="48" r="6.500"/><circle cx="72" cy="48" r="6.500"/><circle cx="48" cy="72" r="6.500"/><circle cx="72" cy="72" r="6.500"/></g><path d="M48 48L72 72M72 48L48 72" stroke="#eadcbd" stroke-width="4" stroke-linecap="round"/><path d="M72 72q18 8 14 24" stroke="#eadcbd" stroke-width="3" fill="none"/></svg>';
  const cargarImg = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = mal; i.src = u; });
  // Punto de la mesa (metros) -> [x, y del cuadro, tamaño de un metro en altos de cuadro]
  const T2 = Math.tan(FV / 2), proy = (x, y, z = 0) => { const dy = y - CY, dz = z - CZ, f = dy * Math.cos(INC) - dz * Math.sin(INC), u = dy * Math.sin(INC) + dz * Math.cos(INC); return [.5 + x / f / T2 / 2 / AN, .5 - u / f / T2 / 2, 1 / f / T2 / 2]; };
  const suelo = (px, py) => { const a = (.5 - py) * 2 * T2, f = CZ / (Math.sin(INC) - a * Math.cos(INC)), y = CY + f * (Math.cos(INC) + a * Math.sin(INC)); return [(px - .5) * 2 * T2 * AN * f, y]; };

  window.PASOS_EXTRA.hambre = async (p, sub, H) => {
    const {S} = H, esp = S.espera, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, PL = p.platos;
    if (!document.getElementById('css-hambre')) { const s = document.createElement('style'); s.id = 'css-hambre'; s.textContent = CSS; document.head.appendChild(s); }
    if (sub.n == null) { await H.intro('piensa', p.dice); sub.n = 0; S.guardar(); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'ham'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const I = {}, nombres = [...new Set(PL.map(q => q.n))], faltan = [...(p.fondo ? [p.fondo] : []), 'hb-mesa', ...Array.from({length: 11}, (_, i) => 'nen-b' + i), 'hb-vaso-l1', 'hb-vaso-l2', ...nombres.flatMap(n => PROF.flatMap((_, k) => n === 'ferrero' ? ['hb-ferrero-l' + k] : [`hb-${n}-l${k}`, `hb-${n}-v${k}`]))];
    while (true) {
      const r = await Promise.all(faltan.filter(n => !I[n]).map(n => cargarImg(B + n + '.webp').then(i => { I[n] = i; return true; }, () => false))); if (r.every(Boolean)) break;
      H.html(H.cabecera() + '<p>No he podido traer las fuentes. Mira si tienes conexión.</p>'); caja.style.display = 'none'; await H.boton('Volver a intentarlo'); caja.style.display = '';
    }
    const Q = pon('cuadro'); pon('pared', '', Q); if (p.fondo) { I[p.fondo].className = 'fondo'; Q.appendChild(I[p.fondo]); } I['hb-mesa'].className = 'mesa'; Q.appendChild(I['hb-mesa']);
    const cv = pon('', '', caja, 'canvas'), g = cv.getContext('2d'), globo = pon('globo'), guia = pon('guia'), mano = pon('mano', MANO), di = t => { guia.innerHTML = t || ''; };
    let W = 1, A = 1, D = 1; const mide = () => { W = caja.clientWidth; A = caja.clientHeight; Q.style.width = A * AN + 'px'; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = A * D; }; mide(); addEventListener('resize', mide);
    const px = (x, y, z) => { const q = proy(x, y, z); return [W / 2 + (q[0] - .5) * AN * A, q[1] * A, q[2] * A]; }, dedoMesa = e => suelo((e.clientX - W / 2) / (AN * A) + .5, e.clientY / A);
    let gT = 0; const habla = (t, ms = 2300) => { globo.innerHTML = t; globo.classList.add('v'); clearTimeout(gT); gT = setTimeout(() => globo.classList.remove('v'), ms); };

    // ---------- Sonidos ----------
    let ac = null; const audio = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const ruido = (dur, tipo, f, q, vol, cuando = 0) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); const s = a.createBufferSource(), l = a.createBiquadFilter(), v = a.createGain(); s.buffer = b; l.type = tipo; l.frequency.value = f; l.Q.value = q; v.gain.value = vol; s.connect(l).connect(v).connect(a.destination); s.start(t); };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0) => { const a = audio(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), v = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const son = {
      desliza: v => ruido(.25 + v * .35, 'bandpass', 520, .7, Math.min(.5, .15 + v * .2)), clin: v => { nota('sine', 2100, 2080, .5, .12 * v); nota('sine', 3170, 3150, .35, .06 * v); ruido(.03, 'highpass', 3000, 1, .3 * v); },
      come: () => { for (let i = 0; i < 9; i++) ruido(.06, 'bandpass', 900 + Math.random() * 1700, 1.3, .55, i * .11 + Math.random() * .03); nota('sine', 170, 90, .22, .3, 1.1); }, infla: k => nota('sawtooth', 90 + 14 * k, 150 + 22 * k, .5, .06), boing: () => { nota('sine', 130, 330, .16, .35); nota('sine', 330, 170, .3, .25, .15); },
      tenso: () => [0, .16, .3, .42, .52, .6].forEach((c, i) => nota('sawtooth', 160 + i * 34, 170 + i * 38, .09, .05, c)), pop: () => { ruido(.09, 'highpass', 900, .8, 1); nota('sine', 900, 180, .12, .5); }, silba: () => nota('sine', 700, 2300, .55, .10, .05), cristal: () => { ruido(.3, 'highpass', 4200, .8, .8); [2600, 3400, 4300].forEach((f, i) => nota('sine', f, f * .97, .5, .1, i * .03)); }, sube: () => [523, 659, 784, 1047].forEach((f, i) => nota('triangle', f, f, .22, .12, i * .08)), corto: () => nota('triangle', 300, 200, .22, .14)
    };

    // ---------- Mesa y barriga ----------
    const total = PL.length, E = {barr: sub.n / total * 9, metaB: sub.n / total * 9, bote: 0, boteV: 0, f: null, vacias: [], estorbos: [], migas: [], temblor: 0, come: 0};
    const bordeB = () => .97 - .020 * E.metaB * (E.metaB > 3 ? 1 : .6); // hasta dónde llega la barriga sobre la mesa
    const zonaY = () => bordeB() - .13;
    const cosa = (n, est, x, y, k = 1, a = 1, giro = 0) => { let b = 0; PROF.forEach((v, i) => { if (Math.abs(v - y) < Math.abs(PROF[b] - y)) b = i; }); if (n === 'vaso') b = b < 2 ? 1 : 2; const im = I[`hb-${n}-${est}${b}`]; if (!im) return; const c = px(x, y, .02), w = .27 * c[2] * k; g.save(); g.globalAlpha = a; g.translate(c[0], c[1]); if (giro) g.rotate(giro); g.drawImage(im, -w / 2, -w / 2 * im.height / im.width, w, w * im.height / im.width); g.restore(); };
    const pintaBarriga = t => {
      const b = Math.max(0, Math.min(sub.fin ? 10 : 9, E.barr)), i = Math.floor(b), fr = sub.fin ? 0 : b - i, w = .2856 * A, h = .335 * A, y0 = .0229 * A, piv = .282 * A, /* la mesa le corta a .305 */ res = Math.sin(t * 2.1) * .003 + E.bote, tx = E.temblor ? (Math.random() - .5) * 5 * E.temblor : 0;
      const dib = (n, a) => { const im = I['nen-b' + n]; if (!im) return; g.save(); g.globalAlpha = a; g.translate(W / 2 + tx, y0 + piv); g.scale(1 + res, 1 - res * .5); g.drawImage(im, -w / 2 - .0005 * A, -piv, w, h); g.restore(); };
      dib(sub.fin ? 10 : i, 1); if (fr > .02 && i < 9) dib(i + 1, fr);
    };
    const pinta = t => {
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, A); pintaBarriga(t);
      if (E.f && !E.come && !sub.fin) { const c = px(0, zonaY()), r = .125 * c[2], k = .5 + .5 * Math.sin(t * 4); g.save(); g.translate(c[0], c[1]); g.scale(1, .5); g.strokeStyle = `rgba(255,224,138,${.55 + .4 * k})`; g.lineWidth = 5; g.shadowColor = '#ffcf6b'; g.shadowBlur = 18; g.beginPath(); g.arc(0, 0, r * (1 + .05 * k), 0, 7); g.stroke(); g.fillStyle = `rgba(255,214,110,${.10 + .08 * k})`; g.fill(); g.restore(); }
      const l = [...E.vacias.map(v => ({...v, est: 'v'})), ...E.estorbos.map(v => ({n: 'vaso', est: 'l', ...v}))]; if (E.f) l.push({...E.f, est: E.f.vacia ? 'v' : 'l'}); l.sort((a, b) => b.y - a.y).forEach(v => cosa(v.n, v.est, v.x, v.y, v.k || 1, v.a == null ? 1 : v.a, v.g || 0));
      for (const m of E.migas) { g.fillStyle = m.c; g.globalAlpha = Math.min(1, m.v * 2); g.beginPath(); g.arc(m.x, m.y, m.r, 0, 7); g.fill(); } g.globalAlpha = 1;
    };

    // ---------- Empujar ----------
    let dedo = null, listo = null, quieto = 0, tiros = 0;
    cv.addEventListener('pointerdown', e => { audio(); if (dedo || !E.f || !E.f.libre) return; const c = px(E.f.x, E.f.y), r = Math.max(48, RAD[E.f.n] * c[2] * 1.5); if (Math.hypot(e.clientX - c[0], (e.clientY - c[1]) * 1.2) > r) return; const m = dedoMesa(e); dedo = {id: e.pointerId, dx: E.f.x - m[0], dy: E.f.y - m[1], h: [[performance.now(), E.f.x, E.f.y]], y0: E.f.y}; E.f.vx = E.f.vy = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (!dedo || dedo.id !== e.pointerId) return; const m = dedoMesa(e); E.f.x = Math.max(-.24, Math.min(.24, m[0] + dedo.dx)); E.f.y = Math.max(-.12, Math.min(dedo.y0 + .22, m[1] + dedo.dy)); dedo.h.push([performance.now(), E.f.x, E.f.y]); while (dedo.h.length > 2 && dedo.h[dedo.h.length - 1][0] - dedo.h[0][0] > 90) dedo.h.shift(); quieto = 0; if (E.f.y >= dedo.y0 + .219) suelta(e); }); // la fuente se suelta sola: hay que lanzarla, no llevarla
    const suelta = e => { if (!dedo || dedo.id !== e.pointerId) return; const h = dedo.h, a = h[0], b = h[h.length - 1], dt = Math.max(.016, (b[0] - a[0]) / 1000); dedo = null; let vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt; if (vy < .12) { E.f.y = Math.max(E.f.y, -.05); return; } const m = Math.hypot(vx, vy), k = Math.min(1, 2.4 / m); E.f.vx = vx * k * .8; E.f.vy = vy * k; E.f.libre = false; E.f.va = true; tiros++; son.desliza(m * k); };
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, suelta));

    let vivo = true, t0 = performance.now();
    const cuadro = t => {
      if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.04, Math.max(0, (t - t0) / 1000)); t0 = t; quieto += dt; const f = E.f;
      E.barr += (E.metaB - E.barr) * Math.min(1, dt * 2.6); E.boteV += (-E.bote * 210 - E.boteV * 9) * dt; E.bote += E.boteV * dt;
      E.migas = E.migas.filter(m => { m.vy += 900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.v -= dt * 1.3; return m.v > 0; });
      if (f && f.va) {
        for (let n = 0; n < 4; n++) {
          const h = dt / 4, v = Math.hypot(f.vx, f.vy), roz = 1.55 * h; if (v > 0) { const k = Math.max(0, v - roz) / v; f.vx *= k; f.vy *= k; } f.x += f.vx * h; f.y += f.vy * h; const r = RAD[f.n];
          if (Math.abs(f.x) > .30 - r * .5) { f.x = Math.sign(f.x) * (.30 - r * .5); f.vx *= -.55; son.clin(.4); }
          for (const o of E.estorbos) { const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy), m = r + RAD.vaso; if (d < m && d > 0) { const nx = dx / d, ny = dy / d, vn = f.vx * nx + f.vy * ny; f.x = o.x + nx * m; f.y = o.y + ny * m; if (vn < 0) { f.vx -= 1.55 * vn * nx; f.vy -= 1.55 * vn * ny; o.t = 1; son.clin(Math.min(1, -vn)); } } }
          const tope = bordeB() - r * .75; if (f.y > tope && f.vy > 0) { f.y = tope; if (Math.abs(f.x) < .2) { son.boing(); E.boteV += Math.min(1.2, f.vy) * (.35 + .11 * E.metaB); f.vy *= -(.10 + .022 * E.metaB); } else { f.vy *= -.25; son.clin(.5); } }
        }
        if (Math.hypot(f.vx, f.vy) < .03) { f.va = false; const d = Math.hypot(f.x / 1.35, f.y - zonaY()); if (d < .155) listo && listo(); else { f.libre = true; quieto = 0; son.corto(); const cor = f.y < zonaY(); habla(cor ? p.corto[tiros % p.corto.length] : p.lado); if (f.y > .55) { f.vuelve = true; } di(cor ? 'Dale otro empujón.' : 'Acércasela un poco más.'); } }
      }
      for (const o of E.estorbos) { o.t = Math.max(0, (o.t || 0) - dt * 1.6); o.g = Math.sin(t / 26) * .09 * o.t; }
      if (f && f.libre && !dedo && quieto > (sub.n ? 3.5 : .9)) { const k = (t / 1000 % 1.7) / 1.1, s = Math.min(1, k), a = px(f.x, f.y), b = px(0, Math.min(.75, f.y + .5)); mano.style.transform = `translate(${a[0] + (b[0] - a[0]) * s * s}px,${a[1] + (b[1] - a[1]) * s * s}px)`; mano.style.opacity = k < 1.1 ? 1 : 0; } else mano.style.opacity = 0;
      pinta(t / 1000);
    };
    requestAnimationFrame(cuadro);
    const anima = (ms, f) => new Promise(ok => { const i = performance.now(), h = () => { const k = Math.min(1, (performance.now() - i) / ms); f(k); k < 1 && vivo ? requestAnimationFrame(h) : ok(); }; h(); });
    window.HAMBRE = {E, sub, zonaY, tira: (vx, vy) => { if (E.f && E.f.libre) { Object.assign(E.f, {vx, vy, va: true, libre: false}); tiros++; } }};
    const COL = {pollo: ['#d9a866', '#c48f54'], mezcla: ['#a5521f', '#b5150e', '#3f7d20'], lechuga: ['#7fb03e', '#a5c95f'], tomate: ['#c8281b', '#e0452f'], yogur: ['#fff', '#eee'], queso: ['#f4bd45', '#f6d27a'], guacamole: ['#86a53a', '#5f7f24'], nacho: ['#e8b04a', '#f0c066'], ferrero: ['#d9a336', '#5a3119']};

    void caja.offsetWidth; caja.classList.add('v'); await esp(600);
    while (sub.n < total) {
      const q = PL[sub.n]; E.estorbos = (q.estorbos || []).map(([x, y]) => ({x, y})); tiros = 0; habla(q.dice, 3200); di(sub.n ? '' : 'Empújale la fuente hasta el círculo');
      E.f = {n: q.n, x: 0, y: -.35, vx: 0, vy: 0, libre: false}; await anima(360, k => { E.f.y = -.35 + .37 * (1 - (1 - k) * (1 - k)); }); E.f.libre = true; quieto = 0;
      await new Promise(ok => { listo = () => { listo = null; ok(); }; }); di(''); E.f.libre = false; E.come = 1;
      await anima(240, k => { E.f.x += (0 - E.f.x) * k * .5; E.f.y += (zonaY() + .02 - E.f.y) * k * .4; });
      if (sub.n === total - 1) { // el último bombón
        habla(p.dudas[0], 2600); await esp(1900); son.come(); await anima(420, k => { E.f.k = 1 - k * .75; E.f.a = 1 - k * k; }); E.f = null; E.metaB = 9; sub.casi = 1; await esp(900); break;
      }
      son.come(); const n0 = performance.now(); let u = 0;
      await anima(1050, k => { if (performance.now() - n0 > u * 105) { u++; const c = px(E.f.x, E.f.y, .05); for (let i = 0; i < 5; i++) E.migas.push({x: c[0] + (Math.random() - .5) * 50, y: c[1], vx: (Math.random() - .5) * 260, vy: -220 - Math.random() * 260, r: 2 + Math.random() * 3.5, v: 1, c: COL[q.n][Math.floor(Math.random() * COL[q.n].length)]}); E.boteV += .05; } if (k > .55) E.f.vacia = true; });
      sub.n++; S.guardar(); E.metaB = sub.n / total * 9; son.infla(sub.n); if (navigator.vibrate) navigator.vibrate(40); S.rafaga(...px(0, zonaY(), .1).slice(0, 2), 16, 3); await esp(650);
      const l = sub.n % 2 ? -1 : 1, de = [E.f.x, E.f.y]; son.desliza(.6); await anima(420, k => { E.f.x = de[0] + l * .75 * k * k; E.f.y = de[1] - .15 * k; }); E.f = null; E.come = 0; await esp(200);
    }
    // ---------- El botón ----------
    if (!sub.fin) {
      const ay = [...Array(3)]; for (let i = 0; i < ay.length; i++) { son.tenso(); E.boteV += .5; await anima(620, k => { E.temblor = (.4 + i * .5) * Math.sin(k * 3.14); }); await esp(260 - i * 60); } E.temblor = 0; await esp(350);
      sub.fin = 1; sub.n = total; S.guardar(); son.pop(); son.silba(); E.boteV = -1.5; if (navigator.vibrate) navigator.vibrate([60, 40, 160]); const de = px(0, bordeB() + .1, .1), b = pon('boton-loco', BOTON), fx = W * .60, fy = A * .56;
      await b.animate([{transform: `translate(${de[0]}px,${de[1]}px) scale(.10)`}, {transform: `translate(${W * .3}px,${A * .12}px) scale(.35) rotate(500deg)`, offset: .45}, {transform: `translate(${fx}px,${fy}px) scale(1.35) rotate(1080deg)`}], {duration: calma ? 300 : 760, easing: 'ease-in', fill: 'forwards'}).finished.catch(() => {});
      son.cristal(); caja.animate([{transform: 'none'}, {transform: 'translate(9px,-6px)'}, {transform: 'translate(-8px,5px)'}, {transform: 'none'}], {duration: calma ? 1 : 280}); S.rafaga(fx, fy, 60, 7);
      let raj = ''; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + Math.random() * .3; let x = fx, y = fy, d = `M${x} ${y}`; for (let k = 0; k < 4; k++) { const l = 26 + Math.random() * 46, b2 = a + (Math.random() - .5) * .6; x += Math.cos(b2) * l; y += Math.sin(b2) * l; d += `L${x.toFixed(0)} ${y.toFixed(0)}`; } raj += `<path d="${d}"/>`; } for (const r of [38, 82]) { let d = ''; for (let i = 0; i <= 13; i++) { const a = i / 13 * 6.283, l = r * (.85 + Math.random() * .3); d += (i ? 'L' : 'M') + (fx + Math.cos(a) * l).toFixed(0) + ' ' + (fy + Math.sin(a) * l).toFixed(0); } raj += `<path d="${d}"/>`; }
      pon('cristal', `<svg width="100%" height="100%"><g fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2.500" transform="translate(1.500 1.500)">${raj}</g><g fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="1.600">${raj}</g></svg>`); await esp(900);
      b.animate([{transform: `translate(${fx}px,${fy}px) scale(1.35) rotate(1080deg)`}, {transform: `translate(${fx - 14}px,${A + 160}px) scale(1.35) rotate(1130deg)`}], {duration: 1500, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards'}); habla(p.dudas[1], 3600); await esp(1400);
    }
    son.sube(); di(p.final); await esp(3200);
    vivo = false; removeEventListener('resize', mide); clearTimeout(gT); caja.classList.remove('v'); await esp(600); caja.remove(); if (ac) { const a = ac; setTimeout(() => a.close().catch(() => {}), 1200); } delete window.HAMBRE;
    await H.habla('celebra', p.alFinal);
  };
})();
