// Piso visto desde arriba: Lucía camina con un joystick (o con las flechas) y mira los objetos que tiene cerca.
// Uso: Piso(caja, plano, {objetos, hechos, vistas, pos, alMirar(objeto) {}, alEntrar(sala) {}, alMover([x, y]) {}, sonido: {paso() {}}})
// plano: {ancho, alto, inicio: [x, y], salas: [{id, nombre, x, y, w, h, suelo}], h: [[y, x0, x1, puertas]], v: [[x, y0, y1, puertas]], cerradas: [[x, y, 'h'|'v']], correderas: [[x, y]], ventanas: [[x, y, largo, 'abajo'|'izq']]}
// Todo en casillas (1 casilla = 20 px). `h` son paredes horizontales y `v`, verticales; cada puerta es el centro de un hueco de 2 casillas.
// objeto: {id, x, y, w, h, m (tipo de MUEBLES) o dibujo (SVG con origen en su esquina), nombre}. Sin `dibujo`, no se pinta nada.
// Con `suelo` el objeto se pisa y con `sobre` va encima de un mueble. Los muebles van con `m` (tipo) y colores opcionales, y se dibujan a partir de w y h. `dir` es el lado de la pared.
// Con `realista`, las salas con `imagen` [archivo, x, y, w, h] se ven pintadas; sus muebles no se dibujan y ocupan lo que diga `real` {x, y, w, h}.
window.MUEBLES = (() => {
  const R = (x, y, w, h, c, e = '') => '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + c + '" ' + e + '/>';
  const B = 'stroke="#3a2019" stroke-width="1"', sombra = (w, h) => R(-2, h - 3, w + 5, 7, '#000', 'opacity=".22" rx="3"');
  // Hojas y flores de la colcha, repartidas de forma fija.
  const hojas = (x, y, w, h) => { let o = '', n = 7; const az = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 16; i++) { const a = x + 8 + az() * (w - 16), b = y + 8 + az() * (h - 16), g = az() * 360 | 0; o += i % 3 ? '<g transform="translate(' + a.toFixed(1) + ' ' + b.toFixed(1) + ') rotate(' + g + ')"><path d="M0 0Q5-6 14-2Q8 4 0 0M0 0Q4 6 11 7M0 0Q-2-7 3-11" fill="' + (i % 2 ? '#3fa58a' : '#6cbf9f') + '" stroke="#2d8a72" stroke-width=".8"/></g>' : '<g transform="translate(' + a.toFixed(1) + ' ' + b.toFixed(1) + ')"><circle cx="-2.500" r="3" fill="#a77cbf"/><circle cx="2.500" r="3" fill="#b88fce"/><circle cy="-3" r="3" fill="#9468ae"/><circle r="1.300" fill="#f3d98b"/></g>'; } return o; };
  return {
    cama(o, w, h) { // cabecero a la izquierda; las demás posiciones se giran
      const c = o.colcha || '#e9e2ea', al = o.almohada || '#9cc9ae', ma = o.madera || '#c9a26d', gira = {izq: 0, arriba: 90, dcha: 180, abajo: 270}[o.dir || 'izq'], L = gira % 180 ? h : w, A = gira % 180 ? w : h;
      const t = R(4, 1, L - 5, A - 3, c, 'rx="5" ' + B) + R(L * .42, 2, L * .58 - 3, A - 5, '#fff', 'opacity=".25" rx="4"') + (o.hojas ? hojas(L * .4, 0, L * .58, A - 3) : '') + '<path d="M' + (L * .36).toFixed(1) + ' 2q4 ' + (A / 2).toFixed(1) + ' 0 ' + (A - 6).toFixed(1) + '" stroke="#0002" stroke-width="3" fill="none"/>' +
        (o.una ? R(9, 8, 21, A - 19, al, 'rx="6" stroke="#0004"') : [0, 1].map(i => R(9, 6 + i * (A - 6) / 2, 20, (A - 6) / 2 - 7, al, 'rx="6" stroke="#0004"')).join('')) + R(-1, -3, 7, A + 3, ma, 'rx="1.500" ' + B) + R(1.5, 2, 2, A - 7, '#fff', 'opacity=".75"');
      return sombra(w, h) + (gira ? '<g transform="' + {90: 'translate(' + w + ' 0) rotate(90)', 180: 'translate(' + w + ' ' + h + ') rotate(180)', 270: 'translate(0 ' + h + ') rotate(270)'}[gira] + '">' + t + '</g>' : t);
    },
    mesilla(o, w, h) { const ma = o.madera || '#c9a26d', f = 9; return sombra(w, h) + R(0, 0, w, h - f, ma, 'rx="1.500" ' + B) + R(0, h - f, w, f, o.frente || '#f7f4ee', B) + R(w / 2 - 5, h - f / 2 - 1, 10, 2, '#8f8f95') + (o.lampara ? '<circle cx="' + w / 2 + '" cy="' + (h - f) / 2 + '" r="6" fill="#fff3cf" stroke="#d9a441"/>' : ''); },
    armario(o, w, h) { const ma = o.madera || '#c9a26d', f = 22; return sombra(w, h) + R(0, -14, w, h - f + 14, ma, 'rx="1.500" ' + B) + R(3, -11, w - 6, h - f + 8, '#fff', 'opacity=".14"') + R(0, h - f, w, f, o.frente || '#f7f4ee', B) + '<path d="M' + w / 2 + ' ' + (h - f) + 'V' + h + '" stroke="#3a2019"/><path d="M' + (w / 2 - 3) + ' ' + (h - f + 8) + 'v6M' + (w / 2 + 3) + ' ' + (h - f + 8) + 'v6" stroke="#8f8f95" stroke-width="1.500"/>'; },
    escritorio(o, w, h) { const ma = o.madera || '#c9a26d', f = 10; return sombra(w, h) + R(0, 0, w, h - f, ma, 'rx="1.500" ' + B) + R(0, h - f, w, f, '#00000055') + R(0, h - f, 5, f, ma, B) + R(w - 28, h - f, 28, f, '#f7f4ee', B) + '<g transform="translate(' + (w * .42).toFixed(1) + ' 3)">' + R(0, 0, 30, 4, '#33363d', 'rx="1"') + R(-2, 4, 34, 13, '#8d929c', 'rx="2" stroke="#33363d"') + R(2, 6, 26, 6, '#33363d') + '</g>' + R(10, 5, 14, 11, '#b0141f', 'transform="rotate(-8 17 10)" ' + B) + R(13, 4, 14, 11, '#2f5fa8', 'transform="rotate(5 20 9)" ' + B) + '<circle cx="' + (w - 14) + '" cy="10" r="4.500" fill="#f7dc93" stroke="#a8721f"/>'; },
    // Escritorio pegado a la pared de la izquierda, visto desde arriba.
    escritorioV(o, w, h) { const ma = o.madera || '#c9a26d'; return sombra(w, h) + R(0, 0, w, h - 8, ma, 'rx="1.500" ' + B) + R(0, h - 8, w, 8, '#f7f4ee', B) + '<g transform="translate(6 ' + (h * .3).toFixed(1) + ')">' + R(0, 0, 4, 28, '#33363d', 'rx="1"') + R(4, -2, 15, 32, '#8d929c', 'rx="2" stroke="#33363d"') + R(6, 2, 7, 24, '#33363d') + '</g>' + R(8, 6, 15, 11, '#e58aa0', 'transform="rotate(-6 15 11)" ' + B) + R(9, 4, 15, 11, '#3fa58a', 'transform="rotate(5 16 9)" ' + B) + '<circle cx="' + w * .4 + '" cy="' + (h - 20) + '" r="5" fill="#f7dc93" stroke="#a8721f"/>'; },
    // Armario apoyado en la pared de abajo: se ve el techo y, arriba, el canto de las puertas.
    armarioAbajo(o, w, h) { const ma = o.madera || '#c9a26d'; return R(-2, -3, w + 4, h + 3, '#000', 'opacity=".2" rx="3"') + R(0, 0, w, h, ma, 'rx="1.500" ' + B) + R(4, 8, w - 8, h - 12, '#fff', 'opacity=".14"') + R(0, 0, w, 5, '#f7f4ee', B) + '<path d="M' + w / 2 + ' 0v5" stroke="#3a2019"/><path d="M' + (w / 2 - 8) + ' -1.500h5M' + (w / 2 + 3) + ' -1.500h5" stroke="#8f8f95" stroke-width="2"/>'; },
    joyero(o, w, h) { return sombra(w, h) + R(0, 0, w, h - 8, '#8a4a5c', 'rx="2" ' + B) + R(3, 2, w - 6, h - 13, '#f3c9d3', 'rx="1"') + R(0, h - 8, w, 8, '#a65c70', B) + '<circle cx="' + w / 2 + '" cy="' + (h - 4) + '" r="1.800" fill="#f7dc93"/><circle cx="8" cy="' + (h - 8) / 2 + '" r="2.200" fill="none" stroke="#e3b04b" stroke-width="1.300"/><circle cx="' + (w / 2 + 1) + '" cy="' + (h - 8) / 2 + '" r="1.500" fill="#fff"/><path d="M' + (w - 10) + ' ' + ((h - 8) / 2 - 2) + 'q3 5 5 0" stroke="#e3b04b" fill="none" stroke-width="1.200"/>'; },
    columna(o, w, h) { return R(0, 0, w, h, '#3a2019') + R(2, 2, w - 4, h - 4, '#7a5140', 'opacity=".55"'); },
    silla(o, w, h) { return '<ellipse cx="' + w / 2 + '" cy="' + h + '" rx="' + w / 2 + '" ry="4" fill="#000" opacity=".22"/>' + R(1, 0, w - 2, h - 4, o.color || '#f1efea', 'rx="6" stroke="#8f8f95"') + R(0, h - 7, w, 6, o.color || '#f1efea', 'rx="3" stroke="#8f8f95"'); },
    radiador(o, w, h) { let t = R(0, 0, w, h, '#f4f2ec', 'rx="2" stroke="#8f8f95"'); for (let i = 5; i < w; i += 6) t += '<path d="M' + i + ' 1V' + (h - 1) + '" stroke="#b9b6ad"/>'; return t; },
    alfombra(o, w, h) { return R(0, 0, w, h, o.color || '#b0141f', 'rx="4" stroke="#f2e4c6" stroke-width="2"') + R(5, 5, w - 10, h - 10, 'none', 'rx="3" stroke="#f2e4c6" opacity=".6"'); }
  };
})();
window.Piso = function (caja, plano, op = {}) {
  const U = 20, G = 2, CARA = .9, GR = .5; // px por casilla, celdas por casilla, alto de la cara de la pared, grosor
  const A = plano.ancho, B = plano.alto, objetos = (op.objetos || []).map(o => op.realista && o.real ? {...o, ...o.real, pintado: true} : o), hechos = op.hechos || [], vistas = new Set(op.vistas || []);
  const px = v => (v * U).toFixed(1);

  // ---- Tramos de pared, con los huecos de las puertas quitados ----
  const tramos = (a, b, puertas = []) => { const r = []; let i = a; for (const p of [...puertas].sort((m, n) => m - n)) { r.push([i, p - 1]); i = p + 1; } r.push([i, b]); return r.filter(t => t[1] > t[0]); };
  const H = plano.h.flatMap(([y, a, b, p]) => tramos(a, b, p).map(t => [t[0], y, t[1]])), V = plano.v.flatMap(([x, a, b, p]) => tramos(a, b, p).map(t => [x, t[0], t[1]]));
  const cerradas = plano.cerradas || [];

  // ---- Rejilla de paso ----
  const nx = A * G + 1, ny = B * G + 1, libre = new Uint8Array(nx * ny), k = (i, j) => j * nx + i, R = .42;
  const dentro = (x, y) => plano.salas.some(s => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || [...plano.h.flatMap(w => (w[3] || []).map(p => [p, w[0]])), ...plano.v.flatMap(w => (w[3] || []).map(p => [w[0], p]))].some(p => Math.hypot(p[0] - x, p[1] - y) < 1.2);
  const choca = (x, y) => H.some(([a, w, b]) => x > a - R - .25 && x < b + R + .25 && y > w - R && y < w + CARA + .15) || V.some(([w, a, b]) => Math.abs(x - w) < GR / 2 + R && y > a - R && y < b + R)
    || cerradas.some(([a, b, o]) => o === 'v' ? Math.abs(x - a) < .8 && Math.abs(y - b) < 1.3 : Math.abs(y - b) < .9 && Math.abs(x - a) < 1.3)
    || objetos.some(o => o.w && !o.sobre && !o.suelo && x > o.x - R * .6 && x < o.x + o.w + R * .6 && y > o.y - .1 && y < o.y + o.h + .25);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) libre[k(i, j)] = dentro(i / G, j / G) && !choca(i / G, j / G) ? 1 : 0;
  // Celda libre más cercana a un punto (solo entre las que se pueden alcanzar desde `ref`).
  const cerca = (x, y, al) => { let m = null, d = 1e9; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (al ? al[k(i, j)] >= 0 : libre[k(i, j)]) { const e = (i / G - x) ** 2 + (j / G - y) ** 2; if (e < d) { d = e; m = [i, j]; } } return m; };
  const V8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // Distancias desde una celda. Sirve para el camino y para saber qué se alcanza.
  const inunda = c => { const D = new Float32Array(nx * ny).fill(-1), q = [[], []]; D[k(...c)] = 0; let f = [c]; while (f.length) { const g = []; for (const [i, j] of f) for (const [a, b] of V8) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= nx || y >= ny || !libre[k(x, y)] || (a && b && !(libre[k(x, j)] && libre[k(i, y)]))) continue; const d = D[k(i, j)] + (a && b ? 1.414 : 1); if (D[k(x, y)] < 0 || d < D[k(x, y)] - .01) { D[k(x, y)] = d; g.push([x, y]); } } f = g; } return D; };
  const recta = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let t = 0; t <= n; t++) { const x = Math.round(a[0] + (b[0] - a[0]) * t / n), y = Math.round(a[1] + (b[1] - a[1]) * t / n); if (!libre[k(x, y)]) return false; } return true; };
  function camino(desde, hasta) {
    const c0 = cerca(...desde), D = inunda(c0), c1 = cerca(...hasta, D), P = [c1]; let c = c1;
    while (D[k(...c)] > 0) { let m = null; for (const [a, b] of V8) { const x = c[0] + a, y = c[1] + b; if (x < 0 || y < 0 || x >= nx || y >= ny || D[k(x, y)] < 0 || (a && b && !(libre[k(x, c[1])] && libre[k(c[0], y)]))) continue; if (!m || D[k(x, y)] < D[k(...m)]) m = [x, y]; } if (!m || D[k(...m)] >= D[k(...c)]) break; c = m; P.unshift(c); }
    const L = [P[0]]; for (let i = 0; i < P.length - 1;) { let j = P.length - 1; while (j > i + 1 && !recta(P[i], P[j])) j--; L.push(P[j]); i = j; } // sin zigzags
    return L.map(q => [q[0] / G, q[1] / G]);
  }

  // ---- Dibujo ----
  const SUELOS = {
    madera: '<pattern id="s-madera" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#bfa27c"/><path d="M0 0H80M0 10H80M0 20H80M0 30H80" stroke="#937650" stroke-width="1"/><path d="M22 0V10M64 10V20M10 20V30M50 30V40" stroke="#937650"/><path d="M0 0H22V10H0zM10 20H80V30H10z" fill="#d0b592" opacity=".55"/></pattern>',
    pasillo: '<pattern id="s-pasillo" width="120" height="48" patternUnits="userSpaceOnUse"><rect width="120" height="48" fill="#b89b76"/><path d="M0 0H70V12H0zM40 24H120V36H40z" fill="#c9ad88" opacity=".6"/><path d="M0 0H120M0 12H120M0 24H120M0 36H120M70 0V12M25 12V24M40 24V36M95 36V48" stroke="#8f744f" fill="none"/><path d="M8 6h22M60 18h30M52 30h18M6 42h26" stroke="#a5875f" opacity=".6"/></pattern>',
    baldosa: '<pattern id="s-baldosa" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#dcd6c8"/><path d="M0 0H20V20H0zM20 20H40V40H20z" fill="#c4bcaa"/><path d="M0 0H40M0 20H40M0 0V40M20 0V40" stroke="#a89f8c" stroke-width=".8"/></pattern>',
    bano: '<pattern id="s-bano" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#5a5b5f"/><path d="M0 0H20M0 0V20" stroke="#9a9a99" stroke-width="1"/></pattern>',
    patio: '<pattern id="s-patio" width="60" height="40" patternUnits="userSpaceOnUse"><rect width="60" height="40" fill="#8f8a80"/><path d="M0 0H60M0 20H60M0 0V20M30 20V40" stroke="#6b665d" stroke-width="1.5"/><path d="M8 6h3M40 12h2M18 30h3M47 33h2" stroke="#a8a297" stroke-width="2"/></pattern>'
  };
  const pared = ([a, y, b]) => '<rect x="' + px(a - GR / 2) + '" y="' + px(y - GR / 2) + '" width="' + px(b - a + GR) + '" height="' + px(CARA + GR / 2) + '" fill="url(#cara)"/><rect x="' + px(a - GR / 2) + '" y="' + px(y + CARA - .12) + '" width="' + px(b - a + GR) + '" height="' + px(.12) + '" fill="#a87a4a"/>';
  const canto = (x, y, w, h) => '<rect x="' + px(x) + '" y="' + px(y) + '" width="' + px(w) + '" height="' + px(h) + '" fill="#3a2019"/><rect x="' + px(x) + '" y="' + px(y) + '" width="' + px(w) + '" height="1.6" fill="#7a5140"/>';
  // Hoja abierta junto a su hueco.
  const hoja = (x, y, o) => o === 'h' ? '<rect x="' + px(x + .82) + '" y="' + px(y - 1.55) + '" width="4" height="' + px(1.55) + '" rx="1.5" fill="#8a5a34" stroke="#4a2a18" stroke-width=".8"/>' : '<rect x="' + px(x - 1.8) + '" y="' + px(y + .84) + '" width="' + px(1.7) + '" height="4" rx="1.5" fill="#8a5a34" stroke="#4a2a18" stroke-width=".8"/>';
  // Puerta corredera abierta: la hoja queda pegada a la pared, con su guía.
  const correderaH = (x, y) => '<rect x="' + px(x - 1) + '" y="' + px(y + .27) + '" width="' + px(4) + '" height="2" fill="#5c3a22"/><rect x="' + px(x + .95) + '" y="' + px(y + .3) + '" width="' + px(2) + '" height="5" rx="1" fill="#d9c7a4" stroke="#6d4a30" stroke-width=".8"/>';
  const corredera = (x, y) => '<rect x="' + px(x + .27) + '" y="' + px(y - 1) + '" width="2" height="' + px(4) + '" fill="#5c3a22"/><rect x="' + px(x + .3) + '" y="' + px(y + .95) + '" width="5" height="' + px(2) + '" rx="1" fill="#d9c7a4" stroke="#6d4a30" stroke-width=".8"/><rect x="' + px(x + .42) + '" y="' + px(y + 1.2) + '" width="1.600" height="8" fill="#8a5a34"/>';
  const LUCIA = '<ellipse cx="0" cy="1" rx="10" ry="4" fill="#000" opacity=".3"/><g class="cuerpo"><path class="pie1" d="M-6 -7h5v8q-3 2-5 0z" fill="#f4f4f2" stroke="#2a1a12" stroke-width=".7"/><path class="pie2" d="M1 -7h5v8q-3 2-5 0z" fill="#f4f4f2" stroke="#2a1a12" stroke-width=".7"/><g class="detras"><path d="M-12 -33q-3 14 -1 22q5 3 13 3t13-3q2-8-1-22z" fill="#2e1a12"/></g><path d="M-7 -14h14l1 10h-16z" fill="#3f6197"/><path d="M-7.500 -21q7.500-3 15 0l.5 9q-8 2-16 0z" fill="#fbf6ea"/><path d="M-8 -20q-4 3-3.500 8h2.500zM8 -20q4 3 3.500 8h-2.500z" fill="#c98f66"/><g class="cabeza"><path d="M-11 -31a11 11 0 0 1 22 0q0 9-11 10q-11-1-11-10z" fill="#d49a70"/><g class="cara"><path d="M-5 -29v2.500M5 -29v2.500" stroke="#2a1a12" stroke-width="2.200" stroke-linecap="round"/><path d="M-2 -24q2 1.600 4 0" stroke="#8c3b32" stroke-width="1.200" fill="none" stroke-linecap="round"/><path d="M-8 -25.500h2.500M5.500 -25.500h2.500" stroke="#e58a78" stroke-width="1.600" stroke-linecap="round" opacity=".7"/></g><path class="flequillo" d="M-12.500 -29q-1-15 12.500-15t12.500 15q-1 2-2 4q0-9-7-11q-3 5-14 5q-1 2-.5 6q-1-2-1.500-4z" fill="#3a2116"/><path class="nuca" d="M-12.500 -30q0-14 12.500-14t12.500 14q2 8 .5 15q-3 4-5.500 1q-3 4-7.500 2q-4 3-7.500-1q-3 2-5.500-2q-1.500-7 .5-15z" fill="#3a2116"/><path class="rizos" d="M-11 -27q-4 5-1 9q-3 4 1 7M11 -27q4 5 1 9q3 4-1 7" stroke="#3a2116" stroke-width="4.500" fill="none" stroke-linecap="round"/><path class="brillo" d="M-6 -40q5-3 10-1" stroke="#7a4a32" stroke-width="1.800" fill="none" stroke-linecap="round"/></g></g>';
  // Muñeca pintada: `plano.muneca` = [de frente, andando de frente, zancada de lado, paso de lado, de espaldas], mirando a la derecha.
  const foto = (n, c, espejo) => '<image class="' + c + '" href="' + plano.muneca[n] + '" x="-22.7" y="-67.2" width="45.3" height="68"' + (espejo ? ' transform="scale(-1 1)"' : '') + '/>';
  const pintada = op.realista && plano.muneca, muneca = !pintada ? LUCIA : '<ellipse cx="0" cy="0" rx="14" ry="4.500" fill="#000" opacity=".3"/><g class="cuerpo"><g class="de-frente">' + foto(0, 'q') + foto(1, 'p1') + foto(1, 'p2', true) + '</g><g class="de-lado">' + foto(3, 'q') + foto(2, 'p1') + foto(3, 'p2') + '</g><g class="de-espaldas">' + foto(4, '') + '</g></g>';
  caja.className = 'piso' + (pintada ? ' pintado' : '');
  caja.innerHTML = '<svg><defs>' + Object.values(SUELOS).join('') + '<linearGradient id="cara" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f4ee"/><stop offset="1" stop-color="#e0d9cc"/></linearGradient><radialGradient id="destello"><stop offset="0" stop-color="#fff6d5"/><stop offset=".4" stop-color="#f7dc93" stop-opacity=".8"/><stop offset="1" stop-color="#e3b04b" stop-opacity="0"/></radialGradient></defs><g class="mundo">' +
    plano.salas.map(s => '<rect x="' + px(s.x) + '" y="' + px(s.y) + '" width="' + px(s.w) + '" height="' + px(s.h) + '" fill="url(#s-' + s.suelo + ')"/>').join('') +
    H.map(pared).join('') + (plano.adornos || '') +
    (op.realista ? plano.salas.filter(s => s.imagen).map(s => '<image href="' + s.imagen[0] + '" x="' + px(s.imagen[1]) + '" y="' + px(s.imagen[2]) + '" width="' + px(s.imagen[3]) + '" height="' + px(s.imagen[4]) + '" preserveAspectRatio="none"/>').join('') : '') +
    cerradas.map(([x, y, o]) => o === 'v' ? '<rect x="' + px(x - .3) + '" y="' + px(y - 1) + '" width="' + px(.6) + '" height="' + px(2) + '" fill="#a87a4a" stroke="#f7f4ee" stroke-width="2"/><circle cx="' + px(x) + '" cy="' + px(y + .6) + '" r="2.500" fill="#f7dc93"/>' : '<rect x="' + px(x - 1) + '" y="' + px(y - .2) + '" width="' + px(2) + '" height="' + px(CARA + .2) + '" fill="#8a5a34" stroke="#3a2019"/><circle cx="' + px(x + .6) + '" cy="' + px(y + .5) + '" r="2" fill="#f7dc93"/>').join('') +
    plano.h.flatMap(w => (w[3] || []).map(p => (plano.correderas || []).some(c => c[0] === p && c[1] === w[0]) ? correderaH(p, w[0]) : hoja(p, w[0], 'h'))).join('') + plano.v.flatMap(w => (w[3] || []).filter(p => !cerradas.some(c => c[0] === w[0] && c[1] === p)).map(p => (plano.correderas || []).some(c => c[0] === w[0] && c[1] === p) ? corredera(w[0], p) : hoja(w[0], p, 'v'))).join('') +
    H.map(([a, y, b]) => canto(a - GR / 2, y - GR / 2, b - a + GR, GR)).join('') + V.map(([x, a, b]) => canto(x - GR / 2, a - GR / 2, GR, b - a + GR)).join('') +
    (plano.ventanas || []).map(([x, y, w, lado]) => lado === 'abajo' ? '<path d="M' + px(x) + ' ' + px(y - .3) + 'h' + px(w) + 'l-' + px(.8) + ' -' + px(3.2) + 'h-' + px(w - 1.6) + 'z" fill="#fff6d5" opacity=".2"/><rect x="' + px(x) + '" y="' + px(y - .25) + '" width="' + px(w) + '" height="' + px(.5) + '" fill="#bfe3f2" stroke="#f7f4ee" stroke-width="2"/><path d="M' + px(x + w / 2) + ' ' + px(y - .25) + 'v' + px(.5) + '" stroke="#f7f4ee" stroke-width="2"/>' : '<path d="M' + px(x + .3) + ' ' + px(y) + 'v' + px(w) + 'l' + px(3.2) + ' -' + px(.8) + 'v-' + px(w - 1.6) + 'z" fill="#fff6d5" opacity=".2"/><rect x="' + px(x - .25) + '" y="' + px(y) + '" width="' + px(.5) + '" height="' + px(w) + '" fill="#bfe3f2" stroke="#f7f4ee" stroke-width="2"/><path d="M' + px(x - .25) + ' ' + px(y + w / 2) + 'h' + px(.5) + '" stroke="#f7f4ee" stroke-width="2"/>').join('') +
    '<g class="cosas"></g><ellipse class="meta" rx="9" ry="4.500"/>' +
    plano.salas.map(s => '<g class="sombra' + (vistas.has(s.id) ? ' fuera' : '') + '" data-s="' + s.id + '"><rect x="' + px(s.x) + '" y="' + px(s.y) + '" width="' + px(s.w) + '" height="' + px(s.h) + '"/>' + (s.w > 4 ? '<text x="' + px(s.x + s.w / 2) + '" y="' + px(s.y + s.h / 2) + '">?</text>' : '') + '</g>').join('') +
    '<g class="lucia">' + muneca + '</g>' +
    '<g class="marcas"></g></g></svg><div class="rotulo"></div><div class="palanca"><i></i></div><button type="button" class="mirar" hidden>Mirar</button>';
  const svg = caja.querySelector('svg'), mundo = caja.querySelector('.mundo'), yo = caja.querySelector('.lucia'), meta = caja.querySelector('.meta'), rot = caja.querySelector('.rotulo');
  const cosas = caja.querySelector('.cosas'), marcas = caja.querySelector('.marcas');
  cosas.innerHTML = objetos.filter(o => !o.pintado && (o.dibujo || o.m)).sort((a, b) => (a.sobre ? 99 : a.suelo ? -99 : 0) + a.y + (a.h || 0) - (b.sobre ? 99 : b.suelo ? -99 : 0) - b.y - (b.h || 0)).map(o => '<g transform="translate(' + px(o.x) + ' ' + px(o.y) + ')">' + (o.dibujo || window.MUEBLES[o.m](o, o.w * U, o.h * U)) + '</g>').join('');
  const centro = o => [o.x + (o.w || 0) / 2, o.y + (o.h || 0) / 2];
  const salaDe = (x, y) => plano.salas.find(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h);
  // Lo ya resuelto lleva una marca verde. Lo que falta no se señala: solo una estrella en la puerta de cada sala visitada donde quede algún indicio.
  const puertas = [...plano.h.flatMap(w => (w[3] || []).map(p => [p, w[0]])), ...plano.v.flatMap(w => (w[3] || []).map(p => [w[0], p]))], cerca2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const puertaDe = s => s.salida && puertas.reduce((m, p) => cerca2(p, s.salida) < cerca2(m, s.salida) ? p : m);
  const conPuerta = o => { const s = salaDe(...centro(o)); return s && (s.salida ? s : plano.salas.find(q => q.salida && q.id === s.por) || s); };
  const pintarMarcas = () => {
    const casos = objetos.filter(o => (o.dice || o.enigma) && conPuerta(o)), faltan = new Set(casos.filter(o => !hechos.includes(o.id)).map(o => conPuerta(o)));
    marcas.innerHTML = casos.filter(o => hechos.includes(o.id)).map(o => { const [x, y] = centro(o); return '<g class="marca hecha" transform="translate(' + px(x) + ' ' + px(o.dibujo || o.m ? o.y - .5 : y) + ')"><circle r="7" fill="#2f6b12"/><path d="M-3 0l2.200 2.500L3.500-2.500" stroke="#fff" stroke-width="2" fill="none"/></g>'; }).join('') +
      [...faltan].filter(s => vistas.has(s.id) && puertaDe(s)).map(s => { const [x, y] = puertaDe(s); return '<g class="marca estrella" data-s="' + s.id + '" transform="translate(' + px(x) + ' ' + px(y) + ')"><circle r="19" fill="url(#destello)"/><path d="M0-10L2.900-3.500L9.800-3.100L4.500 1.500L6.200 8.500L0 4.800L-6.200 8.500L-4.500 1.500L-9.800-3.100L-2.900-3.500z" fill="#ffd84d" stroke="#8a5a10" stroke-width="1.400" stroke-linejoin="round"/></g>'; }).join('');
  };

  // ---- Movimiento y cámara ----
  let [x, y] = op.pos || plano.inicio, ruta = [], destino = null, cx = null, cy = null, vw = 0, vh = 0, sala = null, antes = performance.now(), dp = 0, quieto = false, dir = 'abajo';
  const medir = () => { vw = 340; vh = vw * caja.clientHeight / caja.clientWidth; svg.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh.toFixed(1)); };
  medir(); addEventListener('resize', medir);
  const palanca = caja.querySelector('.palanca'), bola = caja.querySelector('.palanca i'), bMirar = caja.querySelector('.mirar'), teclas = {};
  let palo = [0, 0], anda = false, cerquita = null;
  const vale = (a, b) => dentro(a, b) && !choca(a, b);
  const acercado = () => { let m = null; for (const o of objetos) { if (!(o.dice || o.enigma)) continue; const visto = hechos.includes(o.id) ? 3 : 0, s = salaDe(...centro(o)); if (s !== sala) continue; const c = centro(o), d = Math.hypot(Math.max(0, Math.abs(x - c[0]) - (o.w || 0) / 2), Math.max(0, Math.abs(y - c[1]) - (o.h || 0) / 2)); if (d < 2.2 && (!m || d + visto < m[0])) m = [d + visto, o]; /* los ya vistos también, pero primero los que faltan */ } return m && m[1]; };
  const ver = o => { if (quieto || !o) return; quieto = true; palo = [0, 0]; bMirar.hidden = true; op.alMover && op.alMover([+x.toFixed(2), +y.toFixed(2)]); op.alMirar && setTimeout(() => op.alMirar(o), 150); };
  bMirar.onclick = () => ver(cerquita);
  const mirar = d => { if (d !== dir) { dir = d; yo.setAttribute('class', 'lucia ' + d + (ruta.length || anda ? ' anda' : '')); } };
  const entrar = s => {
    sala = s; if (!s) return;
    if (!vistas.has(s.id)) { vistas.add(s.id); caja.querySelector('.sombra[data-s="' + s.id + '"]').classList.add('fuera'); pintarMarcas(); }
    if (rot.textContent === s.nombre) { op.alEntrar && op.alEntrar(s, [...vistas]); return; }
    rot.textContent = s.nombre; rot.classList.remove('v'); void rot.offsetWidth; rot.classList.add('v');
    op.alEntrar && op.alEntrar(s, [...vistas]);
  };
  const andar = () => { yo.setAttribute('class', 'lucia ' + dir + (ruta.length || anda ? ' anda' : '')); };
  const paso = t => {
    if (!caja.isConnected) { removeEventListener('resize', medir); removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; }
    const dt = Math.min(.05, (t - antes) / 1000); antes = t;
    if (ruta.length && !quieto) {
      let av = 7.5 * dt;
      while (av > 0 && ruta.length) {
        const [a, b] = ruta[0], d = Math.hypot(a - x, b - y);
        if (d > .02) { const ax = Math.abs(a - x), ay = Math.abs(b - y); mirar(ax > ay * 1.2 ? (a > x ? 'dcha' : 'izda') : b > y ? 'abajo' : 'arriba'); }
        if (d <= av) { x = a; y = b; av -= d; dp += d; ruta.shift(); } else { x += (a - x) / d * av; y += (b - y) / d * av; dp += av; av = 0; }
      }
      if (dp > 1.6) { dp = 0; op.sonido && op.sonido.paso(); }
      const s = salaDe(x, y); if (s && s !== sala) entrar(s);
      if (!ruta.length) { andar(); meta.classList.remove('v'); op.alMover && op.alMover([+x.toFixed(2), +y.toFixed(2)]); if (destino) { const o = destino; destino = null; quieto = true; op.alMirar && setTimeout(() => op.alMirar(o), 250); } }
    }
    if (!ruta.length && !quieto) {
      let a = palo[0] + (teclas.d || teclas.arrowright ? 1 : 0) - (teclas.a || teclas.arrowleft ? 1 : 0), b = palo[1] + (teclas.s || teclas.arrowdown ? 1 : 0) - (teclas.w || teclas.arrowup ? 1 : 0); const l = Math.hypot(a, b); if (l > 1) { a /= l; b /= l; }
      const va = l > .15; if (va !== anda) { anda = va; andar(); if (!va) op.alMover && op.alMover([+x.toFixed(2), +y.toFixed(2)]); }
      if (va) {
        mirar(Math.abs(a) > Math.abs(b) * 1.2 ? (a > 0 ? 'dcha' : 'izda') : b > 0 ? 'abajo' : 'arriba');
        const nx = x + a * 7.5 * dt, ny = y + b * 7.5 * dt, x0 = x, y0 = y; if (vale(nx, y)) x = nx; if (vale(x, ny)) y = ny;
        // Si topa junto a una puerta, se desliza hacia el hueco.
        if (Math.hypot(x - x0, y - y0) < 1.5 * dt) for (const d of [.35, -.35, .7, -.7, 1.05, -1.05]) { const e = Math.sign(d) * 4 * dt; if (Math.abs(b) >= Math.abs(a) ? vale(x + d, y + Math.sign(b) * .9) && vale(x + e, y) : vale(x + Math.sign(a) * .9, y + d) && vale(x, y + e)) { if (Math.abs(b) >= Math.abs(a)) x += e; else y += e; break; } }
        dp += Math.hypot(x - x0, y - y0); if (dp > 1.6) { dp = 0; op.sonido && op.sonido.paso(); }
        const s = salaDe(x, y); if (s && s !== sala) entrar(s);
      }
      const c = acercado(); if (c !== cerquita) { cerquita = c; bMirar.hidden = !c; }
    }
    const tx = Math.max(-10, Math.min(A * U + 10 - vw, x * U - vw / 2)), ty = Math.max(-10, Math.min(B * U + 10 - vh, y * U - 16 - vh / 2));
    if (cx == null) { cx = tx; cy = ty; } else { const f = 1 - Math.exp(-6 * dt); cx += (tx - cx) * f; cy += (ty - cy) * f; }
    mundo.setAttribute('transform', 'translate(' + (-cx).toFixed(2) + ' ' + (-cy).toFixed(2) + ')');
    yo.setAttribute('transform', 'translate(' + px(x) + ' ' + px(y) + ')');
    requestAnimationFrame(paso);
  };
  const ir = (a, b, o) => { destino = o || null; ruta = camino([x, y], [a, b]).slice(1); const f = ruta[ruta.length - 1] || [x, y]; meta.setAttribute('cx', px(f[0])); meta.setAttribute('cy', px(f[1])); meta.classList.add('v'); if (!ruta.length) { ruta = [[x, y]]; } andar(); };
  // El joystick sale donde se apoya el dedo. Un toque corto en un objeto cercano también sirve para mirarlo.
  const punto = e => { const r = svg.getBoundingClientRect(); return [((e.clientX - r.left) * vw / r.width + cx) / U, ((e.clientY - r.top) * vh / r.height + cy) / U]; }, RP = 44;
  let dedo = null;
  svg.onpointerdown = e => { if (quieto || dedo) return; const r = caja.getBoundingClientRect(); svg.setPointerCapture(e.pointerId); dedo = {id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), m: 0}; palanca.style.left = e.clientX - r.left + 'px'; palanca.style.top = e.clientY - r.top + 'px'; palanca.style.bottom = 'auto'; palanca.classList.add('v'); };
  svg.onpointermove = e => { if (!dedo || dedo.id !== e.pointerId) return; let a = e.clientX - dedo.x, b = e.clientY - dedo.y; const l = Math.hypot(a, b), k = l > RP ? RP / l : 1; dedo.m = Math.max(dedo.m, l); bola.style.transform = 'translate(' + a * k + 'px,' + b * k + 'px)'; if (dedo.m > 6) { ruta = []; destino = null; meta.classList.remove('v'); palo = [a * k / RP, b * k / RP]; } };
  svg.onpointerup = svg.onpointercancel = e => { if (!dedo || dedo.id !== e.pointerId) return; const d = dedo; dedo = null; palo = [0, 0]; bola.style.transform = ''; palanca.classList.remove('v'); palanca.style.left = palanca.style.top = palanca.style.bottom = ''; if (e.type === 'pointerup' && d.m < 8 && cerquita) { const [a, b] = punto(e), c = centro(cerquita); if (Math.abs(a - c[0]) < (cerquita.w || 0) / 2 + 1.3 && Math.abs(b - c[1]) < (cerquita.h || 0) / 2 + 1.6) ver(cerquita); } };
  const kd = e => { if (/INPUT|TEXTAREA/.test((e.target || {}).tagName)) return; teclas[e.key.toLowerCase()] = 1; if (/^arrow/i.test(e.key)) e.preventDefault(); }, ku = e => { delete teclas[e.key.toLowerCase()]; };
  addEventListener('keydown', kd); addEventListener('keyup', ku);
  pintarMarcas(); andar(); yo.setAttribute('class', 'lucia abajo'); entrar(salaDe(x, y));
  requestAnimationFrame(paso);
  return {ir, alcanza: (a, b) => { const c = cerca(a, b); return inunda(cerca(...plano.inicio))[k(...c)] >= 0; }, pos: () => [x, y], camara: () => [cx, cy, vw, vh]};
};
