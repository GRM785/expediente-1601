// «Código huevo»: un huevo cuelga de un cordón liado y hay que desliarlo girándolo con el dedo.
// Paso `huevo` del JSON: {t: 'huevo', dice: [...], rondas: [{titulo, seg, vueltas: [2, -1.5], vaiven, calambres, antes: [...], fin: [...]}], alFinal: [...]}
// `vueltas` son los tramos del cordón, de arriba abajo y con signo. Se deslía primero el de abajo, y el siguiente siempre va al revés.
// El giro del huevo es la suma de todas las vueltas, así que cuando el cordón queda recto el huevo acaba mirando de frente.
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const DPI = Math.PI * 2, FONDO = {w: 900, h: 2000, barra: .147, pinzas: [.441, .559], monitor: [[.0672, .4076], [.3739, .4099], [.3739, .4956], [.0672, .4955]]};
  const CSS = `
.huevo{position:fixed;inset:0;z-index:24;background:#0c2f2c;overflow:hidden;touch-action:none;opacity:0;transition:opacity .5s;color:#fff}
.huevo.v{opacity:1}
.huevo>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none}
.huevo canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.huevo .vineta{position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 62% at 50% 52%,transparent 45%,#021413c0)}
.huevo .alarma{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 24px #e0202f;opacity:0}
.huevo .hud{position:absolute;left:14px;right:14px;top:calc(env(safe-area-inset-top) + 12px);display:flex;align-items:center;gap:10px;pointer-events:none;padding-right:54px}
.huevo .hud b{flex:none;padding:7px 14px;border-radius:18px;background:#04201ee0;border:1px solid #7fd6c9;color:#dffaf4;font:700 14px Cinzel,serif}
.huevo .tiempo{flex:1;height:12px;border-radius:8px;background:#04201ed0;border:1px solid #7fd6c9;overflow:hidden}
.huevo .tiempo i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#8ff0c0,#ffe08a);transform-origin:0 50%}
.huevo .tiempo.poco i{background:linear-gradient(90deg,#ff6a5c,#ffb14a)}
.huevo .rondas{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 18px);transform:translateX(-50%);display:flex;gap:9px;pointer-events:none}
.huevo .rondas i{width:13px;height:13px;border-radius:50%;border:2px solid #dffaf4;background:#04201e90}
.huevo .rondas .hecha{background:#8ff0c0}
.huevo .rondas .ahora{background:#ffe08a}
.huevo .grito{position:absolute;max-width:230px;padding:9px 15px;border-radius:20px;background:#fffdf6;color:#3a1c12;font:700 18px/1.15 "EB Garamond",Georgia,serif;text-align:center;box-shadow:0 6px 18px #0008;pointer-events:none;opacity:0;transform:translate(-50%,-50%) scale(.6);transition:opacity .15s,transform .25s cubic-bezier(.3,1.7,.5,1)}
.huevo .grito::after{content:"";position:absolute;left:50%;top:-14px;margin-left:-9px;border:9px solid transparent;border-bottom-color:#fffdf6;border-top-width:6px}
.huevo .grito.v{opacity:1;transform:translate(-50%,-50%) scale(1)}
.huevo .grito.mal{background:#fff0d8;color:#b3121f;font-size:22px}
.huevo .aviso-g{position:absolute;left:50%;top:24%;transform:translate(-50%,-50%) scale(.7);padding:12px 20px;border-radius:14px;background:#b3121f;border:2px solid #ffd7a0;color:#fff;font:700 19px Cinzel,serif;text-align:center;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s,transform .2s}
.huevo .aviso-g.v{opacity:1;transform:translate(-50%,-50%) scale(1);animation:hv-late .35s infinite alternate}
.huevo .aviso-g small{display:block;font:15px "EB Garamond",serif;margin-top:2px}
.huevo .cartel{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:6px;text-align:center;background:#02141399;pointer-events:none;opacity:0;transition:opacity .3s}
.huevo .cartel.v{opacity:1}
.huevo .cartel small{font:700 15px Cinzel,serif;color:#8ff0c0}
.huevo .cartel strong{font:700 34px/1.1 "Cinzel Decorative",serif;color:#fff;max-width:88vw;text-shadow:0 3px 14px #000}
.huevo .sellazo{position:absolute;left:50%;top:78%;padding:8px 20px;border:5px solid #c8202c;border-radius:10px;color:#c8202c;background:#fff8eaf0;font:700 27px Cinzel,serif;white-space:nowrap;transform:translate(-50%,-50%) rotate(-9deg) scale(2.6);opacity:0;pointer-events:none;transition:opacity .12s,transform .28s cubic-bezier(.5,0,.8,.4)}
.huevo .sellazo.v{opacity:1;transform:translate(-50%,-50%) rotate(-9deg) scale(1)}
@keyframes hv-late{to{background:#e0303c}}
@media(prefers-reduced-motion:reduce){.huevo .aviso-g.v{animation:none}}`;
  const GRITOS = ['¡AAAY! ¡Para ese lado NO!', '¡Que me lías más!', '¡Del otro, del otro!', '¡Esa vuelta ya la di yo solo!', '¡Uy uy uy uy uy!', '¿Tú has operado antes?'];
  const ALIVIOS = ['Uf… Una menos.', 'Ay, qué gustito.', 'Vuelvo a sentir la cáscara.'];
  const ESPERAS = ['¿Hola? Que me estoy poniendo morado.', 'Sin prisa, ¿eh? Sin prisa ninguna.', 'Gírame con el dedo. ¡Con cariño!'];

  // ---- Sonidos propios: pitido del monitor, trinquete del cordón y voz del huevo ----
  let ac = null;
  const sonidos = S => {
    const listo = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0) => { const a = listo(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    // Una voz de dibujos: una onda con dos resonancias de vocal que suben o bajan
    const voz = (f0, f1, dur, v1, v2, vol, temblor = 0) => { const a = listo(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), s = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * .35); o.frequency.exponentialRampToValueAtTime(f0 * .8, t + dur);
      if (temblor) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = temblor; lg.gain.value = f0 * .07; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
      s.gain.setValueAtTime(.0001, t); s.gain.exponentialRampToValueAtTime(vol, t + .03); s.gain.setValueAtTime(vol, t + dur * .6); s.gain.exponentialRampToValueAtTime(.0001, t + dur);
      for (const [fa, fb, q, k] of [[v1[0], v2[0], 7, 1], [v1[1], v2[1], 9, .8], [2900, 2900, 8, .25]]) { const b = a.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(fa, t); b.frequency.linearRampToValueAtTime(fb, t + dur); const h = a.createGain(); h.gain.value = k; o.connect(b).connect(h).connect(g); }
      g.connect(s).connect(a.destination); o.start(t); o.stop(t + dur + .05); };
    return {
      listo, pip: tenso => nota('sine', tenso ? 1080 : 880, tenso ? 1080 : 880, .09, .10), trin: b => nota('triangle', b ? 520 : 300, b ? 420 : 190, .045, .11),
      grito: () => { const f = 430 + Math.random() * 130; voz(f, f * 1.7, .62, [850, 1400], [700, 1200], .5, 11); }, alivio: () => voz(330, 300, .75, [560, 1000], [320, 800], .36), quejido: () => voz(300, 390, .4, [420, 1900], [600, 1300], .26, 7),
      suelta: () => { [660, 880, 1320].forEach((f, i) => nota('triangle', f, f, .22, .13, i * .06)); }, plano: () => nota('sine', 880, 879, 1.3, .12), final: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota('triangle', f, f, .5, .13, i * .1))
    };
  };

  // ---- Una ronda. Resuelve true si lo deslía y false si se acaba el tiempo ----
  const ronda = (caja, r, n, total, op) => new Promise(acabar => {
    const cv = caja.querySelector('canvas'), g = cv.getContext('2d'), q = s => caja.querySelector(s), grito = q('.grito'), barra = q('.tiempo'), alarma = q('.alarma'), avisoG = q('.aviso-g'), F = op.F, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W, H, D, M; // M pasa de la foto del quirófano a la pantalla
    const medir = () => { W = caja.clientWidth; H = caja.clientHeight; D = Math.min(devicePixelRatio || 1, 2.5); cv.width = W * D; cv.height = H * D; const e = Math.max(W / FONDO.w, H / FONDO.h), x = (W - FONDO.w * e) / 2, y = (H - FONDO.h * e) / 2; M = (u, v) => [x + u * FONDO.w * e, y + v * FONDO.h * e]; };
    medir(); addEventListener('resize', medir);
    q('.rondas').innerHTML = Array.from({length: total}, (_, i) => '<i class="' + (i < n ? 'hecha' : i === n ? 'ahora' : '') + '"></i>').join('');
    const z = r.vueltas.map(v => ({n: v, ini: Math.abs(v), min: Math.abs(v)})), seg = r.seg * (op.extra || 1);
    let vel = 0, dedo = null, t0 = performance.now(), antes = t0, queda = seg, dolor = 0, gusto = 0, susto = 0, quieto = 0, ultGrito = 0, trin = 0, latido = 0, ecg = [], fin = null, sacude = 0, parpadeo = 2, mareo = 0, calambre = null, proxCal = r.calambres || 1e9, tGrito, largo = 1, chispas = [], usado = false, vivo = true;
    const zona = () => z[z.length - 1], suma = () => z.reduce((a, b) => a + b.n, 0);
    const decir = (t, mal, ms = 1500) => { grito.textContent = t; grito.classList.toggle('mal', !!mal); grito.classList.add('v'); clearTimeout(tGrito); tGrito = setTimeout(() => grito.classList.remove('v'), ms); };
    const elige = v => v[Math.random() * v.length | 0];
    const chilla = t => { if (t - ultGrito < 1300) return; ultGrito = t; F.grito(); decir(elige(GRITOS), true); sacude = 1; if (navigator.vibrate) navigator.vibrate(60); };
    // Girar: `d` son vueltas. Si el tramo de abajo llega a cero, se suelta; lo que sobra ya aprieta el siguiente.
    const girar = (d, t, solo) => {
      const c = zona(); if (!c || fin) return; const era = Math.abs(c.n), sg = Math.sign(c.n); c.n += d;
      if (Math.sign(c.n) !== sg || Math.abs(c.n) < .012) { z.pop(); vel *= .25; gusto = 1.3; dolor = 0; grito.classList.remove('v'); F.suelta(); if (navigator.vibrate) navigator.vibrate(25); chispa(); if (z.length) { decir(elige(ALIVIOS)); F.alivio(); } else ganar(t); return; }
      const ah = Math.abs(c.n);
      if (ah < c.min) c.min = ah;
      if (ah > era && !solo) { if (ah > c.min + .10) { dolor = Math.min(1, dolor + (ah - era) * 5); chilla(t); } if (ah > c.ini + .6) { c.n = sg * (c.ini + .6); vel *= -.5; } }
      trin += Math.abs(d); if (trin > .125) { trin = 0; F.trin(ah < era); }
    };
    const ganar = t => { fin = {t, ok: true}; grito.classList.remove('v'); avisoG.classList.remove('v'); F.final(); };
    const perder = t => { fin = {t, ok: false}; avisoG.classList.remove('v'); F.plano(); decir('…', false, 1800); };

    // ---- Dedo ----
    const abajo = e => { if (fin) return; F.listo(); dedo = {id: e.pointerId, x: e.clientX, t: performance.now(), mov: 0}; try { cv.setPointerCapture(e.pointerId); } catch (x) {} vel = 0; };
    const mueve = e => { if (!dedo || e.pointerId !== dedo.id || fin) return; const t = performance.now(), d = (e.clientX - dedo.x) / (radio() * 3.4); dedo.x = e.clientX; dedo.mov += Math.abs(d); if (Math.abs(d) > .0005) { usado = true; quieto = 0; } if (calambre && calambre.fase === 1) calambre.mov += Math.abs(d); girar(d, t); vel = vel * .6 + d / Math.max(.008, (t - dedo.t) / 1000) * .4; dedo.t = t; };
    const arriba = e => { if (!dedo || e.pointerId !== dedo.id) return; if (performance.now() - dedo.t > 90) vel = 0; vel = Math.max(-1.6, Math.min(1.6, vel)); dedo = null; };
    cv.onpointerdown = abajo; cv.onpointermove = mueve; cv.onpointerup = cv.onpointercancel = arriba;

    const radio = () => Math.min(W * .235, H * .125);
    const chispa = () => { for (let i = 0; i < 26; i++) { const a = Math.random() * DPI, v = 60 + Math.random() * 190; chispas.push({a, v, t: 0, c: elige(['#fff3b0', '#8ff0c0', '#ffd36a'])}); } };

    // ---- Dibujo ----
    const LARGO = () => { const [, y0] = M(.5, FONDO.barra); return Math.max(H * .22, Math.min(H * .34, H * .56 - y0 - radio() * .5)); };
    const cordon = (ax, L, sep) => { // dos cabos que se cruzan según las vueltas acumuladas
      const N = 150, tot = z.reduce((a, b) => a + Math.abs(b.n) + .5, 0) + (z.length ? .7 : 1); let y = 0; const pts = [[0, 0, null]]; let ang = 0; const tramos = [{l: .35 / tot, n: 0, k: -1}, ...z.map((c, k) => ({l: (Math.abs(c.n) + .5) / tot, n: c.n, k})), {l: 1, n: 0, k: -1}], nudos = [];
      for (const tr of tramos) { const l = Math.min(1 - y, tr.l); if (l <= 0) break; const m = Math.max(2, Math.round(N * l)); for (let i = 1; i <= m; i++) { const u = i / m, s = u * u * (3 - 2 * u) * .25 + u * .75; pts.push([y + l * u, ang + tr.n * DPI * s, tr.k]); } y += l; ang += tr.n * DPI; if (tr.k >= 0 && tr.k < z.length - 1) nudos.push(y); }
      const cabo = (p, s) => { const ap = Math.min(1, p[0] * 9), ab = Math.min(1, (1 - p[0]) * 8), an = z.length ? Math.max(1 - ap, 1 - ab) : 1, w = sep * (.42 + .58 * an); return [ax + s * w * Math.cos(p[1]), p[0] * L, s * Math.sin(p[1])]; };
      const G = Math.max(7, W * .021), trozos = [];
      for (let i = 1; i < pts.length; i++) for (const s of [-1, 1]) { const a = cabo(pts[i - 1], s), b = cabo(pts[i], s); trozos.push([a, b, (a[2] + b[2]) / 2, s, pts[i][2]]); }
      trozos.sort((a, b) => a[2] - b[2]); g.lineCap = 'round';
      const act = z.length - 1, linea = (a, b, d) => { g.beginPath(); g.moveTo(a[0] - d, a[1]); g.lineTo(b[0] - d, b[1]); g.stroke(); };
      // Primero la mitad de atrás y luego la de delante. En cada una, el borde entero antes que el color, para que un trozo no tape al de al lado.
      for (const mitad of [trozos.filter(o => o[2] < -.02), trozos.filter(o => o[2] >= -.02)]) {
        g.strokeStyle = 'rgb(58,18,16)'; g.lineWidth = G + 3.6; for (const [a, b] of mitad) linea(a, b, 0);
        g.lineWidth = G;
        for (const [a, b, h, s, k] of mitad) { const tens = k >= 0 && k === act ? Math.min(1, dolor + Math.max(0, Math.abs(z[k].n) - z[k].ini) * 1.4) : 0, base = s < 0 ? [244, 96, 88] : [255, 226, 164], luz = .66 + .34 * Math.min(1, h + 1); g.strokeStyle = 'rgb(' + base.map((v, i) => Math.round((v + ([255, 30, 30][i] - v) * tens * .8) * luz)) + ')'; linea(a, b, 0); }
        g.lineWidth = G * .26; for (const [a, b, h] of mitad) if (h > -.3) { g.strokeStyle = 'rgba(255,255,255,' + (.25 + .3 * Math.max(0, h)) + ')'; linea(a, b, G * .2); }
      }
      for (const u of nudos) { // pinza que separa dos tramos
        const yy = u * L, w = sep * 1.7, h = G * 1.7; g.fillStyle = '#5c3a18'; caja2(ax - w / 2 - 1.5, yy - h / 2 - 1.5, w + 3, h + 3, 6); const d = g.createLinearGradient(0, yy - h / 2, 0, yy + h / 2); d.addColorStop(0, '#f3cf8f'); d.addColorStop(.5, '#d79a49'); d.addColorStop(1, '#94601f'); g.fillStyle = d; caja2(ax - w / 2, yy - h / 2, w, h, 5); g.fillStyle = '#8b929a'; caja2(ax - w * .09, yy - h * .62, w * .18, h * 1.24, 2); }
    };
    const caja2 = (x, y, w, h, r_) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r_) : g.rect(x, y, w, h); g.fill(); };
    const mez = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), rgb = c => 'rgb(' + c + ')';
    const perfil = v => Math.sqrt(Math.max(0, 1 - v * v)) * (1 + .15 * v); // v: -1 arriba, 1 abajo; más ancho por abajo
    const huevo = (R, giro, t, est) => {
      const B = R * 1.26, X = (lo, la) => { const v = la; return [R * perfil(v) * Math.sin(lo + giro), B * v, Math.cos(lo + giro)]; };
      const mor = est.morado, cl = mez([255, 240, 216], [222, 190, 240], mor), md = mez([240, 196, 146], [164, 116, 206], mor), os = mez([158, 94, 56], [78, 44, 120], mor);
      const silueta = () => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = -Math.PI / 2 + i / 60 * DPI, v = Math.sin(a), x = (Math.cos(a) < 0 ? -1 : 1) * R * perfil(v); i ? g.lineTo(x, B * v) : g.moveTo(x, B * v); } g.closePath(); };
      g.save(); silueta(); let d = g.createRadialGradient(-R * .34, -B * .42, R * .08, -R * .05, 0, B * 1.16); d.addColorStop(0, rgb(mez(cl, [255, 255, 255], .5))); d.addColorStop(.34, rgb(cl)); d.addColorStop(.72, rgb(md)); d.addColorStop(1, rgb(os)); g.fillStyle = d; g.shadowColor = '#0009'; g.shadowBlur = 26; g.shadowOffsetY = 14; g.fill(); g.shadowColor = 'transparent';
      g.clip();
      for (const [lo, la, s] of PECAS) { const p = X(lo, la); if (p[2] > .05) { g.fillStyle = 'rgba(' + os + ',' + .34 * p[2] + ')'; g.beginPath(); g.ellipse(p[0], p[1], R * s * p[2], R * s, 0, 0, DPI); g.fill(); } }
      // detrás lleva una tirita
      { const p = X(Math.PI, .12); if (p[2] > .02) { g.save(); g.translate(p[0], p[1]); g.scale(p[2], 1); for (const a of [.7, -.7]) { g.save(); g.rotate(a); g.fillStyle = '#c98d5c'; caja2(-R * .40, -R * .115, R * .8, R * .23, R * .11); g.fillStyle = '#eab788'; caja2(-R * .385, -R * .10, R * .77, R * .2, R * .1); g.restore(); } g.fillStyle = '#f7dcc0'; caja2(-R * .11, -R * .11, R * .22, R * .22, 3); g.restore(); } }
      cara(R, B, X, t, est, os);
      // luz verdosa que rebota de la mesa y brillo de la lámpara
      d = g.createLinearGradient(0, B * .45, 0, B); d.addColorStop(0, 'rgba(70,220,200,0)'); d.addColorStop(1, 'rgba(90,240,215,.32)'); g.fillStyle = d; g.fillRect(-R * 1.2, B * .4, R * 2.4, B * .7);
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-R * .42, -B * .47, R * .15, R * .08, -.7, 0, DPI); g.fill(); g.beginPath(); g.ellipse(-R * .59, -B * .27, R * .035, R * .055, .3, 0, DPI); g.fill(); g.restore();
      g.lineWidth = 2.4; g.strokeStyle = 'rgba(' + mez(os, [30, 12, 20], .45) + ',.9)'; silueta(); g.stroke();
      gorro(R, B, giro);
    };
    const PECAS = Array.from({length: 40}, (_, i) => { const a = k => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }; return [a(1) * DPI, -.5 + a(2) * 1.35, .012 + a(3) * .026]; });
    // Gorro de paciente, con el nudo del cordón
    const gorro = (R, B, giro) => {
      const y = -B * .56, w = R * perfil(-.56) * 1.09; const d = g.createLinearGradient(-w, 0, w, 0); d.addColorStop(0, '#5fb9ae'); d.addColorStop(.35, '#c9f3ea'); d.addColorStop(1, '#3a8f88'); g.fillStyle = d; g.strokeStyle = '#14504c'; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(-w, y); g.bezierCurveTo(-w * 1.12, y - B * .36, -w * .55, -B * 1.13, 0, -B * 1.12); g.bezierCurveTo(w * .55, -B * 1.13, w * 1.12, y - B * .36, w, y); g.quadraticCurveTo(0, y + R * .22, -w, y); g.fill(); g.stroke();
      g.save(); g.clip(); for (let i = 0; i < 12; i++) { const a = i * DPI / 12 + giro, c = Math.cos(a); if (c > -.1) { g.strokeStyle = 'rgba(20,80,76,' + .4 * Math.max(0, c) + ')'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, -B * 1.1); g.quadraticCurveTo(Math.sin(a) * w * .9, -B * .95, Math.sin(a) * w, y + c * R * .11); g.stroke(); } if (c > .1) { g.fillStyle = 'rgba(255,255,255,.75)'; const lx = Math.sin(a + .26) * w * .74; g.beginPath(); g.ellipse(lx, -B * .80 + Math.cos(a + .26) * R * .05, 3.2 * Math.max(.1, Math.cos(a + .26)), 3.2, 0, 0, DPI); g.fill(); } } g.restore();
      g.strokeStyle = '#14504c'; g.lineWidth = R * .13; g.beginPath(); g.moveTo(-w * .99, y); g.quadraticCurveTo(0, y + R * .22, w * .99, y); g.stroke(); g.strokeStyle = '#e8fbf6'; g.lineWidth = R * .085; g.stroke();
    };
    const cara = (R, B, X, t, e, os) => {
      const T = '#2c1412', ojo = s => X(s * .40, .02);
      for (const s of [-1, 1]) { // mofletes
        const p = X(s * .78, .27); if (p[2] > .05) { g.fillStyle = 'rgba(255,96,96,' + .36 * p[2] + ')'; g.beginPath(); g.ellipse(p[0], p[1], R * .16 * p[2], R * .10, 0, 0, DPI); g.fill(); } }
      for (const s of [-1, 1]) {
        const p = ojo(s), c = p[2]; if (c < .06) continue; g.save(); g.translate(p[0], p[1]); g.scale(c, 1); const r_ = R * .205; g.lineCap = 'round'; g.lineJoin = 'round';
        if (e.cara === 'dolor') { g.strokeStyle = T; g.lineWidth = R * .06; g.beginPath(); g.moveTo(-s * -r_ * .7, -r_ * .62); g.lineTo(-s * r_ * .62, 0); g.lineTo(s * r_ * .7, r_ * .62); g.stroke(); }
        else if (e.cara === 'alivio') { g.strokeStyle = T; g.lineWidth = R * .06; g.beginPath(); g.arc(0, r_ * .35, r_ * .8, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
        else if (e.cara === 'ko') { g.strokeStyle = T; g.lineWidth = R * .06; g.beginPath(); g.moveTo(-r_ * .6, -r_ * .6); g.lineTo(r_ * .6, r_ * .6); g.moveTo(r_ * .6, -r_ * .6); g.lineTo(-r_ * .6, r_ * .6); g.stroke(); }
        else {
          const ab = e.parpado, gr = e.cara === 'susto' ? 1.18 : 1; g.fillStyle = '#fffdf8'; g.strokeStyle = T; g.lineWidth = R * .032; g.beginPath(); g.ellipse(0, 0, r_ * .86 * gr, r_ * 1.06 * gr * ab, 0, 0, DPI); g.fill(); g.stroke();
          if (ab > .3) { if (e.mareo > .5) { g.lineWidth = R * .028; g.beginPath(); for (let k = 0; k < 26; k++) { const a = k * .55 + t * 9 * s, rr = r_ * .68 * k / 26; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.stroke(); } else { const px = e.mira[0] * r_ * .34, py = e.mira[1] * r_ * .4, pr = r_ * (e.cara === 'susto' ? .26 : .47); g.fillStyle = '#5b2f18'; g.beginPath(); g.arc(px, py, pr, 0, DPI); g.fill(); g.fillStyle = '#160807'; g.beginPath(); g.arc(px, py, pr * .62, 0, DPI); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * .32, py - pr * .36, pr * .30, 0, DPI); g.fill(); } }
        }
        // ceja: con el agobio sube por dentro
        const inc = e.cara === 'dolor' ? .55 : e.cara === 'alivio' ? -.05 : -.42; g.strokeStyle = T; g.lineWidth = R * .062; const cy = -r_ * (e.cara === 'susto' ? 1.75 : 1.5); g.beginPath(); g.moveTo(-s * r_ * .75, cy + inc * r_ * .7); g.quadraticCurveTo(0, cy - r_ * .16, s * r_ * .75, cy - inc * r_ * .7); g.stroke(); g.restore();
      }
      const b = X(0, .43); if (b[2] > .06) {
        g.save(); g.translate(b[0], b[1]); g.scale(b[2], 1); g.strokeStyle = T; g.lineWidth = R * .05; g.lineCap = 'round'; const w = R * .3;
        if (e.cara === 'dolor' || e.cara === 'susto') { const a = e.cara === 'dolor' ? .27 + .03 * Math.sin(t * 55) : .15; g.fillStyle = '#5a0f18'; g.beginPath(); g.ellipse(0, R * .04, w * .78, R * a, 0, 0, DPI); g.fill(); g.save(); g.clip(); g.fillStyle = '#ef6a72'; g.beginPath(); g.ellipse(0, R * (.04 + a * .9), w * .55, R * a * .62, 0, 0, DPI); g.fill(); g.fillStyle = '#fffaf0'; g.fillRect(-w * .5, R * (.04 - a) - 2, w, R * .07); g.restore(); g.beginPath(); g.ellipse(0, R * .04, w * .78, R * a, 0, 0, DPI); g.stroke(); }
        else if (e.cara === 'alivio') { g.beginPath(); g.moveTo(-w * .9, -R * .04); g.quadraticCurveTo(0, R * .30, w * .9, -R * .04); if (e.feliz) { g.closePath(); g.fillStyle = '#7a1722'; g.fill(); } g.stroke(); }
        else if (e.cara === 'ko') { g.beginPath(); g.moveTo(-w * .6, 0); g.lineTo(w * .6, 0); g.stroke(); g.fillStyle = '#ef6a72'; g.beginPath(); g.ellipse(w * .3, R * .08, R * .075, R * .1, 0, 0, DPI); g.fill(); g.stroke(); }
        else { g.beginPath(); for (let k = 0; k <= 24; k++) { const u = k / 24 * 2 - 1; g.lineTo(u * w * .85, Math.sin(u * 8 + t * 7) * R * .03 + u * u * R * .05); } g.stroke(); }
        g.restore(); }
      if (e.cara === 'agobio' || e.cara === 'susto') for (const [lo, f] of [[.86, 0], [-.92, .5]]) { const u = (t * .55 + f) % 1, p = X(lo, -.28 + u * .5); if (p[2] > .1) { g.globalAlpha = 1 - u * u; g.fillStyle = '#8fdcf5'; g.strokeStyle = '#2f7f9e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p[0], p[1] - R * .12); g.quadraticCurveTo(p[0] + R * .09, p[1] + R * .03, p[0], p[1] + R * .055); g.quadraticCurveTo(p[0] - R * .09, p[1] + R * .03, p[0], p[1] - R * .12); g.fill(); g.stroke(); g.globalAlpha = 1; } }
    };
    const monitor = (t, ppm) => {
      const [a, b, c, d] = FONDO.monitor.map(p => M(...p)), P = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v + ((c[1] - b[1]) - (d[1] - a[1])) * u * v], w = b[0] - a[0], rojo = ppm > 130, col = fin && !fin.ok ? '#ff5a5a' : rojo ? '#ffb04a' : '#58ff9a';
      g.save(); g.beginPath(); [a, b, c, d].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.clip(); g.fillStyle = '#03110d'; g.fill(); g.strokeStyle = '#1a5a4640'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(...P(i / 8, 0)); g.lineTo(...P(i / 8, 1)); g.stroke(); }
      g.shadowColor = col; g.shadowBlur = 7; g.strokeStyle = col; g.lineWidth = Math.max(1.6, w * .016); g.lineJoin = 'round'; g.beginPath(); const N = 90; for (let i = 0; i < N; i++) { const v = ecg[(ecg.length - N + i)] || 0; const p = P(.03 + .66 * i / N, .56 - v * .36); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
      g.fillStyle = col; g.font = '700 ' + w * .19 + 'px Arial,sans-serif'; g.textAlign = 'right'; g.fillText(fin && !fin.ok ? '--' : Math.round(ppm), ...P(.97, .50)); g.font = w * .085 + 'px Arial,sans-serif'; g.fillText('♥ lat/min', ...P(.97, .72)); g.restore(); };
    // Flecha que recuerda hacia dónde se gira. Sale al empezar la primera ronda y cuando lleva un rato parada.
    const flecha = (x, y, R, dir, al, t) => { const u = (t * .7) % 1, c = Math.sin(u * Math.PI) * al; g.save(); g.globalAlpha = c; g.translate(x, y + R * 1.72); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.shadowColor = '#000'; g.shadowBlur = 8; g.beginPath(); g.moveTo(-dir * R * .8, 0); g.quadraticCurveTo(0, R * .28, dir * R * .8, 0); g.stroke(); g.beginPath(); g.moveTo(dir * R * .52, R * .22); g.lineTo(dir * R * .82, -2); g.lineTo(dir * R * .5, -R * .12); g.stroke(); const px = dir * R * (-.8 + 1.6 * u); g.fillStyle = '#fff'; g.beginPath(); g.arc(px, R * .28 * (1 - (px / R / .8) ** 2) * .5, 12, 0, DPI); g.fill(); g.restore(); };

    let mira = [0, 0];
    const cuadro = ahora => {
      if (!vivo) return; if (!caja.isConnected) { limpiar(); return; }
      const dt = Math.min(.05, Math.max(0, (ahora - antes) / 1000)), t = (ahora - t0) / 1000; antes = ahora;
      if (!fin) {
        if (!calambre || calambre.fase !== 0) queda -= dt; // mientras avisa del calambre no corre el tiempo
        if (!dedo && Math.abs(vel) > .01) { girar(vel * dt, ahora); vel *= Math.exp(-3.4 * dt); }
        quieto += dt; if (quieto > 7) { quieto = 0; decir(elige(ESPERAS), false, 2200); F.quejido(); }
        // Calambres: hay que sujetarlo con el dedo quieto o se lía otro poco
        if (t > proxCal && !calambre && zona()) { calambre = {fase: 0, t: 0, mov: 0}; avisoG.innerHTML = '¡Calambre!<small>Sujétalo con el dedo, quieto</small>'; avisoG.classList.add('v'); grito.classList.remove('v'); F.quejido(); vel = 0; }
        if (calambre) { calambre.t += dt; susto = .2;
          if (calambre.fase === 0 && calambre.t > 1.25) { calambre.fase = 1; calambre.t = 0; }
          else if (calambre.fase === 1) { sacude = Math.max(sacude, .7); const bien = dedo && calambre.mov < .09; if (!bien) calambre.suelto = (calambre.suelto || 0) + dt; if (calambre.suelto > .18 && zona()) { const c = zona(); if (Math.abs(c.n) < c.ini + 1) girar(Math.sign(c.n) * dt * 1.3, ahora, true); if (!calambre.dicho) { calambre.dicho = 1; F.grito(); decir('¡Que me voy, que me voy!', true); } }
            if (calambre.t > 1.1) { if (!calambre.suelto || calambre.suelto <= .18) { decir('¡Buen pulso, doctora!'); F.alivio(); gusto = .9; } avisoG.classList.remove('v'); calambre = null; proxCal = t + r.calambres; } } }
        if (queda <= 0 && !fin) perder(ahora);
        const f = Math.max(0, queda / seg); barra.firstChild.style.transform = 'scaleX(' + f + ')'; barra.classList.toggle('poco', f < .3);
      }
      dolor = Math.max(0, dolor - dt * 1.5); gusto = Math.max(0, gusto - dt); susto = Math.max(0, susto - dt); sacude = Math.max(0, sacude - dt * 2.4); mareo += ((Math.abs(vel) > 1.1 ? 1 : 0) - mareo) * dt * 3;
      const gastado = 1 - Math.max(0, queda / seg), ppm = fin && fin.ok ? 72 : 88 + 62 * gastado + 34 * dolor + (n === total - 1 ? 14 : 0);
      latido += dt * ppm / 60; if (latido >= 1) { latido -= 1; if (!fin || fin.ok) F.pip(ppm > 130); }
      const plano = fin && !fin.ok, L_ = latido, onda = plano ? 0 : L_ < .06 ? .18 * Math.sin(L_ / .06 * Math.PI) : L_ > .10 && L_ < .13 ? -.15 : L_ >= .13 && L_ < .18 ? 1.25 * Math.sin((L_ - .13) / .05 * Math.PI) : L_ >= .18 && L_ < .22 ? -.32 : L_ > .34 && L_ < .5 ? .3 * Math.sin((L_ - .34) / .16 * Math.PI) : 0;
      ecg.push(onda); if (ecg.length > 200) ecg.splice(0, 100);
      alarma.style.opacity = calma ? 0 : plano ? .8 : Math.max(dolor * .55, gastado > .7 && !fin ? .35 * (.5 + .5 * Math.sin(t * 7)) : 0);

      // Colgado de la barra: el cordón se acorta al liarse y el huevo se balancea
      const R = radio(), [px, py] = M(.5, FONDO.barra), sep = (M(FONDO.pinzas[1], 0)[0] - M(FONDO.pinzas[0], 0)[0]) / 2, vueltas = z.reduce((a, b) => a + Math.abs(b.n), 0), meta = 1 - Math.min(.2, vueltas * .022) + (fin && fin.ok ? .05 * Math.exp(-((ahora - fin.t) / 500)) * Math.sin((ahora - fin.t) / 60) : 0);
      largo += (meta - largo) * Math.min(1, dt * 9); const L = LARGO() * largo, osc = calma ? 0 : (r.vaiven || .025) * Math.sin(t * 2.05) + sacude * .05 * Math.sin(t * 48) + (fin && fin.ok ? 0 : -vel * .02);
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); monitor(t, ppm);
      let giro = suma(); if (plano) giro += (Math.round(giro) - giro) * Math.min(1, (ahora - fin.t) / 500); giro *= DPI; // al desmayarse se gira para que se le vea la cara
      g.save(); g.translate(px, py); g.rotate(osc); cordon(0, L, sep); g.translate(0, L + R * 1.26 * .98);
      mira = [mira[0] + ((dedo ? Math.max(-1, Math.min(1, (dedo.x - px) / (W * .3))) : Math.sin(t * .9) * .5) - mira[0]) * dt * 8, mira[1] + ((dedo ? .5 : -.1) - mira[1]) * dt * 8];
      parpadeo -= dt; if (parpadeo < -.14) parpadeo = 1.5 + Math.random() * 3;
      const est = {cara: plano ? 'ko' : fin ? 'alivio' : dolor > .12 ? 'dolor' : susto > 0 ? 'susto' : gusto > 0 ? 'alivio' : 'agobio', feliz: !!fin, morado: fin && fin.ok ? Math.max(0, gastado * .8 - (ahora - fin.t) / 900) : gastado * .8, parpado: parpadeo < 0 ? .12 : 1, mareo, mira};
      const lat = 1 + .012 * Math.sin(latido * DPI); g.scale(1 + dolor * .05 * Math.sin(t * 40) + (lat - 1), 1 - dolor * .05 * Math.sin(t * 40) + (lat - 1)); huevo(R, giro, t, est); g.restore();
      const ex = px - Math.sin(osc) * (L + R * 1.2), ey = py + Math.cos(osc) * (L + R * 1.2);
      if (!fin && zona() && !calambre && ((n === 0 && !usado) || quieto > 4.5)) flecha(ex, ey, R, -Math.sign(zona().n), 1, t);
      chispas = chispas.filter(c => (c.t += dt) < .8); for (const c of chispas) { const k = 1 - Math.exp(-c.t * 4); g.globalAlpha = 1 - c.t / .8; g.fillStyle = c.c; g.beginPath(); g.arc(ex + Math.cos(c.a) * c.v * k * 1.1, ey - R + Math.sin(c.a) * c.v * k + c.t * c.t * 120, 3.6 * (1 - c.t), 0, DPI); g.fill(); } g.globalAlpha = 1;
      grito.style.left = Math.max(122, Math.min(W - 122, ex)) + 'px'; grito.style.top = Math.min(H - 74, ey + R * 1.26 + 46) + 'px';
      if (fin && ahora - fin.t > (fin.ok ? 1900 : 2000)) { limpiar(); acabar(fin.ok); return; }
      requestAnimationFrame(cuadro);
    };
    const limpiar = () => { vivo = false; clearTimeout(tGrito); grito.classList.remove('v'); avisoG.classList.remove('v'); alarma.style.opacity = 0; removeEventListener('resize', medir); cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; };
    // Para las pruebas
    window.HUEVO = {z, girar: d => girar(d, performance.now()), estado: () => ({queda, tramos: z.map(c => +c.n.toFixed(2)), fin: fin && fin.ok, calambre: !!calambre}), prisa: s => { queda = Math.min(queda, s); }};
    requestAnimationFrame(cuadro);
  });

  window.PASOS_EXTRA.huevo = async (p, sub, H) => {
    const {S} = H;
    if (!document.getElementById('css-huevo')) { const s = document.createElement('style'); s.id = 'css-huevo'; s.textContent = CSS; document.head.appendChild(s); }
    const F = sonidos(S), cirujano = async (l) => { const x = H.habla('saluda', l), im = [...document.querySelectorAll('.bimbo-centro img')].pop(); if (im) im.src = 'huevo/bimbo-cirujano.png'; await x; };
    for (const u of ['huevo/quirofano.jpg', 'huevo/bimbo-cirujano.png']) new Image().src = u;
    if (sub.r == null) { H.html(H.cabecera()); await cirujano(p.dice); sub.r = 0; S.guardar(); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'huevo';
    caja.innerHTML = '<img src="huevo/quirofano.jpg" alt="" draggable="false"><div class="vineta"></div><canvas aria-label="Un huevo colgado de un cordón. Gíralo con el dedo."></canvas><div class="alarma"></div><div class="hud"><b>Código huevo</b><div class="tiempo"><i></i></div></div><div class="rondas"></div><div class="grito" role="status"></div><div class="aviso-g" role="alert"></div><div class="cartel"><small></small><strong></strong></div><div class="sellazo"></div>';
    document.body.appendChild(caja); void caja.offsetWidth; caja.classList.add('v'); S.musica(.05);
    const cartel = caja.querySelector('.cartel');
    while (sub.r < p.rondas.length) {
      const r = p.rondas[sub.r]; if (r.antes && !sub.visto) { await cirujano(r.antes); sub.visto = 1; S.guardar(); }
      cartel.children[0].textContent = 'Vuelta ' + (sub.r + 1) + ' de ' + p.rondas.length; cartel.children[1].textContent = r.titulo; caja.querySelector('.tiempo i').style.transform = ''; cartel.classList.add('v'); await S.espera(1500); cartel.classList.remove('v');
      const ok = await ronda(caja, r, sub.r, p.rondas.length, {F, extra: 1 + .4 * Math.min(3, sub.fallos || 0)});
      if (!ok) { sub.fallos = (sub.fallos || 0) + 1; S.guardar(); await cirujano([p.fallos[(sub.fallos - 1) % p.fallos.length]]); continue; }
      sub.r++; delete sub.visto; delete sub.fallos; S.guardar();
      if (sub.r === p.rondas.length) { const se = caja.querySelector('.sellazo'); se.textContent = p.sello || 'Del derecho'; se.classList.add('v'); await S.espera(260); S.SFX.golpe(); S.rafaga(innerWidth / 2, innerHeight * .5, 90, 8); await S.espera(1900); }
    }
    await cirujano(p.alFinal);
    caja.classList.remove('v'); S.musica(); setTimeout(() => caja.remove(), 500);
  };
})();
