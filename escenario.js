// Visor de panorámicas: se mira alrededor con el dedo. Sirve para cualquier día con un fondo calculado en Blender.
// const v = await Visor.crear(caja, {lon: [-118, 118], lat: [-60, 48], fov: 74}); await v.carga('dia', 'despertar/dia.webp'); v.pon('dia');
// v.borroso (0 = nítido, 7 = no se ve nada) · v.parpados (0 = abiertos, 1 = cerrados) · v.zonas = [[lon, lat, ancho, alto, borroso mínimo]]
// opción `vuelta`: panorámica de 360 grados (lon: [-180, 180]), sin topes · v.tiembla = [lon, lat, ancho, alto, grados]: esa parte vibra (null = quieta)
// v.funde('noche', ms) mezcla con otra imagen · v.donde(lon, lat) -> [x, y, visible] · v.gira(lon, lat, ms)
window.Visor = (() => {
  const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 sale;
uniform sampler2D A,B; uniform float mez,bor,par,tam,luz; uniform vec2 cam,tan_,lonr,latr,res; uniform vec4 zona[6]; uniform float zmin[6]; uniform vec2 doble,tf; uniform vec4 tz;
vec4 toma(vec2 u,float l){ vec4 a=textureLod(A,u,l); return mez>0.?mix(a,textureLod(B,u,l),mez):a; }
float azar(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec3 d=normalize(vec3(v.x*tan_.x,v.y*tan_.y,1.));
  float cp=cos(cam.y),sp=sin(cam.y); d=vec3(d.x,d.y*cp+d.z*sp,d.z*cp-d.y*sp);
  float lon=atan(d.x,d.z)+cam.x, lat=asin(d.y);
  vec2 u=vec2((lon-lonr.x)/(lonr.y-lonr.x),1.-(lat-latr.x)/(latr.y-latr.x));
  #define DL(x) (mod((x)+3.14159265,6.2831853)-3.14159265)
  if(tz.z>0.) u+=tf/vec2(lonr.y-lonr.x,latr.y-latr.x)*(1.-smoothstep(.5,1.1,length(vec2(DL(lon-tz.x),lat-tz.y)/tz.zw)));
  float b=bor;
  for(int i=0;i<6;i++){ if(zmin[i]>0.){ vec2 q=vec2(DL(lon-zona[i].x),lat-zona[i].y)/zona[i].zw; b=max(b,zmin[i]*(1.-smoothstep(.72,1.12,length(q)))); } }
  vec3 c;
  if(b<.06) c=toma(u,0.).rgb;
  else {
    vec2 px=vec2(1.,(lonr.y-lonr.x)/(latr.y-latr.x))/tam; float r=pow(2.,b)*1.15, l=max(0.,b-1.2), g=azar(gl_FragCoord.xy)*.5; c=vec3(0.); float w=0.;
    for(int i=0;i<20;i++){ float f=(float(i)+.5)/20., a=float(i)*2.39996+g; vec2 o=vec2(cos(a),sin(a))*sqrt(f)*r*px; vec3 t=toma(u+o,l).rgb; float k=1.+2.2*smoothstep(.8,1.,max(t.r,max(t.g,t.b))); c+=t*k; w+=k; }
    c/=w; if(doble.x!=0.||doble.y!=0.) c=mix(c,toma(u+doble,l+.6).rgb,.38);
  }
  float e=abs(v.y)+.16*v.x*v.x*(1.-par), borde=1.32*(1.-par); c*=1.-smoothstep(borde-.30,borde+.02,e)*step(.001,par);
  c*=luz*(1.-.30*dot(v,v)*.6); sale=vec4(c,1.);
}`;
  async function crear(caja, o = {}) {
    const R = Math.PI / 180, lon = o.lon || [-118, 118], lat = o.lat || [-60, 48], cv = document.createElement('canvas'); caja.prepend(cv);
    const gl = cv.getContext('webgl2', {antialias: false, alpha: false, powerPreference: 'high-performance'}); if (!gl) throw new Error('sin webgl2');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), u = {}; for (const n of ['A', 'B', 'mez', 'bor', 'par', 'tam', 'luz', 'cam', 'tan_', 'lonr', 'latr', 'zona', 'zmin', 'doble', 'tf', 'tz']) u[n] = U(n);
    gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1);
    const tex = {}; let W = 1, H = 1, a = null, b = null, mez = 0, vivo = true, va = 0, vb = 0, viaje = null, dedo = null, t0 = performance.now(), movido = 0;
    const V = {lon: 0, lat: 0, zoom: 1, borroso: 0, parpados: 0, luz: 1, pausa: false, D: 1, doble: 0, vaiven: 0, zonas: [], quieto: false, tiembla: null, alToque: null, alCuadro: null, tex};
    const medir = () => { W = caja.clientWidth; H = caja.clientHeight; const D = window.VISOR_D || Math.min(devicePixelRatio || 1, V.borroso > 1.2 ? 1 : 2); V.D = D; cv.width = W * D; cv.height = H * D; gl.viewport(0, 0, cv.width, cv.height); };
    const tans = () => { const ty = Math.tan((o.fov || 74) * R / 2) / V.zoom; return [ty * W / H, ty]; };
    V.carga = (n, url) => tex[n] ? Promise.resolve() : new Promise((ok, mal) => { const im = new Image(); im.onload = async () => { try { await im.decode(); } catch (e) {} const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.vuelta ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); tex[n] = {t, w: im.width}; ok(); }; im.onerror = mal; im.src = url; });
    V.suelta = n => { if (tex[n] && n !== a && n !== b) { gl.deleteTexture(tex[n].t); delete tex[n]; } };
    V.pon = (n, n2, m = 0) => { a = n; b = n2 || null; mez = m; };
    V.funde = (n, ms = 1500) => new Promise(ok => { b = n; const i = performance.now(), f = () => { mez = Math.min(1, (performance.now() - i) / ms); if (mez < 1 && vivo) requestAnimationFrame(f); else { a = n; b = null; mez = 0; ok(); } }; f(); });
    V.donde = (lo, la) => { const y = (lo - V.lon) * R, p = la * R, c = V.lat * R; let d = [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)]; d = [d[0], d[1] * Math.cos(c) - d[2] * Math.sin(c), d[2] * Math.cos(c) + d[1] * Math.sin(c)]; const [tx, ty] = tans(); return [W / 2 * (1 + d[0] / d[2] / tx), H / 2 * (1 - d[1] / d[2] / ty), d[2] > .05]; };
    V.apunta = (x, y) => { const [tx, ty] = tans(), c = V.lat * R; let d = [(x / W * 2 - 1) * tx, (1 - y / H * 2) * ty, 1]; d = [d[0], d[1] * Math.cos(c) + Math.sin(c), Math.cos(c) - d[1] * Math.sin(c)]; return [V.lon + Math.atan2(d[0], d[2]) / R, Math.atan2(d[1], Math.hypot(d[0], d[2])) / R]; };
    V.gira = (lo, la = 0, ms = 900, zoom = V.zoom) => new Promise(ok => { va = vb = 0; if (o.vuelta) lo = V.lon + ((lo - V.lon) % 360 + 540) % 360 - 180; viaje = {de: [V.lon, V.lat, V.zoom], a: [lo, la, zoom], i: performance.now(), ms, ok}; });
    const limita = () => { const [tx, ty] = tans(), mx = Math.atan(tx) / R, my = Math.atan(ty) / R; V.lon = o.vuelta ? ((V.lon % 360) + 540) % 360 - 180 : Math.max(lon[0] + mx * 1.12 + 2, Math.min(lon[1] - mx * 1.12 - 2, V.lon)); V.lat = Math.max(Math.min(lat[0] + my + 3, 0), Math.min(Math.max(lat[1] - my - 3, 0), V.lat)); };
    cv.addEventListener('pointerdown', e => { if (V.quieto) return; dedo = [e.clientX, e.clientY, performance.now()]; movido = 0; va = vb = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', e => { if (!dedo || viaje) return; const dx = e.clientX - dedo[0], dy = e.clientY - dedo[1], k = 2 * Math.atan(tans()[1]) / R / H * 1.25; movido += Math.hypot(dx, dy); va = -dx * k; vb = dy * k; V.lon += va; V.lat += vb; dedo[0] = e.clientX; dedo[1] = e.clientY; limita(); });
    const sube = e => { if (dedo && movido < 9 && V.alToque && e.type === 'pointerup') V.alToque(e.clientX, e.clientY, ...V.apunta(e.clientX, e.clientY)); dedo = null; };
    cv.addEventListener('pointerup', sube); cv.addEventListener('pointercancel', sube);
    const zs = new Float32Array(24), zm = new Float32Array(6);
    const cuadro = t => {
      if (!vivo) return; requestAnimationFrame(cuadro); const dt = Math.min(.05, (t - t0) / 1000); t0 = t;
      if (viaje) { const k = Math.min(1, (t - viaje.i) / viaje.ms), s = k < 0 ? 0 : k * k * (3 - 2 * k), m = i => viaje.de[i] + (viaje.a[i] - viaje.de[i]) * s; V.lon = m(0); V.lat = m(1); V.zoom = m(2); if (k >= 1) { const f = viaje.ok; viaje = null; f(); } }
      else if (!dedo && Math.abs(va) + Math.abs(vb) > .01) { V.lon += va; V.lat += vb; va *= .93; vb *= .9; limita(); }
      V.alCuadro && V.alCuadro(dt, t / 1000); if (!a || !tex[a] || V.pausa) return;
      if (!window.VISOR_D && (V.borroso > 1.2) !== (V.D === 1) && (devicePixelRatio || 1) > 1) medir(); // borroso no hace falta tanta resolución
      const s = t / 1000, T = tans();
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[a].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (tex[b] || tex[a]).t);
      zs.fill(0); zm.fill(0); V.zonas.slice(0, 6).forEach((z, i) => { zs[i * 4] = z[0] * R; zs[i * 4 + 1] = z[1] * R; zs[i * 4 + 2] = z[2] * R; zs[i * 4 + 3] = z[3] * R; zm[i] = z[4]; });
      gl.uniform1f(u.mez, b ? mez : 0); gl.uniform1f(u.bor, V.borroso); gl.uniform1f(u.par, V.parpados); gl.uniform1f(u.tam, tex[a].w); gl.uniform1f(u.luz, V.luz);
      gl.uniform2f(u.cam, (V.lon + V.vaiven * Math.sin(s * .8)) * R, (V.lat + V.vaiven * .7 * Math.sin(s * 1.13 + 1)) * R); gl.uniform2f(u.tan_, T[0], T[1]); gl.uniform2f(u.lonr, lon[0] * R, lon[1] * R); gl.uniform2f(u.latr, lat[0] * R, lat[1] * R);
      { const q = V.tiembla; gl.uniform4f(u.tz, q ? q[0] * R : 0, q ? q[1] * R : 0, q ? q[2] * R : 0, q ? q[3] * R : 0); gl.uniform2f(u.tf, q ? q[4] * R * Math.sin(t * .11) : 0, q ? q[4] * R * .7 * Math.sin(t * .093 + 1) : 0); }
      gl.uniform4fv(u.zona, zs); gl.uniform1fv(u.zmin, zm); gl.uniform2f(u.doble, V.doble * .012 * Math.sin(s * .7), V.doble * .006 * Math.cos(s * .9)); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    V.fin = () => { vivo = false; removeEventListener('resize', medir); for (const n in tex) gl.deleteTexture(tex[n].t); const x = gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); cv.remove(); };
    medir(); addEventListener('resize', medir); limita(); requestAnimationFrame(cuadro); return V;
  }
  return {crear};
})();
