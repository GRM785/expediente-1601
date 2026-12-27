// Las tortitas de María (torre de Hanói): pasarlas todas al plato marcado sin poner una grande sobre una pequeña.
// Uso: Tortitas(caja, {platos: [[3, 0], [2], [1]], meta: 2}, {alMover(platos, movimientos) {}, alFallar() {}, alAcabar() {}, sonido: {coger() {}, dejar() {}}})
// `figura` es un dibujo opcional que se asoma por detrás de la mesa.
// Cada plato va de abajo arriba y los números son tamaños (0, la más pequeña).
window.Tortitas = function (caja, def, op = {}) {
  const platos = def.platos.map(p => p.slice()), meta = def.meta == null ? 2 : def.meta, n = platos.flat().length;
  const s = op.sonido || {};
  let mov = def.mov || 0, sel = null, arr = null, fin = false;
  caja.className = 'tortitas';
  caja.innerHTML = (def.figura ? '<img class="figura" src="' + def.figura + '" alt="" draggable="false">' : '') + '<div class="mantel"></div>' + platos.map((_, i) => '<div class="plato' + (i === meta ? ' meta' : '') + '" data-i="' + i + '"><i></i>' + (i === meta ? '<b>Plato de María</b>' : '') + '</div>').join('') + platos.flat().sort().map(k => '<div class="tortita t' + k % 5 + '" data-k="' + k + '"><u></u></div>').join('');
  const W = caja.clientWidth, H = caja.clientHeight, col = W / 3, base = H - 62, alto = Math.min(30, (H - 150) / n);
  const ancho = k => col * (.4 + .47 * (n > 1 ? k / (n - 1) : 1));
  const el = k => caja.querySelector('.tortita[data-k="' + k + '"]');
  const poner = (k, x, y, z) => { const e = el(k); e.style.transform = 'translate(' + (x - ancho(k) / 2) + 'px,' + y + 'px)'; e.style.zIndex = z; };
  platos.flat().forEach(k => { el(k).style.width = ancho(k) + 'px'; el(k).style.height = alto + 8 + 'px'; });
  const pinta = () => platos.forEach((p, i) => p.forEach((k, h) => { const arriba = sel === i && h === p.length - 1; el(k).classList.toggle('alzada', arriba); poner(k, col * (i + .5), base - alto * (h + 1) - (arriba ? 26 : 0), arriba ? 30 : h + 2); }));
  pinta();
  const cima = i => platos[i][platos[i].length - 1];
  const soltar = i => {
    const de = sel; sel = null;
    if (i === de) { pinta(); return; }
    if (platos[i].length && cima(i) < cima(de)) { pinta(); const p = caja.querySelector('.plato[data-i="' + i + '"]'); p.classList.remove('mal'); void p.offsetWidth; p.classList.add('mal'); op.alFallar && op.alFallar(); return; }
    platos[i].push(platos[de].pop()); mov++; pinta(); s.dejar && s.dejar(); op.alMover && op.alMover(platos.map(p => p.slice()), mov);
    if (platos[meta].length === n) { fin = true; setTimeout(() => { caja.classList.add('lista'); op.alAcabar && op.alAcabar(mov); }, 420); }
  };
  const sitio = e => { const r = caja.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const plato = x => Math.min(2, Math.max(0, Math.floor(x / col)));
  // Vale tocar un plato y luego otro, o arrastrar la tortita de arriba.
  caja.onpointerdown = e => {
    if (fin) return; const [x, y] = sitio(e), i = plato(x);
    if (sel != null) { if (i !== sel) { soltar(i); return; } arr = {x, y, i, otra: true}; }
    else if (platos[i].length) { sel = i; arr = {x, y, i}; pinta(); s.coger && s.coger(); }
    else return;
    caja.setPointerCapture(e.pointerId);
  };
  caja.onpointermove = e => {
    if (!arr) return; const [x, y] = sitio(e);
    if (!arr.va && Math.hypot(x - arr.x, y - arr.y) < 10) return;
    arr.va = true; const k = cima(arr.i); el(k).classList.add('cogida'); poner(k, x, y - alto - 14, 40);
  };
  caja.onpointerup = e => {
    if (!arr) return; const a = arr; arr = null; el(cima(a.i)).classList.remove('cogida');
    if (a.va) soltar(plato(sitio(e)[0])); else if (a.otra) soltar(a.i);
  };
  caja.onpointercancel = () => { if (!arr) return; el(cima(arr.i)).classList.remove('cogida'); arr = null; sel = null; pinta(); };
};
