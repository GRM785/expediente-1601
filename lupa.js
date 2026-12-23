// La lupa de Bimbo: una foto en penumbra y una lupa que se arrastra para encontrar pistas escondidas.
// Uso: Lupa(caja, 'fotos/x.jpg', {alMover(calor) {}}) devuelve {buscar(pista) -> promesa, ayuda()}
// Cada pista lleva x, y (centro) y opcionalmente radio, en tanto por uno del ancho y alto de la foto.
window.Lupa = function (caja, src, op = {}) {
  const ZOOM = 2.1;
  caja.className = 'lupa-caja';
  caja.innerHTML = '<img class="fondo" src="' + src + '" alt="" draggable="false"><div class="lente"><div class="cristal"></div><svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="lupam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c2"/><stop offset=".4" stop-color="#d9a441"/><stop offset=".8" stop-color="#8a5a17"/><stop offset="1" stop-color="#f7dc93"/></linearGradient></defs><path d="M150 150l44 44" stroke="#4a2a12" stroke-width="20" stroke-linecap="round"/><circle cx="90" cy="90" r="78" fill="none" stroke="url(#lupam)" stroke-width="11"/><path d="M42 62a56 56 0 0 1 34-28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45"/><circle class="aro" cx="90" cy="90" r="78" fill="none" stroke="#fff6d5" stroke-width="7" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 90 90)"/></svg></div>';
  const lente = caja.querySelector('.lente'), cristal = caja.querySelector('.cristal'), aro = caja.querySelector('.aro');
  let W = 0, H = 0, D = 0, x = .5, y = .5, actual = null, dentro = 0, cogida = false;
  cristal.style.backgroundImage = 'url("' + src + '")';

  const pinta = () => {
    lente.style.transform = 'translate(' + (x * W - D * .45) + 'px,' + (y * H - D * .45) + 'px)';
    const r = D * .39; // radio del cristal
    cristal.style.backgroundSize = W * ZOOM + 'px ' + H * ZOOM + 'px';
    cristal.style.backgroundPosition = (r - x * W * ZOOM) + 'px ' + (r - y * H * ZOOM) + 'px';
  };
  const medir = () => { W = caja.clientWidth; H = W * 1.25; caja.style.height = H + 'px'; D = W * .46; lente.style.width = lente.style.height = D + 'px'; pinta(); };
  medir(); addEventListener('resize', medir);

  const lejos = () => Math.hypot((x - actual.x) * W, (y - actual.y) * H) / W; // distancia en anchos de foto
  const mover = e => {
    const r = caja.getBoundingClientRect();
    // La lupa va un poco por encima del dedo, para que la mano no tape la pista.
    const sube = e.pointerType === 'mouse' ? 0 : D * .5;
    x = Math.min(1, Math.max(0, (e.clientX - r.left) / W)); y = Math.min(1, Math.max(0, (e.clientY - r.top - sube) / H));
    pinta();
    if (actual && op.alMover) op.alMover(Math.max(0, 1 - lejos() / .75));
  };
  caja.onpointerdown = e => { cogida = true; caja.setPointerCapture(e.pointerId); lente.classList.add('cogida'); mover(e); };
  caja.onpointermove = e => { if (cogida) mover(e); };
  caja.onpointerup = caja.onpointercancel = () => { cogida = false; lente.classList.remove('cogida'); };

  // La pista cuenta cuando la lupa se queda quieta encima algo menos de un segundo.
  const marca = (p, clase) => { const m = document.createElement('i'); m.className = clase; m.style.left = p.x * 100 + '%'; m.style.top = p.y * 100 + '%'; caja.appendChild(m); return m; };
  const buscar = p => new Promise(ok => {
    actual = p; dentro = 0;
    let antes = performance.now();
    const paso = t => {
      if (!caja.isConnected) { removeEventListener('resize', medir); return; }
      const dt = Math.min(100, Math.max(0, t - antes)); antes = t;
      dentro = lejos() < (p.radio || .075) ? dentro + dt : Math.max(0, dentro - dt * 2);
      aro.setAttribute('stroke-dasharray', Math.min(100, dentro / 8) + ' 100');
      if (dentro >= 800) { actual = null; aro.setAttribute('stroke-dasharray', '0 100'); marca(p, 'hallada'); ok(); return; }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });
  return {
    buscar,
    hallada: p => marca(p, 'hallada'),
    // Ilumina un momento la zona donde está la pista, sin decir el punto exacto.
    ayuda: () => { if (!actual) return; const m = marca({x: Math.min(.8, Math.max(.2, actual.x + (Math.random() - .5) * .2)), y: Math.min(.85, Math.max(.15, actual.y + (Math.random() - .5) * .16))}, 'zona'); setTimeout(() => m.remove(), 2600); }
  };
};
