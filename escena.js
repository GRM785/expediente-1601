// Habitación en primera persona: una ilustración más ancha que la pantalla que se recorre deslizando el dedo.
// Uso: Escena(caja, sala, {objetos, hechos, vista, alMirar(objeto) {}, alSalir() {}, alGirar(v) {}})
// sala.escena: {imagen, mira (0 a 1, hacia dónde mira al entrar), salida: [x, y] en el plano, puntos: {id: [x, y, w, h]} en tanto por ciento, con x e y en el centro}
window.Escena = function (caja, sala, op) {
  const e = sala.escena;
  caja.className = 'piso escena';
  caja.innerHTML = '<div class="girar"><div class="lienzo"><img src="' + e.imagen + '" alt="" draggable="false">' +
    op.objetos.filter(o => e.puntos[o.id]).map(o => { const [x, y, w, h] = e.puntos[o.id], hecho = op.hechos.includes(o.id); return '<button type="button" class="punto' + (hecho ? ' hecho' : '') + '" data-o="' + o.id + '" aria-label="Mirar" style="left:' + x + '%;top:' + y + '%;width:' + w + '%;height:' + h + '%"' + (hecho ? ' disabled' : '') + '><i></i></button>'; }).join('') +
    '</div></div><div class="rotulo v">' + sala.nombre + '</div><button type="button" class="salir">Volver al pasillo</button>' + (op.vista == null ? '<div class="pista-giro">Desliza para mirar alrededor</div>' : '');
  const g = caja.querySelector('.girar'), img = caja.querySelector('img'), pista = caja.querySelector('.pista-giro'), tope = () => g.scrollWidth - g.clientWidth;
  const colocar = () => { g.scrollLeft = (typeof op.vista === 'number' ? op.vista : e.mira) * tope(); };
  img.complete && img.naturalWidth ? colocar() : img.onload = colocar;
  let t, x0 = null; g.onscroll = () => { clearTimeout(t); t = setTimeout(() => { if (tope() > 0) op.alGirar(+(g.scrollLeft / tope()).toFixed(3)); }, 200); };
  g.addEventListener('pointerdown', () => { pista && pista.classList.add('fuera'); }, {once: true});
  // En el ordenador se gira arrastrando con el ratón.
  g.onmousedown = v => { x0 = [v.clientX, g.scrollLeft]; }; g.onmousemove = v => { if (x0 && v.buttons) g.scrollLeft = x0[1] - (v.clientX - x0[0]); else x0 = null; };
  caja.querySelector('.lienzo').onclick = v => { const b = v.target.closest('.punto'); if (b) op.alMirar(op.objetos.find(o => o.id === b.dataset.o)); };
  caja.querySelector('.salir').onclick = op.alSalir;
};
