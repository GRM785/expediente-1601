// «El despertar»: la habitación vista desde la cama. Pasa por seis momentos (sub.f): enfocar a la familia, la espera, la puerta, las preguntas de Lucía, la maleta y la ficha.
// Paso `despertar` del JSON: {t, dice, gente: [{n, frase, lon, foco}], falta, espera: {dice, cosas: [...]}, puerta: {...}, preguntas: {...}, maleta: {...}, ficha: {...}, alFinal}
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'despertar/', CSS = `
.desp{position:fixed;inset:0;z-index:24;background:#05080c;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none}
.desp.v{opacity:1}
.desp>canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.desp button{font:inherit;color:inherit;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}
.desp .resp button::before,.desp .resp button::after,.desp .ruedas button::before,.desp .ruedas button::after,.desp .pregu::before{display:none}
.desp .hora{position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 12px);padding:7px 15px;border-radius:12px;background:#0a1418d8;border:1px solid #9fd8d0;color:#dffaf4;font:700 19px Cinzel,serif;pointer-events:none;transition:opacity .4s}
.desp .chapa{position:absolute;left:16px;top:calc(env(safe-area-inset-top) + 58px);font:italic 16px "EB Garamond",Georgia,serif;color:#fff3d6;text-shadow:0 1px 6px #000,0 0 12px #000;pointer-events:none}
.desp.con-nervios .chapa{top:calc(env(safe-area-inset-top) + 72px)}
.desp .quien{position:absolute;left:50%;top:calc(env(safe-area-inset-top) + 90px);transform:translateX(-50%);display:flex;gap:8px;pointer-events:none;transition:opacity .4s}
.desp .quien span{min-width:58px;padding:5px 9px;border-radius:16px;border:1.5px dashed #dffaf4b0;background:#0a141880;text-align:center;font:600 15px "EB Garamond",Georgia,serif;transition:all .4s}
.desp .quien .si{background:#fff8e6;color:#3a2412;border:1.5px solid #e6bd62;transform:scale(1.04)}
.desp .quien .late{animation:dp-late 1.1s infinite alternate}
.desp .etq{position:absolute;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .4s;width:max-content;max-width:230px;text-align:center}
.desp .etq.v{opacity:1}
.desp .etq b{display:inline-block;padding:3px 16px 5px;border-radius:8px;background:#fff8e6;color:#3a2412;font:700 23px/1.1 "EB Garamond",Georgia,serif;box-shadow:0 4px 14px #0007}
.desp .etq em{display:block;margin-top:5px;font:italic 18px/1.2 "EB Garamond",Georgia,serif;text-shadow:0 1px 6px #000,0 0 14px #000}
.desp .abajo{position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 22px);display:grid;justify-items:center;gap:12px;pointer-events:none}
.desp .txt{max-width:88vw;padding:9px 18px;border-radius:14px;background:#0a1418d8;font:19px/1.3 "EB Garamond",Georgia,serif;text-align:center;transition:opacity .35s}
.desp .txt:empty{opacity:0}
.desp .aro{position:relative;width:min(84vw,360px);height:78px;border-radius:39px;pointer-events:auto;touch-action:none;overflow:hidden;background:linear-gradient(#11161b,#2d353c 45%,#0c1014);border:2px solid #5b666e;box-shadow:0 8px 24px #000a,inset 0 0 18px #000;transition:opacity .4s}
.desp .aro i{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0006 0 5px,#ffffff1c 5px 7px,transparent 7px 14px);-webkit-mask:linear-gradient(90deg,transparent,#000 20% 80%,transparent);mask:linear-gradient(90deg,transparent,#000 20% 80%,transparent)}
.desp .aro s{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;background:#ffcf6b;box-shadow:0 0 10px #ffcf6b;text-decoration:none}
.desp .aro u{position:absolute;left:0;bottom:0;height:5px;background:#8ff0c0;width:0;text-decoration:none}
.desp .fuera{opacity:0!important;pointer-events:none!important}
.desp .lista{display:grid;grid-template-columns:1fr 1fr;gap:7px;width:min(92vw,400px);transition:opacity .4s}
.desp .lista span{padding:8px 10px;border-radius:12px;background:#0a1418d8;border:1px solid #9fd8d070;font:17px/1.15 "EB Garamond",Georgia,serif;text-align:center}
.desp .lista .si{background:#1d4a3ae0;border-color:#8ff0c0;color:#c9f7df;text-decoration:line-through}
.desp .lista .leido{background:#fff4cfe8;border-color:#e6bd62;color:#3a2412;font-weight:600}
.desp .plano>img.lejos{filter:blur(7px) brightness(.6)}
.desp .plano>img.nota{position:relative;max-width:min(84vw,400px);max-height:58vh;margin-bottom:110px;border-radius:3px;box-shadow:0 18px 50px #000d;transform:translateY(60px) rotate(5deg) scale(.6);opacity:0;transition:transform .6s cubic-bezier(.2,.9,.3,1.1),opacity .3s}
.desp .plano.v>img.nota{transform:rotate(-1.8deg);opacity:1}
.desp .pie .sabes{display:block;margin-top:8px;font-size:19px;color:#ffe9a8}
.desp .brillo{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px;border-radius:50%;border:2px solid #ffe08a;box-shadow:0 0 18px #ffcf6b,inset 0 0 12px #ffcf6b80;pointer-events:none;opacity:0;transition:opacity .5s}
.desp .brillo.v{opacity:1;animation:dp-pulso 1.3s infinite}
.desp .plano{position:absolute;inset:0;z-index:4;background:#05080c;opacity:0;transition:opacity .45s;display:grid;place-items:center;overflow:hidden}
.desp .plano.v{opacity:1}
.desp .plano>img.fondo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.12);transition:transform 6s ease-out}
.desp .plano.v>img.fondo{transform:scale(1)}
.desp .pie{position:absolute;left:0;right:0;bottom:0;padding:60px 26px calc(env(safe-area-inset-bottom) + 34px);background:linear-gradient(transparent,#05080ce8 38%);font:21px/1.35 "EB Garamond",Georgia,serif;text-align:center}
.desp .pie small{display:block;margin-top:10px;font:600 13px Cinzel,serif;color:#ffe08a}
.desp .puerta{position:absolute;left:50%;top:50%;perspective:1500px}
.desp .puerta>*{position:absolute;inset:0;width:100%;height:100%}
.desp .vano{overflow:hidden}
.desp .vano .ella{position:absolute;left:50%;bottom:9.3%;height:59%;transform-origin:50% 100%;will-change:transform,filter}
.desp .hoja{transform-origin:86.45% 50%;will-change:transform}
.desp .hoja img{position:absolute;inset:0;width:100%;height:100%}
.desp .dp-carta{position:relative;font:italic 27px/1.4 "EB Garamond",Georgia,serif;text-align:center;padding:0 30px;text-shadow:0 2px 10px #000}
.desp .nervios{position:absolute;left:14px;right:64px;top:calc(env(safe-area-inset-top) + 12px);padding:7px 14px 11px;border-radius:14px;background:#0a1418d8;border:1px solid #ffb3a0;font:700 14px Cinzel,serif;pointer-events:none;z-index:3}
.desp .nervios div{height:11px;margin-top:6px;border-radius:7px;background:#0008;overflow:hidden}
.desp .nervios i{display:block;height:100%;border-radius:7px;background:linear-gradient(90deg,#8ff0c0,#ffd86b 50%,#ff5a4c);background-size:calc(100vw - 110px) 100%;width:60%;transition:width .5s}
.desp .pregu{position:absolute;overflow:visible;left:0;top:0;z-index:2;max-width:235px;padding:11px 17px;border-radius:24px;border:0;background:#fffdf6;color:#3a1c12;font:700 20px/1.15 "EB Garamond",Georgia,serif;text-align:center;box-shadow:0 7px 20px #0009;cursor:pointer;transition:opacity .2s,background .2s}
.desp .pregu::after{content:"";position:absolute;top:auto;width:0;height:0;background:none;animation:none;transform:none;opacity:1;left:50%;bottom:-13px;margin-left:-9px;border:9px solid transparent;border-top-color:#fffdf6;border-bottom-width:5px}
.desp .pregu.ya{background:#ffe9a8;z-index:3}.desp .pregu.ya::after{border-top-color:#ffe9a8}
.desp .pregu.adios{opacity:0}
.desp .pregu.gran{font-size:27px;max-width:290px;padding:18px 24px}
.desp .resp{display:grid;gap:8px;width:min(90vw,390px);pointer-events:auto}
.desp .resp button{padding:12px 16px;border-radius:15px;border:1.5px solid #e6bd62;background:#2b1a10f2;color:#fff3d6;font:600 19px/1.15 "EB Garamond",Georgia,serif}
.desp .resp button:active{background:#5a3818}
.desp .ruedas{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 90px);display:flex;justify-content:center;gap:10px}
.desp .ruedas div{width:66px;text-align:center;background:linear-gradient(#0c0e10,#33393f 50%,#0c0e10);border:2px solid #cfd6da;border-radius:12px;overflow:hidden}
.desp .ruedas button{display:block;width:100%;height:40px;padding:0;border:0;border-radius:0;background:none;color:#ffe08a;font:20px system-ui}
.desp .ruedas b{display:block;font:700 40px/52px Cinzel,serif;background:#0007}
.desp .ruedas.mal{animation:dp-no .4s}
.desp .hoja-papel{position:relative;width:min(88vw,400px);border-radius:4px;box-shadow:0 14px 44px #000c;transform:rotate(-1.6deg);margin-bottom:120px}
@keyframes dp-late{to{background:#c8202c;border-color:#fff}}
@keyframes dp-pulso{50%{transform:var(--t) scale(1.35);opacity:.4}}
@keyframes dp-no{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}
@media(prefers-reduced-motion:reduce){.desp *{animation:none!important}}`;

  let ac = null;
  const sonido = S => {
    const listo = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0, lado = 0) => { const a = listo(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), g = a.createGain(), p = a.createStereoPanner(); p.pan.value = lado; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(p).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    // Murmullo: sílabas sin palabras, como se oye a la gente al despertar
    const habla = (f, n, vol, ritmo = .13, grave = 900) => { const a = listo(); if (!a) return; for (let i = 0; i < n; i++) { const t = a.currentTime + i * ritmo + Math.random() * .03, d = ritmo * .85, o = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(), v = 400 + Math.random() * 500; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * (.9 + Math.random() * .3), t); o.frequency.linearRampToValueAtTime(f * (.85 + Math.random() * .4), t + d); l.type = 'bandpass'; l.Q.value = 2.4; l.frequency.setValueAtTime(v, t); l.frequency.linearRampToValueAtTime(Math.min(grave, v * 1.7), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .025); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(l).connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); } };
    return {nota, habla, pip: () => nota('sine', 880, 880, .08, .035), clic: () => nota('triangle', 340, 190, .04, .09), bien: () => [523, 659, 784].forEach((f, i) => nota('triangle', f, f, .4, .1, i * .08)), nudillo: () => [0, .2, .4].forEach(c => { nota('sine', 210, 85, .1, .55, c, .5); nota('square', 900, 300, .02, .07, c, .5); }), paso: k => { nota('sine', 130, 60, .1, .08 + k * .4, 0, .6); nota('triangle', 1700, 900, .025, .015 + k * .06, .05, .6); }, bisagra: () => nota('sawtooth', 190, 260, .5, .012), corazon: () => { nota('sine', 70, 45, .16, .5); nota('sine', 60, 40, .16, .35, .22); }};
  };

  window.PASOS_EXTRA.despertar = async (p, sub, H) => {
    const {S} = H, F = sonido(S), calma = matchMedia('(prefers-reduced-motion: reduce)').matches, esp = S.espera;
    if (!document.getElementById('css-desp')) { const s = document.createElement('style'); s.id = 'css-desp'; s.textContent = CSS; document.head.appendChild(s); }
    const guion = u => new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s); });
    const reintenta = async f => { while (!(await f().then(r => r !== false, () => false))) { const a = document.createElement('div'); a.className = 'plano v'; a.style.cssText = 'z-index:9;align-content:center;gap:18px;text-align:center'; a.innerHTML = '<div class="dp-carta">No he podido cargar la habitación. Mira si tienes conexión.</div><div class="resp"><button>Volver a intentarlo</button></div>'; caja.appendChild(a); await new Promise(ok => { a.querySelector('button').onclick = ok; }); a.remove(); } };
    sub.f = sub.f || 0; const va = n => { sub.f = n; S.guardar(); };
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'desp'; document.body.appendChild(caja);
    caja.addEventListener('dragstart', e => e.preventDefault()); const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const hora = pon('hora fuera'), quien = pon('quien fuera'), abajo = pon('abajo'), txt = pon('txt', '', abajo), brillo = pon('brillo');
    if (p.chapa) pon('chapa', p.chapa); const di = t => { txt.textContent = t || ''; };
    if (!window.Visor) await reintenta(() => guion('escenario.js'));
    const V = await window.Visor.crear(caja, {lon: [-118, 118], lat: [-60, 48], fov: 72});
    const trae = (...n) => reintenta(() => Promise.all(n.map(x => V.carga(x, B + x + '.webp'))));
    const fotos = (...n) => n.forEach(x => { new Image().src = B + x; });
    const ojos = (a, ms) => new Promise(ok => { const de = V.parpados, i = performance.now(), f = () => { const k = Math.min(1, (performance.now() - i) / ms); V.parpados = de + (a - de) * k * k * (3 - 2 * k); k < 1 ? requestAnimationFrame(f) : ok(); }; f(); });
    const toque = (e, ms = 350) => new Promise(ok => setTimeout(() => e.addEventListener('click', ok, {once: true}), ms));
    // Primer plano a pantalla completa con una frase
    const plano = async (img, frase, t = 'toca para volver', nota) => { const c = pon('plano', '<img class="fondo' + (nota ? ' lejos' : '') + '" src="' + B + img + '" alt="">' + (nota ? '<img class="nota" src="' + B + nota.img + '" alt="' + nota.alt + '">' : '') + '<div class="pie">' + frase + '<small>' + t + ' ▸</small></div>'); void c.offsetWidth; c.classList.add('v'); S.SFX.papel(); setTimeout(() => { V.pausa = c.isConnected; }, 500); await toque(c); V.pausa = false; c.classList.remove('v'); await esp(420); c.remove(); };
    const prueba = window.DESPERTAR = {V, sub, F};
    const pulso = setInterval(() => { if (sub.f < 3 && !document.hidden) F.pip(); }, 1150);

    // ---------- 0. Abrir los ojos y enfocar a cada uno ----------
    const enfocar = async () => {
      await trae('dia'); V.pon('dia'); V.parpados = 1; V.borroso = 6.4; V.lon = 0; V.lat = -2; V.vaiven = calma ? 0 : 1.1; V.doble = calma ? 0 : 1; caja.classList.add('v');
      const G = p.gente; sub.g = sub.g || {};
      const zonas = () => { V.zonas = G.map((g, i) => [g.lon, g.lat, g.an, g.al, p.nitidos && sub.g[i] ? 0 : 3.1]); }; zonas(); // con dibujos de la familia (`nitidos`), cada uno se queda enfocado al reconocerlo
      quien.innerHTML = G.map(g => '<span>?</span>').join('') + '<span>?</span>'; const marca = () => G.forEach((g, i) => { if (sub.g[i]) { quien.children[i].textContent = g.n; quien.children[i].className = 'si'; } }); marca();
      hora.textContent = '13:00';
      if (!Object.keys(sub.g).length) { // tres toques para despegar los párpados
        di('Pesan mucho los ojos. Toca para abrirlos.'); V.quieto = true;
        for (const a of [.72, .5, 0]) { await toque(caja, 60); F.corazon(); if (navigator.vibrate) navigator.vibrate(20); await ojos(Math.max(0, a - .3), 380); if (a) await ojos(a, 420); }
        V.quieto = false;
      } else await ojos(0, 900);
      hora.classList.remove('fuera'); quien.classList.remove('fuera');
      const aro = pon('aro', '<i></i><s></s><u></u>', abajo), raya = aro.children[0], lleno = aro.children[2], eti = G.map(g => pon('etq', '<b>' + g.n + '</b><em>' + g.frase + '</em>'));
      let foco = .02, d = null, dentro = 0, cual = -1, sueno = 0, toco = 0, clic = 0;
      aro.onpointerdown = e => { d = e.clientX; aro.setPointerCapture(e.pointerId); };
      aro.onpointermove = e => { if (d == null) return; const x = e.clientX - d; d = e.clientX; foco = Math.max(0, Math.min(1, foco + x / 430)); clic += Math.abs(x); if (clic > 15) { clic = 0; F.clic(); } };
      aro.onpointerup = aro.onpointercancel = () => { d = null; };
      V.alToque = () => { toco = 1; };
      di('Mira alrededor con el dedo. Hay gente en la habitación.');
      await new Promise(ok => {
        prueba.pon = f => { foco = f; }; prueba.cual = () => cual;
        V.alCuadro = (dt, t) => {
          raya.style.backgroundPositionX = foco * 430 + 'px';
          let c = -1, m = 17; G.forEach((g, i) => { const a = Math.abs(g.lon - V.lon); if (a < m) { m = a; c = i; } }); cual = c;
          // sueño: los párpados caen poco a poco; un toque los abre
          const n = Object.keys(sub.g).length; if (toco) { toco = 0; if (sueno > .25) F.corazon(); sueno = 0; } sueno = Math.min(1, sueno + dt / (15 - n * 2.2)); const obj = sueno > .42 ? Math.min(.8, (sueno - .42) * 1.5) : 0; V.parpados += (obj - V.parpados) * Math.min(1, dt * 6);
          const g = G[c], bueno = g ? g.foco + .05 * Math.sin(t * (.5 + n * .18) + c) : .5, dif = Math.abs(foco - bueno), hecho = g && sub.g[c];
          const quiero = hecho ? .5 + Math.min(1, dif) * 2 : g ? Math.min(6.2, dif * 13) : 3.6 + Math.sin(t * .7) * .5; V.borroso += (quiero - V.borroso) * Math.min(1, dt * 7); V.doble = calma ? 0 : Math.min(1, V.borroso / 4);
          if (g && !hecho) { if (dif < .075 && V.parpados < .45) dentro += dt; else dentro = Math.max(0, dentro - dt * 1.6); if (sueno < .5) di(dif < .075 ? 'Ahí… no lo sueltes.' : 'Alguien. Gira el aro para enfocar.'); } else { dentro = 0; if (sueno < .5) di(g ? '' : 'Mira a los lados. Quedan ' + (G.length - n) + '.'); }
          if (sueno >= .5) di('Se te cierran los ojos. Toca la habitación para parpadear.');
          lleno.style.width = Math.min(100, dentro / 1.25 * 100) + '%';
          eti.forEach((e, i) => { const q = V.donde(G[i].lon, G[i].cab); e.classList.toggle('v', !!sub.g[i] && q[2] && q[0] > -60 && q[0] < innerWidth + 60); e.style.transform = `translate(${q[0]}px,${Math.max(215, q[1])}px) translate(-50%,-100%)`; });
          if (dentro > 1.25) { sub.g[c] = 1; S.guardar(); dentro = 0; sueno = 0; marca(); zonas(); F.bien(); F.habla([210, 120, 240, 135][c % 4], 6, .12); if (navigator.vibrate) navigator.vibrate(35); if (Object.keys(sub.g).length === G.length) { V.alCuadro = null; setTimeout(ok, 2600); di(''); V.borroso = .6; const [x, y] = V.donde(G[c].lon, G[c].cab); eti[c].style.transform = `translate(${x}px,${Math.max(215, y)}px) translate(-50%,-100%)`; eti[c].classList.add('v'); V.parpados = 0; } }
        };
      });
      aro.remove(); V.alToque = null; eti.forEach(e => e.remove()); quien.lastChild.classList.add('late'); await esp(1300);
      await H.habla('piensa', p.falta); await ojos(1, 1500); quien.classList.add('fuera'); va(1);
    };

    // ---------- 1. La espera ----------
    const esperar = async () => {
      const E = p.espera; await trae('tarde', 'noche'); fotos(...E.cosas.map(c => c.img)); sub.c = sub.c || {};
      const cuantas = () => Object.keys(sub.c).length, tono = () => cuantas() / E.cosas.length; V.zonas = []; V.borroso = .5; V.doble = 0; V.vaiven = calma ? 0 : .35; V.parpados = 1; V.lon = 4; V.lat = 0; V.zoom = 1; V.pon('tarde', 'noche', tono()); caja.classList.add('v'); V.suelta('dia');
      const pon_hora = () => { hora.textContent = E.horas[cuantas()]; }; pon_hora(); hora.classList.remove('fuera');
      const c0 = pon('plano v', '<div class="dp-carta">' + E.titulo + '</div>'); await esp(2300); c0.classList.remove('v'); setTimeout(() => c0.remove(), 500); await ojos(0, 1200);
      if (!sub.d1) { await H.habla('lupa', E.dice); sub.d1 = 1; S.guardar(); }
      const li = pon('lista', E.cosas.map((c, i) => '<span class="' + (sub.c[i] ? 'si' : '') + '">' + c.pista + '</span>').join(''), abajo); di('Busca en la habitación');
      let ult = performance.now(), ayuda = -1;
      V.alCuadro = () => { V.borroso += (.0 - V.borroso) * .03; if (performance.now() - ult > 26000) { ayuda = E.cosas.findIndex((c, i) => !sub.c[i]); } const c = E.cosas[ayuda]; if (!c) { brillo.classList.remove('v'); return; } const q = V.donde(c.lon, c.lat), m = 34, t = `translate(${Math.max(m, Math.min(innerWidth - m, q[2] ? q[0] : c.lon > V.lon ? 1e4 : 0))}px,${Math.max(120, Math.min(innerHeight - 200, q[1]))}px)`; brillo.style.setProperty('--t', t); brillo.style.transform = t; brillo.classList.add('v'); };
      await new Promise(ok => {
        let ocupada = false;
        V.alToque = async (x, y, lo, la) => {
          if (ocupada) return; const i = E.cosas.findIndex((c, i) => !sub.c[i] && Math.abs(lo - c.lon) < c.rx && Math.abs(la - c.lat) < c.ry); if (i < 0) { S.SFX.tic(); return; }
          ocupada = true; ayuda = -1; brillo.classList.remove('v'); S.SFX.metal(); const c = E.cosas[i], de = [V.lon, V.lat]; await V.gira(c.lon, c.lat, 650, 2); await plano(c.img, c.dice);
          const antes = tono(); sub.c[i] = 1; S.guardar(); li.children[i].className = 'si'; pon_hora(); F.bien(); V.gira(de[0], de[1], 700, 1); const t0 = performance.now(); await new Promise(z => { const f = () => { const k = Math.min(1, (performance.now() - t0) / 1600); V.pon('tarde', 'noche', antes + (tono() - antes) * k); k < 1 ? requestAnimationFrame(f) : z(); }; f(); });
          ult = performance.now(); ocupada = false; if (cuantas() === E.cosas.length) ok();
        };
        prueba.toca = i => V.alToque(0, 0, E.cosas[i].lon, E.cosas[i].lat); if (cuantas() === E.cosas.length) ok();
      });
      V.alToque = V.alCuadro = null; li.remove(); di(''); await esp(700); va(2);
    };

    // ---------- 2. La puerta ----------
    const abrir = async () => {
      const P = p.puerta; await trae('noche'); fotos('puerta.webp', 'hoja.webp', 'lucia.webp'); V.pon('noche'); V.borroso = 0; V.parpados = 0; V.vaiven = calma ? 0 : .25; V.zoom = 1; V.lon = Math.min(V.lon, 5); V.lat = 0; hora.textContent = P.hora; hora.classList.remove('fuera'); caja.classList.add('v'); S.musica(.02); V.suelta('tarde');
      di(P.oye); for (let i = 0; i < 9; i++) { F.paso(i / 8); await esp(430); } await esp(500); F.nudillo(); di(P.llaman);
      let llama = setInterval(() => F.nudillo(), 5200); prueba.puerta = () => V.alToque(0, 0, P.lon, P.lat);
      await new Promise(ok => { V.alCuadro = () => { const q = V.donde(P.lon, P.lat), t = `translate(${Math.max(34, Math.min(innerWidth - 34, q[2] ? q[0] : 1e4))}px,${q[1]}px)`; brillo.style.setProperty('--t', t); brillo.style.transform = t; brillo.classList.add('v'); }; V.alToque = (x, y, lo, la) => { if (Math.abs(lo - P.lon) < 13 && Math.abs(la - P.lat) < 26) ok(); }; });
      clearInterval(llama); V.alToque = V.alCuadro = null; brillo.classList.remove('v'); di(''); hora.classList.add('fuera'); await V.gira(P.lon, P.lat, 800, 1.7);
      const c = pon('plano', '<div class="puerta"><div class="vano"><img src="' + B + 'puerta.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%"><img class="ella" src="' + B + 'lucia.webp" alt="Lucía"></div><div class="hoja"><img src="' + B + 'hoja.webp" alt="La puerta de la habitación"></div></div>'), pu = c.children[0], vano = pu.children[0], hoja = pu.children[1], ella = vano.querySelector('.ella');
      const medir = () => { const e = Math.max(innerWidth / 900, innerHeight / 1900); pu.style.width = 900 * e + 'px'; pu.style.height = 1900 * e + 'px'; pu.style.margin = `${-950 * e}px 0 0 ${-450 * e}px`; }; medir();
      // La hoja recorta solo la puerta; el marco queda en el fondo
      hoja.style.clipPath = 'polygon(13.56% 90.7%,86.45% 90.7%,87.27% 14.3%,12.73% 14.3%)'; const marco = hoja.children[0].cloneNode(); marco.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;transition:opacity .5s'; vano.insertBefore(marco, vano.firstChild.nextSibling); marco.style.clipPath = 'polygon(0 0,100% 0,100% 100%,0 100%,0 14.3%,12.73% 14.3%,13.56% 90.7%,86.45% 90.7%,87.27% 14.3%,0 14.3%)';
      const ver = (a, luz, foco, cerca) => { hoja.style.transform = `rotateY(${a}deg)`; hoja.style.opacity = a > 78 ? Math.max(0, (84 - a) / 6) : 1; hoja.style.filter = `brightness(${1 - a / 190})`; marco.style.opacity = 1 - Math.min(1, a / 80) * .75; ella.style.filter = `brightness(${luz}) blur(${foco}px)`; ella.style.transform = `translateX(-50%) scale(${cerca})`; }; ver(0, .03, 9, .86);
      void c.offsetWidth; c.classList.add('v'); setTimeout(() => { V.pausa = true; }, 500); const pie = pon('pie', P.abre, c); let a = 0, x0 = null;
      await new Promise(ok => { c.onpointerdown = e => { x0 = e.clientX - a * 2.2; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (x0 == null) return; const n = Math.max(0, Math.min(84, (e.clientX - x0) / 2.2)); if (Math.floor(n / 14) !== Math.floor(a / 14)) F.bisagra(); a = n; ver(a, .03, 9, .86); if (a > 38) { x0 = null; ok(); } }; c.onpointerup = c.onpointercancel = () => { x0 = null; }; prueba.abre = ok; });
      c.onpointerdown = c.onpointermove = null; pie.remove(); F.bisagra();
      const lleva = (ms, f) => new Promise(ok => { const i = performance.now(), g = () => { const k = Math.min(1, (performance.now() - i) / ms); f(k * k * (3 - 2 * k), k); k < 1 ? requestAnimationFrame(g) : ok(); }; g(); });
      const de = a; await lleva(900, k => ver(de + (84 - de) * k, .03, 9, .86)); await esp(700); F.corazon(); await esp(900); F.corazon();
      [523, 659, 784, 988, 1319].forEach((f, i) => F.nota('sine', f, f, 2.4, .06, .4 + i * .28));
      await lleva(3600, (k, l) => ver(84, .03 + k * 1.0, 9 * (1 - k), .86 + k * .2 + (calma ? 0 : Math.abs(Math.sin(l * 13)) * .006 * (1 - l)))); S.rafaga(innerWidth / 2, innerHeight * .45, 50, 5);
      const ti = pon('pie', '', c); for (const l of P.frases) { ti.innerHTML = l + '<small>toca para seguir ▸</small>'; S.SFX.tic(); await toque(c); }
      va(3); V.pausa = false; c.style.background = '#fff'; await trae('llega'); V.pon('llega'); V.zoom = 1; V.lon = p.preguntas.lon; V.lat = p.preguntas.lat; V.quieto = false; c.classList.remove('v'); await esp(450); c.remove();
    };

    // ---------- 3. Las preguntas de Lucía ----------
    const preguntas = async () => {
      const Q = p.preguntas; await trae('llega'); V.pon('llega'); V.suelta('noche'); V.parpados = 0; V.borroso = 0; V.vaiven = calma ? 0 : .3; V.zoom = 1; V.lon = Q.lon; V.lat = Q.lat; hora.classList.add('fuera'); caja.classList.add('v'); S.musica(.05); V.quieto = true;
      await esp(500); await H.habla('sorpresa', Q.dice);
      caja.classList.add('con-nervios'); const nerv = pon('nervios', Q.barra + '<div><i></i></div>'), ni = nerv.querySelector('i'), resp = pon('resp', '', abajo), cola = [...Q.items], vivas = []; let hechas = 0, total = Q.items.length, sel = null, fin = null, ultimo = 0, ini = performance.now();
      const pinta = () => { ni.style.width = Math.max(4, Math.min(100, (total - hechas) / total * 72 + vivas.length * 7)) + '%'; };
      const elige = v => { if (sel) sel.e.classList.remove('ya'); sel = v; resp.innerHTML = ''; if (!v) return; v.e.classList.add('ya'); const ops = [[v.q.si, 1], ...v.q.no.map(x => [x, 0])].sort(() => Math.random() - .5); for (const [t, bien] of ops) { const b = pon('', '', resp, 'button'); b.textContent = t; b.dataset.b = bien; b.onclick = () => contesta(v, bien); } };
      const huecos = [[.28, .155], [.71, .2], [.29, .5], [.71, .54], [.29, .235], [.71, .46], [.5, .285], [.5, .61]];
      const suelta = q => { const libres = huecos.map((h, i) => i).filter(i => !vivas.some(v => v.h === i)), h = libres.length ? libres[Math.floor(Math.random() * Math.min(3, libres.length))] : 0, e = pon('pregu' + (q.gran ? ' gran' : ''), '', caja, 'button'); e.textContent = q.x; const v = {q, e, h, t: performance.now(), g: (Math.random() - .5) * 9}; if (q.gran) { v.h = 6; v.g = 0; } vivas.push(v); e.onclick = () => elige(v); q.gran ? F.habla(230, 5, .13, .2) : F.habla(290 + Math.random() * 90, 5 + Math.floor(q.x.length / 7), .14, .085, 1600); if (navigator.vibrate) navigator.vibrate(12); if (!sel) elige(v); pinta(); };
      const contesta = async (v, bien) => { if (!vivas.includes(v)) return; vivas.splice(vivas.indexOf(v), 1); v.e.classList.add('adios'); setTimeout(() => v.e.remove(), 220); const r = v.e.getBoundingClientRect(); sel = null; resp.innerHTML = '';
        if (bien) { hechas++; F.bien(); S.rafaga(r.left + r.width / 2, r.top + r.height / 2, 14, 3); if (v.q.gran) { pinta(); fin(); return; } } else { const m = Q.enfado[ultimo++ % Q.enfado.length]; F.habla(420, 7, .2, .07, 2000); caja.animate(calma ? [] : [{transform: 'translateX(-7px)'}, {transform: 'translateX(7px)'}, {transform: 'none'}], {duration: 220}); suelta({...v.q, x: m}); }
        pinta(); if (!sel && vivas.length) elige(vivas[0]); };
      prueba.vivas = vivas; prueba.contesta = contesta;
      V.alCuadro = (dt, t) => { for (const v of vivas) { const k = Math.min(1, (performance.now() - v.t) / 260), s = k < 1 ? 1.15 * k * (2 - k) - .15 * k : 1, ne = calma || v.q.gran ? 0 : 1 + vivas.length * .35, [hx, hy] = huecos[v.h]; v.e.style.transform = `translate(${hx * innerWidth + Math.sin(t * 7 + v.h) * ne}px,${hy * innerHeight + Math.cos(t * 9 + v.h * 2) * ne}px) translate(-50%,-50%) rotate(${v.g}deg) scale(${s})`; } };
      const acaba = new Promise(ok => { fin = ok; });
      (async () => { let i = 0; while (cola.length) { const q = cola.shift(); suelta(q); i++; const cada = i < 3 ? 1500 : i < 6 ? 1900 : 1200, t0 = performance.now(); while (performance.now() - t0 < cada || vivas.length > 5) await esp(80); } while (vivas.length) await esp(120); await esp(1500); total++; suelta({x: Q.final.x, si: Q.final.si, no: [], gran: 1}); })();
      await acaba; ni.style.width = '0%'; F.corazon(); trae('calma').then(() => V.funde('calma', 900)); await esp(700); S.rafaga(innerWidth / 2, innerHeight * .42, 120, 8); S.SFX.magia(); await esp(1700); nerv.remove(); caja.classList.remove('con-nervios'); resp.remove(); V.alCuadro = null; V.quieto = false; va(4);
    };

    // ---------- 4. La maleta ----------
    const maleta = async () => {
      const M = p.maleta; await trae('calma'); V.pon('calma'); V.suelta('noche'); V.suelta('llega'); V.parpados = 0; V.borroso = 0; V.vaiven = calma ? 0 : .25; V.zoom = 1; V.quieto = false; hora.classList.add('fuera'); caja.classList.add('v'); fotos('maleta.webp', 'maleta2.webp', M.calendario.img);
      // Si sale del candado sin abrirlo, aparecen papeles escondidos con la hora y el día (sub.n: papeles leídos)
      const N = M.papeles, lee = sub.n = sub.n || {}, faltan = () => N.items.filter((c, i) => !lee[i]).length; let li = null, ult = performance.now();
      const pista = async nuevo => {
        await trae('pistas'); fotos(...N.items.map(c => c.img), ...N.items.map(c => c.fondo));
        if (nuevo) { const t0 = performance.now(); await new Promise(z => { const f = () => { const k = Math.min(1, (performance.now() - t0) / 900); V.pon('calma', 'pistas', k); k < 1 ? requestAnimationFrame(f) : z(); }; f(); }); S.SFX.papel(); await H.habla('lupa', N.dice); }
        V.pon('pistas'); li = pon('lista', '', abajo); cuenta(); ult = performance.now();
        V.alCuadro = () => { const c = performance.now() - ult > 20000 && N.items.find((c, i) => !lee[i]); if (!c) { brillo.classList.remove('v'); return; } const q = V.donde(c.lon, c.lat), t = `translate(${Math.max(34, Math.min(innerWidth - 34, q[2] ? q[0] : c.lon > V.lon ? 1e4 : 0))}px,${Math.max(120, Math.min(innerHeight - 220, q[1]))}px)`; brillo.style.setProperty('--t', t); brillo.style.transform = t; brillo.classList.add('v'); };
      };
      const cuenta = () => { li.innerHTML = N.items.map((c, i) => '<span class="' + (lee[i] ? 'leido' : '') + '"' + (i === 2 ? ' style="grid-column:1/-1"' : '') + '>' + (lee[i] ? c.corto : c.pista) + '</span>').join(''); di(faltan() ? 'Busca los papeles escondidos' : 'Ya lo tienes todo. Vuelve a la maleta.'); };
      if (!sub.d4) { await H.habla('senala', M.dice); sub.d4 = 1; S.guardar(); }
      di('Busca la maleta'); let n = [0, 0, 0]; if (sub.n1) await pista();
      for (;;) {
        const t = await new Promise(ok => { V.alToque = (x, y, lo, la) => { for (const [k, c] of [...(li ? N.items.map((c, i) => [i, c]) : []), ['maleta', M], ['cal', M.calendario]]) if (Math.abs(lo - c.lon) < c.rx && Math.abs(la - c.lat) < c.ry) return ok(k); S.SFX.tic(); }; prueba.maleta = () => ok('maleta'); prueba.papel = i => ok(i); }); V.alToque = null; S.SFX.metal(); ult = performance.now(); brillo.classList.remove('v');
        if (t === 'cal') { await plano(M.calendario.img, M.calendario.dice); continue; }
        if (N.items[t]) { const c = N.items[t]; await V.gira(c.lon, c.lat, 600, 1.8); await plano(c.fondo, c.dice, 'toca para volver', c); lee[t] = 1; S.guardar(); F.bien(); cuenta(); V.gira(c.lon, 0, 600, 1); ult = performance.now(); continue; }
        await V.gira(M.lon, M.lat, 600, 1.6);
        const c = pon('plano', '<img class="fondo" src="' + B + 'maleta.webp" alt="Una maleta amarilla con cerradura de tres cifras"><div class="ruedas">' + n.map(x => '<div><button aria-label="Subir">▲</button><b>' + x + '</b><button aria-label="Bajar">▼</button></div>').join('') + '</div><div class="pie">' + M.pista + (Object.keys(lee).length ? '<span class="sabes">' + N.items.filter((c, i) => lee[i]).map(c => c.corto).join(' · ') + '</span>' : '') + '<small class="atras">volver a la habitación ▸</small></div>'); void c.offsetWidth; c.classList.add('v');
        const abre = await new Promise(ok => { const ru = c.querySelector('.ruedas'), mira = () => { if (n.join('') === M.codigo) setTimeout(() => ok(true), 350); }; [...ru.children].forEach((r, i) => { const g = d => { n[i] = (n[i] + d + 10) % 10; r.children[1].textContent = n[i]; F.clic(); mira(); }; r.children[0].onclick = () => g(1); r.children[2].onclick = () => g(9); }); c.querySelector('.pie').onclick = () => ok(false); prueba.codigo = s => { n = [...s].map(Number); mira(); }; });
        c.classList.remove('v'); if (abre) { S.SFX.metal(); F.bien(); } else V.gira(M.lon - 25, 0, 600, 1); await esp(430); c.remove(); ult = performance.now(); if (abre) break;
        if (!sub.n1) { sub.n1 = 1; S.guardar(); di(''); await pista(true); }
      }
      V.alCuadro = null; brillo.classList.remove('v'); if (li) li.remove(); di(''); await plano('maleta2.webp', M.dentro, 'toca para seguir'); V.gira(p.preguntas.lon, 0, 700, 1); va(5);
    };

    // ---------- 5. La ficha y el final ----------
    const ficha = async () => {
      await trae('calma'); V.pon('calma'); caja.classList.add('v'); const c = pon('plano', '<img class="hoja-papel" src="' + B + 'ficha.webp" alt="Hoja de ingreso de El nen"><div class="pie">' + p.ficha + '<small>toca para seguir ▸</small></div>'); c.style.background = '#05080cd0'; void c.offsetWidth; c.classList.add('v'); S.SFX.papel(); await toque(c); c.classList.remove('v'); await esp(420); c.remove(); await H.habla('celebra', p.alFinal);
    };

    if (!sub.f && !sub.g) await H.habla('saluda', p.dice);
    const partes = [enfocar, esperar, abrir, preguntas, maleta, ficha];
    try { while (sub.f < partes.length) { const k = sub.f; await partes[k](); if (sub.f === k) break; } } finally { clearInterval(pulso); }
    S.musica(); caja.classList.remove('v'); await esp(600); V.fin(); caja.remove(); delete window.DESPERTAR;
  };
})();
