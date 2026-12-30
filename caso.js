// Motor de las pruebas diarias. Lee el día de window.DIAS (dias.js) y lo juega paso a paso.
// Usa las utilidades que expone index.html en window.SL.
window.Caso = (() => {
  const POSES = {lupa: 'bimbo/bimbo-lupa.png', saluda: 'bimbo/bimbo-saluda.png', piensa: 'bimbo/bimbo-piensa.png', sorpresa: 'bimbo/bimbo-sorpresa.png', celebra: 'bimbo/bimbo-celebra.png', senala: 'bimbo/bimbo-senala.png'};
  const HUELLA = '<svg viewBox="0 0 40 40"><g fill="#e3b04b"><ellipse cx="20" cy="27" rx="9" ry="8"/><ellipse cx="9" cy="16" rx="4" ry="5.5"/><ellipse cx="16" cy="9" rx="4" ry="5.5"/><ellipse cx="24" cy="9" rx="4" ry="5.5"/><ellipse cx="31" cy="16" rx="4" ry="5.5"/></g></svg>';
  const WA = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';
  const LLAVE_FRAG = '<svg viewBox="0 0 120 120"><defs><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".35" stop-color="#e3b04b"/><stop offset=".7" stop-color="#a8721f"/><stop offset="1" stop-color="#f7dc93"/></linearGradient></defs><circle cx="38" cy="60" r="24" fill="none" stroke="url(#lf)" stroke-width="11"/><circle cx="38" cy="60" r="9" fill="url(#lf)" opacity=".5"/><path d="M62 60h48M94 60v18M106 60v12" stroke="url(#lf)" stroke-width="11" stroke-linecap="round"/><path d="M78 46l8 28" stroke="#2b030c" stroke-width="4" stroke-dasharray="4 3" opacity=".75"/></svg>';

  // El texto se guarda en base64 para que no se lea a simple vista en el código.
  const leerDia = k => { const raw = (window.DIAS || {})[k]; if (!raw) return null; try { return JSON.parse(decodeURIComponent(escape(atob(raw)))); } catch (e) { return null; } };
  const huella = s => { let h = 5381; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
  const normal = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toUpperCase();

  let S, raiz, dia, clave, prog, salir;

  async function jugar(k, alSalir, suelto) {
    S = window.SL; dia = leerDia(k); clave = k; salir = alSalir;
    raiz = document.getElementById('caso-in');
    if (!dia) { raiz.innerHTML = '<p>Esta prueba todavía no ha llegado.</p>'; return; }
    if (suelto) {
      prog = {paso: suelto.paso};
      await suelto.ver(dia, {S, html, cabecera, habla, intro, boton, tocar, raiz, PASOS, cargarExtra, esperaToque: tocar});
      alSalir && alSalir(); return;
    }
    S.estado.dias = S.estado.dias || {};
    prog = S.estado.dias[k] = S.estado.dias[k] || {paso: 0};
    while (prog.paso < dia.pasos.length) {
      const p = dia.pasos[prog.paso];
      prog.sub = prog.sub || {}; // avance dentro del paso, por si cierra a medias
      if (PASOS[p.t]) await PASOS[p.t](p, prog.sub);
      else { // pasos que viven en su propio archivo (<tipo>.js), que solo se carga el día que hace falta
        while (!(await cargarExtra(p.t))) { html(cabecera() + '<p>No he podido cargar esta parte. Mira si tienes conexión.</p>'); await boton('Volver a intentarlo'); }
        await window.PASOS_EXTRA[p.t](p, prog.sub, {S, html, cabecera, habla, intro, boton, tocar, raiz, PASOS, esperaToque: tocar});
      }
      prog.paso++; delete prog.sub; S.guardar();
    }
    prog.hecho = true; S.guardar();
    alSalir && alSalir();
  }

  const cargarExtra = t => new Promise(ok => {
    if ((window.PASOS_EXTRA || {})[t]) return ok(true);
    const s = document.createElement('script'); s.src = t + '.js'; s.onload = () => ok(!!(window.PASOS_EXTRA || {})[t]); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s);
  });

  // ---------- Piezas comunes ----------
  const html = (s) => { raiz.innerHTML = s; S.scrollArriba(); };
  // Espera a que toque la pantalla, sin prisa. La capa deja desplazar la página y no tapa el botón del sonido.
  const tocar = () => new Promise(ok => {
    const c = document.createElement('div'); c.className = 'toca-seguir'; c.innerHTML = '<span>Toca la pantalla para seguir ▸</span>';
    document.body.appendChild(c); void c.offsetWidth; c.classList.add('v');
    c.onclick = () => { S.despertar(); c.remove(); ok(); };
  });

  const boton = (txt, cls = '') => new Promise(ok => {
    const r = document.createElement('div'); r.className = 'row'; r.innerHTML = '<button class="' + cls + '">' + txt + '</button>';
    raiz.appendChild(r); r.querySelector('button').onclick = () => { S.despertar(); r.remove(); ok(); };
  });
  const cabecera = () => '<p class="cab-caso">' + dia.titulo + ' · ' + dia.sub + '</p><div class="progreso">' + dia.pasos.map((_, i) => '<i class="' + (i < prog.paso ? 'hecha' : i === prog.paso ? 'ahora' : '') + '"></i>').join('') + '</div>';

  // Bimbo habla en el centro de la pantalla, por encima de todo. Se avanza tocando en cualquier sitio.
  // El minijuego no aparece hasta que termina la última frase.
  async function habla(pose, lineas) {
    if (!lineas || !lineas.length) return;
    const c = document.createElement('div'); c.className = 'bimbo-centro';
    c.innerHTML = '<img src="' + POSES[pose] + '" alt="El inspector Bimbo"><div class="bocadillo"><b>Inspector Bimbo</b><span></span><small class="sigue">toca para seguir ▸</small></div>';
    document.body.appendChild(c); void c.offsetWidth; c.classList.add('v');
    const bo = c.querySelector('.bocadillo');
    for (const l of lineas) {
      bo.querySelector('span').textContent = l; bo.classList.remove('nuevo'); void bo.offsetWidth; bo.classList.add('nuevo'); S.SFX.tic();
      const t0 = Date.now(); // un doble toque no se salta frases
      await new Promise(ok => { c.onclick = () => { if (Date.now() - t0 > 350) ok(); }; });
    }
    c.onclick = null; c.classList.remove('v'); setTimeout(() => c.remove(), 300);
  }
  // Presentación de un minijuego: la pantalla queda vacía hasta que Bimbo acaba.
  const intro = async (pose, lineas) => { html(cabecera()); await habla(pose, lineas); };
  async function escribir(caja, lineas) {
    let rapido = false; caja.onclick = () => { rapido = true; };
    for (const frase of lineas) {
      const p = document.createElement('p'); caja.appendChild(p);
      for (const ch of frase) {
        p.textContent += ch;
        if (!rapido) { ch === ' ' ? S.SFX.espacio() : S.SFX.tecla(); await S.espera(ch === ',' ? 140 : '.:…?'.includes(ch) ? 260 : 28 + Math.random() * 38); }
      }
      if (!rapido) { S.SFX.linea(); await S.espera(700); }
    }
    caja.onclick = null;
  }

  // ---------- Pasos ----------
  // La habitación en 3D pesa más, así que solo se carga al entrar. Si el móvil no puede con ella, sale la ilustración.
  let puede3D;
  const cargar3D = () => new Promise(si => {
    const ok = v => { puede3D = v; si(v); };
    if (puede3D == null && !document.createElement('canvas').getContext('webgl2')) { ok(false); return; }
    if (window.Sala3D) { ok(true); return; }
    const s = document.createElement('script'); s.src = 'sala3d.js'; s.onload = () => ok(!!window.Sala3D); s.onerror = () => { s.remove(); ok(false); }; document.head.appendChild(s);
  });
  const PASOS = {
    // Carpeta del caso que se abre y nota del remitente a máquina.
    async nota(p) {
      html('<div class="carpeta" id="carpeta"><div class="tras"></div><div class="hoja"></div><div class="tapa"><small>EXPEDIENTE 16-01</small><b>' + dia.titulo + '</b><span>' + dia.sub + '</span><div class="conf">Confidencial</div></div></div><p class="pista-toque" id="toca-carpeta">Toca la carpeta para abrirla</p>');
      await new Promise(r => { document.getElementById('carpeta').onclick = r; });
      S.despertar(); document.getElementById('toca-carpeta').remove();
      document.getElementById('carpeta').classList.add('abierta'); S.SFX.papel();
      await S.espera(1300);
      html(cabecera() + '<div class="nota-caso" id="nota"><div class="cab">' + dia.titulo.toUpperCase() + ' · ' + dia.sub.toUpperCase() + '</div></div>');
      await escribir(document.getElementById('nota'), p.lineas);
      await boton(p.boton || 'Empezar');
    },

    // Preguntas con respuestas trampa. Cada fallo tiene su comentario.
    async preguntas(p, sub) {
      if (p.dice && !sub.q) await intro('lupa', p.dice);
      for (let i = sub.q || 0; i < p.items.length; i++) {
        const it = p.items[i];
        if (!it.mezcla) { it.ops.sort(() => Math.random() - 0.5); it.mezcla = true; }
        html(cabecera() + '<h2>' + p.titulo + '</h2><div class="ficha"><div class="n">Pregunta ' + (i + 1) + ' de ' + p.items.length + '</div>' + (it.foto ? '<img class="prueba" src="' + it.foto + '" alt="">' : '') + '<div class="q">' + it.q + '</div><div class="ops">' +
          it.ops.map((o, j) => '<button class="op" data-j="' + j + '">' + o.x + '</button>').join('') + '</div><p class="respuesta" id="resp"></p><div class="sellito" id="sellito"></div></div>');
        await new Promise(ok => {
          raiz.querySelector('.ops').onclick = async e => {
            const b = e.target.closest('.op'); if (!b || b.disabled) return;
            S.despertar();
            const o = it.ops[b.dataset.j];
            document.getElementById('resp').textContent = o.r || '';
            const se = document.getElementById('sellito');
            if (o.ok) {
              raiz.querySelectorAll('.op').forEach(x => x.disabled = true);
              b.classList.add('bien'); se.textContent = 'Confirmado'; se.style.color = '#2f6b12'; se.classList.add('v');
              S.SFX.golpe(); S.rafaga(...S.centro(b), 30, 4);
              sub.q = i + 1; S.guardar(); await S.espera(500); await tocar(); ok();
            } else {
              b.classList.add('mal'); b.disabled = true; S.SFX.metal();
            }
          };
        });
      }
    },

    // Aparición por sorpresa de Bimbo: apagón, huellas, vídeo y presentación.
    async aparece(p) {
      html(cabecera() + '<div class="nota-caso" id="nota"></div>');
      await escribir(document.getElementById('nota'), p.antes);
      const ap = document.createElement('div'); ap.className = 'apagon'; document.body.appendChild(ap);
      await S.espera(50); ap.classList.add('v'); S.musica(0.08);
      const hu = document.createElement('div'); hu.className = 'huellas'; document.body.appendChild(hu);
      for (let i = 0; i < 7; i++) {
        const h = document.createElement('div'); h.className = 'huella'; h.innerHTML = HUELLA;
        const t = i / 6; h.style.left = (8 + t * 70 + (i % 2 ? 8 : 0)) + '%'; h.style.top = (82 - t * 62) + '%';
        h.style.transform = 'rotate(' + (20 - t * 10) + 'deg)'; hu.appendChild(h);
        S.SFX.paso(); await S.espera(380);
      }
      const r = document.createElement('div'); r.className = 'row'; r.style.cssText = 'position:fixed;left:0;right:0;bottom:18vh;z-index:31';
      r.innerHTML = '<button>¿Quién anda ahí?</button>'; document.body.appendChild(r);
      await new Promise(ok => { r.querySelector('button').onclick = ok; });
      r.remove();
      // El vídeo arranca con el toque, así el sonido funciona en iPhone.
      const pv = document.createElement('div'); pv.className = 'pantalla-video';
      pv.innerHTML = '<video playsinline webkit-playsinline preload="auto" src="' + p.video + '"></video><div class="tapar"></div>';
      document.body.appendChild(pv);
      const v = pv.querySelector('video');
      v.muted = !S.sonidoOn();
      let fin = false; const acabar = () => { fin = true; };
      v.onended = acabar; v.onerror = acabar; pv.onclick = acabar;
      try { await v.play(); } catch (e) { acabar(); }
      pv.classList.add('v');
      const t0 = Date.now();
      while (!fin && Date.now() - t0 < 9500) await S.espera(150);
      S.estado.bimbo = true; S.guardar();
      html(cabecera());
      pv.classList.remove('v'); ap.classList.remove('v'); hu.remove(); S.musica();
      await S.espera(600); pv.remove(); ap.remove();
      S.SFX.magia(); S.rafaga(innerWidth / 2, innerHeight * .35, 60, 6);
      await habla('saluda', p.dice);
      await boton(p.boton || 'A tus órdenes');
    },

    // Tres fotos en piezas giradas.
    async puzle(p, sub) {
      if (sub.foto == null) await intro('piensa', p.dice);
      sub.foto = sub.foto || 0;
      sub.ayudas = sub.ayudas == null ? 3 : sub.ayudas; S.guardar();
      html(cabecera() + '<div class="progreso" id="fotos"></div><div class="marco"><div id="tablero"></div></div><p class="pie-foto" id="pie"></p><div class="row" style="padding-top:8px"><button class="ghost" id="b-pista"></button></div>');
      const pintaAyuda = () => { const b = document.getElementById('b-pista'); b.textContent = sub.ayudas ? 'Pedir una pieza (quedan ' + sub.ayudas + ')' : 'Sin ayudas'; b.disabled = !sub.ayudas; };
      pintaAyuda();
      while (sub.foto < p.fotos.length) {
        const f = p.fotos[sub.foto];
        document.getElementById('fotos').innerHTML = p.fotos.map((_, i) => '<i class="' + (i < sub.foto ? 'hecha' : i === sub.foto ? 'ahora' : '') + '"></i>').join('');
        document.getElementById('pie').textContent = 'Foto ' + (sub.foto + 1) + ' de ' + p.fotos.length;
        await new Promise(ok => {
          const pz = window.Puzle(document.getElementById('tablero'), f.src, {cols: 4, filas: 5, alAcabar: ok, inicial: sub.piezas, alCambiar: e => { sub.piezas = e; S.guardar(); }, sonido: {
            girar: () => S.SFX.tic(), mover: () => S.SFX.papel(), encaja: () => S.SFX.metal(),
            fin: () => { S.SFX.magia(); S.rafaga(...S.centro(document.getElementById('tablero')), 80, 7); }
          }});
          document.getElementById('b-pista').onclick = () => { if (!sub.ayudas) return; sub.ayudas--; S.guardar(); pintaAyuda(); pz.pista(); };
        });
        if (f.pie) { document.getElementById('pie').textContent = f.pie; await S.espera(2200); }
        sub.foto++; delete sub.piezas; S.guardar();
        if (sub.foto < p.fotos.length && p.entre && p.entre[sub.foto - 1]) await habla('lupa', [p.entre[sub.foto - 1]]);
      }
      document.getElementById('fotos').innerHTML = p.fotos.map(() => '<i class="hecha"></i>').join('');
      document.getElementById('b-pista').parentNode.remove();
      await boton('Continuar');
      await habla('celebra', p.alFinal);
    },

    // La lupa de Bimbo: buscar pistas escondidas en una foto a oscuras. `sub.n` cuenta las encontradas.
    async lupa(p, sub) {
      if (sub.n == null) { await intro('lupa', p.dice); sub.n = 0; sub.ayudas = p.ayudas || 2; S.guardar(); }
      html(cabecera() + '<h2>' + (p.titulo || 'La lupa de Bimbo') + '</h2><div class="progreso" id="halladas"></div><p class="busca" id="busca"></p><div class="marco"><div id="foto-lupa"></div></div>' +
        '<div class="olfato"><span id="olf-t">Frío</span><div><i id="olf"></i></div></div><div class="row"><button class="ghost" id="b-olfato"></button></div>');
      const caja = document.getElementById('foto-lupa'), ba = document.getElementById('b-olfato');
      caja.style.setProperty('--luz', p.luz || .3); // fotos nocturnas: más luz de base
      const lu = window.Lupa(caja, p.foto, {alMover: c => { document.getElementById('olf').style.left = c * 100 + '%'; document.getElementById('olf-t').textContent = c > .88 ? '¡Ahí!' : c > .68 ? 'Caliente' : c > .4 ? 'Templado' : 'Frío'; }});
      const pintar = () => {
        document.getElementById('halladas').innerHTML = p.pistas.map((_, i) => '<i class="' + (i < sub.n ? 'hecha' : i === sub.n ? 'ahora' : '') + '"></i>').join('');
        ba.textContent = sub.ayudas ? 'Pedir olfato a Bimbo (quedan ' + sub.ayudas + ')' : 'Sin ayudas'; ba.disabled = !sub.ayudas;
      };
      ba.onclick = () => { if (!sub.ayudas) return; S.despertar(); sub.ayudas--; S.guardar(); pintar(); S.SFX.paso(); lu.ayuda(); };
      p.pistas.slice(0, sub.n).forEach(lu.hallada);
      while (sub.n < p.pistas.length) {
        const pi = p.pistas[sub.n];
        pintar(); document.getElementById('busca').textContent = pi.q;
        await lu.buscar(pi);
        S.SFX.metal(); S.rafaga(...S.centro(caja.lastElementChild), 35, 4);
        sub.n++; S.guardar(); pintar();
        await S.espera(500);
        if (pi.r) await habla('sorpresa', [pi.r]);
      }
      document.getElementById('busca').textContent = p.pie || '';
      caja.classList.add('clara'); caja.style.pointerEvents = 'none';
      raiz.querySelector('.olfato').remove(); ba.parentNode.remove();
      S.SFX.magia(); S.rafaga(...S.centro(caja), 80, 7);
      await S.espera(900);
      await boton('Continuar');
      await habla('celebra', p.alFinal);
    },

    // La maraña de cables. `sub.r` es la ronda y `sub.hechos`, los cables ya unidos.
    async cables(p, sub) {
      if (sub.r == null) { await intro(p.pose || 'sorpresa', p.dice); sub.r = 0; sub.ayudas = p.ayudas || 2; S.guardar(); }
      while (sub.r < p.rondas.length) {
        html(cabecera() + '<h2>' + p.titulo + '</h2>' + (p.rondas.length > 1 ? '<div class="progreso">' + p.rondas.map((_, i) => '<i class="' + (i < sub.r ? 'hecha' : i === sub.r ? 'ahora' : '') + '"></i>').join('') + '</div>' : '') + '<p class="estado-juego" id="est"></p><div id="cables"></div>' + (p.rondas[sub.r].premios ? '<div class="album" id="album"></div>' : '') + '<div class="row"><button class="ghost" id="b-ay"></button></div>');
        const est = document.getElementById('est'), ba = document.getElementById('b-ay');
        est.textContent = p.rondas[sub.r].nombres ? 'Toca un nombre y después la letra donde acaba su cable.' : 'Toca un número y después la letra donde acaba su cable.';
        // Recompensas: una foto por cable. Sin `foto` sale la inicial, para que el juego funcione igual.
        const pr = p.rondas[sub.r].premios, retrato = q => q.foto ? '<img src="' + q.foto + '" alt="">' : '<b>' + q.nombre[0] + '</b>';
        const album = () => { if (pr) document.getElementById('album').innerHTML = pr.map((q, i) => (sub.hechos || []).includes(i) ? '<button type="button" data-i="' + i + '" aria-label="Foto de ' + q.nombre + '">' + retrato(q) + '</button>' : '<i>?</i>').join(''); };
        const premio = async q => {
          const c = document.createElement('div'); c.className = 'premio';
          c.innerHTML = '<div class="polaroid">' + retrato(q) + '<span>' + q.pie + '</span></div><p>' + q.r + '</p><small>toca para seguir ▸</small>';
          document.body.appendChild(c); void c.offsetWidth; c.classList.add('v'); S.SFX.magia(); S.rafaga(innerWidth / 2, innerHeight * .4, 70, 7);
          const t0 = Date.now(); await new Promise(ok => { c.onclick = () => { if (Date.now() - t0 > 600) ok(); }; });
          c.onclick = null; c.classList.remove('v'); setTimeout(() => c.remove(), 350);
        };
        album();
        if (pr) document.getElementById('album').onclick = e => { const b = e.target.closest('button'); if (b) { S.despertar(); premio(pr[b.dataset.i]); } };
        const pintar = () => { ba.textContent = sub.ayudas ? 'Seguir un cable (quedan ' + sub.ayudas + ')' : 'Sin ayudas'; ba.disabled = !sub.ayudas; };
        pintar();
        let fallos = 0;
        await new Promise(ok => {
          const cb = window.Cables(document.getElementById('cables'), p.rondas[sub.r], {
            hechos: sub.hechos, sonido: {coger: () => S.SFX.tic()},
            alUnir: async (h, e, i) => { sub.hechos = h; S.guardar(); S.SFX.metal(); S.rafaga(...S.centro(e), 25, 4); const q = p.rondas[sub.r].cables.length - h.length; est.textContent = q ? 'Conectado. ' + (q === 1 ? 'Queda uno.' : 'Quedan ' + q + '.') : '¡Todos conectados!'; if (pr) { await S.espera(900); album(); await premio(pr[i]); } },
            alFallar: () => { S.SFX.colgar(); est.textContent = p.fallos[fallos++ % p.fallos.length]; },
            alAcabar: ok
          });
          if ((sub.hechos || []).length === p.rondas[sub.r].cables.length) ok(); // cerró justo al terminar la ronda
          ba.onclick = () => { if (!sub.ayudas) return; S.despertar(); sub.ayudas--; S.guardar(); pintar(); cb.ayuda(); };
        });
        S.SFX.magia(); S.rafaga(...S.centro(document.getElementById('cables')), 70, 7);
        await S.espera(900);
        sub.r++; delete sub.hechos; S.guardar();
        if (sub.r < p.rondas.length && p.entre && p.entre[sub.r - 1]) { html(cabecera()); await habla('lupa', [p.entre[sub.r - 1]]); }
      }
      html(cabecera());
      await habla('celebra', p.alFinal);
    },

    // Las tortitas de María. `sub.platos` guarda cómo están repartidas.
    async tortitas(p, sub) {
      if (sub.r == null) { await intro(p.pose || 'senala', p.dice); sub.r = 0; S.guardar(); }
      while (sub.r < p.rondas.length) {
        const ro = p.rondas[sub.r], co = p.cocinera; // la cocinera comenta desde su esquina
        html(cabecera() + '<h2>' + p.titulo + '</h2><div class="progreso">' + p.rondas.map((_, i) => '<i class="' + (i < sub.r ? 'hecha' : i === sub.r ? 'ahora' : '') + '"></i>').join('') + '</div><p class="estado-juego" id="est"></p><div class="cocina"><div id="tortitas"></div>' + (co ? '<div class="cocinera"><div class="dice"><b>' + co.nombre + '</b><span id="co-t"></span></div></div>' : '') + '</div><p class="small" id="movs" style="margin:12px 0 0"></p><div class="row" style="padding-top:12px"><button class="ghost" id="b-otra">Empezar de nuevo</button></div>');
        const est = document.getElementById('est'), cuenta = m => { document.getElementById('movs').textContent = m === 1 ? '1 movimiento' : (m || 0) + ' movimientos'; };
        est.textContent = 'Todas al plato de María. Nunca una grande encima de una pequeña.';
        const decir = x => { const e = co ? document.getElementById('co-t') : est; e.textContent = x; const c = e.parentNode; if (co) { c.classList.remove('nuevo'); void c.offsetWidth; c.classList.add('nuevo'); } };
        if (co) decir(co.inicio[sub.r]);
        let fallos = 0;
        await new Promise(ok => {
          const montar = () => { cuenta(sub.mov); window.Tortitas(document.getElementById('tortitas'), {platos: sub.platos || ro.platos, meta: 2, mov: sub.mov, figura: co && co.img}, {
            sonido: {coger: () => S.SFX.tic(), dejar: () => S.SFX.paso()},
            alMover: (pl, m) => { sub.platos = pl; sub.mov = m; S.guardar(); cuenta(m); if (co && m === 8) decir(co.mitad); },
            alFallar: () => { S.SFX.metal(); decir(p.fallos[fallos++ % p.fallos.length]); },
            alAcabar: ok
          }); };
          montar();
          if (sub.platos && sub.platos[2].length === ro.platos.flat().length) ok(); // cerró justo al terminar la ronda
          document.getElementById('b-otra').onclick = () => { S.despertar(); delete sub.platos; delete sub.mov; S.guardar(); S.SFX.papel(); montar(); };
        });
        document.getElementById('b-otra').disabled = true;
        decir(co ? co.fin[sub.r] : '¡Perfectas!'); S.SFX.magia(); S.rafaga(...S.centro(document.querySelector('.tortitas .meta i')), 70, 7);
        await S.espera(2000);
        sub.r++; delete sub.platos; delete sub.mov; S.guardar();
        if (sub.r < p.rondas.length && p.entre && p.entre[sub.r - 1]) { html(cabecera()); await habla('sorpresa', [p.entre[sub.r - 1]]); }
      }
      html(cabecera());
      await habla('celebra', p.alFinal);
    },

    // El piso visto desde arriba. `sub.hechos` son los objetos resueltos y `sub.en`, el enigma que está a medias.
    // Cada objeto lleva `dice` (lo que comenta Bimbo) y puede llevar `enigma`: cualquier otro paso (preguntas, lupa, puzle…).
    async piso(p, sub) {
      if (!sub.hechos) { await intro(p.pose || 'lupa', p.dice); sub.hechos = []; sub.vistas = []; S.guardar(); }
      const tocables = p.objetos.filter(o => o.dice || o.enigma), estilo = localStorage.getItem('pisoEstilo') || '3dr', realista = /^(realista|3d)/.test(estilo), en3D = s => /^3d/.test(estilo) && s && s.tresd && puede3D !== false;
      sub.hechos = sub.hechos.filter(id => tocables.some(o => o.id === id)); let recien = null;
      // Con todos los indicios vistos, ella elige: seguir mirando (`sub.mira`, con un botón siempre a la vista para irse) o pasar a lo siguiente
      const RETO = p.seguir || 'Continuar';
      while (true) {
        if (sub.hechos.length >= tocables.length && !sub.mira) {
          html(cabecera()); if (!sub.fin) { await habla('celebra', p.alFinal); sub.fin = true; S.guardar(); }
          html(cabecera() + '<h2>' + p.titulo + '</h2><p class="estado-juego">Ya tienes los ' + tocables.length + ' indicios. Puedes seguir mirando el piso y volver a consultarlos, o ir ya al reto.</p>');
          if (await new Promise(ok => { boton(RETO).then(() => ok(true)); boton('Seguir mirando el piso', 'ghost').then(() => ok(false)); })) return;
          sub.mira = true; S.guardar();
        }
        let o = tocables.find(x => x.id === sub.en);
        if (!o) {
          html(cabecera() + '<h2>' + p.titulo + '</h2><p class="estado-juego" id="est"></p>' + (sub.mira ? '<button type="button" class="al-reto" id="al-reto">' + RETO + '</button>' : '') + '<div class="marco-piso"><div id="piso"></div><div class="recuento" role="status">Indicios: <b>' + sub.hechos.length + '</b> de ' + tocables.length + '</div></div>');
          const est = document.getElementById('est'); // el recuento es uno solo, para todo el piso; esta línea solo explica cómo moverse al empezar
          est.hidden = !!sub.hechos.length; est.textContent = 'Mueve el círculo para caminar y entra en las habitaciones. Una estrella en la puerta avisa de que dentro queda algún indicio.';
          const caja = document.getElementById('piso'), tresd = sub.escena && en3D(p.plano.salas.find(s => s.id === sub.escena)) && await cargar3D(), sala = p.plano.salas.find(s => s.id === sub.escena && (tresd || (realista && s.escena)));
          if (sub.escena && !sala) delete sub.escena;
          const irse = new Promise(ok => { if (sub.mira) document.getElementById('al-reto').onclick = () => ok('reto'); });
          if (tresd) est.textContent = 'Camina con el círculo de la izquierda y desliza el dedo a la derecha para mirar. Toca lo que te llame la atención.';
          if (sala) o = await Promise.race([irse, new Promise(ok => window[tresd ? 'Sala3D' : 'Escena'](caja, sala, {real: estilo === '3dr' && sala.real, paso: () => S.SFX.paso(), objetos: tocables, hechos: sub.hechos, recien, vista: sub.giro,
            alGirar: v => { sub.giro = v; S.guardar(); }, alFaltar: id => { sub.falta = [...new Set([...(sub.falta || []), id])]; S.guardar(); }, alMirar: x => { S.SFX.magia(); ok(x); }, alSalir: () => { S.SFX.tic(); sub.pos = sala.salida; delete sub.escena; delete sub.giro; S.guardar(); ok(null); }}))]);
          else o = await Promise.race([irse, new Promise(ok => { window.PISO = window.Piso(caja, p.plano, {realista, objetos: p.objetos, hechos: sub.hechos, vistas: sub.vistas, pos: sub.pos, sonido: {paso: () => S.SFX.paso()},
            alEntrar: (s, v) => { sub.vistas = v; if (en3D(s) || (realista && s.escena)) { sub.escena = s.id; delete sub.giro; S.guardar(); setTimeout(ok, 350, null); } else S.guardar(); }, alMover: xy => { sub.pos = xy; S.guardar(); }, alMirar: x => { S.SFX.magia(); ok(x); }}); })]);
          if (o === 'reto') { S.SFX.tic(); return; }
          recien = o && o.id;
          if (!o) continue; // ha entrado o salido de una habitación en primera persona
          // Ya visto: se vuelve a contar entero, pero no suma ni deja nada a medias
          if (sub.hechos.includes(o.id)) { if (o.dice) await habla(o.pose || 'lupa', o.dice); if (o.enigma) await PASOS[o.enigma.t](o.enigma, {}); recien = null; continue; }
          sub.en = o.id; S.guardar();
          // `diceTras`: otra frase si antes ya había tocado algo que necesitaba esto (la tele sin el mando)
          if (o.dice) await habla(o.pose || 'lupa', o.diceTras && (sub.falta || []).includes(o.diceTras.id) ? o.diceTras.dice : o.dice);
        }
        if (o.enigma) { sub.e = sub.e || {}; await PASOS[o.enigma.t](o.enigma, sub.e); }
        sub.hechos.push(o.id); delete sub.en; delete sub.e; S.guardar();
      }
    },

    // Vídeo real: se ve cuando ella toca, con sonido, y se puede repetir. p.video, p.titulo, p.dice (Bimbo, al acabar).
    async video(p) {
      html(cabecera() + '<div class="recuerdo"><video playsinline webkit-playsinline preload="auto" src="' + p.video + '"' + (p.cartel ? ' poster="' + p.cartel + '"' : '') + '></video><button type="button" class="ver">▶ ' + (p.titulo || 'Ver el vídeo') + '</button></div>');
      const v = document.querySelector('.recuerdo video'), b = document.querySelector('.recuerdo .ver');
      b.onclick = () => { S.despertar(); S.musica(0.0001); b.hidden = true; v.play().catch(() => { b.hidden = false; }); };
      await new Promise(ok => { v.onended = ok; v.onerror = ok; });
      S.musica(); b.textContent = '↻ Verlo otra vez'; b.hidden = false; v.onended = () => { S.musica(); b.hidden = false; };
      await boton(p.boton || 'Continuar'); v.pause(); S.musica();
      if (p.dice) await habla(p.pose || 'celebra', p.dice);
    },

    // Reto por WhatsApp: el cómplice tiene el código.
    async whatsapp(p, sub) {
      if (!sub.visto) { await intro('senala', p.dice); sub.visto = true; S.guardar(); }
      sub.avisados = sub.avisados || [];
      html(cabecera() + '<div class="reto"><h3>' + WA + (p.tituloReto || 'Reto para tu cómplice') + '</h3><p>' + p.reto + '</p>' +
        (p.personas ? '<ul class="personas" id="personas">' + p.personas.map((x, i) => '<li><button type="button" data-i="' + i + '"' + (sub.avisados.includes(i) ? ' class="si"' : '') + '>' + x + '</button></li>').join('') + '</ul>' : '') +
        '<a class="boton-wa" href="whatsapp://">' + WA + 'Abrir WhatsApp</a>' +
        (p.codigos ? '<ul class="claves" id="claves"></ul>' : '') +
        '<form class="codigo" id="form"><input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Código" aria-label="Código"><button>Comprobar</button></form></div>' +
        '<p class="espera-txt">¿Aún no te han contestado? No pasa nada. Tu avance está guardado: puedes cerrar y volver cuando tengas el código.</p><div class="row" id="r-salir"><button class="ghost">Volver al cofre</button></div>');
      if (p.personas) document.getElementById('personas').onclick = e => {
        const b = e.target.closest('button'); if (!b) return; S.despertar(); S.SFX.tic(); const i = +b.dataset.i;
        sub.avisados = sub.avisados.includes(i) ? sub.avisados.filter(x => x !== i) : sub.avisados.concat(i);
        b.classList.toggle('si'); S.guardar();
      };
      document.querySelector('#r-salir button').onclick = () => { S.despertar(); salir && salir(); };
      // Varios códigos, uno por persona: se aceptan en cualquier orden y los acertados quedan guardados
      sub.claves = sub.claves || {};
      const claves = () => { document.getElementById('claves').innerHTML = p.codigos.map((c, i) => '<li' + (sub.claves[i] ? ' class="si"' : '') + '><span>' + c.de + '</span><b>' + (sub.claves[i] || '· · · · · ·') + '</b></li>').join(''); };
      if (p.codigos) claves();
      let fallos = 0;
      await new Promise(ok => {
        if (p.codigos && p.codigos.every((c, k) => sub.claves[k])) return ok();
        document.getElementById('form').onsubmit = e => {
          e.preventDefault(); S.despertar();
          const v = normal(document.getElementById('cod').value);
          if (!v) return;
          document.activeElement.blur();
          if (p.codigos) {
            const h = huella(v), i = p.codigos.findIndex(c => c.codigo === h), campo = document.getElementById('cod');
            if (i >= 0) {
              const nueva = !sub.claves[i]; sub.claves[i] = v; S.guardar(); claves(); campo.value = ''; S.SFX.golpe(); S.rafaga(...S.centro(campo), 60, 6);
              if (p.codigos.every((c, k) => sub.claves[k])) ok(); else if (nueva) {
                // c.dice: lo que contesta Bimbo a esa palabra; p.casi: se añade cuando solo falta la última persona de la lista
                const casi = p.casi && p.codigos.every((c, k) => sub.claves[k] || k === p.codigos.length - 1);
                habla('celebra', (p.codigos[i].dice || p.aciertos[0]).concat(casi ? p.casi : []));
              }
              return;
            }
          }
          if (huella(v) === p.codigo) { S.SFX.golpe(); S.rafaga(...S.centro(document.getElementById('cod')), 60, 6); ok(); return; }
          const f = document.getElementById('form'); f.classList.remove('mal'); void f.offsetWidth; f.classList.add('mal'); S.SFX.metal();
          habla('sorpresa', [p.fallos[fallos++ % p.fallos.length]]);
        };
      });
      await S.espera(500);
      await habla('celebra', p.bien);
    },

    // Parejas: cartas boca abajo; hay que encontrar las parejas iguales.
    async parejas(p, sub) {
      if (!sub.orden) await intro('lupa', p.dice);
      html(cabecera() + '<h2>' + (p.titulo || 'Parejas') + '</h2><div class="tablero-parejas" id="tp"></div><p class="small" id="intentos"></p>');
      const cartas = sub.orden = sub.orden || p.cartas.flatMap((c, i) => [i, i]).sort(() => Math.random() - 0.5);
      sub.ok = sub.ok || []; S.guardar();
      const tp = document.getElementById('tp');
      tp.style.gridTemplateColumns = 'repeat(' + (p.cols || 4) + ',1fr)';
      tp.innerHTML = cartas.map((i, k) => '<button class="carta' + (sub.ok.includes(i) ? ' vuelta ok' : '') + '" data-k="' + k + '"><span class="dorso"></span><span class="cara">' +
        (p.cartas[i].img ? '<img src="' + p.cartas[i].img + '" alt="">' : '') + (p.cartas[i].txt ? '<b>' + p.cartas[i].txt + '</b>' : '') + '</span></button>').join('');
      let abiertas = [], hechas = sub.ok.length, intentos = 0, bloqueo = false;
      if (hechas < p.cartas.length) await new Promise(ok => {
        tp.onclick = async e => {
          const b = e.target.closest('.carta'); if (!b || bloqueo || b.classList.contains('vuelta')) return;
          S.despertar(); b.classList.add('vuelta'); S.SFX.papel(); abiertas.push(b);
          if (abiertas.length < 2) return;
          intentos++; document.getElementById('intentos').textContent = intentos + ' intentos';
          const [a, c] = abiertas; abiertas = [];
          if (cartas[a.dataset.k] === cartas[c.dataset.k]) {
            a.classList.add('ok'); c.classList.add('ok'); sub.ok.push(cartas[a.dataset.k]); S.guardar(); S.SFX.metal(); S.rafaga(...S.centro(c), 20, 3);
            if (++hechas === p.cartas.length) { await S.espera(600); S.SFX.magia(); ok(); }
          } else { bloqueo = true; await S.espera(900); a.classList.remove('vuelta'); c.classList.remove('vuelta'); bloqueo = false; }
        };
      });
      await S.espera(900);
      await habla('celebra', p.alFinal);
    },

    // Ordenar: tarjetas desordenadas que hay que poner en orden tocando una y luego otra para cambiarlas.
    async ordenar(p, sub) {
      if (!sub.orden) await intro('piensa', p.dice);
      html(cabecera() + '<h2>' + (p.titulo || 'En orden') + '</h2><ol class="ordenar" id="lista"></ol><div class="row"><button id="b-ord">Comprobar</button></div>');
      const orden = sub.orden || p.items.map((_, i) => i);
      if (!sub.orden) do orden.sort(() => Math.random() - 0.5); while (orden.every((v, i) => v === i));
      sub.orden = orden; S.guardar();
      let sel = null;
      const pintar = () => { document.getElementById('lista').innerHTML = orden.map((i, k) => '<li data-k="' + k + '"' + (sel === k ? ' class="sel"' : '') + '><span class="num">' + (k + 1) + '</span>' + p.items[i] + '</li>').join(''); };
      pintar();
      document.getElementById('lista').onclick = e => {
        const li = e.target.closest('li'); if (!li) return; S.despertar();
        const k = +li.dataset.k;
        if (sel === null) { sel = k; S.SFX.tic(); }
        else { [orden[sel], orden[k]] = [orden[k], orden[sel]]; sel = null; S.SFX.papel(); S.guardar(); }
        pintar();
      };
      let fallos = 0;
      await new Promise(ok => {
        document.getElementById('b-ord').onclick = () => {
          S.despertar();
          const bien = orden.filter((v, i) => v === i).length;
          if (bien === orden.length) { S.SFX.golpe(); S.rafaga(innerWidth / 2, innerHeight / 2, 60, 6); ok(); return; }
          S.SFX.metal();
          [...document.querySelectorAll('#lista li')].forEach((li, i) => li.classList.toggle('fijo', orden[i] === i));
          habla('sorpresa', [(p.fallos || ['Casi.'])[fallos++ % (p.fallos || ['Casi.']).length] + ' Tienes ' + bien + ' de ' + orden.length + ' en su sitio.']);
        };
      });
      document.getElementById('b-ord').parentNode.remove();
      await S.espera(900);
      await habla('celebra', p.alFinal);
    },

    // Chat: una conversación que va apareciendo; a veces ella elige qué contestar.
    async chat(p) {
      await intro('lupa', p.dice);
      html(cabecera() + '<div class="chat"><div class="chat-cab"><i></i><div><b>' + p.contacto + '</b><small>' + (p.estado || 'en línea') + '</small></div></div><div class="chat-cuerpo" id="cc"></div><div class="chat-ops" id="co"></div></div>');
      const cc = document.getElementById('cc'), co = document.getElementById('co');
      const burbuja = (m, mia) => { const d = document.createElement('div'); d.className = 'msg ' + (mia ? 'mio' : 'suyo') + (m.sep ? ' sep' : ''); d.innerHTML = m.sep ? '<span>' + m.sep + '</span>' : m.x + '<small>' + (m.h || '') + (mia ? ' ✓✓' : '') + '</small>'; cc.appendChild(d); cc.scrollTop = 1e6; };
      for (const m of p.mensajes) {
        if (m.sep) { burbuja(m); await S.espera(700); continue; }
        if (m.ops) {
          co.innerHTML = m.ops.map((o, j) => '<button class="op" data-j="' + j + '">' + o.x + '</button>').join('');
          await new Promise(ok => { co.onclick = async e => { const b = e.target.closest('.op'); if (!b) return; S.despertar(); const o = m.ops[b.dataset.j]; co.innerHTML = ''; burbuja({x: o.x, h: o.h || m.h}, true); S.SFX.tic(); if (o.r) { await S.espera(900); burbuja({x: o.r, h: o.rh || ''}); S.SFX.papel(); } if (o.ok !== false) ok(); else { await S.espera(800); co.innerHTML = m.ops.filter(x => x !== o).map((x) => '<button class="op" data-j="' + m.ops.indexOf(x) + '">' + x.x + '</button>').join(''); } }; });
          continue;
        }
        const t = document.createElement('div'); t.className = 'msg suyo escribe'; t.innerHTML = '<i></i><i></i><i></i>'; cc.appendChild(t); cc.scrollTop = 1e6;
        await S.espera(Math.min(2200, 500 + m.x.length * 25)); t.remove();
        burbuja(m, m.yo); S.SFX.papel(); await S.espera(500);
      }
      await S.espera(600);
      await boton('Continuar');
      await habla('senala', p.alFinal);
    },

    // Llamada entrante: pantalla de llamada, se descuelga y se oye (se lee) la conversación.
    async llamada(p) {
      if (p.antes) { html(cabecera() + '<div class="nota-caso" id="nota"></div>'); await escribir(document.getElementById('nota'), p.antes); await boton(p.boton || 'Continuar'); }
      const ll = document.createElement('div'); ll.className = 'llamada';
      ll.innerHTML = '<div class="ll-top"><small>' + (p.fecha || '') + '</small><b>' + p.quien + '</b><span id="ll-est">llamada entrante…</span></div><div class="ll-foto"><i></i></div><div class="ll-sub" id="ll-sub"></div><div class="ll-ops" id="ll-ops"></div><div class="ll-bot" id="ll-bot"><button class="ll-no" aria-label="Rechazar">✕</button><button class="ll-si" aria-label="Responder">✆</button></div>';
      document.body.appendChild(ll); await S.espera(30); ll.classList.add('v'); S.musica(0.06);
      let sonando = true;
      (async () => { while (sonando) { S.SFX.ring(); await S.espera(1800); } })();
      const no = ll.querySelector('.ll-no');
      await new Promise(ok => {
        no.onclick = () => { S.despertar(); no.classList.add('huye'); document.getElementById('ll-est').textContent = 'No se puede colgar. Es una prueba.'; };
        ll.querySelector('.ll-si').onclick = () => { S.despertar(); ok(); };
      });
      sonando = false; document.getElementById('ll-bot').remove();
      let seg = 0; const t = setInterval(() => { seg++; document.getElementById('ll-est').textContent = String(Math.floor(seg / 60)).padStart(2, '0') + ':' + String(seg % 60).padStart(2, '0'); }, 1000);
      const sub = document.getElementById('ll-sub'), ops = document.getElementById('ll-ops');
      for (const l of p.lineas) {
        if (l.ops) {
          ops.innerHTML = l.ops.map((o, j) => '<button class="op" data-j="' + j + '">' + o.x + '</button>').join('');
          await new Promise(ok => { ops.onclick = async e => { const b = e.target.closest('.op'); if (!b || b.disabled) return; S.despertar(); const o = l.ops[b.dataset.j];
            sub.innerHTML = '<p class="tu">Tú: ' + o.x + '</p>' + (o.r ? '<p>' + o.r + '</p>' : ''); S.SFX.tic();
            if (o.ok) { ops.innerHTML = ''; if (!(o.audio && await S.voz(o.audio))) await S.espera(2600); ok(); } else { b.disabled = true; b.classList.add('mal'); } }; });
          continue;
        }
        sub.innerHTML = '<p' + (l.yo ? ' class="tu"' : '') + '>' + (l.q ? '<b>' + l.q + ':</b> ' : '') + l.x + '</p>';
        // Con l.audio suena la voz grabada y la frase queda como subtítulo.
        if (!(l.audio && await S.voz(l.audio))) { S.SFX.tic(); await S.espera(Math.max(1800, l.x.length * 55)); }
      }
      clearInterval(t); document.getElementById('ll-est').textContent = 'Llamada finalizada'; S.SFX.colgar();
      await S.espera(1500); ll.classList.remove('v'); S.musica(); await S.espera(600); ll.remove();
      html(cabecera());
      await habla(p.pose || 'piensa', p.alFinal);
    },

    // Maleta: elegir N objetos de una lista; Bimbo comenta cada uno.
    async maleta(p, sub) {
      if (!sub.elegidos) await intro('piensa', p.dice);
      html(cabecera() + '<h2>' + (p.titulo || 'La maleta') + '</h2><p class="small" id="cuenta"></p><div class="maleta" id="ml"></div><div class="row"><button id="b-cerrar" disabled>Cerrar la maleta</button></div>');
      const elegidos = new Set(sub.elegidos || []);
      const pintar = () => { sub.elegidos = [...elegidos]; S.guardar(); document.getElementById('cuenta').textContent = 'Elige ' + p.cuantos + ' (llevas ' + elegidos.size + ')'; document.getElementById('b-cerrar').disabled = elegidos.size !== p.cuantos; };
      document.getElementById('ml').innerHTML = p.items.map((o, j) => '<button class="obj' + (elegidos.has(j) ? ' si' : '') + '" data-j="' + j + '"><span>' + o.i + '</span>' + o.x + '</button>').join('');
      pintar();
      document.getElementById('ml').onclick = e => {
        const b = e.target.closest('.obj'); if (!b) return; S.despertar(); const j = +b.dataset.j;
        if (elegidos.has(j)) { elegidos.delete(j); b.classList.remove('si'); S.SFX.tic(); }
        else if (elegidos.size < p.cuantos) { elegidos.add(j); b.classList.add('si'); S.SFX.papel(); }
        pintar();
      };
      await new Promise(ok => { document.getElementById('b-cerrar').onclick = ok; });
      S.SFX.golpe(); document.getElementById('ml').classList.add('cerrada'); document.getElementById('b-cerrar').parentNode.remove();
      const coment = [...elegidos].map(j => p.items[j]).filter(o => o.r).map(o => o.i + ' ' + o.r);
      await S.espera(900);
      await habla('lupa', coment.concat(p.alFinal || []));
    },

    // Fragmento de llave conseguido.
    async cierre(p) {
      const c = S.candado(clave); // cuenta ya el fragmento de hoy
      const completa = c.n === c.de;
      // La pista del candado está en su último día, aunque se complete con otro atrasado.
      const abre = p.abre || (completa && ((leerDia(c.ultimo) || {pasos: []}).pasos.find(x => x.t === 'cierre') || {}).abre);
      const dice = completa && !p.abre ? ['¡Era el fragmento que faltaba! La llave del candado ' + c.rom + ' está completa.'] : !completa && p.abre ? ['Otro fragmento. Pero todavía falta alguno de los días anteriores.', 'Vuelve al cofre y termina la prueba que quedó pendiente.'] : p.dice;
      if (!completa) { prog.hecho = true; S.guardar(); } // si la completa, no se da por hecho hasta abrir el candado
      html(cabecera() + '<div class="fragmento"><div class="halo"></div>' + LLAVE_FRAG + '</div><h2>Fragmento ' + c.n + ' de ' + c.de + '</h2><p class="small" style="margin:0">Llave del candado ' + c.rom + '</p><div class="marcas">' +
        Array.from({length: c.de}, (_, i) => '<i class="' + (i < c.n ? 'si' : '') + (i === c.n - 1 ? ' nueva' : '') + '"></i>').join('') + '</div>');
      await S.espera(500); S.SFX.magia(); await S.espera(700); S.SFX.golpe(); S.rafaga(innerWidth / 2, innerHeight * .25, 90, 8);
      await S.espera(900);
      await S.espera(700);
      await habla('celebra', dice);
      if (completa && abre) {
        await boton('Montar la llave');
        // El vídeo se prepara dentro del toque: así el iPhone deja que suene después de arrastrar la llave.
        const pv = document.createElement('div'); pv.className = 'pantalla-video llave';
        pv.innerHTML = '<video playsinline webkit-playsinline preload="auto" src="' + (p.video || 'bimbo/bimbo-llave.mp4') + '"></video><div class="tapar"></div>';
        const v = pv.querySelector('video'); v.muted = !S.sonidoOn();
        v.play().catch(() => {}); v.pause();
        html(cabecera() + '<p class="aviso-llave" id="av-ll"></p><div id="mesa"></div>');
        await window.Llave(document.getElementById('mesa'), {
          piezas: c.de, rom: c.rom, abreBimbo: true, aviso: t => { document.getElementById('av-ll').textContent = t; }, chispas: (x, y, n) => S.rafaga(x, y, n, 6),
          sonido: {coger: () => S.SFX.tic(), encaja: () => S.SFX.metal(), entra: () => S.SFX.metal(), abre: () => { S.SFX.golpe(); S.SFX.magia(); }}
        });
        prog.hecho = true; S.guardar();
        // Bimbo da la última vuelta a la llave y abre el candado, en vídeo.
        document.body.appendChild(pv);
        let fin = false; v.onended = () => { fin = true; }; v.onerror = () => { fin = true; }; pv.onclick = () => { fin = true; };
        S.musica(0.08);
        try { await v.play(); } catch (e) { v.muted = true; try { await v.play(); } catch (e2) { fin = true; } }
        pv.classList.add('v'); const t0 = Date.now();
        while (!fin && Date.now() - t0 < 9500) await S.espera(150);
        html('<div class="abierto"><div class="candado-cae">' + window.SL.candadoSVG(c.rom) + '</div><h2>Candado ' + c.rom + ' abierto</h2>' +
          (abre.pista ? '<div class="pista-carta"><small>Pista nº ' + abre.num + '</small><p>' + abre.pista + '</p>' + (abre.letra ? '<div class="letra">' + abre.letra + '</div><small>Guarda esta letra.</small>' : '') + '</div>' : '') + '</div>');
        pv.classList.remove('v'); S.musica(); setTimeout(() => pv.remove(), 700);
        S.SFX.metal(); await S.espera(300); S.SFX.golpe(); S.SFX.magia(); S.rafaga(innerWidth / 2, innerHeight * .3, 120, 9);
        await S.espera(1600);
        if (abre.dice) { await S.espera(1800); await habla('senala', abre.dice); }
      }
      // Informe para Guillermo: WhatsApp con el texto escrito. Sin número, porque la web es pública: ella elige el chat.
      const [, mes, num] = clave.split('-'), fecha = +num + ' de ' + (mes === '12' ? 'diciembre' : 'enero');
      const informe = '🔍 Informe para el inspector Bimbo\nCaso del ' + fecha + ': RESUELTO.\n' + (completa && abre ? '🔓 ¡Candado ' + c.rom + ' abierto!' : '🗝️ Fragmento ' + c.n + ' de ' + c.de + ' del candado ' + c.rom + '.') + '\nFirmado: agente Lucía';
      const inf = document.createElement('div'); inf.className = 'informe';
      inf.innerHTML = '<p>Último trámite: envía el informe a tu nen. El texto ya está escrito, solo tienes que elegir su chat.</p><a class="boton-wa" href="whatsapp://send?text=' + encodeURIComponent(informe) + '">' + WA + 'Enviar informe</a>';
      raiz.appendChild(inf);
      inf.querySelector('a').onclick = () => { S.despertar(); S.SFX.golpe(); inf.classList.add('enviado'); };
      await boton('Volver al cofre', 'ghost');
    }
  };

  return {jugar, leerDia, huella, normal};
})();
