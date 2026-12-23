// Montar la llave con los fragmentos y meterla en el candado deslizando el dedo.
// Con abreBimbo la llave solo entra: la vuelta la da Bimbo en el vídeo.
// Uso: await Llave(caja, {piezas: 3, rom: 'I', abreBimbo: true, aviso(txt) {}, sonido: {coger() {}, encaja() {}, entra() {}, abre() {}}, chispas(x, y, n) {}})
window.Llave = (caja, op) => new Promise(acabar => {
  const n = op.piezas, s = op.sonido;
  // Llave en vertical: dientes arriba, anilla abajo. Medidas en unidades del dibujo (100 x 250).
  const DIBUJO = '<circle cx="50" cy="205" r="29" fill="none" stroke="url(#llm)" stroke-width="14"/><circle cx="50" cy="205" r="9" fill="url(#llm)"/><rect x="38" y="158" width="24" height="12" rx="4" fill="url(#llm)"/><path d="M50 172V14" stroke="url(#llm)" stroke-width="14" stroke-linecap="round"/><path d="M50 22h24M50 42h17M50 62h24" stroke="url(#llm)" stroke-width="11" stroke-linecap="round"/><path d="M46.5 165V16" stroke="#fff6d5" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>';
  const METAL = '<linearGradient id="llm" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="250"><stop offset="0" stop-color="#fff1c2"/><stop offset=".3" stop-color="#e3b04b"/><stop offset=".65" stop-color="#a8721f"/><stop offset="1" stop-color="#f7dc93"/></linearGradient>';
  // Cortes en zigzag que separan los fragmentos.
  const corte = k => { if (k === 0) return [[-20, -20], [120, -20]]; if (k === n) return [[-20, 270], [120, 270]]; const y = 250 * k / n; return [[-20, y], [34, y - 5], [44, y + 6], [54, y - 6], [66, y + 5], [120, y]]; };
  const poligono = k => corte(k).concat(corte(k + 1).slice().reverse()).map(p => p.join(',')).join(' ');
  const svg = (dentro, k) => '<svg viewBox="0 0 100 250"><defs>' + METAL + (k == null ? '' : '<clipPath id="llc' + k + '"><polygon points="' + poligono(k) + '"/></clipPath>') + '</defs>' + dentro + '</svg>';

  caja.className = 'mesa-llave';
  caja.innerHTML = '<div class="ll-candado"><svg viewBox="0 0 160 190"><defs><linearGradient id="lla" x1="0" x2="1"><stop offset="0" stop-color="#6f7378"/><stop offset=".45" stop-color="#e4e6ea"/><stop offset="1" stop-color="#555a60"/></linearGradient><linearGradient id="llb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dc93"/><stop offset=".4" stop-color="#d9a441"/><stop offset=".8" stop-color="#9c6a1c"/><stop offset="1" stop-color="#c89034"/></linearGradient></defs>' +
    '<path class="argolla" d="M44 92V52a36 36 0 0 1 72 0v40" fill="none" stroke="url(#lla)" stroke-width="16"/><rect x="16" y="80" width="128" height="104" rx="16" fill="url(#llb)" stroke="#6e4814" stroke-width="2"/><rect x="24" y="86" width="112" height="10" rx="5" fill="#fff" opacity=".28"/><text x="80" y="146" text-anchor="middle" font-family="Cinzel, serif" font-weight="700" font-size="40" fill="#4a2a08">' + op.rom + '</text><rect x="66" y="172" width="28" height="12" rx="5" fill="#2a0c12"/></svg></div>' +
    '<div class="ll-hueco">' + svg('<g opacity=".16">' + DIBUJO.replace(/url\(#llm\)/g, '#f7dc93') + '</g>') + '</div>';
  const cand = caja.querySelector('.ll-candado'), hueco = caja.querySelector('.ll-hueco');
  const W = caja.clientWidth, H = caja.clientHeight, alto = Math.min(H * .5, 270), ancho = alto * .4;
  const bx = (W - ancho) / 2, by = H - alto - 14; // sitio de la llave montada
  hueco.style.cssText = 'width:' + ancho + 'px;height:' + alto + 'px;left:' + bx + 'px;top:' + by + 'px';

  // Arrastre común: mueve el elemento y avisa al soltarlo.
  function arrastrable(el, pos, op2) {
    let a = null;
    const pinta = () => { el.style.transform = 'translate(' + pos.x + 'px,' + pos.y + 'px) rotate(' + (a ? 0 : pos.g || 0) + 'deg)'; };
    el.onpointerdown = e => { if (pos.fijo) return; a = {x: e.clientX - pos.x, y: e.clientY - pos.y}; el.setPointerCapture(e.pointerId); el.classList.add('cogida'); s.coger(); pinta(); };
    el.onpointermove = e => { if (!a || pos.fijo) return; pos.x = e.clientX - a.x; pos.y = e.clientY - a.y; op2.limita && op2.limita(pos); pinta(); op2.mueve && op2.mueve(); };
    el.onpointerup = el.onpointercancel = () => { if (!a) return; a = null; el.classList.remove('cogida'); op2.suelta && op2.suelta(); pinta(); };
    pinta();
    return pinta;
  }

  let puestas = 0;
  const trozo = alto / n, piezas = [];
  for (let k = 0; k < n; k++) {
    const el = document.createElement('div'); el.className = 'll-pieza';
    el.style.cssText = 'width:' + ancho + 'px;height:' + trozo + 'px';
    el.innerHTML = '<div style="width:' + ancho + 'px;height:' + alto + 'px;top:' + -trozo * k + 'px">' + svg('<g clip-path="url(#llc' + k + ')">' + DIBUJO + '</g>', k) + '</div>';
    caja.appendChild(el); piezas.push(el);
    // Empiezan repartidas a los lados, giradas y en otro orden.
    const lado = k % 2 ? W - ancho - 4 : 4, enLado = k % 2 ? Math.floor(n / 2) : Math.ceil(n / 2);
    const alturaRel = enLado > 1 ? 1 - Math.floor(k / 2) / (enLado - 1) : .5;
    const pos = {x: lado, y: by + (alto - trozo) * alturaRel, g: k % 2 ? 24 : -22};
    arrastrable(el, pos, {suelta() {
      if (Math.hypot(pos.x - bx, pos.y - (by + trozo * k)) > Math.max(38, trozo * .55)) { pos.x = Math.min(W - ancho, Math.max(0, pos.x)); pos.y = Math.min(H - trozo, Math.max(0, pos.y)); return; }
      pos.x = bx; pos.y = by + trozo * k; pos.g = 0; pos.fijo = true; el.classList.add('puesta'); s.encaja();
      const r = el.getBoundingClientRect(); op.chispas(r.left + r.width / 2, r.top + r.height / 2, 25);
      if (++puestas === n) setTimeout(completa, 450);
    }});
  }

  // Con todas las piezas puestas, la llave se une y ya se puede deslizar hacia arriba.
  function completa() {
    piezas.forEach(p => p.remove()); hueco.remove();
    const ll = document.createElement('div'); ll.className = 'll-entera'; ll.style.cssText = 'width:' + ancho + 'px;height:' + alto + 'px';
    ll.innerHTML = '<div class="giro">' + svg(DIBUJO) + '</div><i class="flecha">⌃</i>';
    caja.insertBefore(ll, cand);
    s.abre(); op.chispas(...(r => [r.left + r.width / 2, r.top + r.height / 2])(caja.getBoundingClientRect()), 70);
    op.aviso('Desliza la llave hacia arriba, hasta el candado.');
    const c = cand.getBoundingClientRect(), m = caja.getBoundingClientRect();
    const boca = c.bottom - m.top - c.height * .035; // borde inferior del candado
    const dentro = boca - alto * .3, pos = {x: bx, y: by};
    const pinta = arrastrable(ll, pos, {
      limita(p) { // cerca del candado la llave se endereza hacia la cerradura
        p.y = Math.max(dentro, Math.min(H - alto * .6, p.y));
        if (p.y < boca + 4) p.x = bx; else p.x = Math.max(-ancho / 3, Math.min(W - ancho * .66, p.x));
      },
      mueve() { if (pos.y <= dentro + 6 && !pos.fijo) { pos.fijo = true; pos.y = dentro; ll.classList.remove('cogida'); gira(); } }
    });
    async function gira() {
      const pausa = ms => new Promise(r => setTimeout(r, ms));
      pinta(); ll.classList.add('dentro'); op.aviso(''); s.entra(); await pausa(500);
      if (op.abreBimbo) { await pausa(300); acabar(); return; } // el giro y la apertura van en el vídeo
      ll.classList.add('girada'); s.entra(); await pausa(750);
      cand.classList.add('abierto-ya'); s.abre();
      const r = cand.getBoundingClientRect(); op.chispas(r.left + r.width / 2, r.top + r.height / 2, 120);
      await pausa(1500); acabar();
    }
  }
  op.aviso('Junta los fragmentos: arrastra cada uno a su sitio.');
});
