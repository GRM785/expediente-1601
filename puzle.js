// Puzle de piezas giradas: tocar una pieza la gira 90°, arrastrarla la cambia de sitio.
// Uso: Puzle(contenedor, 'fotos/x.jpg', {cols: 4, filas: 5, alAcabar() {}, sonido: {girar() {}, mover() {}, encaja() {}, fin() {}}})
window.Puzle = function (caja, src, op = {}) {
  const cols = op.cols || 4, filas = op.filas || 5, n = cols * filas;
  const s = op.sonido || {};
  caja.innerHTML = '';
  caja.classList.add('puzle');
  const ancho = caja.clientWidth, lado = ancho / cols;
  caja.style.height = lado * filas + 'px';

  // Orden y giros al azar, sin que salga resuelto.
  const ini = op.inicial;
  const sitio = ini ? ini.sitio.slice() : [...Array(n).keys()];
  if (!ini) for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sitio[i], sitio[j]] = [sitio[j], sitio[i]]; }
  const giro = ini ? ini.giro.slice() : sitio.map(() => 90 * Math.floor(Math.random() * 4));
  if (sitio.every((v, i) => v === i) && giro.every(g => g % 360 === 0)) giro[0] = 90;

  const piezas = sitio.map((_, i) => {
    const p = document.createElement('div');
    p.className = 'pieza';
    p.style.width = p.style.height = lado + 'px';
    p.style.backgroundImage = 'url("' + src + '")';
    p.style.backgroundSize = ancho + 'px ' + lado * filas + 'px';
    p.style.backgroundPosition = -(i % cols) * lado + 'px ' + -Math.floor(i / cols) * lado + 'px';
    caja.appendChild(p);
    return p;
  });
  // piezas[i] es la pieza correcta i; sitio[i] es la casilla donde está ahora.
  const bien = i => sitio[i] === i && giro[i] % 360 === 0;
  const colocar = (i, sinAnim) => {
    const p = piezas[i], c = sitio[i];
    p.style.transition = sinAnim ? 'none' : '';
    p.style.transform = 'translate(' + (c % cols) * lado + 'px,' + Math.floor(c / cols) * lado + 'px) rotate(' + giro[i] + 'deg)';
    p.classList.toggle('ok', bien(i));
  };
  piezas.forEach((_, i) => colocar(i, true));
  let acabado = false;
  const avisar = () => { if (!acabado && op.alCambiar) op.alCambiar({sitio: sitio.slice(), giro: giro.map(g => g % 360)}); };
  const revisar = i => {
    if (bien(i)) { s.encaja && s.encaja(); }
    if (!acabado && piezas.every((_, k) => bien(k))) {
      acabado = true;
      caja.classList.add('resuelto');
      s.fin && s.fin();
      setTimeout(() => op.alAcabar && op.alAcabar(), 1400);
    }
  };

  // Arrastre y toque con eventos de puntero.
  let act = null;
  caja.addEventListener('pointerdown', e => {
    const p = e.target.closest('.pieza'); if (!p || acabado) return;
    const i = piezas.indexOf(p); if (bien(i)) { p.classList.add('sacudir'); setTimeout(() => p.classList.remove('sacudir'), 300); return; }
    const r = caja.getBoundingClientRect();
    act = {i, x0: e.clientX, y0: e.clientY, movido: false, r};
    p.setPointerCapture(e.pointerId);
  });
  caja.addEventListener('pointermove', e => {
    if (!act) return;
    const dx = e.clientX - act.x0, dy = e.clientY - act.y0;
    if (!act.movido && Math.hypot(dx, dy) < 8) return;
    act.movido = true;
    const p = piezas[act.i], c = sitio[act.i];
    p.classList.add('arrastre');
    p.style.transition = 'none';
    p.style.transform = 'translate(' + ((c % cols) * lado + dx) + 'px,' + (Math.floor(c / cols) * lado + dy) + 'px) rotate(' + giro[act.i] + 'deg) scale(1.08)';
  });
  const soltar = e => {
    if (!act) return;
    const {i, movido, r} = act; act = null;
    const p = piezas[i]; p.classList.remove('arrastre');
    if (!movido) { giro[i] += 90; s.girar && s.girar(); colocar(i); revisar(i); avisar(); return; }
    const cx = Math.floor((e.clientX - r.left) / lado), cy = Math.floor((e.clientY - r.top) / lado);
    const destino = cx >= 0 && cx < cols && cy >= 0 && cy < filas ? cy * cols + cx : -1;
    const otro = sitio.indexOf(destino);
    if (destino < 0 || otro === i || bien(otro)) { colocar(i); return; }
    [sitio[i], sitio[otro]] = [sitio[otro], sitio[i]];
    s.mover && s.mover();
    colocar(i); colocar(otro); revisar(i); revisar(otro); avisar();
  };
  caja.addEventListener('pointerup', soltar);
  caja.addEventListener('pointercancel', () => { if (act) { colocar(act.i); act = null; } });

  // Pista: coloca bien una pieza al azar.
  return {
    pista() {
      const malas = piezas.map((_, k) => k).filter(k => !bien(k)); if (!malas.length) return;
      const i = malas[Math.floor(Math.random() * malas.length)], otro = sitio.indexOf(i);
      if (otro !== i) { sitio[otro] = sitio[i]; sitio[i] = i; colocar(otro); }
      giro[i] = Math.ceil(giro[i] / 360) * 360; colocar(i); revisar(i); avisar();
    }
  };
};
