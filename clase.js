// «Mientras tanto, en clase» (día 28): Lucía toma apuntes, contesta a escondidas y responde a la profesora; él juega a la Play mientras espera, y cada respuesta le cuesta un gol.
// Paso `clase` del JSON: {t, dice, clases: [{h, luz, asig, titulo, notas: [{x, y, t}], el, ops: [a, b], trasEl, gol, preg: {q, ops: [{x, ok, r}]}}], pilla: [], avisos: {…}, leido, alFinal}
// Imágenes en clase/: <luz>-<escribe|gira|mira>.webp, el-<tarde|noche>-<juega|mira|gol>.webp y datos.js (esquinas de la pizarra, la libreta, el reloj y la tele).
// No se puede perder: si la pillan, sigue escribiendo donde estaba. Avance: sub.c (clase) y sub.r (respuestas elegidas).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
window.PASOS_EXTRA.clase = async (p, sub, H) => {
  const {S} = H, B = 'clase/', IW = 1000, IH = 1347;
  if (!window.Dos) { const s = document.createElement('script'); s.src = 'dos.js'; await new Promise(ok => { s.onload = s.onerror = ok; document.head.appendChild(s); }); }
  if (sub.c == null) { await H.intro('lupa', p.dice); sub.c = 0; sub.r = []; S.guardar(); }
  if (!document.getElementById('css-clase')) { const s = document.createElement('style'); s.id = 'css-clase'; s.textContent = `
.dos .tel28{position:absolute;left:50%;bottom:-14px;width:min(64vw,270px);height:min(66%,400px);margin-left:max(-32vw,-135px);border-radius:32px;padding:8px;background:linear-gradient(120deg,#3b3f47,#14161b 30%,#2a2d34 70%,#0d0e12);box-shadow:0 18px 50px #000b,inset 0 0 0 1.5px #6a707c;transform:translateY(110%);transition:transform .32s cubic-bezier(.3,1.2,.5,1);z-index:6;font-family:-apple-system,system-ui,"Segoe UI",sans-serif;touch-action:none}
.dos .tel28.v{transform:none}
.dos .tel28.esconde{transform:translateY(74%)}
.dos .tel28.vibra{animation:c28v .09s linear infinite}
@keyframes c28v{0%{translate:-2px 1px}50%{translate:2px -1px}}
.dos .tel28 .p{height:100%;border-radius:25px;overflow:hidden;background:#efe8dc;color:#1b1d21;display:flex;flex-direction:column}
.dos .tel28 .cab{padding:11px 14px 8px;background:#2c6a5c;color:#fff;font-size:17px;font-weight:700}
.dos .tel28 .cab small{display:block;font-weight:400;font-size:12px;opacity:.85}
.dos .tel28 .lin{flex:1;min-height:0;padding:8px 9px;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;overflow:hidden}
.dos .tel28 .lin p{margin:0;max-width:88%;padding:7px 10px;font-size:15.5px;line-height:1.25;border-radius:13px 13px 13px 3px;background:#fff;align-self:flex-start}
.dos .tel28 .lin p.yo{align-self:flex-end;background:#d3f2c4;border-radius:13px 13px 3px 13px}
.dos .tel28 .esc{padding:8px 9px 22px;background:#e4dccd;display:grid;gap:7px}
.dos .tel28 .esc button{padding:9px 12px;border-radius:17px;border:1.5px solid #2c6a5c;background:#fff;color:#1b1d21;font-size:15px;line-height:1.22;text-align:left}
.dos .tel28 .caja{min-height:62px;padding:8px 12px;border-radius:17px;background:#fff;font-size:15.5px;line-height:1.25}
.dos .tel28 .caja::after{content:"|";color:#2c6a5c}
.dos .tel28 .pulsa{padding:13px;border-radius:19px;background:#2c6a5c;color:#fff;text-align:center;font-weight:700;font-size:16.5px;position:relative;overflow:hidden}
.dos .tel28 .pulsa i{position:absolute;left:0;top:0;bottom:0;width:0;background:#ffffff38}
.dos .tel28.on .pulsa{background:#1f8f6d;transform:scale(.97)}
.dos .alto:has(.tel28.v) .chapa,.dos .alto:has(.preg28.v) .chapa{opacity:0}
.dos .nota28{position:absolute;padding:7px 15px 8px;border-radius:20px;border:2px dashed #fff8;background:#1d3b30e8;color:#fff;font-size:20px!important;font-weight:600!important;white-space:nowrap;transform:translate(-50%,-50%);z-index:5;animation:c28n .7s infinite alternate;transition:left .5s cubic-bezier(.5,0,.4,1),top .5s cubic-bezier(.6,-.2,.6,1),opacity .5s}
@keyframes c28n{to{box-shadow:0 0 20px #ffe08a;border-color:#ffe08a}}
.dos .nota28.va{animation:none;opacity:0}
.dos .preg28{position:absolute;left:14px;right:14px;bottom:14px;z-index:6;padding:14px 16px 16px;border-radius:20px;background:#f2e4c6;color:#2a1a12;box-shadow:0 12px 40px #000a;transform:translateY(120%);transition:transform .4s cubic-bezier(.3,1.2,.5,1);display:grid;gap:9px}
.dos .preg28.v{transform:none}
.dos .preg28 q{quotes:none;font-size:22px;line-height:1.22;font-weight:600}
.dos .preg28 button{padding:10px 14px;border-radius:14px;border:1.5px solid #a8721f;background:#fff8e6;color:#2a1a12;font-size:19px;line-height:1.2;text-align:left}
.dos .preg28 button.bien{background:#cfe8b8;border-color:#2f6b12;opacity:1!important}
.dos .preg28 button.mal{opacity:.45}
.dos .preg28 small{font-size:18px;line-height:1.25;min-height:0}
@media(max-height:700px){.dos .preg28 q{font-size:18px}.dos .preg28 button{font-size:16px;padding:7px 12px}.dos .nota28{font-size:16px!important}.dos .tel28 .lin p,.dos .tel28 .esc button,.dos .tel28 .caja{font-size:14px}.dos .tel28 .caja{min-height:44px}}
@media(prefers-reduced-motion:reduce){.dos .tel28,.dos .nota28{animation:none!important}}`; document.head.appendChild(s); }
  const D = window.Dos.crear(H, {corte: .665}), {F, esp, pon} = D, U = D.arriba, L = D.abajo, im = {};
  S.musica(.10); D.di('Cambiando de clase…'); D.caja.classList.add('v');
  const LUCES = ['tarde', 'ocaso', 'noche'], CARAS = ['escribe', 'gira', 'mira'], EL = ['juega', 'mira', 'gol'];
  await D.reintenta(async () => { if (!window.CLASE) await D.guion(B + 'datos.js'); const U_ = []; for (const l of LUCES) for (const c of CARAS) U_.push(l + '-' + c); for (const l of ['tarde', 'noche']) for (const c of EL) U_.push('el-' + l + '-' + c); for (const l of ['tarde', 'noche']) U_.push('el-' + l + '-codo'); await Promise.all(U_.map(async n => { im[n] = im[n] || await D.carga(B + n + '.webp'); })); });
  const N = window.CLASE, E = {luz: 'tarde', cara: 'escribe', antes: null, mez: 1, aviso: 0, el: 'juega', brillo: 0, hora: 940, tiza: [], escrito: 0, apuntes: [], gol: [0, 0], fiesta: 0, movilEl: 0, clase: null, pis: null}; window.CLASEE = {E, sub, p, D};
  const cara = c => { if (c === E.cara) return; E.antes = E.cara; E.cara = c; E.mez = 0; };
  const marco = () => D.cubre(U, IW, IH, .5, .75), LET = '"Bradley Hand","Noteworthy","Segoe Print","Comic Sans MS",cursive';
  const plano = (g, M, q, w, h, f) => { const [a, b, , d] = q.map(v => M.px(...v)); g.save(); g.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]); f(); g.restore(); };

  // ---------- El partido de la tele ----------
  const P = {b: [.5, .5], bv: [.2, .1], j: [...Array(10)].map((_, i) => ({e: i < 5 ? 0 : 1, x: i < 5 ? .12 + i * .15 : .88 - (i - 5) * .15, y: .2 + (i * .37 % .65), bx: 0, by: 0})), due: 0, pase: 0, meta: null};
  P.j.forEach(j => { j.bx = j.x; j.by = j.y; });
  const partido = (g, w, h, dt, t) => {
    const loco = E.el !== 'juega'; g.fillStyle = '#2f8a3f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 10; i += 2) { g.fillStyle = '#379848'; g.fillRect(i * w / 10, 0, w / 10, h); } g.strokeStyle = '#eafbe6b0'; g.lineWidth = 3; g.strokeRect(w * .04, h * .13, w * .92, h * .80); g.beginPath(); g.moveTo(w / 2, h * .13); g.lineTo(w / 2, h * .93); g.stroke(); g.beginPath(); g.arc(w / 2, h * .53, h * .14, 0, 7); g.stroke(); g.strokeRect(w * .04, h * .33, w * .12, h * .40); g.strokeRect(w * .84, h * .33, w * .12, h * .40);
    P.pase -= dt; if (P.meta) { P.b[0] += (P.meta[0] - P.b[0]) * Math.min(1, dt * 4); P.b[1] += (P.meta[1] - P.b[1]) * Math.min(1, dt * 4); }
    if (P.pase <= 0 && !E.fiesta) { P.pase = .7 + Math.random() * .6; const mios = P.j.filter(j => j.e === (loco ? 1 : 0)), j = mios[Math.floor(Math.random() * mios.length)]; P.due = P.j.indexOf(j); P.meta = [j.x, j.y]; }
    P.j.forEach((j, i) => { const quieto = loco && j.e === 0; if (!quieto) { const tx = j.bx + (P.b[0] - .5) * .45, ty = j.by + (P.b[1] - .5) * .35 + .05 * Math.sin(t * 1.7 + i); j.x += (tx - j.x) * dt * 2.2; j.y += (ty - j.y) * dt * 2.2; } if (i === P.due && !E.fiesta) P.meta = [j.x + (j.e ? -.018 : .018), j.y]; const x = w * (.06 + j.x * .88), y = h * (.16 + j.y * .72); g.fillStyle = '#0005'; g.beginPath(); g.ellipse(x, y + 13, 11, 4, 0, 0, 7); g.fill(); g.fillStyle = j.e ? '#e4483c' : '#8cc3e6'; g.beginPath(); g.roundRect ? g.roundRect(x - 8, y - 10, 16, 21, 5) : g.rect(x - 8, y - 10, 16, 21); g.fill(); g.fillStyle = '#e6b48d'; g.beginPath(); g.arc(x, y - 14, 6, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; g.beginPath(); g.arc(w * (.06 + P.b[0] * .88), h * (.18 + P.b[1] * .72), 6, 0, 7); g.fill();
    g.fillStyle = '#10151ce8'; g.fillRect(w * .30, 0, w * .40, h * .125); g.font = '700 ' + h * .10 + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8cc3e6'; g.fillText('NEN', w * .38, h * .066); g.fillStyle = '#ff8d80'; g.fillText('RIV', w * .62, h * .066); g.fillStyle = '#fff'; g.fillText(E.gol[0] + ' - ' + E.gol[1], w * .5, h * .066);
    if (E.fiesta) { g.fillStyle = E.fiesta > 0 ? '#1c5f8ee0' : '#8e1c1ce0'; g.fillRect(0, h * .36, w, h * .32); g.fillStyle = '#fff'; g.font = '900 ' + h * (.23 + .02 * Math.sin(t * 14)) + 'px system-ui,sans-serif'; g.fillText(E.fiesta > 0 ? '¡GOOOL!' : '¡NOOOO!', w * .62, h * .53, w * .72); }
  };

  // ---------- Pintar ----------
  D.bucle((dt, t) => {
    E.t = t; D.hora(E.hora); const g = U.g, M = marco(); E.mez = Math.min(1, E.mez + dt * 7);
    if (E.mez < 1 && E.antes) { g.drawImage(im[E.luz + '-' + E.antes], M.x, M.y, M.w, M.h); g.globalAlpha = E.mez; } g.drawImage(im[E.luz + '-' + E.cara], M.x, M.y, M.w, M.h); g.globalAlpha = 1;
    if (E.clase) { // tiza en la pizarra, apuntes en la libreta y reloj
      plano(g, M, N.piz, 285, 120, () => { g.fillStyle = 'rgba(244,243,232,.92)'; g.textAlign = 'left'; g.textBaseline = 'top'; g.font = '700 15px ' + LET; g.fillText(E.clase.asig, 9, 6); g.fillRect(9, 25, 90, 1.2); g.font = '600 13.5px ' + LET; let n = Math.floor(E.escrito); E.clase.titulo.forEach((s, i) => { g.fillText(s.slice(0, Math.max(0, n)), 9, 33 + i * 18); n -= s.length; }); });
      E.apuntes.forEach((s, i) => plano(g, M, i < 2 ? N.izq : N.der, 164, 220, () => { g.fillStyle = '#27407e'; g.font = '600 17px ' + LET; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(s, 10, 14 + (i % 2) * 32, 146); }));
      const [cx, cy] = M.px(...N.reloj[0]), r = cy - M.px(...N.reloj[1])[1], m = E.hora; g.strokeStyle = '#1d1f24'; g.lineCap = 'round'; for (const [a, l, w] of [[m / 720 * 2 * Math.PI, .5, 3.4], [m / 60 * 2 * Math.PI, .78, 2.2]]) { g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * r * l, cy - Math.cos(a) * r * l); g.stroke(); }
    }
    if (E.aviso) { const [x, y] = M.px(...N.cabeza), k = 1 + .18 * Math.sin(t * 16); g.fillStyle = '#ffd23f'; g.strokeStyle = '#5a2408'; g.lineWidth = 7; g.font = '900 ' + 52 * k + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.lineJoin = 'round'; g.strokeText('!', x, y + 4); g.fillText('!', x, y + 4); }
    if (E.halo) { E.halo = Math.max(0, E.halo - dt * .5); g.fillStyle = 'rgba(180,20,20,' + .32 * E.halo + ')'; g.fillRect(0, 0, U.w, U.h); }
    const h = L.g, lz = E.luz === 'noche' ? 'noche' : 'tarde', Q = D.cubre(L, 1100, 858, .5, .28); h.drawImage(im['el-' + lz + '-' + E.el], Q.x, Q.y, Q.w, Q.h);
    h.save(); const q = N.tele.map(v => Q.px(...v)); h.beginPath(); q.forEach((v, i) => i ? h.lineTo(...v) : h.moveTo(...v)); h.closePath(); h.clip(); plano(h, Q, N.tele, 640, 360, () => partido(h, 640, 360, dt, t)); h.restore(); if (E.el === 'gol') h.drawImage(im['el-' + lz + '-codo'], Q.x, Q.y, Q.w, Q.h);
  });

  // ---------- Móvil ----------
  const bocaA = D.boca(D.pa), bocaB = D.boca(D.pb), PROFE = 'right:14px;top:27%;max-width:56vw', NEN = 'right:12px;top:12px;max-width:56vw';
  const tel = pon('tel28', '<div class="p"><div class="cab">Nen<small>en línea</small></div><div class="lin"></div><div class="esc"></div></div>', D.pa), lin = tel.querySelector('.lin'), esc = tel.querySelector('.esc');
  const burbuja = (x, yo) => { const e = document.createElement('p'); if (yo) e.className = 'yo'; e.textContent = x; lin.appendChild(e); while (lin.children.length > 4) lin.firstChild.remove(); };
  const fiesta = async mio => { E.fiesta = mio ? 1 : -1; P.b = [mio ? .99 : .01, .5]; P.meta = [mio ? .99 : .01, .5]; E.gol[mio ? 0 : 1]++; if (mio) F.bien(0); else { F.nota('sawtooth', 220, 150, .7, .06); E.el = 'gol'; } await esp(2100); E.fiesta = 0; P.meta = null; P.pase = 0; P.b = [.5, .5]; E.el = 'juega'; };

  // ---------- Una clase ----------
  const clase = async (c, i) => {
    E.luz = c.luz; E.hora = c.h; E.clase = c; E.escrito = 0; E.apuntes = []; E.cara = 'escribe'; E.el = 'juega'; lin.innerHTML = ''; D.di('', c.asig);
    const lleno = c.titulo.join('').length; let tiza = true; (async () => { while (E.escrito < lleno && D.vivo) { if (E.cara === 'escribe') { E.escrito += .5; if (Math.random() < .3) F.ruido(.04, 'bandpass', 3400, 2600, 3, .05); } await esp(30); } tiza = false; })();
    await esp(900); D.di(i ? p.avisos.notas2 : p.avisos.notas, c.asig);
    // 1. Apuntes: cazar tres palabras antes de que se borren
    for (const n of c.notas) {
      await new Promise(ok => { const b = pon('nota28', n.t, D.pa, 'button'); let k = 0; b.type = 'button';
        const sitio = () => { const [x, y] = marco().px(...N.piz[0]), [x1, y1] = marco().px(...N.piz[2]), a = [[n.x, n.y], [1 - n.x, n.y + .5], [.35, 1.25]][k++ % 3], m = b.offsetWidth / 2 + 8; b.style.left = Math.max(m, Math.min(U.w - m, x + (x1 - x) * a[0])) + 'px'; b.style.top = Math.max(D.caja.querySelector('.di').getBoundingClientRect().bottom + 30, y + (y1 - y) * a[1]) + 'px'; }; sitio(); const v = setInterval(sitio, 2600);
        b.onclick = () => { F.listo(); clearInterval(v); b.onclick = null; const [x, y] = marco().px(...(E.apuntes.length < 2 ? N.izq : N.der)[0]); b.classList.add('va'); b.style.left = x + 40 + 'px'; b.style.top = y + 18 + 'px'; F.ruido(.35, 'bandpass', 5200, 3800, 1.4, .10); setTimeout(() => { E.apuntes.push(n.t); b.remove(); ok(); }, 480); }; });
      await esp(260);
    }
    // 2. Él escribe un mensaje suelto
    D.di(''); if (c.golMio) { await fiesta(true); } E.el = 'mira'; bocaB.di(c.el, 5200, NEN); await esp(1500); F.vibra(); tel.classList.add('esconde', 'vibra'); await esp(700); tel.classList.remove('vibra'); burbuja(c.el); await esp(500); E.el = 'juega'; tel.classList.remove('esconde'); tel.classList.add('v'); D.di(p.avisos.elige);
    esc.innerHTML = c.ops.map((o, k) => '<button type="button" data-k="' + k + '">' + o + '</button>').join('');
    const k = await new Promise(ok => { esc.onclick = e => { const b = e.target.closest('button'); if (b) { esc.onclick = null; F.listo(); ok(+b.dataset.k); } }; }); sub.r[i] = k; const txt = [...c.ops[k]];
    // 3. Escribirla a escondidas: se mantiene pulsado y se suelta cuando la profesora se gira
    esc.innerHTML = '<div class="caja"></div><div class="pulsa"><i></i>Mantén pulsado para escribir</div>'; const cj = esc.querySelector('.caja'), ba = esc.querySelector('.pulsa i'); D.di(i ? p.avisos.esconde2 : p.avisos.esconde); let n = 0, pul = false, castigo = 0, tm = i ? 2.2 : 3.0, est = 'escribe', pill = 0, t0 = performance.now(), parada = 0; E.cara = 'escribe';
    const baja = e => { e.preventDefault(); F.listo(); if (castigo > 0) return; pul = true; try { tel.setPointerCapture(e.pointerId); } catch (x) {} }, sube = () => { pul = false; }; tel.addEventListener('pointerdown', baja); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(x => tel.addEventListener(x, sube));
    const ritmo = Math.max(9, txt.length / 5.2); E.sig = () => est;
    await new Promise(ok => { const f = () => {
      if (!D.vivo) return ok(); const a = performance.now(), dt = Math.min(.05, (a - t0) / 1000); t0 = a; castigo = Math.max(0, castigo - dt); tm -= dt;
      const ve = pul && castigo <= 0; tel.classList.toggle('on', ve); tel.classList.toggle('esconde', !ve && (est === 'mira' || castigo > 0));
      if (ve) { parada = 0; const v = Math.floor(n); n = Math.min(txt.length, n + ritmo * dt); if (Math.floor(n) > v && Math.floor(n) % 2) F.tecla(); cj.textContent = txt.slice(0, Math.floor(n)).join(''); ba.style.width = n / txt.length * 100 + '%'; } else if (est === 'escribe') { parada += dt; if (parada > 4) { D.di(p.avisos.pulsa); parada = -4; } }
      if (est === 'escribe' && tm <= 0) { est = 'aviso'; E.aviso = 1; tm = Math.max(.62, .95 - .12 * i); F.nota('triangle', 520, 700, .16, .09); }
      else if (est === 'aviso' && tm <= 0) { est = 'mira'; E.aviso = 0; cara('gira'); tm = 1.7 + Math.random() * .8; setTimeout(() => { if (est === 'mira') cara('mira'); }, 230); E.gracia = .42; }
      else if (est === 'mira') { E.gracia -= dt; if (ve && E.gracia < 0) { pul = false; castigo = 2.1; tm = 2.3; E.halo = 1; F.mal(); sub.p = (sub.p || 0) + 1; bocaA.di(p.pilla[(sub.p - 1) % p.pilla.length], 2500, PROFE); D.di(p.avisos.pillada); } if (tm <= 0) { est = 'escribe'; cara('gira'); setTimeout(() => { if (est !== 'mira') cara('escribe'); }, 230); tm = 1.8 + Math.random() * 1.7; } }
      if (n >= txt.length) return ok(); requestAnimationFrame(f); }; f(); });
    E.aviso = 0; est = 'fin'; tel.removeEventListener('pointerdown', baja); tel.classList.remove('on', 'esconde'); esc.innerHTML = ''; burbuja(c.ops[k], true); F.nota('sine', 700, 1300, .16, .10); cara('escribe'); S.guardar(); await esp(700);
    // 4. Él suelta el mando para leerla y le meten un gol
    D.di(''); E.el = 'mira'; F.vibra(); await esp(1300); if (c.trasEl) { bocaB.di(c.trasEl, 2600, NEN); burbuja(c.trasEl); await esp(1500); } tel.classList.remove('v'); await fiesta(false); bocaB.di(c.gol, 3200, NEN); await esp(900);
    // 5. La profesora pregunta: la respuesta estaba en los apuntes
    cara('gira'); await esp(230); cara('mira'); bocaA.di(p.avisos.pregunta, 2600, PROFE); await esp(1500); const q = c.preg, ops = [...q.ops].sort(() => Math.random() - .5), ca = pon('preg28', '<q>' + q.q + '</q>' + ops.map((o, j) => '<button type="button" data-j="' + j + '">' + o.x + '</button>').join('') + '<small></small>', D.pa); void ca.offsetWidth; ca.classList.add('v');
    await new Promise(ok => { ca.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; F.listo(); const o = ops[b.dataset.j]; ca.querySelector('small').textContent = o.r || ''; b.disabled = true; if (o.ok) { b.classList.add('bien'); ca.onclick = null; F.bien(4); S.rafaga(...S.centro(b), 30, 4); setTimeout(ok, 1900); } else { b.classList.add('mal'); F.mal(); } }; });
    ca.classList.remove('v'); await esp(420); ca.remove(); cara('escribe');
  };
  const HH = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  E.gol = [0, sub.c]; for (let i = 0; i < sub.c; i++) if (p.clases[i].golMio) E.gol[0]++; E.luz = p.clases[Math.min(sub.c, p.clases.length - 1)].luz; D.di('');
  while (sub.c < p.clases.length) { const c = p.clases[sub.c]; E.clase = null; E.hora = c.h; await D.carton(HH(c.h), c.carton || c.asig, sub.c ? '' : 'Entrar en clase'); await clase(c, sub.c); sub.c++; S.guardar(); }
  D.di(''); await esp(300); await D.fin(); delete window.CLASEE;
  await H.habla('sorpresa', [...((sub.p || 0) ? [p.conPilladas.replace('{n}', sub.p === 1 ? 'una vez' : sub.p + ' veces')] : [p.sinPilladas]), ...p.alFinal]);
};
