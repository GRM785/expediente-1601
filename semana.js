// «Siete días sin contestar»: la habitación de él durante una semana. Cada día su móvil vibra escondido en un sitio y hay que encontrarlo. Usa escenario.js.
// Paso `semana` del JSON: {t, dice, contacto, dias: [{n, img, esc: [lon, lat, ancho, alto], pista, tipo, quien, texto, tras, ops: [a, b], …}], cosas: [{z: [lon, lat, an, al], x: 'texto' o lista por día}], fallos, final, alFinal}
//   tipo: 'mensaje' | 'alarma' | 'llamada' (cuelga tras `tonos`) | 'silencio' (último día). capas: toques para desenterrarlo. brillo: imagen con el móvil encendido. senuelo: {z, x} vibra pero no es.
// Avance: sub.d (día), sub.m (mensajes elegidos), sub.f (1 = móvil encontrado, falta escribir).
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
(() => {
  const B = 'semana/', CSS = `
.sem{position:fixed;inset:0;z-index:24;background:#0b0d12;overflow:hidden;touch-action:none;opacity:0;transition:opacity .6s;color:#fff;-webkit-user-select:none;user-select:none;font-family:"EB Garamond",Georgia,serif}
.sem.v{opacity:1}
.sem>canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.sem button{font:inherit;margin:0;box-shadow:none;letter-spacing:0;text-transform:none}
.sem button::before,.sem button::after{display:none}
.sem .tira{position:absolute;left:14px;top:calc(env(safe-area-inset-top) + 14px);display:flex;gap:5px;pointer-events:none;transition:opacity .4s}
.sem .tira span{width:30px;height:34px;border-radius:7px;background:#0c1016c0;border:1px solid #ffffff40;font:700 16px/32px Cinzel,serif;text-align:center;color:#ffffffa0;position:relative}
.sem .tira .hoy{background:#fff8e6;color:#3a2412;border-color:#e6bd62}
.sem .tira .ya::after{content:"";position:absolute;left:3px;right:3px;top:15px;height:3px;border-radius:2px;background:#e2483c;transform:rotate(-38deg)}
.sem .txt{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom) + 30px);transform:translateX(-50%);width:max-content;max-width:88vw;padding:10px 20px 12px;border-radius:16px;background:#0c1016e0;font-size:21px;line-height:1.28;text-align:center;pointer-events:none;transition:opacity .35s}
.sem .txt:empty{opacity:0}
.sem .onda{position:absolute;pointer-events:none;opacity:0;width:150px;height:230px;margin:-115px -75px;left:0;top:0;will-change:transform,opacity}
.sem .onda i{position:absolute;right:20px;top:50%;border:5px solid transparent;border-right-color:#ffe08a;border-radius:50%;filter:drop-shadow(0 0 5px #000a)}
.sem .onda i:nth-child(1){width:60px;height:60px;margin-top:-35px;right:46px}
.sem .onda i:nth-child(2){width:110px;height:110px;margin-top:-60px;right:33px}
.sem .onda i:nth-child(3){width:165px;height:165px;margin-top:-88px;right:18px}
.sem .tonos{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top) + 66px);display:flex;justify-content:center;gap:8px;pointer-events:none}
.sem .tonos i{width:32px;height:9px;border-radius:5px;background:#5ee08a;box-shadow:0 1px 5px #0009;transition:background .3s}
.sem .tonos i.no{background:#0c1016b0}
.sem .carton{position:absolute;inset:0;z-index:6;display:grid;place-content:center;text-align:center;background:#07090dcc;opacity:0;transition:opacity .5s;pointer-events:none}
.sem .carton.v{opacity:1}
.sem .carton b{font:700 50px/1.1 Cinzel,serif;color:#ffe9a8}
.sem .carton span{margin-top:12px;font-size:25px}
.sem .aro{position:absolute;left:0;top:0;width:76px;height:76px;margin:-38px;border-radius:50%;border:2.5px solid #ffe08a;box-shadow:0 0 22px #ffcf6b,inset 0 0 16px #ffcf6b80;pointer-events:none;opacity:0;transition:opacity .6s}
.sem .aro.v{opacity:1}
.sem .prenda{position:absolute;width:210px;margin:-105px;pointer-events:none;z-index:2;filter:drop-shadow(0 10px 14px #0007)}
.sem .mov{position:absolute;inset:0;z-index:5;display:grid;justify-items:center;align-content:center;gap:16px;background:#05070ba0;opacity:0;transition:opacity .35s;padding:calc(env(safe-area-inset-top) + 8px) 0 calc(env(safe-area-inset-bottom) + 8px)}
.sem .mov.v{opacity:1}
.sem .tel{position:relative;width:min(82vw,350px);height:min(74vh,660px);border-radius:46px;padding:11px;background:linear-gradient(120deg,#3b3f47,#14161b 30%,#2a2d34 70%,#0d0e12);box-shadow:0 30px 70px #000c,inset 0 0 0 1.5px #6a707c;transform:translateY(90vh) rotate(7deg);transition:transform .6s cubic-bezier(.2,.9,.3,1.06)}
.sem .mov.v .tel{transform:none}
.sem .tel.vibra{animation:sm-vibra .09s linear infinite}
.sem .pant{position:relative;height:100%;border-radius:36px;overflow:hidden;display:flex;flex-direction:column;font-family:-apple-system,system-ui,"Segoe UI",sans-serif;background:linear-gradient(165deg,#23385c,#6a4a74 52%,#d98a5e)}
.sem .pant.oscura{background:linear-gradient(#141a26,#2b2430)}
.sem .pant.baja{filter:brightness(.62)}
.sem .barra{display:flex;justify-content:space-between;padding:12px 24px 0;font-size:14px;font-weight:600}
.sem .barra .poca{color:#ff6b5e}
.sem .hora{margin-top:26px;text-align:center;font-weight:200;font-size:78px;line-height:1}
.sem .fecha{text-align:center;font-size:17px;margin-top:4px}
.sem .avi{appearance:none;display:block;width:calc(100% - 26px);margin:34px 13px 0!important;padding:14px 16px!important;border:0;border-radius:20px;background:#ffffffeb;color:#14161b;text-align:left;box-shadow:0 8px 22px #0005}
.sem .avi small{display:block;font-size:13px;color:#6b7078;margin-bottom:3px}
.sem .avi b{display:block;font-size:19px}
.sem .avi p{margin:3px 0 0;font-size:18px;line-height:1.3}
.sem .avi.late{animation:sm-late .8s infinite alternate}
.sem .bajo{max-width:86vw;text-align:center;font-size:23px;line-height:1.3;min-height:60px;text-shadow:0 2px 10px #000}
.sem .bajo button{margin-top:10px;padding:11px 24px;border-radius:24px;border:0;background:#fff8e6;color:#3a2412;font-weight:700;font-size:20px}
.sem .entra{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:52px}
.sem .entra b{font-size:42px;font-weight:600;margin-bottom:6px}
.sem .entra span{font-size:18px;opacity:.85}
.sem .entra p{margin:34px 20px 0;font-size:21px;line-height:1.35}
.sem .coge{margin:auto 0 46px!important;width:84px;height:84px;border-radius:50%;border:0;background:#34c759;color:#fff;font-size:38px!important;animation:sm-late .6s infinite alternate}
.sem .chat{flex:1;min-height:0;display:flex;flex-direction:column;background:#efe8dc;color:#1b1d21}
.sem .cab{display:flex;align-items:center;gap:11px;padding:40px 14px 10px;background:#2c6a5c;color:#fff}
.sem .cab i{width:42px;height:42px;border-radius:50%;background:#e8b7a8;color:#5a2c22;display:grid;place-items:center;font:600 21px system-ui}
.sem .cab b{display:block;font-size:19px}
.sem .cab small{font-size:13px;opacity:.85}
.sem .lin{flex:1;min-height:0;overflow-y:auto;padding:12px 12px 6px;display:flex;flex-direction:column;gap:6px;touch-action:pan-y;-webkit-overflow-scrolling:touch}
.sem .lin>:first-child{margin-top:auto}
.sem .lin em{align-self:center;font-style:normal;font-size:12px;padding:3px 10px;border-radius:8px;background:#fff9;color:#5b5f66}
.sem .lin p{align-self:flex-end;max-width:84%;margin:0;padding:8px 11px 6px;border-radius:14px 14px 3px 14px;background:#d3f2c4;font-size:18px;line-height:1.28;box-shadow:0 1px 1px #0002}
.sem .lin p.ella{align-self:flex-start;background:#fff;border-radius:14px 14px 14px 3px}
.sem .lin p small{float:right;margin:7px 0 0 10px;font-size:12px;color:#7a857a}
.sem .escri{padding:9px 10px 14px;display:grid;gap:8px;background:#e4dccd}
.sem .escri small{text-align:center;font-size:14px;color:#6a6256}
.sem .escri button{padding:12px 15px;border-radius:21px;border:1.5px solid #2c6a5c;background:#fff;color:#1b1d21;font:500 17px/1.25 -apple-system,system-ui,sans-serif;text-align:left}
.sem .escri .caja{min-height:44px;padding:11px 15px;border-radius:21px;background:#fff;font-size:17px}
.sem .escri .caja::after{content:"|";color:#2c6a5c;animation:sm-cur .8s infinite}
.sem .escri .llamar{background:#34c759;border:0;color:#fff;font-size:23px;font-weight:700;text-align:center;padding:16px;animation:sm-late .7s infinite alternate}
.sem .fuera{opacity:0!important;pointer-events:none!important}
@keyframes sm-vibra{0%{translate:-2px 1px}50%{translate:2px -1px}}
@keyframes sm-late{to{transform:scale(1.045)}}
@keyframes sm-cur{50%{opacity:0}}
@media(max-height:700px){.sem .hora{font-size:58px;margin-top:12px}.sem .avi{margin-top:18px!important}.sem .bajo{font-size:20px}}
@media(prefers-reduced-motion:reduce){.sem *{animation:none!important}}`;

  let ac = null;
  // Sonidos hechos con código. `lado` va de -1 (izquierda) a 1 (derecha) y `tapa` es el filtro: cuanto más bajo, más enterrado suena.
  const sonido = S => {
    const listo = () => { if (!S.sonidoOn()) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') { const r = ac.resume(); r && r.catch(() => {}); } return ac; } catch (e) { return null; } };
    const nota = (tipo, f0, f1, dur, vol, cuando = 0, lado = 0) => { const a = listo(); if (!a) return; const t = a.currentTime + cuando, o = a.createOscillator(), g = a.createGain(), p = a.createStereoPanner(); p.pan.value = lado; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(p).connect(a.destination); o.start(t); o.stop(t + dur + .03); };
    const vibra = (dur, vol, lado, tapa, f = 168) => { const a = listo(); if (!a) return; const t = a.currentTime, g = a.createGain(), l = a.createBiquadFilter(), p = a.createStereoPanner(), tr = a.createOscillator(), tg = a.createGain(); p.pan.value = lado; l.type = 'lowpass'; l.frequency.value = tapa; tr.frequency.value = 27; tg.gain.value = vol * .45; tr.connect(tg).connect(g.gain);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol, t + dur - .05); g.gain.linearRampToValueAtTime(.0001, t + dur); for (const [q, w] of [[f, 'sawtooth'], [f * 2.02, 'square']]) { const o = a.createOscillator(), k = a.createGain(); o.type = w; o.frequency.value = q; k.gain.value = w === 'square' ? .22 : .7; o.connect(k).connect(l); o.start(t); o.stop(t + dur + .02); } l.connect(g).connect(p).connect(a.destination); tr.start(t); tr.stop(t + dur + .02); };
    let ll = null; const lluvia = v => { const a = v ? listo() : ac; if (!a) return; if (!ll && v) { const b = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), d = b.getChannelData(0); let z = 0; for (let i = 0; i < d.length; i++) { z = z * .86 + (Math.random() * 2 - 1) * .14; d[i] = z * 1.6 + (Math.random() < .0009 ? (Math.random() - .5) * 1.4 : 0); } const s = a.createBufferSource(), l = a.createBiquadFilter(); s.buffer = b; s.loop = true; l.type = 'lowpass'; l.frequency.value = 2600; ll = a.createGain(); ll.gain.value = 0; ll.s = s; s.connect(l).connect(ll).connect(a.destination); s.start(); } if (ll) ll.gain.setTargetAtTime(S.sonidoOn() ? v * .12 : 0, a.currentTime, .8); };
    return {listo, nota, vibra, lluvia, calla: () => { if (ll) { try { ll.s.stop(); } catch (e) {} ll = null; } }, corazon: () => { nota('sine', 70, 45, .16, .5); nota('sine', 60, 40, .16, .35, .22); }, pena: () => { nota('triangle', 392, 370, .4, .13); nota('triangle', 311, 294, .8, .13, .34); }, tecla: () => nota('square', 1500 + Math.random() * 300, 1200, .02, .02), envia: () => nota('sine', 520, 980, .16, .12), alarma: l => [0, .16, .32].forEach(c => nota('square', 1960, 1960, .09, .05, c, l)), tono: () => nota('sine', 425, 425, 1.4, .10), trueno: () => nota('sine', 62, 30, 2.2, .5)};
  };

  window.PASOS_EXTRA.semana = async (p, sub, H) => {
    const {S} = H, F = sonido(S), calma = matchMedia('(prefers-reduced-motion: reduce)').matches, esp = S.espera, R = Math.PI / 180;
    if (!document.getElementById('css-semana')) { const s = document.createElement('style'); s.id = 'css-semana'; s.textContent = CSS; document.head.appendChild(s); }
    const guion = u => new Promise(ok => { const s = document.createElement('script'); s.src = u; s.onload = () => ok(true); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s); });
    H.html(H.cabecera());
    const caja = document.createElement('div'); caja.className = 'sem'; document.body.appendChild(caja);
    const pon = (cls, htm = '', donde = caja, tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = htm; donde.appendChild(e); return e; };
    const toque = (e, ms = 350) => new Promise(ok => setTimeout(() => e.addEventListener('click', ok, {once: true}), ms));
    const reintenta = async f => { while (!(await f().then(r => r !== false, () => false))) { const a = pon('carton v', '<span>No he podido cargar la habitación. Mira si tienes conexión.</span>'), b = pon('', 'Volver a intentarlo', a, 'button'); a.style.pointerEvents = 'auto'; b.style.cssText = 'margin:22px auto 0;padding:12px 22px;border-radius:22px;border:0;background:#fff8e6;color:#3a2412;font-weight:700;font-size:19px'; caja.classList.add('v'); await new Promise(ok => { b.onclick = ok; }); a.remove(); } };
    caja.addEventListener('pointerup', F.listo, true);
    const txt = pon('txt'), di = t => { if (txt.textContent !== (t || '')) txt.textContent = t || ''; };
    if (!window.Visor) await reintenta(() => guion('escenario.js'));
    const V = await window.Visor.crear(caja, {lon: [-180, 180], lat: [-60, 48], fov: 74, vuelta: true});
    const trae = (...n) => reintenta(() => Promise.all(n.map(x => V.carga(x, B + x + '.webp'))));
    const tira = pon('tira', p.dias.map(d => '<span>' + d.n[0].replace('M', d.n === 'Miércoles' ? 'X' : 'M') + '</span>').join('')), aro = pon('aro'), onda = pon('onda', '<i></i><i></i><i></i>');
    const dif = lo => ((lo - V.lon) % 360 + 540) % 360 - 180, enZona = (z, lo, la, k = 1) => Math.hypot((((lo - z[0]) % 360 + 540) % 360 - 180) / z[2], (la - z[1]) / z[3]) < k;
    const prueba = window.SEMANA = {V, sub, F}; sub.d = sub.d || 0; sub.m = sub.m || [];
    const D = p.dias, animo = async (que, a, ms) => { const de = V[que], i = performance.now(); return new Promise(ok => { const f = () => { const k = Math.min(1, (performance.now() - i) / ms); V[que] = de + (a - de) * k * k * (3 - 2 * k); k < 1 ? requestAnimationFrame(f) : ok(); }; f(); }); };
    const pinta = i => [...tira.children].forEach((e, j) => { e.className = j === i ? 'hoy' : j < i ? 'ya' : ''; });

    // ---------- El móvil en la mano ----------
    const movil = async () => { V.tiembla = null; V.quieto = true; di(''); animo('borroso', 4, 500); tira.classList.add('fuera'); const m = pon('mov', '<div class="tel"><div class="pant"></div></div><div class="bajo"></div>'); void m.offsetWidth; m.classList.add('v'); S.SFX.papel(); await esp(560); V.pausa = true; return {m, tel: m.children[0], pant: m.querySelector('.pant'), bajo: m.children[1]}; };
    const guarda = async o => { V.pausa = false; o.m.classList.remove('v'); await Promise.all([esp(400), animo('borroso', 0, 500)]); o.m.remove(); tira.classList.remove('fuera'); V.quieto = false; };
    const barra = d => '<div class="barra"><span>' + d.hora + '</span><span class="' + (d.bat < 21 ? 'poca' : '') + '">' + d.bat + ' %</span></div>';
    const seguir = (o, t, b) => new Promise(ok => { o.bajo.innerHTML = t + (t ? '<br>' : ''); const x = pon('', b, o.bajo, 'button'); x.onclick = ok; });
    const burbuja = (t, h) => '<p>' + t + '<small>' + h + ' ✓✓</small></p>';
    const chat = (o, hasta) => { // conversación con todo lo que se ha ido escribiendo, sin respuesta
      o.pant.className = 'pant'; o.pant.innerHTML = '<div class="chat"><div class="cab"><i>' + p.contacto[0] + '</i><div><b>' + p.contacto + '</b><small>' + p.estado + '</small></div></div><div class="lin"><em>' + p.antes.dia + '</em><p class="ella">' + p.antes.ella + '<small>' + p.antes.hora + '</small></p></div><div class="escri"></div></div>';
      const lin = o.pant.querySelector('.lin'); for (let i = 0; i < hasta; i++) if (sub.m[i] != null) lin.insertAdjacentHTML('beforeend', '<em>' + D[i].n + '</em>' + burbuja(D[i].ops[sub.m[i]], D[i].hora)); lin.scrollTop = 1e6; return {lin, esc: o.pant.querySelector('.escri')};
    };

    // ---------- Buscarlo por la habitación ----------
    const buscar = (d, i) => new Promise(ok => {
      const z = d.esc, silencio = d.tipo === 'silencio', capas = d.capas || 1; let queda = capas, prox = .9, hasta = 0, seg = 0, malos = 0, frase = 0, senu = 2.4, senuFin = 0, tonos = d.tonos || 0, pulso = 0, fin = false;
      const tn = tonos ? pon('tonos', '<i></i>'.repeat(tonos)) : null; di(d.pista);
      const suena = () => { const a = dif(z[0]), cerca = 1 - Math.min(1, Math.hypot(a, V.lat - z[1]) / 150), lado = Math.max(-1, Math.min(1, Math.sin(a * R) * 1.25)); if (d.tipo === 'alarma') F.alarma(lado); else F.vibra(.34, .10 + .30 * cerca, lado, (d.tapa || 500) * (1 + (capas - queda) * .6)); if (navigator.vibrate) navigator.vibrate(120); };
      const pista = () => { const a = dif(z[0]); return Math.abs(a) > 28 ? (a < 0 ? '◂ ' : '') + d.pista2[0] + (a > 0 ? ' ▸' : '') : d.pista2[1]; };
      V.alCuadro = (dt, t) => {
        if (fin) return; seg += dt;
        if (!silencio) {
          prox -= dt; if (prox <= 0) { pulso++; suena(); hasta = seg + (d.tipo === 'alarma' ? .45 : .34); prox = pulso % 2 ? .52 : 1.7; if (tn && !(pulso % 2)) { tonos--; [...tn.children].forEach((e, k) => { e.className = k < tonos ? '' : 'no'; }); if (!tonos) { S.SFX.colgar(); di(d.cuelga); tonos = d.tonos; prox = 3; setTimeout(() => { if (!fin) { [...tn.children].forEach(e => { e.className = ''; }); di(d.pista); } }, 2600); } } }
        }
        const vivo = seg < hasta; let q = vivo ? [...z.slice(0, 4), calma ? .12 : .34 + .14 * (capas - queda)] : null;
        if (d.senuelo && !vivo) { senu -= dt; if (senu <= 0) { senu = 5.2; senuFin = seg + 1.15; const a = dif(d.senuelo.z[0]); F.vibra(1.1, .2, Math.sin(a * R), 900, 118); } if (seg < senuFin) q = [...d.senuelo.z.slice(0, 4), calma ? .1 : .4]; }
        V.tiembla = q;
        if (d.brillo) { const o = vivo ? 1 : .0; brillo += (o - brillo) * Math.min(1, dt * 9); V.pon(d.img, d.brillo, Math.max(.001, brillo)); }
        // Ondas en el borde: señalan de dónde viene, también sin sonido
        const w = caja.clientWidth, h = caja.clientHeight, [x, y, ve] = V.donde(z[0], z[1]), dentro = ve && x > 20 && x < w - 20 && y > 60 && y < h - 40;
        if (vivo && !dentro) { const a = dif(z[0]), ang = Math.abs(a) > 90 ? (a < 0 ? Math.PI : 0) : Math.atan2((ve ? y : h * .62) - h / 2, (ve ? x : a < 0 ? -w : 2 * w) - w / 2), k = Math.min((w / 2 - 62) / Math.max(.001, Math.abs(Math.cos(ang))), (h / 2 - 150) / Math.max(.001, Math.abs(Math.sin(ang)))); onda.style.transform = `translate(${w / 2 + Math.cos(ang) * k}px,${h / 2 + Math.sin(ang) * k}px) rotate(${ang}rad)`; onda.style.opacity = .95; } else onda.style.opacity = Math.max(0, onda.style.opacity - dt * 4);
        const ay = silencio ? 7 : 24; if (seg > ay || malos > 4) { aro.classList.add('v'); aro.style.transform = `translate(${x}px,${y}px) scale(${1 + .13 * Math.sin(t * 5)})`; aro.style.visibility = dentro ? '' : 'hidden'; if (frase !== 2) { frase = 2; di(pista()); } else if (seg % 1 < dt) di(pista()); }
        else if (seg > 11 && !frase && d.pista2 && !silencio) { frase = 1; di(pista()); }
      };
      let brillo = 0;
      const halla = () => { if (fin) return; fin = true; V.alCuadro = null; V.alToque = null; V.tiembla = null; onda.style.opacity = 0; aro.classList.remove('v'); tn && tn.remove(); if (d.brillo) V.pon(d.img); ok(); };
      let mudo = 0; const comenta = t => { clearTimeout(mudo); di(t); mudo = setTimeout(() => { if (!fin && txt.textContent === t) di(frase ? pista() : d.pista); }, 3400); };
      const toca = (x, y, lo, la) => {
        if (fin) return;
        if (enZona(z, lo, la, 1.3)) { if (--queda > 0) { S.SFX.papel(); vuela(x, y, capas - queda - 1); comenta(d.quitas[capas - queda - 1]); prox = .35; return; } if (capas > 1) vuela(x, y, capas - 1); S.SFX.metal(); S.rafaga(x, y, 22, 4); clearTimeout(mudo); halla(); return; }
        if (d.senuelo && enZona(d.senuelo.z, lo, la, 1.2)) { S.SFX.tic(); comenta(d.senuelo.x); return; }
        for (const c of p.cosas) if (enZona(c.z, lo, la)) { const q = Array.isArray(c.x) ? c.x[i] : c.x; if (q) { S.SFX.tic(); comenta(q); return; } }
        malos++; S.SFX.paso(); comenta(p.fallos[(malos - 1) % p.fallos.length]);
      };
      V.alToque = toca; prueba.halla = () => { queda = 1; toca(100, 100, z[0], z[1]); }; prueba.toca = toca;
    });
    const vuela = (x, y, k) => { const e = pon('prenda', '', caja, 'img'); e.src = B + 'ropa-' + (k % 3 + 1) + '.webp'; e.alt = ''; e.style.left = x + 'px'; e.style.top = y + 'px'; const l = k % 2 ? 1 : -1; e.animate([{transform: 'scale(.55)', opacity: 0}, {transform: `translate(${l * 40}px,-120px) scale(1) rotate(${l * 60}deg)`, opacity: 1, offset: .3}, {transform: `translate(${l * 300}px,${innerHeight * .7}px) scale(1.15) rotate(${l * 260}deg)`, opacity: 1}], {duration: calma ? 400 : 950, easing: 'cubic-bezier(.3,.5,.6,1)'}).onfinish = () => e.remove(); };

    // ---------- No es ella ----------
    const descubrir = async (d, i) => {
      const o = await movil();
      if (d.tipo === 'llamada') {
        o.pant.className = 'pant oscura'; o.pant.innerHTML = barra(d) + '<div class="entra"><span>llamada entrante</span><b>' + d.quien + '</b><button class="coge" aria-label="Responder">✆</button></div>'; o.tel.classList.add('vibra'); F.corazon(); const lat = setInterval(() => { F.corazon(); F.vibra(.4, .25, 0, 900); }, 1100);
        o.bajo.textContent = d.susto; await new Promise(ok => { o.pant.querySelector('.coge').onclick = ok; }); clearInterval(lat); o.tel.classList.remove('vibra'); const en = o.pant.querySelector('.entra'); en.querySelector('.coge').remove(); en.firstChild.textContent = '00:01'; o.bajo.textContent = ''; await esp(700);
        for (const f of d.texto) { let e = en.querySelector('p') || pon('', '', en, 'p'); e.textContent = f; S.SFX.tic(); await toque(o.m, 500); }
      } else {
        o.pant.innerHTML = barra(d) + '<div class="hora">' + d.hora + '</div><div class="fecha">' + d.n + ', noviembre de 2020</div><button class="avi late"><small>1 aviso nuevo</small><b>Toca para ver de quién es</b></button>'; F.corazon(); const lat = setInterval(F.corazon, 1000);
        const a = o.pant.querySelector('.avi'); o.bajo.textContent = d.susto || '¿Será ella?'; await new Promise(ok => { a.onclick = ok; }); clearInterval(lat); a.classList.remove('late'); a.innerHTML = '<small>' + d.app + '</small><b>' + d.quien + '</b><p>' + d.texto + '</p>'; if (d.bat < 6) o.pant.classList.add('baja'); await esp(260);
      }
      F.pena(); await seguir(o, d.tras, 'Escribirle a ella'); o.bajo.innerHTML = '';
      const c = chat(o, i); c.esc.innerHTML = '<small>¿Qué le pones hoy?</small>' + d.ops.map((x, j) => '<button data-j="' + j + '">' + x + '</button>').join(''); c.lin.scrollTop = 1e6;
      const j = await new Promise(ok => { c.esc.onclick = e => { const b = e.target.closest('button'); if (b) ok(+b.dataset.j); }; }); c.esc.onclick = null;
      c.esc.innerHTML = '<div class="caja"></div>'; const cj = c.esc.firstChild; const escribe = async t => { for (const l of t) { cj.textContent += l; F.tecla(); await esp(26 + Math.random() * 30); } };
      if (d.borra) { await escribe(d.borra); await esp(650); while (cj.textContent) { cj.textContent = [...cj.textContent].slice(0, -1).join(''); F.tecla(); await esp(24); } await esp(300); }
      await escribe(d.ops[j]); await esp(350); F.envia(); sub.m[i] = j; sub.d = i + 1; S.guardar(); cj.parentNode.innerHTML = ''; c.lin.insertAdjacentHTML('beforeend', '<em>' + d.n + '</em>' + burbuja(d.ops[j], d.hora)); c.lin.scrollTop = 1e6;
      await esp(900); await seguir(o, d.nada, 'Dejar el móvil'); await guarda(o);
    };

    const carton = async (i, antes) => { const c = pon('carton', '<b>' + D[i].n + '</b><span>' + D[i].sub + '</span>'); void c.offsetWidth; c.classList.add('v'); S.SFX.golpe(); await esp(550); await antes(); await esp(1100); c.classList.remove('v'); setTimeout(() => c.remove(), 600); };
    try {
      if (!sub.d && !sub.i) { await H.habla('piensa', p.dice); sub.i = 1; S.guardar(); }
      S.musica(.05);
      for (let i = sub.d; i < D.length; i++) {
        const d = D[i], n = [d.img].concat(d.brillo || []); pinta(i);
        if (i === sub.d && !Object.keys(V.tex).length) { await trae(...n); V.pon(d.img); V.lon = d.mira || 0; V.lat = -9; caja.classList.add('v'); await carton(i, async () => {}); }
        else await carton(i, async () => { await trae(...n); await V.funde(d.img, 700); for (const x in V.tex) if (!n.includes(x)) V.suelta(x); });
        F.lluvia(d.lluvia || 0); if (D[i + 1]) new Image().src = B + D[i + 1].img + '.webp';
        await buscar(d, i); await esp(d.capas > 1 ? 500 : 250);
        if (d.tipo !== 'silencio') { await descubrir(d, i); continue; }
        // ---------- El séptimo día: el chat entero y el botón de llamar ----------
        const o = await movil(); o.pant.innerHTML = barra(d) + '<div class="hora">' + d.hora + '</div><div class="fecha">' + d.n + ', noviembre de 2020</div>'; await seguir(o, d.tras, 'Abrir la conversación'); o.bajo.innerHTML = '';
        const c = chat(o, i); c.lin.scrollTop = 0; c.esc.innerHTML = '<small>&nbsp;</small>'; await esp(700);
        await new Promise(ok => { const t0 = performance.now(), alto = c.lin.scrollHeight - c.lin.clientHeight, f = () => { const k = Math.min(1, (performance.now() - t0) / Math.max(1200, alto * 9)); c.lin.scrollTop = alto * k; k < 1 ? requestAnimationFrame(f) : ok(); }; f(); });
        o.bajo.textContent = d.nada; S.musica(.0001); await esp(900); F.corazon(); c.esc.innerHTML = '<button class="llamar">✆ Llamar</button>'; c.lin.scrollTop = 1e6; await new Promise(ok => { c.esc.firstChild.onclick = ok; });
        o.bajo.textContent = ''; o.pant.className = 'pant oscura'; o.pant.innerHTML = '<div class="entra"><span>llamando…</span><b>' + p.contacto + '</b><p></p></div>'; for (const f of p.final) { F.tono(); o.pant.querySelector('p').textContent = f; await esp(2700); }
      }
    } finally { F.calla(); F.lluvia(0); }
    caja.classList.remove('v'); await esp(600); V.fin(); caja.remove(); delete window.SEMANA; S.musica();
    if (p.alFinal) await H.habla('sorpresa', p.alFinal);
  };
})();
