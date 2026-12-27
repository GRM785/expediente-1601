// «Recoger antes de que llegue Nieves» (día 29): tres habitaciones cada vez más difíciles, con un tiempo máximo en cada una.
// Paso `recoger` del JSON: {t, dice, dir, salas: [{n, sub, seg, fondo, ayuda, tramos: [textos], sitios: {id: {x, y, w, h, no}}, cosas: [{img, x, y, w, r, a, luego, frota}], frotar: [{img, x, y, w, n, di}], lleno, corto}], nieves: {...}, alFinal}
//   Medidas en tanto por uno de la imagen de fondo (proporción .62). `a` es el sitio al que va la cosa. `frota`: al llegar hay que fregarla ese número de pasadas y luego va a `luego`.
//   eje: solo se desliza en horizontal (la puerta de la terraza).
//   `frotar`: capas que se quitan pasando el dedo (la cama deshecha, migas, manchas). ayuda: enciende el sitio correcto al coger la cosa.
// No se puede perder: al acabarse el tiempo se pasa a la siguiente. Avance: sub.s (sala), sub.r (resultados).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const A = .62, CSS = `
.rec{position:fixed;inset:0;z-index:24;background:#17120e;overflow:hidden;touch-action:none;opacity:0;transition:opacity .5s;color:#fff;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;font-family:"EB Garamond",Georgia,serif}
.rec.v{opacity:1}
.rec button{font:inherit;margin:0;letter-spacing:0;text-transform:none;box-shadow:none}
.rec button::before,.rec button::after{display:none}
.rec .sala{position:absolute;top:0;left:50%;height:100%;aspect-ratio:.62;transform:translateX(-50%)}
.rec .sala img{position:absolute;pointer-events:none;-webkit-user-drag:none}
.rec .sala .fondo{inset:0;width:100%;height:100%}
.rec .cosa{transform-origin:50% 50%;will-change:transform;filter:drop-shadow(0 .5vh .5vh #0006)}
.rec .cosa.en{filter:drop-shadow(0 2.4vh 1.6vh #0007);z-index:900!important}
.rec .cosa.jabon{filter:drop-shadow(0 0 1.4vh #fff) saturate(.7)}
.rec .sitio{position:absolute;border-radius:22px;pointer-events:none;opacity:0;transition:opacity .2s;box-shadow:0 0 0 3px #ffe08a,0 0 34px 8px #ffcf6bb0,inset 0 0 30px #ffcf6b70}
.rec .sitio.v{opacity:1}
.rec .cima{position:absolute;left:14px;right:66px;top:calc(env(safe-area-inset-top) + 10px);pointer-events:none}
.rec .cima small{display:block;width:max-content;max-width:100%;padding:3px 12px 4px;border-radius:12px;background:#170d08d8;font-size:18px;line-height:1.2}
.rec .via{position:relative;height:12px;margin:22px 22px 0 20px;border-radius:7px;background:#170d08b0;border:1.5px solid #fff8e6}
.rec .via i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#7fc77a,#efc04d 60%,#e2483c)}
.rec .via img{position:absolute;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;border:2px solid #fff8e6;background:#e6d3b3;object-fit:cover}
.rec .via b{position:absolute;right:-24px;top:-13px;font-size:26px;line-height:34px}
.rec.prisa .via img{animation:rec-l .25s infinite alternate}
.rec .marca29{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 14px);transform:translateX(-50%);padding:5px 18px 7px;border-radius:18px;background:#170d08e0;font-size:21px;pointer-events:none;white-space:nowrap}
.rec .dicho{position:absolute;left:50%;top:22%;transform:translateX(-50%);width:max-content;max-width:86vw;padding:9px 18px 11px;border-radius:16px;background:#fffdf6;color:#2a1a12;font-size:21px;line-height:1.22;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none;box-shadow:0 8px 24px #0007;z-index:950}
.rec .dicho.v{opacity:1}
.rec .carton{position:absolute;inset:0;z-index:960;display:grid;place-content:center;justify-items:center;text-align:center;padding:0 7vw;background:#0b0705d0;opacity:0;transition:opacity .45s}
.rec .carton.v{opacity:1}
.rec .carton b{font:700 40px/1.1 Cinzel,serif;color:#ffe9a8}
.rec .carton span{margin-top:12px;font-size:23px;line-height:1.3}
.rec .carton button,.rec .chatn button.op{margin-top:24px;padding:12px 28px;border:0;border-radius:26px;background:#fff8e6;color:#3a2412;font-weight:700;font-size:21px}
.rec .chatn{position:absolute;inset:0;z-index:970;display:flex;flex-direction:column;background:#efe8dc;color:#1b1d21;font-family:-apple-system,system-ui,"Segoe UI",sans-serif;transform:translateY(100%);transition:transform .5s cubic-bezier(.2,.9,.3,1)}
.rec .chatn.v{transform:none}
.rec .chatn header{display:flex;align-items:center;gap:12px;padding:calc(env(safe-area-inset-top) + 12px) 64px 12px 16px;background:#2c6a5c;color:#fff}
.rec .chatn header img{width:50px;height:50px;border-radius:50%;background:#e6d3b3;object-fit:cover}
.rec .chatn header b{display:block;font-size:20px}
.rec .chatn header small{font-size:14px;opacity:.85}
.rec .chatn .lin{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:8px;touch-action:pan-y}
.rec .chatn .lin>:first-child{margin-top:auto}
.rec .chatn p{max-width:82%;margin:0;padding:9px 13px;border-radius:4px 16px 16px 16px;background:#fff;font-size:19px;line-height:1.3;align-self:flex-start;box-shadow:0 1px 1px #0002}
.rec .chatn p.yo{align-self:flex-end;background:#d3f2c4;border-radius:16px 4px 16px 16px}
.rec .chatn p.esc{color:#7a7f87;font-style:italic}
.rec .chatn footer{padding:10px 12px calc(env(safe-area-inset-bottom) + 14px);display:grid;gap:9px;background:#e4dccd;min-height:60px}
.rec .chatn button.op{margin:0;padding:12px 16px;font-weight:500;font-size:18px;line-height:1.25;text-align:left;background:#fff;border:1.5px solid #2c6a5c;color:#1b1d21}
@keyframes rec-l{to{transform:scale(1.16) rotate(6deg)}}
@media(max-height:700px){.rec .dicho{font-size:18px}.rec .carton b{font-size:31px}.rec .carton span{font-size:19px}}
@media(prefers-reduced-motion:reduce){.rec *{animation:none!important}}`;
  const carga = u => new Promise(ok => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(true)); i.onerror = () => ok(false); i.src = u; });

  window.PASOS_EXTRA.recoger = async (p, sub, H) => {
    const {S} = H, esp = S.espera, B = p.dir || 'coia/';
    if (!document.getElementById('css-recoger')) { const s = document.createElement('style'); s.id = 'css-recoger'; s.textContent = CSS; document.head.appendChild(s); }
    if (sub.s == null) { await H.intro('senala', p.dice); sub.s = 0; sub.r = []; S.guardar(); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'rec'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    let ac = null; const nota = (f0, f1, dur, vol, tipo = 'sine', en = 0) => { if (!S.sonidoOn()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } const t = ac.currentTime + en, o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .03); } catch (e) {} };
    const F = {coge: () => nota(320, 520, .07, .12), deja: () => nota(210, 120, .1, .22), bien: () => { nota(660, 660, .1, .1); nota(990, 990, .16, .1, 'sine', .08); }, mal: () => nota(190, 130, .22, .16, 'triangle'), frota: () => nota(1500 + Math.random() * 900, 900, .05, .02, 'triangle'), tic: () => nota(1100, 900, .04, .06, 'square'), timbre: () => { nota(780, 770, .7, .2); nota(620, 610, 1.1, .2, 'sine', .55); }, aviso: () => { nota(880, 880, .12, .12); nota(1175, 1175, .2, .12, 'sine', .13); }};
    const via = pon('cima', '<small></small><div class="via"><i></i><img src="' + p.nieves.cara + '" alt=""><b>🚪</b></div>'), lugar = via.firstChild, barra = via.querySelector('i'), cara = via.querySelector('img');
    const cuenta = pon("marca29"), dicho = pon('dicho'); let gT = 0; const di = (t, ms = 2300) => { if (!t) return; dicho.textContent = t; dicho.classList.add('v'); clearTimeout(gT); gT = setTimeout(() => dicho.classList.remove('v'), ms); };
    const carton = async (b, t, btn) => { const c = pon('carton', '<b>' + b + '</b><span>' + t + '</span><button>' + btn + '</button>'); void c.offsetWidth; c.classList.add('v'); await new Promise(ok => { c.lastChild.onclick = ok; }); S.despertar(); c.classList.remove('v'); setTimeout(() => c.remove(), 450); };

    // Las cosas vienen juntas en una lámina (p.lamina = {img, mapa}): se recorta cada una al usarla
    const U = {}; let lam = null; const src = n => U[n] || B + n + '.webp';
    const recorta = async ns => { const L = p.lamina; if (!L) return true; ns = ns.filter(n => L.mapa[n] && !U[n]); if (!ns.length) return true; if (!lam) { const i = new Image(); if (!(await new Promise(ok => { i.onload = () => ok(true); i.onerror = () => ok(false); i.src = B + L.img + '.webp'; }))) return false; lam = i; } const c = document.createElement('canvas'), g = c.getContext('2d'); for (const n of ns) { const [x, y, w, h] = L.mapa[n]; c.width = w; c.height = h; g.drawImage(lam, x, y, w, h, 0, 0, w, h); U[n] = c.toDataURL('image/png'); } return true; };
    const sala = async (Q, n) => {
      const urls = [...new Set([Q.fondo, ...Q.cosas.map(c => c.img), ...Q.cosas.map(c => c.img2).filter(Boolean), ...(Q.frotar || []).map(c => c.img)])];
      while (!(await recorta(urls)) || !(await Promise.all(urls.map(u => carga(src(u))))).every(Boolean)) { caja.classList.add('v'); await carton('Sin conexión', 'No he podido abrir la habitación.', 'Volver a intentarlo'); }
      const z = pon('sala', '<img class="fondo" src="' + B + Q.fondo + '.webp" alt="">'); caja.prepend(z);
      const E = {t: 0, vivo: false, hechas: 0, total: Q.cosas.length + (Q.frotar || []).length, cosas: [], capas: [], dedos: new Map(), fin: false}; window.RECOGER = {E, Q, sub};
      const lado = () => [z.clientWidth, z.clientHeight], luces = {};
      for (const k in Q.sitios) { const s = Q.sitios[k], e = pon('sitio', '', z); e.style.cssText = `left:${(s.x - s.w / 2) * 100}%;top:${(s.y - s.h / 2) * 100}%;width:${s.w * 100}%;height:${s.h * 100}%`; luces[k] = e; }
      for (const c of Q.frotar || []) { const e = pon('', '', z, 'img'); e.src = src(c.img); e.style.cssText = `width:${c.w * 100}%;left:${c.x * 100}%;top:${c.y * 100}%;transform:translate(-50%,-50%);z-index:${c.z || 1}`; E.capas.push({c, e, q: 0}); }
      const pinta = o => { o.e.style.left = o.x * 100 + '%'; o.e.style.top = o.y * 100 + '%'; o.e.style.transform = `translate(-50%,-50%) rotate(${o.r}deg) scale(${o.s})`; };
      Q.cosas.forEach((c, i) => { const e = pon('cosa', '', z, 'img'); e.src = src(c.img); e.style.width = c.w * 100 + '%'; e.style.zIndex = 10 + i; const o = {c, e, x: c.x, y: c.y, r: c.r || 0, s: 1, a: c.a, hecha: false, frota: 0}; pinta(o); E.cosas.push(o); });
      const pone = () => { cuenta.textContent = Q.n + ' · ' + E.hechas + ' de ' + E.total; }; pone(); barra.style.width = '0%'; cara.style.left = '0%'; lugar.textContent = Q.tramos[0];
      const hecho = (x, y) => { E.hechas++; pone(); F.bien(); const r = z.getBoundingClientRect(); S.rafaga(r.left + x * r.width, r.top + y * r.height, 14, 3); if (navigator.vibrate) navigator.vibrate(15); if (E.hechas >= E.total) E.acaba(true); };
      const donde = e => { const r = z.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
      // Coge la cosa más cercana al dedo, con margen generoso para las pequeñas
      const elige = (x, y) => { let m = null, d0 = 1; for (const o of E.cosas) { if (o.hecha || o.en || o.lava) continue; const al = o.c.w * A * (o.e.naturalHeight / o.e.naturalWidth), d = Math.hypot((x - o.x) / Math.max(.055, o.c.w * .55), (y - o.y) / Math.max(.036, al * .55)); if (d < d0 - (m && +o.e.style.zIndex > +m.e.style.zIndex ? -.25 : 0)) { m = o; d0 = Math.min(d0, d); } } return m; };
      const baja = e => { if (!E.vivo) return; const [x, y] = donde(e), lav = E.cosas.find(o => o.lava && Math.hypot((x - o.x) / .16, (y - o.y) / .10) < 1), o = lav ? null : elige(x, y); if (o) { o.en = true; o.dx = o.x - x; o.dy = o.y - y; o.e.classList.add('en'); o.s = o.c.eje ? 1 : 1.12; pinta(o); F.coge(); if (Q.ayuda || o.falla) luces[o.a].classList.add('v'); } E.dedos.set(e.pointerId, {o, x, y, lav}); };
      const mueve = e => { const d = E.dedos.get(e.pointerId); if (!d || !E.vivo) return; const [x, y] = donde(e), largo = Math.hypot((x - d.x) * A, y - d.y); 
        if (d.o) { const o = d.o; o.x = Math.max(.02, Math.min(.98, x + o.dx)); if (!o.c.eje) o.y = Math.max(.02, Math.min(.98, y + o.dy)); else { const s = Q.sitios[o.a]; o.x = Math.max(Math.min(o.c.x, s.x), Math.min(Math.max(o.c.x, s.x), x + o.dx)); } o.r += (0 - o.r) * .12; pinta(o); }
        else { const f = E.cosas.find(o => o.lava && Math.hypot((x - o.x) / .17, (y - o.y) / .11) < 1); if (f) { f.frota += largo; if (Math.random() < .35) F.frota(); f.r += (x - d.x) * 60; pinta(f); if (f.frota > f.c.frota * .12) { f.lava = false; f.e.classList.remove('jabon'); f.a = f.c.luego; f.limpia = true; if (f.c.img2) f.e.src = src(f.c.img2); F.bien(); di(Q.limpio, 1500); } }
          else for (const k of E.capas) { if (k.q >= 1) continue; const al = k.c.w * A * (k.e.naturalHeight / k.e.naturalWidth); if (Math.abs(x - k.c.x) < k.c.w / 2 && Math.abs(y - k.c.y) < al / 2) { k.q = Math.min(1, k.q + largo / (k.c.n * .3)); k.e.style.opacity = 1 - k.q * k.q; if (Math.random() < .3) F.frota(); if (k.q >= 1) hecho(k.c.x, k.c.y); break; } } }
        d.x = x; d.y = y; };
      const sube = e => { const d = E.dedos.get(e.pointerId); E.dedos.delete(e.pointerId); if (!d || !d.o) return; const o = d.o; o.en = false; o.s = 1; o.e.classList.remove('en'); for (const k in luces) luces[k].classList.remove('v'); if (!E.vivo) { pinta(o); return; }
        const cae = Object.keys(Q.sitios).filter(k => { const s = Q.sitios[k]; return Math.abs(o.x - s.x) < s.w / 2 + .02 && Math.abs(o.y - s.y) < s.h / 2 + .015; });
        if (cae.includes(o.a)) { const s = Q.sitios[o.a];
          if (o.c.frota && !o.limpia) { if (E.cosas.filter(q => q.lava).length >= (Q.caben || 2)) { F.mal(); di(Q.lleno); o.y = Math.min(.9, s.y + s.h / 2 + .06); pinta(o); return; } o.lava = true; o.x = s.x + (Math.random() - .5) * s.w * .3; o.y = s.y; o.e.classList.add('jabon'); pinta(o); F.deja(); di(Q.friega, 1700); return; }
          o.hecha = true; if (o.c.eje) { o.x = s.x; pinta(o); } else if (s.queda) { o.s = .9; o.y = s.y; pinta(o); } else { o.x = s.x; o.y = s.y; o.s = .2; o.e.style.transition = 'transform .28s,left .28s,top .28s,opacity .28s'; o.e.style.opacity = 0; pinta(o); } F.deja(); hecho(s.x, s.y); }
        else if (o.c.eje) { F.deja(); pinta(o); } else { const k = cae[0]; F.deja(); pinta(o); if (k) { F.mal(); o.falla = true; di(o.c.no || Q.sitios[k].no); o.e.animate([{translate: '-8px 0'}, {translate: '8px 0'}, {translate: '0 0'}], {duration: 240}); o.x = Math.max(.12, Math.min(.88, o.x + (o.x < .5 ? .1 : -.1))); o.y = Math.min(.92, o.y + .07); pinta(o); } } };
      z.addEventListener('pointerdown', e => { e.preventDefault(); try { z.setPointerCapture(e.pointerId); } catch (x) {} baja(e); }); z.addEventListener('pointermove', mueve); z.addEventListener('pointerup', sube); z.addEventListener('pointercancel', sube);
      caja.classList.add('v'); await carton(Q.n, Q.sub, '¡A recoger!');
      let res; await new Promise(ok => { E.acaba = r => { if (E.fin) return; E.fin = true; E.vivo = false; res = r; ok(); }; E.vivo = true; let a = performance.now(), tr = 0, seg = -1;
        const f = t => { if (E.fin) return; const dt = Math.min(.1, (t - a) / 1000); a = t; if (!document.hidden) E.t += dt * (E.rapido || 1); const k = Math.min(1, E.t / Q.seg); barra.style.width = cara.style.left = k * 100 + '%'; const i = Math.min(Q.tramos.length - 1, Math.floor(k * Q.tramos.length)); if (i !== tr) { tr = i; lugar.textContent = Q.tramos[i]; F.aviso(); } const q = Math.ceil(Q.seg - E.t); if (q <= 10 && q !== seg) { seg = q; caja.classList.add('prisa'); F.tic(); } if (k >= 1) E.acaba(false); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
      for (const o of E.cosas) o.e.classList.remove('en'); for (const k in luces) luces[k].classList.remove('v'); dicho.classList.remove('v'); caja.classList.remove('prisa');
      if (res) { S.SFX.magia(); S.rafaga(innerWidth / 2, innerHeight * .4, 70, 7); } else F.timbre(); sub.r[n] = [E.hechas, E.total]; sub.s = n + 1; S.guardar(); await esp(900);
      await carton(res ? Q.bien[0] : Q.corto[0], (res ? Q.bien[1] : Q.corto[1]).replace('{h}', E.hechas).replace('{t}', E.total), 'Seguir'); z.remove(); delete window.RECOGER;
    };

    S.musica(.08); for (let i = sub.s; i < p.salas.length; i++) await sala(p.salas[i], i);
    // ---------- El mensaje de Nieves: siempre está fatal ----------
    caja.classList.add('v'); [via, cuenta].forEach(e => { e.style.display = 'none'; }); const N = p.nieves, c = pon('chatn', '<header><img src="' + N.cara + '" alt=""><div><b>' + N.nombre + '</b><small>' + N.estado + '</small></div></header><div class="lin"></div><footer></footer>'), lin = c.children[1], pie = c.children[2]; void c.offsetWidth; c.classList.add('v'); await esp(700);
    const dice = async t => { const e = pon('esc', 'escribiendo…', lin, 'p'); lin.scrollTop = 1e6; await esp(700 + t.length * 22); e.className = ''; e.textContent = t; F.aviso(); lin.scrollTop = 1e6; await esp(650); };
    const [h, t] = sub.r.reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]); for (const m of N.mensajes) await dice(m); await dice(h >= t ? N.perfecto : N.nada.replace('{f}', t - h));
    for (const r of N.respuestas) { pie.innerHTML = r.ops.map((o, i) => '<button class="op" data-i="' + i + '">' + o.x + '</button>').join(''); lin.scrollTop = 1e6; const i = await new Promise(ok => { pie.onclick = e => { const b = e.target.closest('button'); if (b) ok(+b.dataset.i); }; }); pie.innerHTML = ''; S.despertar(); pon('yo', r.ops[i].x, lin, 'p'); nota(520, 980, .16, .1); lin.scrollTop = 1e6; await esp(700); await dice(r.ops[i].r); }
    await new Promise(ok => { pie.innerHTML = '<button class="op" style="text-align:center;font-weight:700">' + N.cierra + '</button>'; pie.onclick = e => { if (e.target.closest('button')) ok(); }; });
    caja.classList.remove('v'); await esp(500); caja.remove(); S.musica(); await H.habla('celebra', p.alFinal);
  };
})();
