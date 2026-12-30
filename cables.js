// La maraña: seguir cada cable con la vista y unir su clavija (izquierda) con su hueco (derecha).
// Uso: Cables(caja, {alto, cables: [{a: 2, por: [[x, y], ...]}]}, {hechos: [], alUnir(hechos) {}, alFallar() {}, alAcabar() {}, sonido: {coger() {}}})
// Con `nombres` las clavijas llevan nombre en vez de número. Si alUnir devuelve una promesa, se espera antes de acabar.
// El dibujo mide 360 de ancho por `alto`; `a` es el hueco al que llega el cable y `por`, los puntos por los que pasa.
window.Cables = function (caja, def, op = {}) {
  const n = def.cables.length, sueltos = def.sueltos || [], m = n + sueltos.length, H = def.alto, COL = ['#ff6b5e', '#4fc3f7', '#ffd54f', '#81c784', '#ba9bff', '#ff9ed2'];
  const nom = def.nombres, X0 = nom ? 70 : 46, X1 = nom ? 90 : 80; // salida del cable
  const y = i => H * (i + .5) / n, yd = j => H * (j + .5) / m, letra = j => 'ABCDEFGHIJ'[j];
  // Curva suave que pasa por todos los puntos.
  const camino = P => { let d = 'M' + P[0]; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(P.length - 1, i + 2)]; d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(v => v.toFixed(1)); } return d; };
  const rutas = def.cables.map((c, i) => camino([[X0, y(i)], [X1, y(i)], ...c.por, [280, yd(c.a)], [314, yd(c.a)]]));
  // Cables cortados: salen de una letra y no llegan a ninguna clavija.
  const cortados = sueltos.map(c => camino([...c.por, [280, yd(c.a)], [314, yd(c.a)]]));
  caja.className = 'cables';
  caja.innerHTML = '<svg viewBox="0 0 360 ' + H + '"><defs><linearGradient id="cbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7dc93"/><stop offset=".5" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5a17"/></linearGradient></defs>' +
    cortados.map((d, i) => '<g class="cable"><path class="borde" d="' + d + '"/><path class="funda" d="' + d + '"/><path class="luz" d="' + d + '"/><circle cx="' + sueltos[i].por[0][0] + '" cy="' + sueltos[i].por[0][1] + '" r="5.5" fill="#d98a4a" stroke="#150906" stroke-width="2.5"/></g>').join('') +
    rutas.map((d, i) => '<g class="cable" data-i="' + i + '"><path class="borde" d="' + d + '"/><path class="funda" d="' + d + '"/><path class="luz" d="' + d + '"/><path class="pulso" pathLength="100" d="' + d + '"/></g>').join('') +
    '<path class="tirante" d=""/>' +
    def.cables.map((_, i) => '<g class="clavija" data-i="' + i + '"><rect class="toque" x="0" y="' + (y(i) - H / n / 2) + '" width="' + (X1 - 6) + '" height="' + H / n + '"/><rect x="6" y="' + (y(i) - 17) + '" width="' + (X0 - 10) + '" height="34" rx="8" fill="url(#cbl)" stroke="#5c3a0c"/><rect x="' + (X0 - 5) + '" y="' + (y(i) - 8) + '" width="12" height="16" rx="3" fill="#3a2a22"/><text x="' + (X0 + 2) / 2 + '" y="' + (y(i) + (nom ? 4.5 : 6)) + '"' + (nom ? ' class="nombre"' : '') + '>' + (nom ? nom[i] : i + 1) + '</text></g>').join('') +
    Array.from({length: m}, (_, j) => '<g class="hueco" data-j="' + j + '"><rect class="toque" x="286" y="' + (yd(j) - H / m / 2) + '" width="74" height="' + H / m + '"/><rect x="314" y="' + (yd(j) - 19) + '" width="40" height="38" rx="9" fill="#2b1a12" stroke="#d9a441" stroke-width="2.5"/><text x="334" y="' + (yd(j) + 6) + '">' + letra(j) + '</text></g>').join('') + '</svg>';
  const svg = caja.querySelector('svg'), tirante = caja.querySelector('.tirante');
  const cable = i => caja.querySelector('.cable[data-i="' + i + '"]'), clav = i => caja.querySelector('.clavija[data-i="' + i + '"]'), hueco = j => caja.querySelector('.hueco[data-j="' + j + '"]');
  const hechos = (op.hechos || []).slice();
  let sel = null, tira = false, fallos = 0;
  const encender = i => { const g = cable(i), j = def.cables[i].a; for (const e of [g, clav(i), hueco(j)]) { e.classList.add('unido'); e.style.setProperty('--c', COL[i % COL.length]); } g.parentNode.insertBefore(g, tirante); };
  hechos.forEach(encender);
  const elegir = i => { sel = i; caja.querySelectorAll('.clavija').forEach(c => c.classList.toggle('sel', +c.dataset.i === i)); if (i == null) tirante.setAttribute('d', ''); };
  const punto = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 360 / r.width, (e.clientY - r.top) * H / r.height]; };
  const fila = (p, k) => Math.min(k - 1, Math.max(0, Math.floor(p[1] / H * k)));
  const probar = j => {
    const i = sel; if (hueco(j).classList.contains('unido')) return; elegir(null);
    if (def.cables[i].a === j) { hechos.push(i); encender(i); Promise.resolve(op.alUnir && op.alUnir(hechos.slice(), hueco(j), i)).then(() => { if (hechos.length === n) setTimeout(() => op.alAcabar && op.alAcabar(), 1100); }); }
    else { const h = hueco(j); h.classList.remove('mal'); void h.getBoundingClientRect(); h.classList.add('mal'); op.alFallar && op.alFallar(h);
      // Saltan los plomos: unos segundos a oscuras, para que no compense ir probando letras.
      if (def.apagon) { caja.classList.add('apagada'); setTimeout(() => caja.classList.remove('apagada'), def.apagon * Math.min(++fallos, 3)); } }
  };
  // Vale tocar la clavija y luego el hueco, o arrastrar de una a otro.
  svg.onpointerdown = e => {
    if (caja.classList.contains('apagada')) return;
    const p = punto(e), k = fila(p, p[0] < X1 ? n : m);
    if (p[0] < X1 && !clav(k).classList.contains('unido')) { elegir(k); tira = true; svg.setPointerCapture(e.pointerId); op.sonido && op.sonido.coger(); }
    else if (p[0] > 280 && sel != null) probar(k);
  };
  svg.onpointermove = e => { if (!tira) return; const p = punto(e); if (p[0] > X1 + 5) tirante.setAttribute('d', 'M' + (X0 + 4) + ' ' + y(sel) + 'L' + p); };
  svg.onpointerup = e => { if (!tira) return; tira = false; tirante.setAttribute('d', ''); const p = punto(e); if (p[0] > 280) probar(fila(p, m)); else if (p[0] > X1 + 5) elegir(null); };
  svg.onpointercancel = () => { tira = false; elegir(null); };
  // `parpadeo` [cada, dura] en ms: la bombilla va y viene y los cables desaparecen un momento (solo si el tablero lo pide).
  if (def.parpadeo) { const [cada, dura] = def.parpadeo; const luz = v => caja.querySelectorAll('.cable:not(.unido)').forEach(c => { c.style.opacity = v; }); const otra = () => setTimeout(() => { if (!svg.isConnected || hechos.length === n) return; if (!document.hidden && !caja.classList.contains('apagada')) { luz(.05); setTimeout(() => luz(.75), 110); setTimeout(() => luz(.03), 230); setTimeout(() => luz(''), 230 + dura); } otra(); }, cada * (.75 + Math.random() * .5)); otra(); }
  return {
    // Una chispa recorre el cable elegido (o el primero que falte) hasta la mitad.
    ayuda() { const i = sel != null ? sel : def.cables.findIndex((_, k) => !hechos.includes(k)); if (i < 0) return; const g = cable(i); g.classList.remove('pista'); void g.getBoundingClientRect(); g.classList.add('pista'); elegir(i); setTimeout(() => g.classList.remove('pista'), 2600); }
  };
};
