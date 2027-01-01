// Reto de buscar algo en internet. Paso `busca` del JSON: {t, dice, titulo, reto, pregunta, boton, codigo, fallos: [...], bien: [...]}
// `codigo` llega como huella. Antes de comparar se quitan las palabras de sobra («gira», «tour»...) y los números escritos con letra.
window.PASOS_EXTRA = window.PASOS_EXTRA || {};
window.PASOS_EXTRA.busca = async (p, sub, H) => {
  const {S} = H, C = window.Caso, limpia = s => C.normal(s).replace(/AITANA|OCANA|TOUR|GIRA|2021|2022/g, '').replace(/^(LA|EL|DE)+(?=11|ONCE)/, '').replace(/^ONCE/, '11');
  if (!sub.visto) { await H.intro('lupa', p.dice); sub.visto = true; S.guardar(); }
  H.html(H.cabecera() + '<div class="reto"><h3><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>' + p.titulo + '</h3><p>' + p.reto + '</p><a class="boton-wa" style="background:#2b62c4" href="https://www.google.com/" target="_blank" rel="noopener">' + p.boton + '</a>' +
    '<p style="margin:18px 0 0"><b>' + p.pregunta + '</b></p><form class="codigo" id="form" style="margin-top:10px"><input id="cod" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Respuesta" aria-label="' + p.pregunta + '" style="letter-spacing:.06em"><button>Comprobar</button></form></div>' +
    '<p class="espera-txt">Puedes salir a buscarlo y volver cuando quieras. Tu avance está guardado.</p>');
  let fallos = 0;
  await new Promise(ok => { const f = document.getElementById('form'), c = document.getElementById('cod');
    f.onsubmit = e => { e.preventDefault(); S.despertar(); if (!C.normal(c.value)) return; c.blur(); if (C.huella(limpia(c.value)) === p.codigo) { S.SFX.golpe(); S.rafaga(...S.centro(c), 60, 6); ok(); return; }
      f.classList.remove('mal'); void f.offsetWidth; f.classList.add('mal'); S.SFX.metal(); H.habla('sorpresa', [p.fallos[Math.min(fallos++, p.fallos.length - 1)]]); }; });
  await S.espera(500); await H.habla('celebra', p.bien);
};
