// «El lunes»: una niebla de voces tapa la puerta de Magisterio. Se disipa frotando con el dedo (humo.js) para oír a la que habla bajito, y luego se elige puerta.
// Paso `lunes` del JSON: {t, dice, rondas: [{voces: [{x, p, s, duro}], vuelve, mueve, susurro, antes, meta}], consejo: [...], elige, mal: [...], aula: [...], alFinal}
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'lunes/', AN = 1800, AL = 1900, PUERTAS = {derecho: [.1834, .464], magisterio: [.536, .8166]}, ARR = 1 - .7514, ABA = 1 - .0402, CSS = `
.lunes{position:fixed;inset:0;z-index:24;background:#191317;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;font-family:"EB Garamond",Georgia,serif}
.lunes.v{opacity:1}
.lunes button{font:inherit;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}
.lunes button::before,.lunes button::after{display:none}
.lunes .ln-esc{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}
.lunes .ln-esc>*{position:absolute}
.lunes .ln-esc>img{left:0;top:0;width:100%;height:100%}
.lunes .ln-hueco{overflow:hidden;background:#120b08;perspective:1400px;visibility:hidden}
.lunes .ln-hueco.v{visibility:visible}
.lunes .nube{position:absolute;inset:0;touch-action:none}
.lunes .ln-hueco>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.lunes .ln-hueco .batiente{position:absolute;inset:0;background-repeat:no-repeat;will-change:transform}
.lunes .ln-sombra{position:absolute;inset:0;background:radial-gradient(80% 60% at 50% 55%,transparent,#0008);pointer-events:none;transition:background-color .8s}
.lunes.gritos .ln-sombra{background-color:#3a060a55}
.lunes .hm-lienzo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.lunes .hm-voces{position:absolute;inset:0;pointer-events:none}
.lunes .hm-voz{position:absolute;left:0;top:0;text-align:center;font-weight:700;line-height:1.02;color:#fff4ea;text-shadow:0 0 14px #ff5a3c,0 2px 5px #000;will-change:transform,opacity}
.lunes .hm-voz span{display:inline-block;white-space:nowrap}
.lunes .hm-voz b{display:inline-block;font-weight:inherit}
.lunes .meta{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 16px);transform:translateX(-50%);width:max-content;max-width:72vw;padding:8px 18px 10px;border-radius:14px;background:#190d0be0;border:1px solid #e6bd62;font-size:21px;font-weight:600;line-height:1.15;text-align:center;color:#ffe9a8;transition:opacity .4s;pointer-events:none}
.lunes .mano{position:absolute;left:50%;top:44%;font-size:64px;line-height:1;margin:-10px 0 0 -30px;pointer-events:none;filter:drop-shadow(0 4px 10px #000);transition:opacity .4s;animation:ln-frota 1.5s infinite ease-in-out}
.lunes .susurro{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 26px);padding:0 22px;text-align:center;pointer-events:none;transition:opacity .4s}
.lunes .susurro small{display:block;font:600 13px Cinzel,serif;color:#ffe9a8;margin-bottom:6px;text-shadow:0 1px 6px #000}
.lunes .susurro p{margin:0;font:italic 31px/1.25 "EB Garamond",Georgia,serif;color:#fff8dc;text-shadow:0 0 22px #ffd76b,0 2px 8px #000;min-height:78px;display:grid;place-items:center}
.lunes .susurro b{font-weight:400;transition:opacity .4s}
.lunes .fuera{opacity:0!important;pointer-events:none!important}
.lunes .brilla{position:absolute;pointer-events:none;opacity:0;transition:opacity .9s;background:radial-gradient(closest-side,#fff3bcc0,#ffd76b50 55%,transparent)}
.lunes .brilla.v{opacity:1;animation:ln-luz 2.2s infinite alternate}
.lunes .ln-linea{position:absolute;left:0;right:0;bottom:0;padding:70px 28px calc(env(safe-area-inset-bottom) + 40px);background:linear-gradient(transparent,#120b08f0 40%);font-size:24px;line-height:1.35;text-align:center;opacity:0;transition:opacity .5s;pointer-events:none}
.lunes .ln-linea.v{opacity:1}
.lunes .ln-linea.nen{font-style:italic;font-size:28px;color:#fff3d0}
.lunes .ln-linea small{display:block;margin-top:12px;font:600 13px Cinzel,serif;color:#ffe08a}
.lunes .aula{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .9s;transform:scale(1.08)}
.lunes .aula.v{opacity:1;transform:none;transition:opacity .9s,transform 9s ease-out}
.lunes .hojita{position:absolute;width:46px;height:60px;background:repeating-linear-gradient(#fffdf4 0 7px,#b9c2cf 7px 8px);box-shadow:0 3px 8px #0006;pointer-events:none;z-index:3}
@keyframes ln-frota{0%,100%{transform:translate(-95px,14px) rotate(-14deg)}25%{transform:translate(85px,-22px) rotate(12deg)}50%{transform:translate(-85px,-6px) rotate(-12deg)}75%{transform:translate(95px,26px) rotate(14deg)}}
@keyframes ln-luz{to{opacity:.55}}
@media(prefers-reduced-motion:reduce){.lunes *{animation:none!important}}`;

  let ac = null;
  const sonido = S => {
    const listo = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0) => { const a = listo(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const silaba = (f, vol, lado) => { const a = listo(); if (!a) return; const t = a.currentTime, d = .1 + Math.random() * .05, o = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(), p = a.createStereoPanner(), v = 500 + Math.random() * 700; p.pan.value = lado; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * (.9 + Math.random() * .35), t); l.type = 'bandpass'; l.Q.value = 2; l.frequency.setValueAtTime(v, t); l.frequency.linearRampToValueAtTime(v * 1.6, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(l).connect(g).connect(p).connect(a.destination); o.start(t); o.stop(t + d + .02); };
    let ruido = null; // susurro: aire con forma de vocal, sin voz
    const soplo = (n, vol) => { const a = listo(); if (!a) return; if (!ruido) { ruido = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } for (let i = 0; i < n; i++) { const t = a.currentTime + i * .2, s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = ruido; l.type = 'bandpass'; l.Q.value = 3; l.frequency.setValueAtTime(1100 + Math.random() * 900, t); l.frequency.linearRampToValueAtTime(1500 + Math.random() * 1500, t + .17); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.linearRampToValueAtTime(.0001, t + .18); s.connect(l).connect(g).connect(a.destination); s.start(t, Math.random() * .7, .2); } };
    let aire = null; const roce = v => { const a = listo(); if (!a) { if (aire) aire.gain.value = 0; return; } if (!aire) { soplo(0, 0); const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), l = a.createBiquadFilter(); s.buffer = b; s.loop = true; l.type = 'bandpass'; l.frequency.value = 620; l.Q.value = .7; aire = a.createGain(); aire.gain.value = 0; aire.fuente = s; aire.filtro = l; s.connect(l).connect(aire).connect(a.destination); s.start(); } aire.gain.setTargetAtTime(v * .16, a.currentTime, .05); aire.filtro.frequency.setTargetAtTime(420 + v * 900, a.currentTime, .08); };
    return {nota, silaba, soplo, roce, callaRoce: () => { if (aire) { try { aire.fuente.stop(); } catch (e) {} aire = null; } }, puf: () => { nota('sine', 300, 70, .5, .22); soplo(2, .22); }, calla: () => nota('sine', 360, 150, .16, .16), grita: () => nota('sawtooth', 240, 430, .13, .05), bien: () => [392, 523, 659, 784].forEach((f, i) => nota('sine', f, f, 1.1, .08, i * .13)), corazon: () => { nota('sine', 70, 45, .16, .5); nota('sine', 60, 40, .16, .35, .22); }, bisagra: () => nota('sawtooth', 160, 240, .7, .015)};
  };

  window.PASOS_EXTRA.lunes = async (p, sub, H) => {
    const {S} = H, F = sonido(S), esp = S.espera, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.getElementById('css-lunes')) { const s = document.createElement('style'); s.id = 'css-lunes'; s.textContent = CSS; document.head.appendChild(s); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'lunes';
    const hueco = (n, dentro) => { const [a, b] = PUERTAS[n]; return `<div class="ln-hueco" data-p="${n}" style="left:${a * 100}%;width:${(b - a) * 100}%;top:${ARR * 100}%;height:${(ABA - ARR) * 100}%">${dentro}<div class="batiente"></div></div>`; };
    caja.innerHTML = '<div class="ln-esc"><img src="' + B + 'puertas.webp" alt="Dos puertas: a la izquierda, Derecho, de madera oscura. A la derecha, Magisterio, amarilla y con dibujos de niños." draggable="false">' + hueco('derecho', '') + hueco('magisterio', '<img src="' + B + 'aula.webp" alt="" draggable="false">') + '<div class="brilla"></div></div><div class="ln-sombra"></div><div class="nube"></div><div class="meta fuera" role="status"></div><div class="susurro fuera"><small></small><p></p></div><img class="aula" src="' + B + 'aula.webp" alt="Un aula de primaria. En la pizarra pone: ¡Buenos días, profe Lucía!" draggable="false"><div class="ln-linea" role="status"></div>';
    document.body.appendChild(caja);
    const q = s => caja.querySelector(s), esc = q('.ln-esc'), sus = q('.susurro'), linea = q('.ln-linea'), aula = q('.aula'), bri = q('.brilla'), meta = q('.meta');
    const cargada = im => im.complete && im.naturalWidth ? Promise.resolve(true) : new Promise(ok => { im.onload = () => ok(true); im.onerror = () => ok(false); });
    while (!(await cargada(esc.children[0]))) { const m = document.createElement('div'); m.style.cssText = 'position:absolute;inset:0;z-index:9;background:#191317;display:grid;place-content:center;gap:16px;justify-items:center;font-size:20px;text-align:center;padding:30px'; m.innerHTML = 'No he podido cargar esta parte. Mira si tienes conexión.<button style="padding:12px 20px;border-radius:16px;border:0;background:#fffdf6;color:#3a2412;font-weight:700">Volver a intentarlo</button>'; caja.appendChild(m); caja.classList.add('v'); await new Promise(ok => { m.querySelector('button').onclick = ok; }); m.remove(); esc.children[0].src = B + 'puertas.webp?' + Date.now(); }
    // Las hojas de las puertas son recortes de la misma imagen
    for (const h of caja.querySelectorAll('.ln-hueco')) { const [a, b] = PUERTAS[h.dataset.p], ba = h.querySelector('.batiente'), w = b - a, al = ABA - ARR; ba.style.cssText = `background-image:url(${B}puertas.webp);background-size:${100 / w}% ${100 / al}%;background-position:${a / (1 - w) * 100}% ${ARR / (1 - al) * 100}%;transform-origin:${h.dataset.p === 'derecho' ? '0' : '100%'} 50%`; }
    { const [a, b] = PUERTAS.magisterio; bri.style.cssText = `left:${(a - .12) * 100}%;width:${(b - a + .24) * 100}%;top:${(ARR - .14) * 100}%;height:${(ABA - ARR + .24) * 100}%`; }
    let e = 1, x = .324, viaje = null; const centro = {derecho: .324, magisterio: .676};
    const coloca = () => { e = innerHeight / AL; if (AN * e < innerWidth) e = innerWidth / AN; esc.style.width = AN * e + 'px'; esc.style.height = AL * e + 'px'; const w = AN * e, t = Math.max(innerWidth - w, Math.min(0, innerWidth / 2 - x * w)); esc.style.transform = `translate(${t}px,${(innerHeight - AL * e) / 2}px)`; };
    const ir = (a, ms = 1300) => new Promise(ok => { const de = x, i = performance.now(), f = () => { const k = Math.min(1, (performance.now() - i) / ms); x = de + (a - de) * k * k * (3 - 2 * k); coloca(); k < 1 ? requestAnimationFrame(f) : ok(); }; f(); });
    coloca(); addEventListener('resize', coloca); void caja.offsetWidth; caja.classList.add('v'); S.musica(.04);
    const toque = () => new Promise(ok => setTimeout(() => caja.addEventListener('click', ok, {once: true}), 450));
    const di = async (t, cls = '', espera = true) => { linea.className = 'ln-linea ' + cls; linea.innerHTML = t + (espera ? '<small>toca para seguir ▸</small>' : ''); void linea.offsetWidth; linea.classList.add('v'); if (espera) { await toque(); linea.classList.remove('v'); await esp(350); } };
    let gritan = 0; const charla = setInterval(() => { if (document.hidden || gritan < .05) return; for (let i = 0; i < 3; i++) if (Math.random() < .25 + gritan * .55) F.silaba([115, 150, 210, 260][Math.floor(Math.random() * 4)], .012 + .075 * gritan, Math.random() * 1.6 - 1); }, 125);
    const prueba = window.LUNES = {sub, F}; let humo = null;
    const guion = u => new Promise(ok => { const g = document.createElement('script'); g.src = u; g.onload = () => ok(true); g.onerror = () => { g.remove(); ok(false); }; document.head.appendChild(g); });

    // ---- Rondas de voces ----
    sub.r = sub.r || 0;
    try {
      if (!sub.i) { await H.habla('saluda', p.dice); sub.i = 1; S.guardar(); }
      if (sub.r < p.rondas.length) { for (let i = 0; i < 40 && !window.Humo; i++) if (!(await guion('humo.js'))) await esp(1500); x = centro.magisterio; coloca(); humo = window.Humo.crear(q('.nube'), caja); prueba.humo = humo; }
      while (sub.r < p.rondas.length) {
        const r = p.rondas[sub.r], letras = [...r.susurro]; await ir(centro.magisterio, 400);
        sus.children[0].textContent = 'Alguien habla muy bajito'; sus.children[1].innerHTML = '<span>' + letras.map(l => '<b>' + l + '</b>').join('') + '</span>'; const ls = [...sus.querySelectorAll('b')], orden = letras.map((_, i) => (i * 7 + 3) % 11 / 11 * .8 + .12); ls.forEach((l, i) => { l.style.opacity = letras[i] === ' ' ? 1 : 0; });
        caja.classList.add('gritos'); F.grita(); gritan = 1; meta.textContent = r.meta; let mano = null, lista = false;
        const limpio = humo.ronda(r.voces, r, (que, v, m) => {
          if (que === 'rota') { F.puf(); S.rafaga(m.left + m.width / 2, m.top + m.height / 2, 12, 3); if (navigator.vibrate) navigator.vibrate(30); return; }
          gritan = v; F.roce(humo.soplo); const c = 1 - v; ls.forEach((l, i) => { if (letras[i] !== ' ') l.style.opacity = c > orden[i] ? 1 : 0; });
          if (mano && humo.frotado > 160) { const z = mano; mano = null; z.style.opacity = 0; setTimeout(() => z.remove(), 400); }
          if (lista && !mano && !humo.frotado && performance.now() - lista > 7000) saca();
        });
        const saca = () => { mano = document.createElement('div'); mano.className = 'mano'; mano.textContent = '👆'; caja.appendChild(mano); };
        await esp(1300); if (r.antes) await H.habla(sub.r ? 'piensa' : 'senala', r.antes); humo.frotado = 0; lista = performance.now(); meta.classList.remove('fuera'); sus.classList.remove('fuera'); if (!sub.r) saca();
        await limpio; if (mano) mano.remove(); gritan = 0; F.roce(0); caja.classList.remove('gritos'); ls.forEach(l => { l.style.opacity = 1; }); meta.classList.add('fuera');
        S.musica(.0001); await esp(900); sus.classList.add('fuera'); F.corazon(); await esp(380); bri.classList.add('v'); F.soplo(letras.filter(l => l === ' ').length * 2 + 2, .16); await di('«' + r.susurro + '»', 'nen'); bri.classList.remove('v'); S.musica(.04);
        sub.r++; S.guardar();
      }
      if (humo) { humo.fin(); humo = null; }
      // ---- El consejo y la elección ----
      caja.classList.remove('gritos');
      if (!sub.c) { await ir(.5, 1200); for (const l of p.consejo) await di(l.t || l, l.nen ? 'nen' : ''); sub.c = 1; S.guardar(); } else x = .5, coloca();
      await di(p.elige, '', false); bri.classList.add('v'); let fallos = 0;
      for (;;) {
        const cual = await new Promise(ok => { let d = null, mov = 0; prueba.elige = ok; caja.onpointerdown = ev => { d = ev.clientX; mov = 0; }; caja.onpointermove = ev => { if (d == null) return; const dx = ev.clientX - d; d = ev.clientX; mov += Math.abs(dx); const m = innerWidth / 2 / (AN * e); x = Math.max(m, Math.min(1 - m, x - dx / (AN * e))); coloca(); };
          caja.onpointerup = ev => { d = null; if (mov > 9) return; const r = esc.getBoundingClientRect(), u = (ev.clientX - r.left) / r.width, w = (ev.clientY - r.top) / r.height; for (const n in PUERTAS) if (u > PUERTAS[n][0] - .02 && u < PUERTAS[n][1] + .02 && w > ARR - .04) ok(n); }; });
        caja.onpointerdown = caja.onpointermove = caja.onpointerup = null; await ir(centro[cual], 700);
        const h = q('[data-p=' + cual + ']'), ba = h.querySelector('.batiente'); h.classList.add('v'); F.bisagra();
        if (cual === 'derecho') { ba.animate([{transform: 'none'}, {transform: 'rotateY(24deg)', offset: .3}, {transform: 'rotateY(24deg)', offset: .72}, {transform: 'none', offset: .8}, {transform: 'none'}], {duration: 1500, easing: 'ease-out'}); const r = h.getBoundingClientRect(); await esp(350); S.SFX.papel();
          for (let i = 0; i < 16 && !calma; i++) { const o = document.createElement('i'); o.className = 'hojita'; o.style.left = r.right - 40 + 'px'; o.style.top = r.top + r.height * (.2 + Math.random() * .6) + 'px'; caja.appendChild(o); const a = 60 + Math.random() * 220, g = Math.random() * 720 - 360; o.animate([{transform: 'none', opacity: 0}, {transform: 'none', opacity: 1, offset: .04}, {opacity: 1, transform: `translate(${a * .6}px,${-90 - Math.random() * 120}px) rotate(${g * .5}deg)`, offset: .35}, {transform: `translate(${a}px,${innerHeight}px) rotate(${g}deg)`}], {duration: 1700 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.6,1)', delay: i * 35, fill: 'backwards'}).onfinish = () => o.remove(); }
          await esp(850); S.SFX.golpe(); await esp(400); h.classList.remove('v'); await di(p.mal[Math.min(fallos++, p.mal.length - 1)]); await di(p.elige, '', false); continue; }
        linea.classList.remove('v'); bri.classList.remove('v'); ba.animate([{transform: 'none'}, {transform: 'rotateY(-84deg)'}], {duration: 1500, easing: 'ease-in-out', fill: 'forwards'}); await esp(1100); F.bien();
        const r = h.getBoundingClientRect(), z = innerHeight / r.height * 1.05, cx = r.left + r.width / 2, cy = r.top + r.height / 2, b = esc.style.transform; esc.style.transformOrigin = '0 0'; esc.style.transition = 'transform 1.7s ease-in'; const [tx, ty] = b.match(/-?[\d.]+/g).map(Number); esc.style.transform = `translate(${innerWidth / 2 - (cx - tx) * z}px,${innerHeight / 2 - (cy - ty) * z}px) scale(${z})`; await esp(1250); aula.classList.add('v'); break;
      }
      await esp(900); S.SFX.magia(); S.rafaga(innerWidth / 2, innerHeight * .4, 110, 8); S.musica();
      for (const l of p.aula) await di(l);
      await H.habla('celebra', p.alFinal);
    } finally { clearInterval(charla); F.callaRoce(); if (humo) humo.fin(); removeEventListener('resize', coloca); }
    caja.classList.remove('v'); await esp(600); caja.remove(); delete window.LUNES;
  };
})();
