const picture = $('#slice'),
  ctx = picture.getContext('2d');
const axisLength = () => DATA[S.ed].dims[[2, 0, 1][S.axis]],
  planeIndex = () => Math.round((S.pos * (axisLength() - 1)) / 100),
  planeAt = () => (S.mode === 'cut' && S.style === 0 ? (S.pos * (axisLength() - 1)) / 100 : planeIndex()),
  planeD = () => DATA[S.ed].origin[S.axis] + planeAt() * DATA[S.ed].step * 0.1;
function currentTarget() {
  return S.target && Math.round(S.target.voxel[[2, 0, 1][S.axis]]) === planeIndex();
}
function refreshRim() {
  const field = cache.get(S.ed + 'Rim')?.volume;
  if (!field) return;
  const key = S.ed + '-rim-' + planeIndex();
  if (sliceKey === key) return;
  sliceKey = key;
  const [ny, nz, nx] = DATA[S.ed].dims.map((n) => Math.ceil(n / 2));
  const p = planeIndex() / 2,
    q = Math.floor(p),
    b = p - q;
  const data = new Uint8Array(nx * ny * 2);
  for (let y = ny - 1, j = 0; y >= 0; y--) {
    let src = (y * nz + q) * nx * 2;
    for (let k = 0; k < nx * 2; k++, src++)
      data[j++] = Math.round(field[src] * (1 - b) + field[src + 2 * nx] * b);
  }
  gl.activeTexture(gl.TEXTURE13);
  gl.bindTexture(gl.TEXTURE_2D, GPU.field);
  for (let param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
  for (let param of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, param, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, nx, ny, 0, gl.RG, gl.UNSIGNED_BYTE, data);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
}
// Un único juego reutilizable de búferes para el tamaño del plano actual.
let slicePixels;
const sliceBlend=new Uint8Array(256);
function refreshSlice() {
  if (rim()) return refreshRim();
  const d = cache.get(S.ed + 'Slice')?.volume;
  const field = cache.get(S.ed + 'Relief')?.volume;
  if (!d || !(cutting() || S.show2D || !gl) || (gl && cutting() && !field)) return;
  const wall = S.overlays & 12 && S.style === 0 ? cache.get(S.ed + 'Lumen')?.volume : null;
  const fastSlice=!!(gl && moving && S.style===0 && field && mobile() && current!=="layers" && !S.target && !S.automatic);
  const key = [fastSlice,
    !!wall,
    S.ed,
    S.axis,
    planeAt(),
    S.style,
    S.overlays,
    S.region,
    S.contacts,
    S.mode,
    S.selective,
    S.contrast,
    S.target?.name,
    S.target?.voxel,
  ].join(':');
  if (key === sliceKey) return;
  sliceKey = key;
  previewKey = '';
  const [Y, Z, X] = DATA[S.ed].dims,
    vox = Y * Z * X,
    P = planeIndex(),
    W = S.axis === 0 ? Z : X,
    H = S.axis === 1 ? Z : Y;
  if (picture.width !== W) picture.width = W;
  if (picture.height !== H) picture.height = H;
  if(!slicePixels || slicePixels.W!==W || slicePixels.H!==H){
    slicePixels={W,H,image:ctx.createImageData(W,H),cap:new Uint8Array(W*H*4),dist:new Uint8Array(W*H*4),lum:new Uint8Array(W*H*2)};
  }
  const {image,cap,dist}=slicePixels,out=image.data,lum=wall?slicePixels.lum:null;
  const side = planeAt() < P ? -1 : 1,
    blend = Math.abs(planeAt() - P),
    stride = [1, X, X * Z][S.axis] * side;
  const packedDistance=field||null;
  if(packedDistance){
    for(let i=0;i<256;i++)sliceBlend[i]=Math.round(17*((i>>4)*(1-blend)+(i&15)*blend));
  }
  const tissue = [
      [0, 0, 0],
      [186, 87, 73],
      [233, 159, 123],
      [166, 104, 76],
    ],
    map = [
      [0, 0, 0],
      [192, 71, 60],
      [239, 166, 129],
      [123, 75, 59],
    ];
  for (let y = H - 1, j = 0; y >= 0; y--)
    for (let x = 0; x < W; x++, j += 4) {
      const k = S.axis === 2 ? (y * Z + P) * X + x : S.axis === 0 ? (y * Z + x) * X + P : (P * Z + y) * X + x;
      let bits = d[k],
        p = d[k + vox],
        l = bits & 3,
        r = p & 15;
      let q = did() ? 145 : d[k + vox * 2],
        v = clip((q - 111) * (S.contrast || 1) + 111, 0, 255);
      let id = l === 1 ? 11 : l === 2 ? 12 : l === 3 ? 15 : 0,
        col = (S.style === 3 ? map : tissue)[l],
        marked = false;
      if (S.overlays & 1 && bits & 4) {
        col = [203, 161, 112];
        id = 14;
        marked = true;
      }
      if (S.overlays & 2 && bits & 8) {
        col = [246, 193, 115];
        id = 40;
        marked = true;
      }
      if (S.overlays & 4 && bits & 16) {
        col = [238, 55, 68];
        id = 51;
        marked = true;
      }
      if (S.overlays & 8 && bits & 32) {
        col = [56, 141, 229];
        id = 52;
        marked = true;
      }
      if (!marked && S.overlays & 16 && bits & (S.selective && !did() ? 128 : 64)) {
        col = [104, 197, 177];
        id = 13;
        marked = true;
      }
      if (r && S.region === r) {
        col = [255, 205, 144];
        id = 17;
        marked = true;
      }
      if (S.contacts && p & 16 && (!S.region || S.region === r)) {
        col = [52, 233, 208];
        id = 16;
        marked = true;
      }
      if(!fastSlice)for (let i = 0; i < 3; i++) {
        let c = col[i] * (S.style === 3 || marked ? 1 : clip(0.51 + v * 0.0033, 0.56, 1.29));
        if (!did() && S.style === 1) c = marked ? c * 0.55 + v * 0.45 : v;
        if (!did() && S.style === 2) c = marked ? c : 0.49 * c + 0.51 * v;
        if (!l && !marked && S.style !== 1) c = 0;
        out[j + i] = clip(c, 0, 255);
        cap[j + i] = out[j + i];
      }
      out[j + 3] = 255;
      cap[j + 3] = id;
      if (packedDistance) {
        const u = packedDistance[2 * k],
          s = packedDistance[2 * k + 1],
          t = blend ? packedDistance[(k + stride) * 2] : u,
          f = blend ? packedDistance[(k + stride) * 2 + 1] : s;
        dist[j]=sliceBlend[(u&240)|(t>>4)];
        dist[j+1]=sliceBlend[((u&15)<<4)|(t&15)];
        dist[j+2]=sliceBlend[(s&240)|(f>>4)];
        dist[j+3]=sliceBlend[((s&15)<<4)|(f&15)];
        if(lum){
          const a=wall[k],b=blend?wall[k+stride]:a;
          lum[j>>1]=sliceBlend[(a&240)|(b>>4)];
          lum[(j>>1)+1]=sliceBlend[((a&15)<<4)|(b&15)];
        }
        if(fastSlice){cap[j]=id===14?203:id===40?246:v;cap[j+1]=id===14?161:id===40?193:r;cap[j+2]=0;}
        if (!fastSlice && S.style === 0 && (!marked || [13, 16, 17, 51, 52].includes(id))) {
          cap[j] = v;
          cap[j + 1] = r;
        }
      }
    }
  if(!fastSlice)ctx.putImageData(image, 0, 0);
  markTarget(H, 1);
  function markTarget(H, scale) {
    if (currentTarget()) {
      ctx.save();
      ctx.scale(scale, scale);
      const v = S.target.voxel,
        x = v[S.axis === 0 ? 1 : 2],
        y = H - 1 - v[S.axis === 1 ? 1 : 0];
      ctx.beginPath();
      ctx.arc(x + 0.5, y + 0.5, 6, 0, 2 * Math.PI);
      ctx.strokeStyle = '#071820';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#75fff6';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }
  $('#sliceNo').textContent =
    P + 1 + ' / ' + axisLength() + ' · ' + (planeAt() * DATA[S.ed].step).toFixed(2).replace('.', ',') + ' mm';
  if ($('#sourceImg') && $('#sourcePhoto').open) {
    let arr = DATA.a.photo,
      i = arr[Math.round((S.pos * (arr.length - 1)) / 100)],
      nm = 'jp' + i + '.jpg';
    if ($('#sourceImg').dataset.id !== nm) {
      $('#sourceImg').dataset.id = nm;
      $('#sourceImg').src = packed
        ? 'data:image/jpeg;base64,' + document.getElementById('bin-' + nm).textContent
        : 'assets/' + nm + '?v=1.6';
    }
  }
  if (!gl) return;
  gl.activeTexture(gl.TEXTURE12);
  gl.bindTexture(gl.TEXTURE_2D, GPU.lumen);
  for (let k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (let k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RG8,
    lum ? W : 1,
    lum ? H : 1,
    0,
    gl.RG,
    gl.UNSIGNED_BYTE,
    lum || new Uint8Array(2),
  );
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.activeTexture(gl.TEXTURE13);
  gl.bindTexture(gl.TEXTURE_2D, GPU.field);
  for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
  for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, dist);
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, GPU.cap);
  for (let key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, cap);
}
function renderCap(m, full, preview = false) {
  const u = use(GPU.plane),
    d = DATA[S.ed];
  common(u, m);
  gl.uniform1i(u.soften, +(full && S.texture && S.style === 0 && S.light !== 2));
  gl.uniform1f(u.expose, S.exposure);
  gl.activeTexture(gl.TEXTURE13);
  gl.bindTexture(gl.TEXTURE_2D, GPU.field);
  gl.uniform1i(u.field, 13);
  gl.activeTexture(gl.TEXTURE12);
  gl.bindTexture(gl.TEXTURE_2D, GPU.lumen);
  gl.uniform1i(u.lumen, rim() ? 13 : 12);
  gl.uniform1i(u.grain, 14);
  gl.uniform1i(u.kind, rim() ? 4 : S.style);
  gl.uniform1f(u.rimOpacity, S.layers.outer ?? 1);
  gl.uniform3fv(u['tips[0]'], GPU.tips[S.ed]);
  gl.uniform1i(u.features, S.overlays);
  gl.uniform1i(u.isDid, +did());
  gl.uniform1i(u.img, rim() ? 13 : 15);
  gl.uniform1i(u.preview, +preview);
  gl.uniform1i(u.paint, +(full && !preview));
  gl.uniform3fv(u.origin, d.origin);
  gl.uniform3fv(
    u.size,
    rim()
      ? d.size.map((v, i) => (i === 2 ? v : (Math.ceil(d.dims[[2, 0, 1][i]] / 2) - 1) * 0.2 * d.step))
      : d.size,
  );
  gl.uniform1i(u.axis, S.axis);
  gl.uniform1f(u.planeD, planeD());
  gl.bindVertexArray(null);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const ref = { kind: 'p', i: 0, axis: 0, buf: null, serial: 0, bits: 0 };
function sources() {
  return ref.kind === 'p' ? UNITS : FRAGS;
}
const overlays = ['Corteza', 'Médula', 'Colector', 'Arterias', 'Venas'];
const colors = [
  [68, 233, 216],
  [255, 180, 116],
  [255, 213, 63],
  [255, 78, 84],
  [70, 159, 255],
];
async function browse(kind = 'p', i = 0) {
  ref.kind = kind;
  ref.i = clip(i, 0, sources().length - 1);
  ref.axis = 0;
  ref.buf = null;
  const p = kind === 'p',
    r = sources()[ref.i],
    id = ++ref.serial;
  ref.bits = p ? 3 : 0;
  all('[data-series]').forEach((b) => b.classList.toggle('on', b.dataset.series === kind));
  $('#refIndex').innerHTML = sources()
    .map((e, i) => '<option value="' + i + '">' + (p ? 'Región P' : 'Fragmento F') + e.id + '</option>')
    .join('');
  $('#refIndex').value = ref.i;
  $('#angles').innerHTML = (
    p ? ['Longitudinal', 'Transversal', 'Ortogonal'] : ['Trayecto A', 'Trayecto B', 'Sección']
  )
    .map((s, i) => '<button data-refaxis="' + i + '">' + s + '</button>')
    .join('');
  $('#refOptions').innerHTML = overlays
    .map(
      (s, i) =>
        '<label><input type="checkbox" data-refbit="' +
        (1 << i) +
        '" ' +
        (ref.bits & (1 << i) ? 'checked' : '') +
        '><i class="dot" style="--tone:rgb(' +
        colors[i] +
        ')"></i>' +
        s +
        '</label>',
    )
    .join('');
  $('#refTitle').textContent = p ? 'Unidad medular P' + r.id : 'Fragmento arterial F' + r.id;
  $('#refDesc').innerHTML = p
    ? (r.id === 5
        ? 'Sin contacto directo. La distancia mínima de las máscaras es de 3,084 mm. Su independencia de P4 queda abierta.'
        : (r.id === 1 ? 'Posible agrupación de varias pirámides. ' : '') +
          r.contacto +
          ' vóxeles de interfaz con el colector. El contacto por sí solo no confirma una papila.') +
      (r.base ? '' : ' Base pendiente de delimitación.')
    : '<b>Excluido · separación de ' +
      r.mm.toFixed(3).replace('.', ',') +
      ' mm</b><br>Los dos círculos indican los extremos propuestos en A y B. ' +
      (r.conflicto
        ? 'El trayecto cruza otra máscara en ' + r.conflicto + ' de ' + r.puntos + ' muestras. '
        : '') +
      'Solo el ' +
      r.cobertura +
      ' % de las muestras supera el umbral exploratorio de contraste. Falta evidencia de continuidad arterial. La sección pasa por el punto medio.';
  $('#refDim').textContent = (p ? '15,05' : '7,62') + ' mm · 50,16 µm/px';
  $('#refCanvas').width = 1;
  if (current !== 'reference') openPanel('reference');
  try {
    let a = await resource(kind + r.id);
    if (id !== ref.serial) return;
    ref.buf = new Uint8Array(a.volume);
    paintRef();
  } catch (e) {
    $('#refDesc').textContent = e.message;
  }
}
function paintRef() {
  if (!ref.buf) return;
  all('[data-refaxis]').forEach((b) => b.classList.toggle('on', +b.dataset.refaxis === ref.axis));
  const p = ref.kind === 'p',
    n = p ? 300 : 152,
    N = n * n,
    offset = 2 * ref.axis * N,
    buf = ref.buf;
  let c = $('#refCanvas');
  c.width = c.height = n;
  let ctx = c.getContext('2d'),
    im = ctx.createImageData(n, n),
    a = im.data;
  for (let i = 0; i < N; i++) {
    const v = buf[offset + i],
      k = offset + N + i;
    let t = [v, v, v];
    for (let j = 0; j < 5; j++)
      if (ref.bits & (1 << j) && buf[k] & (1 << j)) {
        const edge = [-1, 1, n, -n].some((dx) => !(buf[k + dx] & (1 << j)));
        t = colors[j].map((x) => (edge ? x : 0.79 * v + 0.21 * x));
      }
    a.set([...t, 255], i * 4);
  }
  ctx.putImageData(im, 0, 0);
  ctx.lineWidth = p ? 1.3 : 0.9;
  ctx.strokeStyle = '#59f9e8';
  if ($('#refPoints').checked)
    for (let u of p || ref.axis === 2 ? [0] : [-1, 1]) {
      ctx.beginPath();
      ctx.arc(n / 2 + (u ? (u * sources()[ref.i].mm) / 0.10032 : 0), n / 2, p ? 6 : 2, 0, Math.PI * 2);
      ctx.stroke();
    }
  ctx.fillStyle = '#fff';
  ctx.fillRect(8, n - 10, 1 / 0.05016, 1.5);
  ctx.font = '9px sans-serif';
  ctx.fillText('1 mm', 8, n - 14);
}
function locate() {
  let r = sources()[ref.i];
  S.ed = 'a';
  preset('cut');
  S.angle = false;
  S.region = ref.kind === 'p' ? r.id : 0;
  S.target = { voxel: r.voxel, name: ref.kind.toUpperCase() + r.id };
  S.axis = ref.kind === 'p' ? [2, 1, 0][ref.axis] : 2;
  S.pos = clip((r.voxel[[2, 0, 1][S.axis]] / (axisLength() - 1)) * 100, 0, 100);
  S.overlays = ref.kind === 'p' ? 2 : 12;
  S.style = 2;
  S.show2D = true;
  home();
  ui();
  requestScene();
  toast('Corte del atlas más próximo · ' + ref.kind.toUpperCase() + r.id);
}

// Reutiliza el primer destino después de componer el lienzo. No añade pases al giro o al arrastre.
let previewKey = '';
function renderPreview(m) {
  if (!cache.has(S.ed + 'Relief') || !cache.has(S.ed + 'Slice')) return;
  const key = [sliceKey, S.light, S.exposure, S.texture].join('|');
  if (previewKey === key) return;
  const [Y, Z, X] = DATA[S.ed].dims,
    W = S.axis === 0 ? Z : X,
    H = S.axis === 1 ? Z : Y;
  const t = GPU.layers[0],
    s = Math.min(3, Math.floor(t.w / W), Math.floor(t.h / H));
  if (!s) return;
  const w = W * s,
    h = H * s,
    buf = new Uint8Array(w * h * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
  gl.viewport(0, 0, w, h);
  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.disable(gl.SCISSOR_TEST);
  renderCap(m, true, true);
  gl.readBuffer(gl.COLOR_ATTACHMENT0);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, canvas.width, canvas.height);
  picture.width = w;
  picture.height = h;
  ctx.putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), w, h), 0, 0);
  if (currentTarget()) {
    const v = S.target.voxel,
      Xt = (v[S.axis === 0 ? 1 : 2] * w) / (W - 1),
      Yt = h - (v[S.axis === 1 ? 1 : 0] * h) / (H - 1);
    ctx.beginPath();
    ctx.arc(Xt, Yt, 6 * s, 0, 2 * Math.PI);
    ctx.strokeStyle = '#061923';
    ctx.lineWidth = 3 * s;
    ctx.stroke();
    ctx.strokeStyle = '#88ffec';
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();
  }
  previewKey = key;
}
