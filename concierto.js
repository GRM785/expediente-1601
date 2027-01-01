// «El círculo azul»: el concierto. Calendario y entrada, cañón de luz para seguir a la cantante, y linternas de móviles en la canción lenta.
// Paso `concierto` del JSON: {t, dice, circulo, entrada, canciones: [{meta, antes, camino, vel, falta, radio, bpm, despues}], baile: {...}, linternas: {...}, momento: [...], ultima, alFinal}
// Todo se dibuja sobre la panorámica del pabellón (escenario.js) con las medidas reales de la escena de Blender, en metros. La música se compone aquí mismo.
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'concierto/', TAU = Math.PI * 2, OY = 3.2, OZ = 1.78, SUELO = 1.47, CSS = `
.concierto{position:fixed;inset:0;z-index:24;background:#05030a;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;font-family:"EB Garamond",Georgia,serif}
.concierto.v{opacity:1}
.concierto canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.concierto .cn-capa{pointer-events:none}
.concierto button{font:inherit;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}
.concierto button::before,.concierto button::after{display:none}
.concierto .cn-meta{position:absolute;left:16px;right:68px;top:calc(env(safe-area-inset-top) + 12px);padding:9px 14px 12px;border-radius:14px;background:#0b0614d9;border:1px solid #e6bd62;font-size:20px;font-weight:600;line-height:1.15;color:#ffe9a8;transition:opacity .4s;pointer-events:none}
.concierto .cn-meta i{display:block;height:9px;margin-top:8px;border-radius:5px;background:#ffffff22;overflow:hidden}
.concierto .cn-meta i b{display:block;height:100%;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#ff5fa8,#ffd76b);border-radius:5px}
.concierto .cn-meta.sin i{display:none}
.concierto .cn-fuera{opacity:0!important;pointer-events:none!important}
.concierto .cn-linea{position:absolute;left:0;right:0;bottom:0;padding:80px 28px calc(env(safe-area-inset-bottom) + 38px);background:linear-gradient(transparent,#05030af2 42%);font-size:24px;line-height:1.35;text-align:center;opacity:0;transition:opacity .5s;pointer-events:none}
.concierto .cn-linea.v{opacity:1}
.concierto .cn-linea.lento{font-size:27px;font-style:italic;color:#eef3ff}
.concierto .cn-linea small{display:block;margin-top:12px;font:600 13px Cinzel,serif;color:#ffe08a}
.concierto .cn-aviso{position:absolute;left:24px;right:24px;top:26%;text-align:center;font-size:32px;font-weight:700;text-shadow:0 2px 14px #000,0 0 30px #ff3d9a;opacity:0;transition:opacity .3s;pointer-events:none}
.concierto .cn-aviso.v{opacity:1}
.concierto .cn-mano{position:absolute;left:0;top:0;font-size:56px;line-height:1;pointer-events:none;filter:drop-shadow(0 4px 10px #000);transition:opacity .4s}
.concierto .cn-pared{position:absolute;inset:0;background:#b9b3a9;transition:opacity .9s,transform 1.1s cubic-bezier(.6,0,.8,.4)}
.concierto .cn-pared img{position:absolute;max-width:none}
.concierto .cn-aro{position:absolute;border:0;padding:0;background:none;border-radius:50%}
.concierto .cn-aro::before{content:"";display:block;position:absolute;inset:-14px;border-radius:50%;border:3px solid #2f63d8;box-shadow:0 0 18px #2f63d8;animation:cn-late 1.3s infinite ease-in-out}
.concierto .cn-entrada{position:absolute;left:50%;top:45%;width:min(92vw,560px);aspect-ratio:1400/560;margin-left:calc(min(92vw,560px) / -2);transform:translateY(-50%) rotate(-3deg);filter:drop-shadow(0 18px 26px #000c);transition:opacity .6s,transform .9s cubic-bezier(.2,.9,.3,1.1)}
.concierto .cn-entrada.lejos{opacity:0;transform:translateY(60vh) rotate(14deg)}
.concierto .cn-entrada div{position:absolute;inset:0;background:url(${B}entrada.webp) 0 0/100% 100%}
.concierto .cn-entrada .res{clip-path:inset(0 0 0 78.2%);touch-action:none;transform-origin:78.2% 100%}
.concierto .cn-entrada .cue{clip-path:inset(0 21.8% 0 0)}
@keyframes cn-late{50%{transform:scale(1.18);opacity:.5}}
@media(prefers-reduced-motion:reduce){.concierto *{animation:none!important}}`;

  // ---------- Música y público ----------
  let ac = null;
  const orquesta = S => {
    const listo = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
    let sal = null, fil = null, pub = null, rui = null, reloj = 0, t0 = performance.now(), tema = null, paso = 0, sig = 0;
    const O = {bpm: 112, capas: 0, abre: 1};
    const monta = () => { const a = listo(); if (!a) return null; if (sal) return a; sal = a.createGain(); sal.gain.value = .5; fil = a.createBiquadFilter(); fil.type = 'lowpass'; fil.frequency.value = 9000; const co = a.createDynamicsCompressor(); fil.connect(sal).connect(co).connect(a.destination);
      rui = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = rui.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(), l = a.createBiquadFilter(), l2 = a.createBiquadFilter(); s.buffer = rui; s.loop = true; l.type = 'bandpass'; l.frequency.value = 900; l.Q.value = .5; l2.type = 'lowpass'; l2.frequency.value = 2600; pub = a.createGain(); pub.gain.value = 0; pub.f = s; s.connect(l).connect(l2).connect(pub).connect(a.destination); s.start(); return a; };
    const voz = (tipo, f, t, dur, vol, o = {}) => { const a = ac, os = a.createOscillator(), g = a.createGain(); os.type = tipo; os.frequency.setValueAtTime(f, t); if (o.a) os.frequency.exponentialRampToValueAtTime(o.a, t + dur); if (o.des) os.detune.value = o.des; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + (o.ata || .008)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); os.connect(g).connect(o.dir || fil); os.start(t); os.stop(t + dur + .03); };
    const golpe = (t, dur, vol, hz, tipo = 'highpass') => { const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = rui; l.type = tipo; l.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(l).connect(g).connect(fil); s.start(t, Math.random()); s.stop(t + dur + .02); };
    const nm = n => 440 * Math.pow(2, (n - 69) / 12), ACO = {pop: [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], fiesta: [[62, 65, 69], [58, 62, 65], [53, 60, 69], [60, 64, 67]], misterio: [[52, 55, 59], [52, 57, 60], [52, 55, 59], [51, 54, 59]], lenta: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]};
    const MEL = [0, 2, 1, 2, 0, 2, 1, 0]; // dibujo de arpegio propio
    const toca = (i, t) => { // semicorcheas
      const b = 60 / O.bpm, c = ACO[tema][Math.floor(i / 16) % 4], s = i % 16, k = O.capas;
      if (tema === 'lenta') { if (s === 0) { c.forEach((n, j) => { voz('triangle', nm(n), t, b * 4.2, .10, {ata: .5}); voz('sine', nm(n + 12), t, b * 4.2, .05, {ata: .9, des: j * 4 - 4}); }); voz('sine', nm(c[0] - 24), t, b * 4, .22, {ata: .06}); } if (s % 2 === 0) voz('sine', nm(c[MEL[s / 2]] + (s > 7 ? 24 : 12)), t, b * 1.5, .055 + .05 * k, {ata: .01}); return; }
      if (s % 4 === 0) voz('sine', 150, t, .22, .95, {a: 42}); if (s % 4 === 2) golpe(t, .05, .16, 7000); if (s === 4 || s === 12) { golpe(t, .17, .4, 1500); voz('triangle', 190, t, .1, .22, {a: 120}); }
      if (k > .12 && (s % 4 === 2 || s === 7 || s === 15 || s === 0)) voz('sawtooth', nm(c[0] - 24), t, b * .42, .2);
      if (k > .34 && (s === 0 || s === 6 || s === 10)) c.forEach((n, j) => { voz('sawtooth', nm(n), t, b * 1.1, .055, {des: 7}); voz('sawtooth', nm(n), t, b * 1.1, .055, {des: -7}); });
      if (k > .6 && s % 2 === 0) voz('square', nm(c[MEL[s / 2]] + 12), t, b * .4, .05); if (k > .8 && s % 4 === 3) golpe(t, .03, .12, 9000);
    };
    const late = () => { const a = monta(); if (sal) { sal.gain.value = S.sonidoOn() && !document.hidden ? .5 : 0; } if (!a || !tema) return; const b = 60 / O.bpm / 4; if (sig < a.currentTime) { const n = Math.ceil((performance.now() - t0) / 1000 / b); paso = n; sig = a.currentTime + n * b - (performance.now() - t0) / 1000; } while (sig < a.currentTime + .22) { if (!document.hidden) toca(paso, sig); paso++; sig += b; } fil.frequency.setTargetAtTime(420 + 9000 * O.abre * O.abre, a.currentTime, .12); };
    O.empieza = (n, bpm) => { tema = n; O.bpm = bpm; t0 = performance.now() + 60; paso = 0; O.capas = 0; O.abre = 1; const a = monta(); sig = a ? a.currentTime + .06 : 0; if (!reloj) reloj = setInterval(late, 60); };
    O.pulso = () => Math.max(0, (performance.now() - t0) / 60000 * O.bpm); // tiempos desde que empezó: marca el baile aunque no haya sonido
    O.para = () => { tema = null; };
    O.publico = (v, ms = 700) => { const a = monta(); if (a && pub) pub.gain.setTargetAtTime(S.sonidoOn() ? v : 0, a.currentTime, ms / 1000); };
    O.grito = () => { O.publico(.34, 120); setTimeout(() => O.publico(O.base || .05, 900), 900); };
    O.nota = (f, vol = .1, dur = .9, tipo = 'sine', cu = 0) => { const a = monta(); if (a) voz(tipo, f, a.currentTime + cu + .01, dur, vol, {dir: sal}); };
    O.rasga = () => { const a = monta(); if (a) for (let i = 0; i < 9; i++) { fil.frequency.value = 9000; golpe(a.currentTime + i * .035, .05, .4, 2500 + i * 200); } };
    O.fin = () => { clearInterval(reloj); reloj = 0; tema = null; if (pub) { try { pub.f.stop(); } catch (e) {} } if (sal) { const s = sal; sal = null; s.gain.setTargetAtTime(0, ac.currentTime, .2); setTimeout(() => s.disconnect(), 1200); } pub = null; };
    return O;
  };

  window.PASOS_EXTRA.concierto = async (p, sub, H) => {
    const {S} = H, esp = S.espera, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, M = orquesta(S);
    if (!document.getElementById('css-concierto')) { const s = document.createElement('style'); s.id = 'css-concierto'; s.textContent = CSS; document.head.appendChild(s); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'concierto'; caja.innerHTML = '<canvas class="cn-capa"></canvas><div class="cn-meta cn-fuera" role="status"><span></span><i><b></b></i></div><div class="cn-aviso" role="status"></div><div class="cn-linea" role="status"></div>'; document.body.appendChild(caja);
    const q = s => caja.querySelector(s), capa = q('.cn-capa'), g = capa.getContext('2d'), meta = q('.cn-meta'), barra = q('.cn-meta b'), linea = q('.cn-linea'), aviso = q('.cn-aviso');
    const guion = u => new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s); });
    const trae = async f => { for (;;) { try { return await f(); } catch (e) { const m = document.createElement('div'); m.style.cssText = 'position:absolute;inset:0;z-index:9;background:#05030a;display:grid;place-content:center;gap:16px;justify-items:center;font-size:20px;text-align:center;padding:30px'; m.innerHTML = 'No he podido cargar esta parte. Mira si tienes conexión.<button style="padding:12px 20px;border-radius:16px;border:0;background:#fffdf6;color:#3a2412;font-weight:700">Volver a intentarlo</button>'; caja.appendChild(m); caja.classList.add('v'); await new Promise(ok => { m.querySelector('button').onclick = ok; }); m.remove(); } } };
    const foto = u => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = B + u; });
    if (!window.Visor) await trae(async () => { if (!(await guion('escenario.js'))) throw 0; });
    const [LUZ, SOM, GEN] = await trae(() => Promise.all(['luz.webp', 'sombra.webp', 'gente.webp'].map(foto)));
    const V = await window.Visor.crear(caja, {lon: [-105, 105], lat: [-52, 48], fov: 74}); await trae(() => V.carga('rosa', B + 'rosa.webp')); V.pon('rosa'); V.quieto = true; V.luz = .3; V.lat = 8; V.zoom = 1.2;

    // ---------- Proyección: metros de la escena -> píxeles ----------
    let tope = 2, lento = 0, W = 1, A = 1, D = 1, F = 1, cs = 1, sn = 0, cf = 1, sf = 0;
    const medir = () => { W = caja.clientWidth; A = caja.clientHeight; D = Math.min(devicePixelRatio || 1, tope); capa.width = W * D; capa.height = A * D; }; medir(); addEventListener('resize', medir);
    const prepara = () => { const r = Math.PI / 180; cs = Math.cos(V.lon * r); sn = Math.sin(V.lon * r); cf = Math.cos(V.lat * r); sf = Math.sin(V.lat * r); F = A / 2 / Math.tan(37 * r) * V.zoom; };
    const pr = (x, y, z) => { const dy = y - OY, u = z - OZ, X = x * cs - dy * sn, Z = x * sn + dy * cs, Y = u * cf - Z * sf, P = Z * cf + u * sf; return P < .15 ? null : [W / 2 + X / P * F, A / 2 - Y / P * F, F / P]; };

    // ---------- Imágenes preparadas ----------
    const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const tinte = (im, col, k = 1) => { const c = lienzo(Math.round(im.width * k), Math.round(im.height * k)), x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0, c.width, c.height); return c; };
    const brillo = (col, r = 64) => { const c = lienzo(r * 2, r * 2), x = c.getContext('2d'), d = x.createRadialGradient(r, r, 0, r, r, r); d.addColorStop(0, '#fff'); d.addColorStop(.09, col); d.addColorStop(.3, col.slice(0, 7) + '44'); d.addColorStop(1, col.slice(0, 7) + '00'); x.fillStyle = d; x.fillRect(0, 0, r * 2, r * 2); return c; };
    const GR = tinte(GEN, '#ff86c4'), GA = tinte(GEN, '#8fc0ff'), SR = tinte(SOM, '#ff9ad0'), SA = tinte(SOM, '#a8ccff'), LB = brillo('#dfeaffcc'), LC = brillo('#ffe6b8cc'), Lb = brillo('#dfeaffcc', 16), Lc = brillo('#ffe6b8cc', 16), CW = LUZ.width / 6 * 0 + LUZ.width / 4, CH = LUZ.height, GW = GEN.width / 10, GH = GEN.height;

    // ---------- Estado de la escena ----------
    const E = {energia: .2, azul: 0, foco: null, artista: null, otras: [], linternas: [], pantalla: 0, haces: 1, sube: null, ver: true, dedo: null, abanico: 0, baja: 0, velas: 1};
    const azar = (s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(16);
    // Público de pie: anillos alrededor de la cámara, sin pasar la valla
    const gente = []; for (let r = 1.25; r < 11; r *= 1.21) for (let a = -112 + azar() * 6; a < 112; a += 47 / r / (r > 4 ? 1.15 : 1) * (.85 + azar() * .3)) { const x = Math.sin(a * Math.PI / 180) * r, y = OY + Math.cos(a * Math.PI / 180) * r; if ((y > 6.45 && Math.abs(x) < 8.3) || y > 12 || Math.abs(x) > 12.4) continue; gente.push({x, y, r, k: .92 + azar() * .16, i: 0, f: azar() * TAU, m: 6, b: r < 2.5 ? .78 - r * .16 : r < 3.4 ? .34 : .2, esp: azar() < .5 ? -1 : 1, luz: 0}); }
    gente.sort((a, b) => b.r - a.r); gente.forEach(u => { u.i = Math.floor(azar() * 6); u.m = [6, 7, 9, 8, 9, 8][u.i]; }); // u.m: la misma persona con el móvil en alto

    // Pantalla del fondo: un lienzo pequeño que se estira por tiras
    const PA = lienzo(264, 130), px = PA.getContext('2d');
    const pantalla = (t, pul) => {
      const az = E.azul, h1 = az > .5 ? 214 : 322, h2 = az > .5 ? 188 : 22, gr = px.createLinearGradient(0, 0, 264, 130); px.globalCompositeOperation = 'source-over'; gr.addColorStop(0, `hsl(${h1 + Math.sin(t * .3) * 14},85%,${22 + 8 * Math.sin(t * .7)}%)`); gr.addColorStop(1, `hsl(${h2},85%,30%)`); px.fillStyle = gr; px.fillRect(0, 0, 264, 130);
      px.globalCompositeOperation = 'lighter';
      if (az < .5) { for (let i = 0; i < 6; i++) { const k = ((i + pul / 2) % 6) / 6; px.strokeStyle = `hsla(${h2 + i * 9},95%,65%,${(1 - k) * .55})`; px.lineWidth = 2 + k * 9; px.beginPath(); px.ellipse(132, 66, k * 190, k * 120, 0, 0, TAU); px.stroke(); } }
      else for (let i = 0; i < 46; i++) { const a = i * 2.399, r = (i * 7.3 + t * 5) % 150; px.fillStyle = `rgba(220,235,255,${.7 * (1 - r / 150)})`; px.beginPath(); px.arc(132 + Math.cos(a) * r * 1.2, 66 + Math.sin(a) * r * .7, 1.1 + (i % 3) * .5, 0, TAU); px.fill(); }
      if (E.artista && E.pantalla > .05) { const a = E.artista, h = 330, w = h * CW / CH; px.globalCompositeOperation = 'source-over'; px.globalAlpha = E.pantalla * .92; px.save(); px.translate(132, 0); px.scale(a.gira, 1); px.drawImage(SOM, a.pose * CW, 0, CW, CH, -w * .5, -58 + Math.sin(pul * Math.PI) * 2, w, h); px.restore(); px.globalAlpha = 1; }
      px.globalCompositeOperation = 'destination-out'; const s = px.createLinearGradient(0, 92, 0, 130); s.addColorStop(0, '#0000'); s.addColorStop(1, '#000b'); px.fillStyle = s; px.fillRect(0, 92, 264, 38);
    };
    const estira = (im, esq, n = 8) => { // esq(u) -> [x, y] del plano; z entre z0 y z1
      for (let i = 0; i < n; i++) { const [xa, ya, z0, z1] = esq(i / n), [xb, yb] = esq((i + 1) / n), a = pr(xa, ya, z1), b = pr(xa, ya, z0), c = pr(xb, yb, z1), d = pr(xb, yb, z0); if (!a || !b || !c || !d || c[0] < 0 || a[0] > W) continue; const X0 = Math.round(a[0] * D), w = Math.round(c[0] * D) - X0, h = b[1] - a[1], w0 = im.width / n; if (w < 1) continue; g.setTransform(1, D * (c[1] - a[1]) / w, 0, 1, X0, D * a[1]); g.drawImage(im, i * w0, 0, w0, im.height, 0, 0, w, D * h); }
      g.setTransform(D, 0, 0, D, 0, 0); };

    const POSES = [0, 1, 0, 3, 1, 3, 0, 1];
    const figura = (a, img, alfa, pul) => { const P = pr(a.x, a.y, SUELO + a.z); if (!P) return; const s = P[2], w = 1.76 * s, h = 2.16 * s, bote = calma ? 0 : Math.abs(Math.sin(pul * Math.PI)) * .035 * (a.quieta ? .2 : 1); g.save(); g.globalAlpha = alfa; g.translate(P[0], P[1] + .04 * s); g.rotate(calma ? 0 : Math.sin(pul * Math.PI / 2) * .035 * (a.quieta ? .5 : 1)); g.scale(a.gira, 1 + bote); g.drawImage(img, a.pose * CW, 0, CW, CH, -w / 2, -h, w, h); g.restore(); };
    const reflejo = (a, col, al) => { const P = pr(a.x, a.y, SUELO); if (!P) return; const s = P[2]; g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.ellipse(P[0], P[1], .75 * s, .13 * s, 0, 0, TAU); g.fill(); g.globalAlpha = 1; };

    const dibuja = (dt, t) => {
      lento += ((dt > .028 ? 1 : 0) - lento) * .02; if (lento > .6 && tope > 1) { tope -= .5; lento = 0; medir(); } // si va justo, menos resolución
      prepara(); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, A); if (!E.ver) return; const pul = M.pulso(), az = E.azul;
      E.paso && E.paso(dt, t, pul); prepara();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .82 * Math.min(1, V.luz * 1.5); pantalla(t, pul); estira(PA, u => [-5.5 + 11 * u, 19.98, SUELO + .78, SUELO + 6.18]); g.globalAlpha *= .6; for (const s of [-1, 1]) estira(PA, u => { const c = Math.cos(.35), n = -s * Math.sin(.35), k = (u - .5) * 3.2; return [s * 9.6 + k * c, 14.38 + k * n, SUELO + .8, SUELO + 5.8]; }, 3);
      // Haces de los focos del techo
      if (E.haces > .02) for (let i = 0; i < 11; i++) { const x = -6.6 + 1.32 * i, a = pr(x, 11.95, 8.2), f = t * (calma ? .15 : .55 + .2 * E.energia) + i * .7 * (1 + E.abanico), b = pr(x * .9 + Math.sin(f) * 5, 7.2 + Math.cos(f * .8) * 2.4, 1.2 + 1.8 * Math.sin(f * .6 + i)); if (!a || !b) continue; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r0 = .05 * a[2], r1 = .34 * b[2], c = az > .5 ? (i % 2 ? '90,150,255' : '120,230,255') : (i % 2 ? '255,70,160' : '255,150,90'), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]), al = (.13 + .15 * E.energia) * E.haces; gr.addColorStop(0, `rgba(${c},${al * 1.6})`); gr.addColorStop(.35, `rgba(${c},${al * .6})`); gr.addColorStop(1, `rgba(${c},0)`); g.globalAlpha = 1; g.fillStyle = gr; g.beginPath(); g.moveTo(a[0] - nx * r0, a[1] - ny * r0); g.lineTo(b[0] - nx * r1, b[1] - ny * r1); g.lineTo(b[0] + nx * r1, b[1] + ny * r1); g.lineTo(a[0] + nx * r0, a[1] + ny * r0); g.fill(); g.globalAlpha = E.haces; g.drawImage(az > .5 ? LB : LC, a[0] - 15, a[1] - 15, 30, 30); }
      g.globalAlpha = 1;
      // Linternas de la grada (van detrás del escenario y de la gente de pie)
      luces(t, pul);
      // Cañón: el charco de luz y el haz
      const L = E.foco; if (L && L.a > .01) { const q = L.a; g.globalAlpha = q; let gr = g.createRadialGradient(L.x, L.y, L.r * .1, L.x, L.y, L.r * 1.25); gr.addColorStop(0, '#fff3d4aa'); gr.addColorStop(.62, '#ffe6b455'); gr.addColorStop(.8, '#ffe0a026'); gr.addColorStop(1, '#ffe0a000'); g.fillStyle = gr; g.beginPath(); g.arc(L.x, L.y, L.r * 1.25, 0, TAU); g.fill(); gr = g.createLinearGradient(0, -20, 0, L.y); gr.addColorStop(0, '#fff6de5c'); gr.addColorStop(1, '#fff0cc12'); g.fillStyle = gr; const ox = W * .5 + (L.x - W * .5) * .15, an = Math.atan2(L.y + 90, L.x - ox) + Math.PI / 2; g.beginPath(); g.moveTo(ox - 7, -90); g.lineTo(L.x - Math.cos(an) * L.r, L.y - Math.sin(an) * L.r); g.arc(L.x, L.y, L.r, an + Math.PI, an, false); g.lineTo(ox + 7, -90); g.fill(); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'source-over';
      const figs = [...(E.artista && E.artista.ver !== false ? [E.artista] : []), ...E.otras].sort((a, b) => b.y - a.y);
      for (const a of figs) { g.globalCompositeOperation = 'lighter'; reflejo(a, az > .5 ? '#5f8cff' : '#ff5fa8', .16 + a.luz * .3); g.globalCompositeOperation = 'source-over'; figura(a, az > .5 ? SA : SR, 1, pul); if (a.luz > .02) figura(a, LUZ, Math.min(1, a.luz), pul);
        const P = pr(a.x, a.y, SUELO + a.z + 1.1); if (P && a.luz > .3 && !a.quieta) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const k = (t * 1.7 + i * .37) % 1, u = Math.sin(i * 91.7 + Math.floor(t * 1.7 + i * .37) * 13.1), v = Math.cos(i * 37.1 + Math.floor(t * 1.7 + i * .37) * 7.7), z = (1 - Math.abs(k * 2 - 1)) * .2 * P[2] * a.luz; g.drawImage(LB, P[0] + u * .2 * P[2] - z / 2, P[1] + v * .25 * P[2] - z / 2, z, z); } g.globalCompositeOperation = 'source-over'; }
        if (a.estrella) { const Q = pr(a.x, a.y, SUELO + 2.12); if (Q) { const z = 40 + 6 * Math.sin(t * 5); g.font = z + 'px serif'; g.textAlign = 'center'; g.fillText('⭐', Q[0], Q[1]); } } }
      // Gente de pie
      const G = az > .5 ? GA : GR; for (const u of gente) { const am = (calma ? 0 : .02 + .09 * E.energia) * (az > .5 ? .25 : 1), P = pr(u.x, u.y, .95 * u.k - u.b - E.baja + Math.abs(Math.sin(pul * Math.PI + u.f * .12)) * am); if (!P || P[0] < -P[2] || P[0] > W + P[2]) continue; const s = P[2] * u.k, w = 1.16 * s, h = 1.5 * s, col = u.luz || E.azul > .5 ? u.m : u.i; g.save(); g.translate(P[0], P[1] + .04 * s); if (!calma) g.rotate(Math.sin(pul * Math.PI / (az > .5 ? 4 : 2) + (az > .5 ? 0 : u.f)) * (az > .5 ? .05 : .035)); g.scale(u.esp, 1); g.drawImage(G, col * GW, 0, GW, GH, -w / 2, -h, w, h); g.restore(); if (u.l && u.l.a > 0) { unaLuz(u.l, t, pul); g.globalAlpha = 1; } } // sin cambiar de modo de mezcla en cada persona, que en el móvil es lo que más cuesta
      if (E.pista) { const k = .35 + .35 * Math.sin(t * 5); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.globalAlpha = calma ? .6 : k; for (const l of E.pista) if (!l.on) { g.beginPath(); g.arc(l.px, l.py, 13, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
      g.globalCompositeOperation = 'lighter';
      if (E.sube) { const s = E.sube, z = s.z * (1 + .1 * Math.sin(t * 3)); g.globalAlpha = s.a; g.drawImage(LC, s.x - z / 2, s.y - z / 2, z, z); if (s.aro) { const k = calma ? .4 : (t * .7) % 1; g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.globalAlpha = s.a * (1 - k); g.beginPath(); g.arc(s.x, s.y, 26 + k * 34, 0, TAU); g.stroke(); g.globalAlpha = s.a * .8; for (let i = 0; i < 3; i++) { const q = (k + i / 3) % 1; g.globalAlpha = s.a * (1 - q); g.beginPath(); g.moveTo(s.x - 11, s.y - 62 - q * 60); g.lineTo(s.x, s.y - 73 - q * 60); g.lineTo(s.x + 11, s.y - 62 - q * 60); g.stroke(); } } g.globalAlpha = 1; }
      g.globalCompositeOperation = 'source-over';
    };
    const vaiven = (pul, f) => calma ? 0 : Math.sin(pul * Math.PI / 4 + f * .15) * .09;
    const unaLuz = (l, t, pul) => { const v = vaiven(pul, l.f), P = pr(l.x + (l.pie ? v : 0), l.y + (l.pie ? 0 : v * 2), l.z); if (!P || P[0] < -40 || P[0] > W + 40) return; const z = Math.max(9, Math.min(120, P[2] * (l.pie ? .42 : .62))) * (.85 + .15 * Math.sin(t * 2.3 + l.f)) * (1 + Math.max(0, 1 - (t - l.t) * 2.2) * 1.4); g.globalAlpha = l.a * E.velas; g.drawImage(z * D < 40 ? (l.f > 4.6 ? Lc : Lb) : l.f > 4.6 ? LC : LB, P[0] - z / 2, P[1] - z / 2, z, z); };
    const luces = (t, pul) => { for (const l of E.linternas) if (l.a > 0 && !l.pie) unaLuz(l, t, pul); g.globalAlpha = 1; };
    V.alCuadro = dibuja;

    // ---------- Ayudas ----------
    const toque = () => new Promise(ok => setTimeout(() => caja.addEventListener('click', ok, {once: true}), 450));
    const di = async (t, cls = '', espera = true) => { linea.className = 'cn-linea ' + cls; linea.innerHTML = t + (espera ? '<small>toca para seguir ▸</small>' : ''); void linea.offsetWidth; linea.classList.add('v'); if (espera) { await toque(); linea.classList.remove('v'); await esp(420); } };
    const lleva = (ms, f) => new Promise(ok => { const i = performance.now(), h = () => { const k = Math.min(1, (performance.now() - i) / ms); f(k * k * (3 - 2 * k), k); k < 1 ? requestAnimationFrame(h) : ok(); }; h(); });
    const grita = async (t, ms = 1500) => { aviso.textContent = t; aviso.classList.add('v'); await esp(ms); aviso.classList.remove('v'); };
    const pon = (txt, k) => { if (txt != null) { meta.firstChild.textContent = txt; meta.classList.toggle('sin', k == null); meta.classList.remove('cn-fuera'); } if (k != null) barra.style.transform = `scaleX(${k})`; };
    const quita = () => meta.classList.add('cn-fuera');
    const mano = () => { const m = document.createElement('div'); m.className = 'cn-mano'; m.textContent = '👆'; caja.appendChild(m); return m; };
    const prueba = window.CONCIERTO = {E, V, M, sub, pr: (...a) => { prepara(); return pr(...a); }, gente};
    let suelto = true; const dedo = e => { const r = caja.getBoundingClientRect(); E.dedo = [e.clientX - r.left, e.clientY - r.top]; };
    caja.addEventListener('pointerdown', e => { suelto = false; dedo(e); E.toco = true; }); caja.addEventListener('pointermove', e => { if (!suelto) dedo(e); }); for (const n of ['pointerup', 'pointercancel']) caja.addEventListener(n, () => { suelto = true; });

    // ---------- 0. El círculo azul y la entrada ----------
    const llegada = async () => {
      V.luz = .16; V.borroso = 4; V.lat = 4; E.haces = 0; E.ver = false; const pa = document.createElement('div'); pa.className = 'cn-pared'; pa.innerHTML = '<img alt="Calendario de noviembre de 2021. El 6 está rodeado en rojo y el 20 en azul." draggable="false"><button class="cn-aro" aria-label="El círculo azul del día 20"></button>'; const im = pa.children[0], ar = pa.children[1]; caja.insertBefore(pa, linea);
      await trae(() => new Promise((ok, mal) => { im.onload = ok; im.onerror = mal; im.src = 'despertar/calendario.webp'; }));
      const e = Math.max(A / 1200, W / 640), ox = Math.max(W - 900 * e, Math.min(0, W / 2 - 468 * e)), oy = (A - 1200 * e) / 2, cx = ox + 597 * e, cy = oy + 768 * e; im.style.cssText = `left:${ox}px;top:${oy}px;width:${900 * e}px;height:${1200 * e}px`; ar.style.cssText = `left:${cx - 38 * e}px;top:${cy - 32 * e}px;width:${76 * e}px;height:${64 * e}px`; ar.style.minHeight = '0'; pa.style.transformOrigin = `${cx}px ${cy}px`;
      caja.classList.add('v'); S.musica(.12); await esp(500); await H.habla('lupa', p.dice); di(p.circulo, '', false); await new Promise(ok => { ar.onclick = ok; }); S.SFX.magia(); linea.classList.remove('v'); pa.style.transform = 'scale(9)'; pa.style.opacity = 0; await esp(900); pa.remove();
      const en = document.createElement('div'); en.className = 'cn-entrada lejos'; en.innerHTML = '<div class="cue" role="img" aria-label="Entrada: Aitana en concierto. 20 de noviembre de 2021. Salamanca. 2 personas."></div><div class="res"></div>'; caja.insertBefore(en, linea); void en.offsetWidth; en.classList.remove('lejos'); S.SFX.papel(); M.base = .05; M.publico(.05); await esp(900);
      for (const l of p.entrada.dice) await di(l); di(p.entrada.pide, '', false);
      const re = en.children[1], mn = mano(); let x0 = null, d = 0; const r = en.getBoundingClientRect(), i0 = performance.now(); let ani = true; (function mueve() { if (!ani) return; const k = calma ? .4 : ((performance.now() - i0) / 1500) % 1; mn.style.transform = `translate(${r.left + r.width * .76 + k * 30}px,${r.top + r.height * .55 + k * 90}px)`; requestAnimationFrame(mueve); })();
      await new Promise(ok => { let ult = 0; const m = v => { d = Math.max(0, v); re.style.transform = `translate(${d * .18}px,${d * .3}px) rotate(${Math.min(38, d * .34)}deg)`; if (d - ult > 14) { ult = d; S.SFX.tic(); if (navigator.vibrate) navigator.vibrate(8); } if (d > 92) { re.onpointermove = null; ok(); } }; re.onpointerdown = ev => { x0 = [ev.clientX, ev.clientY]; mn.style.opacity = 0; try { re.setPointerCapture(ev.pointerId); } catch (z) {} }; re.onpointermove = ev => { if (x0) m(Math.hypot(ev.clientX - x0[0], ev.clientY - x0[1])); }; re.onpointerup = re.onpointercancel = () => { if (d < 92) { x0 = null; ult = 0; m(0); } }; });
      ani = false; mn.remove(); M.rasga(); re.animate([{transform: re.style.transform}, {transform: 'translate(120px,70vh) rotate(150deg)'}], {duration: 900, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards'}); linea.classList.remove('v'); await esp(700); en.classList.add('lejos'); await esp(500); en.remove();
      // Se apagan las luces y el pabellón se viene arriba
      await lleva(900, k => { V.luz = .16 * (1 - k); }); V.borroso = 0; E.ver = true; E.energia = 0; await esp(500); M.publico(.3, 500); grita(p.entrada.oscuro, 1700); if (navigator.vibrate) navigator.vibrate([40, 60, 40]); await esp(1500);
      V.lat = 14; await lleva(2600, k => { V.luz = .75 * k; E.haces = k; E.energia = .7 * k; V.lat = 14 - 5 * k; V.zoom = 1 + .2 * k; }); M.publico(.08, 1200);
    };

    // ---------- El cañón de luz ----------
    const canon = r => { const P = E.artista ? pr(E.artista.x, E.artista.y, SUELO + 1.1) : null; E.dedo = null; E.foco = {x: W * .5, y: A * .3, r: 60, a: 0, m: r}; if (P) { E.foco.x = P[0] + W * .28; E.foco.y = P[1] - 20; } prueba.foco = E.foco; };
    const mueveFoco = (dt, obj) => { const L = E.foco; if (E.dedo) { const k = 1 - Math.pow(.0006, dt); L.x += (Math.max(0, Math.min(W, E.dedo[0])) - L.x) * k; L.y += (Math.max(70, E.dedo[1] - 74) - L.y) * k; } const s = obj ? obj[2] : L.r / L.m; L.r += (Math.max(46, Math.min(120, s * L.m)) - L.r) * Math.min(1, dt * 5); };
    const dentro = a => { const P = pr(a.x, a.y, SUELO + a.z + 1.1), L = E.foco; return P ? Math.max(0, Math.min(1, (1.12 - Math.hypot(P[0] - L.x, (P[1] - L.y) * .8) / L.r) / .3)) : 0; };

    // Una canción: ella recorre un camino por el escenario y hay que mantenerla dentro de la luz
    const cancion = async (n, c) => {
      E.azul = 0; const a = E.artista = {x: c.camino[0][0], y: c.camino[0][1], z: 0, gira: 1, pose: 0, luz: 0, quieta: false}; E.otras = []; caja.classList.add('v'); V.zoom = c.zoom || 1.2; V.lon = 0; V.lat = 9; V.luz = .5; E.haces = .55; E.energia = .15; E.pantalla = 0; prepara(); canon(c.radio); M.empieza(n ? 'fiesta' : 'pop', c.bpm); M.base = .05; M.publico(.05); S.musica(.0001);
      let k = 0, i = 0, u = 0, espera = 0, salto = -1, jugando = false, fuera = 0, m = null; const fin = new Promise(ok => { E.paso = (dt, t, pul) => {
        // camino
        const P0 = c.camino[i % c.camino.length], P1 = c.camino[(i + 1) % c.camino.length], l = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1, v = c.vel * (1 + (c.tirones || 0) * Math.sin(t * 1.9) * .7);
        if (jugando) { if (espera > 0) espera -= dt; else { u += v * dt / l; if (u >= 1) { u = 0; i++; espera = P1[2] || 0; } } }
        const s = u * u * (3 - 2 * u), nx = P0[0] + (P1[0] - P0[0]) * s, d = nx - a.x; a.x = nx; a.y = P0[1] + (P1[1] - P0[1]) * s; if (Math.abs(d) > .002) a.gira = d > 0 ? -1 : 1; a.pose = espera > 0 || !jugando ? [0, 1][Math.floor(pul / 2) % 2] : POSES[Math.floor(pul) % 8];
        if (c.salta && jugando && salto < 0 && Math.floor(pul) % 8 === 7) salto = 0; if (salto >= 0) { salto += dt / .55; a.z = Math.sin(Math.min(1, salto) * Math.PI) * .42; if (salto >= 1) { salto = -1; a.z = 0; } }
        // la cámara la acompaña solo en parte
        const yo = Math.atan2(a.x, a.y - OY) * 57.3; V.lon += (yo * .82 - V.lon) * Math.min(1, dt * 1.6); const Q = pr(a.x, a.y, SUELO + 1.1); mueveFoco(dt, Q);
        const L = E.foco; L.a += ((jugando ? 1 : .0) - L.a) * Math.min(1, dt * 4); const en = jugando ? dentro(a) : 0; a.luz += (en - a.luz) * Math.min(1, dt * 9); k = Math.max(0, Math.min(1, k + (jugando ? (en > .35 ? dt / c.falta : E.toco ? -dt / c.falta * .45 : 0) : 0))); fuera = en > .35 ? 0 : fuera + dt;
        E.energia += ((.18 + .82 * k * (en > .35 ? 1 : .55)) - E.energia) * Math.min(1, dt * 3); E.pantalla += ((en > .35 ? 1 : 0) - E.pantalla) * Math.min(1, dt * 4); V.luz = .42 + .5 * E.energia; M.capas = k; M.abre += ((jugando && E.toco ? .16 + .84 * en : .75) - M.abre) * Math.min(1, dt * 6); if (jugando) { pon(null, k); M.publico(.03 + .13 * k * en, 400); }
        if (m) { if (E.toco) { m.style.opacity = 0; } else { const b = calma ? .5 : (t % 1.8) / 1.8, z = b * b * (3 - 2 * b); m.style.transform = `translate(${L.x + (Q[0] - L.x) * z - 20}px,${L.y + 60 + (Q[1] - L.y) * z}px)`; } }
        prueba.k = k; prueba.dentro = en; if (k >= 1 && jugando) { jugando = false; ok(); } }; });
      await esp(1300); await H.habla(n ? 'senala' : 'sorpresa', c.antes); E.dedo = null; E.toco = false; if (n < 1) m = mano(); pon(c.meta, 0); jugando = true; await fin; if (m) m.remove(); quita(); prueba.k = 0;
      E.foco.a = 0; const e = {f: 0}; E.paso = (dt, t, pul) => { a.luz += (1 - a.luz) * dt * 5; E.energia += (1 - E.energia) * dt * 3; a.pose = [0, 1][Math.floor(pul) % 2]; if (a.z > 0) a.z = Math.max(0, a.z - dt * 1.5); V.luz += (.95 - V.luz) * dt * 3; M.capas = 1; M.abre = 1; const yo = Math.atan2(a.x, a.y - OY) * 57.3; V.lon += (yo - V.lon) * Math.min(1, dt * 1.6); };
      M.grito(); S.rafaga(W / 2, A * .35, 110, 8); if (navigator.vibrate) navigator.vibrate(60); await grita(c.bien, 2300); if (c.despues) for (const l of c.despues) await di(l);
    };

    // ---------- Las bailarinas: a oscuras, ¿cuál es ella? ----------
    const baile = async () => {
      const Z = p.baile, X = [-1.95, -.65, .65, 1.95], Y = 12.9; E.azul = 0; caja.classList.add('v'); S.musica(.0001); M.empieza('misterio', 104); M.capas = .5; V.lat = 9; V.zoom = 1.34; E.baja = .34; V.lon = 0; V.luz = .6; E.haces = .3; E.energia = .3; E.pantalla = 0; sub.b = sub.b || 0;
      const F4 = X.map((x, i) => ({x, y: Y, z: 0, gira: 1, pose: 2, luz: 1, hueco: i})); E.artista = {ver: false, gira: 1, pose: 2, x: 0, y: Y, z: 0, luz: 0}; E.otras = F4; prepara(); canon(.62); E.foco.x = W / 2; E.foco.y = A * .62;
      const base = (dt, t, pul) => { F4.forEach((f, i) => { if (!f.va) f.pose = [2, 0, 2, 1][Math.floor(pul / 2) % 4]; }); }; E.paso = base; await esp(700); if (!sub.b) await H.habla('piensa', Z.antes);
      let ella = Math.floor(Math.random() * 4);
      while (sub.b < Z.rondas.length) {
        const R = Z.rondas[sub.b]; let bien = false;
        while (!bien) {
          pon(Z.mira); F4.forEach((f, i) => { f.estrella = i === ella; f.gira = 1; }); prueba.ella = F4[ella]; await lleva(600, k => { V.luz = .3 + .3 * k; F4.forEach((f, i) => { f.luz = Math.max(f.luz, k * (i === ella ? 1 : .55)); }); E.haces = .3; }); M.nota(988, .1, .8); await esp(1500); F4.forEach(f => { f.estrella = false; });
          await lleva(500, k => { F4.forEach(f => { f.luz = Math.min(f.luz, 1 - k); }); V.luz = .6 - .24 * k; }); pon(Z.sigue); await esp(250);
          for (let c = 0, ant = ''; c < R.cambios; c++) { let i, j; do { i = Math.floor(Math.random() * 4); j = Math.floor(Math.random() * 4); if (c % 2 === 0) i = ella; } while (i === j || [i, j].sort().join() === ant || Math.abs(F4[i].hueco - F4[j].hueco) > (R.lejos || 1)); ant = [i, j].sort().join(); const a = F4[i], b = F4[j], xa = X[a.hueco], xb = X[b.hueco]; a.va = b.va = true; M.nota(260 + c * 22, .07, .3, 'triangle'); await lleva(R.ms, k => { a.x = xa + (xb - xa) * k; b.x = xb + (xa - xb) * k; const h = Math.sin(k * Math.PI); a.y = Y - h * 1.15; b.y = Y + h * 1.15; a.pose = b.pose = Math.floor(k * 4) % 2 ? 3 : 1; a.gira = xb > xa ? -1 : 1; b.gira = -a.gira; }); a.va = b.va = false; [a.hueco, b.hueco] = [b.hueco, a.hueco]; await esp(R.pausa || 90); }
          // Elegir: dejar la luz quieta sobre una
          pon(Z.pide); E.dedo = null; E.toco = false; E.foco.x = W / 2; E.foco.y = A * .66; E.foco.a = 0; let cual = null; const cu = F4.map(() => 0);
          await new Promise(ok => { E.paso = (dt, t, pul) => { base(dt, t, pul); const Q = pr(0, Y, SUELO + 1.1); mueveFoco(dt, Q); E.foco.a += (1 - E.foco.a) * dt * 5; F4.forEach((f, i) => { const en = E.toco ? dentro(f) : 0, mejor = en > .3 && F4.every((o, j) => j === i || dentro(o) <= en); cu[i] = mejor ? cu[i] + dt : Math.max(0, cu[i] - dt * 2); f.luz += ((mejor ? .25 + Math.min(.3, cu[i] * .4) : 0) - f.luz) * dt * 8; if (cu[i] > .85 && !cual) { cual = f; ok(); } }); }; });
          E.paso = (dt, t, pul) => { base(dt, t, pul); E.foco.a = Math.max(0, E.foco.a - dt * 2); }; quita(); bien = cual === F4[ella];
          if (bien) { await lleva(350, k => { cual.luz = Math.max(cual.luz, k); V.luz = .36 + .4 * k; }); cual.estrella = true; M.grito(); [659, 784, 988, 1319].forEach((f, i) => M.nota(f, .09, .8, 'sine', i * .09)); const P = pr(cual.x, cual.y, SUELO + 1.4); S.rafaga(P[0], P[1], 60, 6); sub.b++; S.guardar(); if (sub.b < Z.rondas.length) await grita(R.bien, 1500); cual.estrella = false; }
          else { await lleva(350, k => { cual.luz = Math.max(cual.luz, k); }); S.SFX.metal(); cual.pose = 0; await H.habla('sorpresa', [Z.mal[Math.floor(Math.random() * Z.mal.length)]]); }
        }
      }
      E.haces = .8; E.energia = 1; await lleva(500, k => { F4.forEach(f => { f.luz = Math.max(f.luz, k); }); V.luz = .76 + .2 * k; }); S.rafaga(W / 2, A * .35, 120, 9); await grita(Z.rondas[Z.rondas.length - 1].bien, 2200); await lleva(500, k => { E.baja = .34 * (1 - k); }); E.otras = [];
    };

    // ---------- La lenta: encender las linternas de todo el pabellón ----------
    const linternas = async () => {
      tope = Math.min(tope, 1.5); medir(); // hay cientos de luces y de gente: a esta resolución no se nota
      const Z = p.linternas, volver = sub.f === 5; await trae(() => V.carga('azul', B + 'azul.webp')); caja.classList.add('v'); S.musica(.0001); E.otras = []; E.foco = null; E.pantalla = 0;
      const a = E.artista = {x: 0, y: 8.7, z: 0, gira: 1, pose: 2, luz: .2, quieta: true}; M.base = .02; M.publico(.02, 900); V.zoom = 1.15; V.lat = 8; V.lon = 0; const v0 = V.luz; E.paso = null; await lleva(900, k => { V.luz = v0 * (1 - k); E.haces = Math.min(E.haces, 1 - k); E.energia = Math.min(E.energia, 1 - k * .95); }); E.azul = 1; V.pon('azul'); V.suelta('rosa'); M.empieza('lenta', 66); M.capas = 0;
      E.linternas = []; for (const s of [-1, 1]) for (let f = 0; f < 12; f++) for (let k = 0; k < 76; k += 1) { const x = s * (13.5 + f * .85), y = -14 + k * .58, lo = Math.atan2(x, y - OY) * 57.3; if (azar() < .52 || Math.abs(lo) > 100 || Math.abs(lo) < 47.5) continue; E.linternas.push({x: x + (azar() - .5) * .3, y, z: 1.2 + f * .48 + 1.42 + azar() * .22, lo, f: azar() * TAU, a: 0, on: false, t: 0}); }
      for (const u of gente) if (u.r > 1.4) { u.luz = 0; E.linternas.push({x: u.x + u.esp * .21 * u.k * (u.y - OY) / u.r, y: u.y - u.esp * .21 * u.k * u.x / u.r, z: 1.94 * u.k - u.b, lo: Math.atan2(u.x, u.y - OY) * 57.3, f: azar() * TAU, a: 0, on: false, t: 0, pie: true, u}); u.l = E.linternas[E.linternas.length - 1]; }
      const LI = E.linternas, ESC = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047]; prueba.linternas = LI; let ultN = 0, total = 0, tt = 0;
      const enciende = l => { if (l.on) return; l.on = true; l.t = tt; if (l.u) l.u.luz = 1; total++; l.cont = tt + .5 + azar() * 1.1; if (tt - ultN > .07) { ultN = tt; M.nota(ESC[Math.min(10, Math.max(0, Math.round(5 + l.lo / 20 + (azar() - .5) * 4)))], .05, 1.6); } };
      if (sub.li) LI.forEach(l => { if (sub.li > Z.vistas.indexOf(Z.vistas.reduce((b, v) => Math.abs(v - l.lo) < Math.abs(b - l.lo) ? v : b))) { l.on = true; l.a = 1; if (l.u) l.u.luz = 1; total++; } });
      const vive = (dt, t) => { tt = t; for (const l of LI) if (l.on && l.a < 1) l.a = Math.min(1, l.a + dt * 4); const k = total / LI.length; V.luz += ((.34 + .5 * k) - V.luz) * dt * 2; M.capas = k; a.luz += ((.25 + .5 * k) - a.luz) * dt; }; E.paso = vive;
      await esp(1500); if (!sub.li) await H.habla('senala', Z.antes); sub.li = sub.li || 0; let m = null;
      for (; sub.li < Z.vistas.length;) {
        const lo = Z.vistas[sub.li], de = V.lon, z0 = V.zoom, l0 = V.lat; await lleva(1500, k => { V.lon = de + (lo - de) * k; V.zoom = z0 + (1.05 - z0) * k; V.lat = l0 + (1 - l0) * k; }); prepara();
        const mias = LI.filter(l => { const P = pr(l.x, l.y, l.z); if (!P || P[0] < 26 || P[0] > W - 26 || P[1] < 100 || P[1] > A - 70) return false; l.px = P[0]; l.py = P[1]; return true; }); prueba.mias = mias; // la cámara está quieta: la posición en pantalla se calcula una vez
        const ini = tt; let ultimo = tt, cola = []; const META = .8; pon(Z.meta, 0); E.dedo = null; E.toco = false; if (!sub.li) m = mano(); let hechas = 0;
        await new Promise(ok => { let ant = null; E.paso = (dt, t) => { vive(dt, t); if (m) { if (E.toco) { m.style.opacity = 0; } else { const b = calma ? .5 : (t % 2.4) / 2.4; m.style.transform = `translate(${W * (.5 + .34 * Math.sin(b * TAU)) - 26}px,${A * (.44 + .06 * Math.sin(b * TAU * 2))}px)`; } }
          if (E.dedo && !suelto) { const d = E.dedo, x0 = ant ? ant[0] : d[0], y0 = ant ? ant[1] : d[1], vx = d[0] - x0, vy = d[1] - y0, l2 = vx * vx + vy * vy || 1; for (const l of mias) if (!l.on) { const k = Math.max(0, Math.min(1, ((l.px - x0) * vx + (l.py - y0) * vy) / l2)); if (Math.hypot(l.px - x0 - vx * k, l.py - y0 - vy * k) < 40) { enciende(l); ultimo = t; } } ant = [...d]; } else ant = null;
          let n = 0, turno = 4; for (const l of mias) { if (!l.on) continue; n++; if (!l.cont || t < l.cont || !turno) continue; l.cont = 0; turno--; let mejor = null, md = 60; for (const o of mias) if (!o.on) { const d = Math.hypot(l.px - o.px, l.py - o.py); if (d < md) { md = d; mejor = o; } } if (mejor && azar() < .6) enciende(mejor); }
          // Si lleva un rato sin encender ninguna nueva, las que faltan parpadean; y si aun así no sale, se encienden solas
          const parado = t - ultimo, rato = t - ini; E.pista = parado > 2.5 || rato > 12 ? mias : null; if ((E.toco && parado > 6 && n > mias.length * .4) || rato > 24) { if (t - (E.sola || 0) > .12) { E.sola = t; const l = mias.find(l => !l.on); if (l) enciende(l); } }
          hechas = n / mias.length; pon(null, Math.min(1, hechas / META)); if (hechas >= META) { E.pista = null; ok(); } }; });
        if (m) { m.remove(); m = null; } E.paso = vive; mias.forEach(l => setTimeout(() => enciende(l), azar() * 1200)); [523, 659, 784].forEach((f, i) => M.nota(f, .07, 1.8, 'sine', i * .12)); if (navigator.vibrate) navigator.vibrate(25); sub.li++; S.guardar(); await esp(900);
      }
      quita(); LI.forEach(l => { if (!l.on) setTimeout(() => enciende(l), azar() * 6000); });
      // Vuelta completa por el pabellón encendido
      if (volver) { V.lat = 9; return; }
      const de = V.lon; await lleva(2200, k => { V.lon = de + (72 - de) * k; V.zoom = 1.05 - .1 * k; V.lat = 1 + 3 * k; }); await lleva(7500, k => { V.lon = 72 - 144 * k; }); await lleva(3200, k => { V.lon = -72 + 72 * k; V.zoom = .95 + .2 * k; V.lat = 4 + 5 * k; });
      sub.li = 9; S.guardar();
    };

    // ---------- El momento, y la última luz ----------
    const momento = async () => {
      if (!E.linternas.length) { sub.li = 9; await linternas(); }
      for (const l of p.momento) await di(l, 'lento');
      if (p.ultima) { const Y0 = A * .66; E.sube = {x: W / 2, y: Y0, z: 150, a: 0, aro: true}; const l0 = V.luz; await lleva(1200, k => { E.sube.a = k; E.velas = 1 - .75 * k; V.luz = l0 * (1 - .45 * k); }); di(p.ultima.pide, 'lento', false); E.dedo = null; E.toco = false; suelto = true;
        await new Promise(ok => { let y0 = null, x0 = 0; const quita2 = () => { caja.removeEventListener('pointerdown', baja); caja.removeEventListener('pointermove', mv); caja.removeEventListener('pointerup', alza); caja.removeEventListener('pointercancel', alza); clearTimeout(sola); ok(); };
          const baja = e => { y0 = e.clientY; x0 = e.clientX; }, mv = e => { if (y0 == null) return; E.sube.x = W / 2 + e.clientX - x0; E.sube.y = Math.min(Y0 + 30, Y0 + e.clientY - y0); if (E.sube.y < Y0 - 80) quita2(); }, alza = () => { if (y0 == null) return; y0 = null; if (E.sube.y < Y0 - 25) quita2(); else { E.sube.x = W / 2; E.sube.y = Y0; } }, sola = setTimeout(quita2, 15000);
          caja.addEventListener('pointerdown', baja); caja.addEventListener('pointermove', mv); caja.addEventListener('pointerup', alza); caja.addEventListener('pointercancel', alza); });
        linea.classList.remove('v'); E.sube.aro = false; const s = E.sube, x = s.x, y = s.y, la = V.lat; [392, 523, 659, 784, 1047].forEach((f, i) => M.nota(f, .08, 2.6, 'sine', i * .3)); await lleva(5200, k => { s.x = x + (W * .5 - x) * k + (calma ? 0 : Math.sin(k * 9) * 14 * (1 - k)); s.y = y + (A * .2 - y) * k; s.z = 150 - 90 * k; E.velas = .25 + .75 * k; V.lat = la + 17 * k; V.luz = Math.max(.3, V.luz - .003); }); await esp(500); if (p.ultima.dice) await di(p.ultima.dice, 'lento'); }
      const v0 = V.luz; M.publico(.12, 1500); await lleva(1600, k => { V.luz = v0 * (1 - k); capa.style.opacity = 1 - k; }); E.ver = false; E.sube = null; M.para(); M.publico(0, 900);
    };

    const paso = [llegada, () => cancion(0, p.canciones[0]), () => cancion(1, p.canciones[1]), baile, linternas, momento]; sub.f = sub.f || 0; prueba.f = sub.f;
    try { while (sub.f < paso.length) { await paso[sub.f](); E.paso = null; sub.f++; S.guardar(); } S.musica(.2); await H.habla('celebra', p.alFinal); }
    finally { M.fin(); removeEventListener('resize', medir); V.alCuadro = null; }
    caja.classList.remove('v'); S.musica(); await esp(600); V.fin(); caja.remove(); delete window.CONCIERTO;
  };
})();
