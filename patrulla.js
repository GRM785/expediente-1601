// «La patrulla» (día 29): la patrulla de rastreo llama a cualquier hora. Hay que encontrar el móvil en el salón antes de que cuelguen y contestar a sus preguntas. Usa escenario.js.
// Paso `patrulla` del JSON: {t, dice, dir, lon, lat, vuelta, llamadas: [{dia, hora, sub, img, mira, esc: [lon, lat, ancho, alto], tonos, tapa, pistas: [a, b], donde, cuelga, saluda: [], preguntas: [{q, ops: [{x, ok, r}]}], adios}], cosas: [{z, x}], fallos: [], lento, final: [], alFinal}
// Si no lo encuentra, cuelgan y vuelven a llamar con una pista más clara: no se puede perder. Si tarda en contestar, la patrulla se impacienta y repite la pregunta.
// Avance: sub.k (llamada), sub.f (1 = móvil encontrado, falta contestar), sub.p (llamadas perdidas).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const CSS = `
.pat{position:fixed;inset:0;z-index:24;background:#0b0d12;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;font-family:"EB Garamond",Georgia,serif}
.pat.v{opacity:1}
.pat>canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.pat button{font:inherit;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}
.pat button::before,.pat button::after{display:none}
.pat .chapa{position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 14px);padding:4px 13px 6px;border-radius:13px;background:#0c1016d8;font-size:19px;pointer-events:none}
.pat .tonos{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 66px);display:flex;justify-content:center;gap:7px;pointer-events:none}
.pat .tonos i{width:28px;height:10px;border-radius:5px;background:#5ee08a;box-shadow:0 1px 5px #0009;transition:background .3s}
.pat .tonos i.no{background:#0c1016b0}
.pat .tonos.pocos i:not(.no){background:#ff6b4d}
.pat .txt{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 30px);transform:translateX(-50%);width:max-content;max-width:88vw;padding:10px 20px 12px;border-radius:16px;background:#0c1016e0;font-size:21px;line-height:1.28;text-align:center;pointer-events:none;transition:opacity .3s}
.pat .txt:empty{opacity:0}
.pat .onda{position:absolute;left:0;top:0;width:120px;height:190px;margin:-95px -60px;pointer-events:none;opacity:0}
.pat .onda i{position:absolute;top:50%;border:5px solid transparent;border-right-color:#7df0a4;border-radius:50%;filter:drop-shadow(0 0 5px #000a)}
.pat .onda i:nth-child(1){width:54px;height:54px;margin-top:-32px;right:38px}
.pat .onda i:nth-child(2){width:98px;height:98px;margin-top:-54px;right:26px}
.pat .onda i:nth-child(3){width:146px;height:146px;margin-top:-78px;right:14px}
.pat .aro{position:absolute;left:0;top:0;width:80px;height:80px;margin:-40px;border-radius:50%;border:3px solid #7df0a4;box-shadow:0 0 22px #5ee08a;pointer-events:none;opacity:0;transition:opacity .5s}
.pat .aro.v{opacity:1}
.pat .carton{position:absolute;inset:0;z-index:6;display:grid;place-content:center;text-align:center;padding:0 8vw;background:#07090ddd;opacity:0;transition:opacity .45s;pointer-events:none}
.pat .carton.v{opacity:1}
.pat .carton b{font:700 58px/1.05 Cinzel,serif;color:#ffe9a8}
.pat .carton em{font-style:normal;font-size:23px;margin-bottom:8px;opacity:.85}
.pat .carton span{margin-top:12px;font-size:24px;line-height:1.28}
.pat .tel{position:absolute;left:50%;top:50%;z-index:5;width:min(90vw,390px);height:min(86dvh,780px);translate:-50% -50%;transform:translateY(100vh) rotate(6deg);transition:transform .55s cubic-bezier(.2,.9,.3,1.05);border-radius:46px;padding:11px;box-sizing:border-box;background:linear-gradient(120deg,#3b3f47,#14161b 30%,#2a2d34 70%,#0d0e12);box-shadow:0 30px 70px #000c,inset 0 0 0 1.5px #6a707c}
.pat .tel.v{transform:none}
.pat .tel.suena{animation:pat-t .09s linear infinite}
.pat .pant{height:100%;box-sizing:border-box;border-radius:36px;overflow:hidden;padding:30px 18px 20px;display:flex;flex-direction:column;align-items:center;text-align:center;background:linear-gradient(#17313a,#1d2430 60%,#251f2c);font-family:-apple-system,system-ui,"Segoe UI",sans-serif}
.pat .pant>small{font-size:17px;opacity:.8}
.pat .pant>b{font-size:31px;font-weight:600;margin:4px 0}
.pat .botones{margin-top:auto;padding-bottom:26px}
.pat .botones button{width:88px;height:88px;border-radius:50%;border:0;background:#34c759;color:#fff;font-size:40px;animation:pat-l .5s infinite alternate}
.pat .habla{margin:16px 0 0;width:100%;box-sizing:border-box;padding:13px 17px 15px;border-radius:20px;background:#ffffff1f;font-size:21px;line-height:1.3;text-align:left;min-height:84px}
.pat .habla small{display:block;font-size:13px;color:#8ee6ac;margin-bottom:3px}
.pat .calma{width:100%;height:9px;margin:14px 0 0;border-radius:5px;background:#ffffff24;overflow:hidden;opacity:0}
.pat .calma i{display:block;height:100%;background:#8ee6ac;transform-origin:0 50%}
.pat .ops{margin-top:auto;width:100%;display:grid;gap:9px;padding-top:12px}
.pat .ops button{padding:12px 16px;border-radius:20px;border:1.5px solid #ffffff5c;background:#ffffff14;color:#fff;font-size:18px;line-height:1.25;text-align:left}
.pat .ops button.mal{opacity:.35;text-decoration:line-through}
.pat .ops button.ok{background:#34c759;border-color:#34c759}
.pat .ops button.sigue{text-align:center;background:#fff8e6;color:#2a1a12;font-weight:700}
@keyframes pat-t{0%{translate:calc(-50% - 2px) -50%}50%{translate:calc(-50% + 2px) calc(-50% + 1px)}}
@keyframes pat-l{to{transform:scale(1.08)}}
@media(max-height:700px){.pat .habla{font-size:18px;min-height:64px}.pat .ops button{font-size:16px;padding:9px 14px}.pat .pant{padding-top:20px}.pat .pant>b{font-size:25px}.pat .carton b{font-size:46px}}
@media(prefers-reduced-motion:reduce){.pat *{animation:none!important}}`;
  const R = Math.PI / 180;

  window.PASOS_EXTRA.patrulla = async (p, sub, H) => {
    const {S} = H, esp = S.espera, B = p.dir || 'coia/', L = p.llamadas;
    if (!document.getElementById('css-patrulla')) { const s = document.createElement('style'); s.id = 'css-patrulla'; s.textContent = CSS; document.head.appendChild(s); }
    if (sub.k == null) { await H.intro('lupa', p.dice); sub.k = 0; sub.p = 0; S.guardar(); }
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'pat'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const guion = u => new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s); });
    const reintenta = async f => { while (!(await f().then(r => r !== false, () => false))) { const a = pon('carton v', '<span>No he podido abrir el salón. Mira si tienes conexión.</span>'), b = pon('', 'Volver a intentarlo', a, 'button'); a.style.pointerEvents = 'auto'; b.style.cssText = 'margin:22px auto 0;padding:12px 24px;border:0;border-radius:22px;background:#fff8e6;color:#3a2412;font-size:20px'; caja.classList.add('v'); await new Promise(ok => { b.onclick = ok; }); a.remove(); } };
    // Sonido: `lado` de -1 a 1; `tapa` es el filtro (cuanto más bajo, más enterrado)
    let ac = null; const oye = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const nota = (f0, f1, dur, vol, tipo = 'sine', en = 0, lado = 0, tapa = 9000) => { const a = oye(); if (!a) return; const t = a.currentTime + en, o = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(), q = a.createStereoPanner(); q.pan.value = lado; l.type = 'lowpass'; l.frequency.value = tapa; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(l).connect(g).connect(q).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const melodia = (vol, lado, tapa) => [784, 988, 1175, 988, 1319, 1175].forEach((f, i) => { nota(f, f, .19, vol, 'triangle', i * .13, lado, tapa); nota(f * 2, f * 2, .12, vol * .3, 'sine', i * .13, lado, tapa); });
    const voz = n => { for (let i = 0; i < Math.min(16, n); i++) nota(210 + Math.random() * 70, 190 + Math.random() * 60, .07, .07, 'sawtooth', i * .085, 0, 1100); };
    caja.addEventListener('pointerup', oye, true);
    const chapa = pon('chapa'), txt = pon('txt'), di = t => { if (txt.textContent !== (t || '')) txt.textContent = t || ''; }, aro = pon('aro'), onda = pon('onda', '<i></i><i></i><i></i>');
    if (!window.Visor) await reintenta(() => guion('escenario.js'));
    const V = await window.Visor.crear(caja, {lon: p.lon || [-180, 180], lat: p.lat || [-60, 48], fov: 74, vuelta: p.vuelta !== false}), trae = n => reintenta(() => V.carga(n, B + n + '.webp'));
    const dif = lo => ((lo - V.lon) % 360 + 540) % 360 - 180, enZona = (z, lo, la, k = 1) => Math.hypot((((lo - z[0]) % 360 + 540) % 360 - 180) / z[2], (la - z[1]) / z[3]) < k;
    const T = window.PATRULLA = {V, sub, p};

    const buscar = c => new Promise(ok => {
      const z = c.esc, MAX = c.tonos || 8; let quedan = MAX, prox = 1, hasta = 0, seg = 0, vez = 0, fin = false, espera = 0, mudo = 0, malos = 0;
      const tn = pon('tonos', '<i></i>'.repeat(MAX)), pista = () => vez ? c.pistas[Math.min(vez - 1, c.pistas.length - 1)] : p.busca; di(pista());
      const comenta = t => { clearTimeout(mudo); di(t); mudo = setTimeout(() => { if (!fin) di(pista()); }, 2600); };
      V.alCuadro = (dt, t) => {
        if (fin) return; seg += dt; const [x, y, ve] = V.donde(z[0], z[1]), w = caja.clientWidth, h = caja.clientHeight, dentro = ve && x > 16 && x < w - 16 && y > 50 && y < h - 40, a = dif(z[0]);
        if (espera > 0) { espera -= dt; if (espera <= 0) { quedan = MAX; [...tn.children].forEach(e => { e.className = ''; }); tn.classList.remove('pocos'); prox = .2; di(pista()); } return; }
        prox -= dt; if (prox <= 0) {
          if (!quedan) { vez++; sub.p++; S.guardar(); S.SFX.colgar(); V.tiembla = null; onda.style.opacity = 0; clearTimeout(mudo); di(c.cuelga); espera = 3.2; if (vez > 1) aro.classList.add('v'); return; }
          quedan--; [...tn.children].forEach((e, k) => { e.className = k < quedan ? '' : 'no'; }); if (quedan < 3) tn.classList.add('pocos'); const cerca = 1 - Math.min(1, Math.hypot(a, V.lat - z[1]) / 150); melodia(.05 + .15 * cerca, Math.max(-1, Math.min(1, Math.sin(a * R) * 1.25)), (c.tapa || 1400) * (.6 + cerca)); if (navigator.vibrate) navigator.vibrate(200); hasta = seg + .85; prox = 2;
        }
        const vivo = seg < hasta; V.tiembla = vivo ? [...z.slice(0, 4), vez ? .4 : .2] : null;
        if (vivo && !dentro) { const an = Math.abs(a) > 90 ? (a < 0 ? Math.PI : 0) : Math.atan2((ve ? y : h * .6) - h / 2, (ve ? x : a < 0 ? -w : 2 * w) - w / 2), k = Math.min((w / 2 - 56) / Math.max(.001, Math.abs(Math.cos(an))), (h / 2 - 150) / Math.max(.001, Math.abs(Math.sin(an)))); onda.style.transform = `translate(${w / 2 + Math.cos(an) * k}px,${h / 2 + Math.sin(an) * k}px) rotate(${an}rad)`; onda.style.opacity = .95; } else onda.style.opacity = Math.max(0, onda.style.opacity - dt * 4);
        aro.style.transform = `translate(${x}px,${y}px) scale(${1 + .12 * Math.sin(t * 5)})`; aro.style.visibility = dentro ? '' : 'hidden';
      };
      const halla = (x, y) => { if (fin) return; fin = true; clearTimeout(mudo); V.alCuadro = V.alToque = V.tiembla = null; onda.style.opacity = 0; aro.classList.remove('v'); tn.remove(); di(c.donde); S.SFX.metal(); S.rafaga(x, y, 24, 4); ok(); };
      V.alToque = T.toca = (x, y, lo, la) => { if (fin) return; if (enZona(z, lo, la, 1.3)) { if (espera > 0) espera = 0; return halla(x, y); }
        for (const q of p.cosas) if (enZona(q.z, lo, la)) { S.SFX.tic(); comenta(q.x); return; } S.SFX.paso(); comenta(p.fallos[malos++ % p.fallos.length]); };
      T.halla = () => halla(200, 400);
    });

    const contestar = async c => {
      V.quieto = true; di(''); const tel = pon('tel', '<div class="pant"></div>'), pa = tel.firstChild; void tel.offsetWidth; tel.classList.add('v', 'suena'); S.SFX.papel(); const lat = setInterval(() => melodia(.12, 0, 9000), 1500);
      pa.innerHTML = '<small>llamada entrante</small><b>' + p.quien + '</b><small>' + c.hora + '</small><div class="botones"><button aria-label="Contestar">✆</button></div>'; await new Promise(ok => { pa.querySelector('button').onclick = ok; }); clearInterval(lat); tel.classList.remove('suena'); S.SFX.tic(); await esp(250); V.pausa = true;
      pa.innerHTML = '<small class="reloj">00:00</small><b>' + p.quien + '</b><div class="habla"></div><div class="calma"><i></i></div><div class="ops"></div>'; const t0 = performance.now(), reloj = setInterval(() => { const s = Math.floor((performance.now() - t0) / 1000); pa.querySelector('.reloj').textContent = '0' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 500);
      const ha = pa.querySelector('.habla'), ops = pa.querySelector('.ops'), ca = pa.querySelector('.calma'), ci = ca.firstChild; const dice = t => { ha.innerHTML = '<small>' + p.voz + '</small>' + t; voz(t.length / 5); };
      const sigue = (t, b) => new Promise(ok => { dice(t); ops.innerHTML = '<button class="sigue">' + b + '</button>'; ops.firstChild.onclick = ok; });
      for (const s of c.saluda) await sigue(s, 'Seguir');
      for (const q of c.preguntas) {
        dice(q.q); ops.innerHTML = q.ops.map((o, i) => '<button data-i="' + i + '">' + o.x + '</button>').join(''); ca.style.opacity = 1; let resto = p.seg || 12, a = performance.now(), hecho = false, imp = 0;
        const f = t => { if (hecho) return; if (!document.hidden) resto -= Math.min(.1, (t - a) / 1000); a = t; ci.style.transform = 'scaleX(' + Math.max(0, resto / (p.seg || 12)) + ')'; if (resto <= 0) { dice(p.lento[imp++ % p.lento.length] + ' ' + q.q); resto = p.seg || 12; } requestAnimationFrame(f); }; requestAnimationFrame(f);
        const o = await new Promise(ok => { ops.onclick = e => { const b = e.target.closest('button'); if (!b || b.classList.contains('mal')) return; const o = q.ops[+b.dataset.i]; if (o.ok) { b.classList.add('ok'); ok(o); } else { b.classList.add('mal'); nota(190, 130, .22, .14, 'triangle'); dice(o.r); resto = p.seg || 12; } }; });
        hecho = true; ops.onclick = null; ca.style.opacity = 0; nota(660, 660, .1, .1); nota(990, 990, .15, .1, 'sine', .08); await esp(420); await sigue(o.r, 'Seguir');
      }
      await sigue(c.adios, 'Colgar'); clearInterval(reloj); S.SFX.colgar(); V.pausa = false; tel.classList.remove('v'); await esp(520); tel.remove(); V.quieto = false;
    };

    S.musica(.05);
    try {
      for (let i = sub.k; i < L.length; i++) {
        const c = L[i], k = pon('carton', '<em>' + c.dia + '</em><b>' + c.hora + '</b><span>' + c.sub + '</span>'); void k.offsetWidth; k.classList.add('v'); caja.classList.add('v'); S.SFX.golpe(); await esp(500); await trae(c.img); V.pon(c.img); for (const x in V.tex) if (x !== c.img) V.suelta(x); V.lon = c.mira || 0; V.lat = -8; chapa.textContent = c.dia + ', ' + c.hora; await esp(1500); k.classList.remove('v'); setTimeout(() => k.remove(), 500);
        if (!sub.f) { await buscar(c); sub.f = 1; S.guardar(); await esp(900); }
        await contestar(c); sub.k = i + 1; delete sub.f; S.guardar();
      }
    } finally { V.tiembla = null; }
    caja.classList.remove('v'); await esp(550); V.fin(); caja.remove(); delete window.PATRULLA; S.musica(); await H.habla('celebra', p.alFinal);
  };
})();
