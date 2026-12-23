const canvas = $('#gl'),
  gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
  });
const lowMemory = (navigator.deviceMemory || 6) < 5,
  lightDevice = lowMemory || (navigator.hardwareConcurrency || 6) < 5,
  mobile = () =>
    matchMedia('(max-width:800px),(max-height:540px),(pointer:coarse) and (max-width:1100px)').matches;
const profiles = {
  auto: 'Automático',
  perf: 'Fluido',
  balanced: 'Equilibrado',
  high: 'Alta definición',
  ultra: 'Máxima calidad',
};
const params = new URLSearchParams(location.search);
const S = {
  ed: params.get('modo') === 'anatomica' ? 'a' : 'd',
  mode: 'dissect',
  profile: 'auto',
  yaw: -0.2,
  pitch: 0,
  x: 0,
  y: 0,
  zoom: 1,
  layers: {},
  focus: '',
  level: 3,
  ghost: 0.13,
  pair: 0,
  region: 0,
  territory: 0,
  axis: 2,
  pos: 50,
  side: 1,
  style: 0,
  exposure: 1,
  light: 0,
  texture: true,
  labels: true,
  contacts: false,
  links: false,
  additions: true,
  provenance: false,
  twig: false,
  limit: 9,
  depth: true,
  selective: true,
  overlays: 2,
  automatic: false,
  boost: true,
  mapLines: true,
  measure: 0,
};
let moving = false,
  ready = false,
  contextLost = false,
  queued = false,
  revision = 0,
  bias = 0,
  frames = 0,
  last = 0,
  slow = 0,
  fast = 0,
  timer,
  sceneKey = '',
  lastLabels = [],
  pick = null,
  sliceKey = '',
  GPU = {};
const did = () => S.ed === 'd',
  cutting = () => S.mode === 'cut' || rim() || S.measure > 3;
const tier = () =>
  ({ perf: 1, balanced: 2, high: 2, ultra: 3 })[S.profile] ?? (lightDevice && !S.focus ? 1 : 2);
const activeTier = () =>
  moving && !(S.automatic&&S.labels) ? ((S.profile === 'high' || S.profile === 'ultra') && !bias ? 1 : 0) : tier();
function resolution() {
  const d = devicePixelRatio || 1;
  if (moving)
    return (
      Math.min(
        d,
        {
          auto: S.mode==='cut'?.88:S.layers.arterial&&S.layers.venous?.90:1.03,
          perf: 0.76,
          balanced: 1,
          high: 1.25,
          ultra: 1.5,
        }[S.profile],
      ) * [1, 0.82, 0.65][bias]
    );
  return {
    auto: lightDevice ? clip(d, 1.12, 1.55) : clip(d, 1.55, 2.15),
    perf: Math.min(1.25, d),
    balanced: clip(d, 1.3, 1.75),
    high: clip(d, 1.85, 2.4),
    ultra: clip(d, 2.25, 3),
  }[S.profile];
}
function fileOf(k) {
  return (
    S.ed +
    ({
      outer: did() ? 'shell' : 'outer',
      capsule:'Capsule',
      cortex: 'cortex',
      bertin: did() ? 'columns' : S.selective ? 'bertinCore' : 'bertin',
      arterial: did() ? 'arterialFull' : 'arterial',
      venous: did() ? 'venousFull' : 'venous',
      twigA: did() ? 'arterialDistal' : 'TwigA',
      twigV: did() ? 'venousDistal' : 'TwigV',
    }[k] || k)
  );
}
const keyOf = (k, t) => k + (INDEX[k + t] ? t : 2);
// Los tejidos de apoyo casi transparentes se decodifican a resolución intermedia en automático.
function sceneTier(file) {
  if ((branch() || hierarchy() && S.level>=0 && (ID.individual||S.method==='inspect')) && file === fileOf(S.focus)) return Math.max(2,tier());
  const k = Object.keys(S.layers).find((k) => fileOf(k) === file);
  return hierarchy() &&
    mobile() &&
    S.profile === 'auto' &&
    k !== S.focus &&
    S.layers[k] > 0 &&
    S.layers[k] < 0.14 &&
    ['medulla', 'cortex', 'bertin', 'collector'].includes(k)
    ? 1
    : tier();
}
function items() {
  let a = [];
  if (rim()) a.push({ k: 'outer', op: S.layers.outer, file: S.ed + 'Wall' });
  for (let [k, v] of Object.entries(S.layers))
    if (v > 0) {
      if (INDEX[fileOf(k) + '0']) a.push({ k, op: v, file: fileOf(k) });
      if (k === 'arterial' || k === 'venous') {
        const distal = k === 'arterial' ? 6 : 5;
        let s = k === 'arterial' ? 'A' : 'V';
        if (
          S.additions &&
          S.mode !== 'fine' &&
          (!hierarchy() ||
            S.level < 0 ||
            [S.level, ...nextMap().map((j) => j[0])].some((l) => l >= distal - 3 && l < distal))
        )
          a.push({ k, op: v, file: S.ed + 'Branch' + s });

        const include = S.focus === k || S.focus === 'both';
        if (
          k === 'venous' &&
          did() &&
          S.focus === k &&
          !S.layers.stellate &&
          (S.level < 0 || S.level === 6 || nextMap().some(([l]) => l === 6))
        )
          a.push({ k: 'stellate', op: v, file: 'dstellate' });
        if (
          S.twig ||
          (did() &&
            include &&
            (S.level < 0 || matchLevel(k, distal) || nextMap().some(([l]) => l === distal)))
        )
          a.push({ k, op: v, file: fileOf('twig' + s) });
        if (S.links && !did()) a.push({ k, op: v, file: 'aLink' + s });
      }
    }
  return a;
}
function fail(e) {
  console.error(e);
  $('#problem').hidden = false;
  $('#why').textContent = String(e.message || e) + ' · Prueba el perfil Fluido o abre la distribución web.';
  $('#loading').hidden = true;
}
async function requestScene() {
  const req = ++revision;
  ready = false;
  $('#problem').hidden = true;
  const files = gl ? [...new Set(items().map((i) => i.file))] : [];
  const base = files.map((k) => k + '0');
  if(gl)base.push(S.ed+'Names');
  if (rim()) base.push(S.ed + 'Rim');
  if (!gl || (cutting() && !rim()) || S.show2D) base.push(S.ed + 'Slice');
  if (gl && cutting() && !rim()) base.push(S.ed + 'Relief');
  if (gl && cutting() && S.overlays & 12 && S.style === 0) base.push(S.ed + 'Lumen');
  if (gl) {
    for (const [k, st] of [
      ['arterial', 'A'],
      ['venous', 'V'],
    ])
      if (S.layers[k]) {
        if (files.includes(S.ed + 'Branch' + st)) base.push(S.ed + 'Drag' + st + '0');
        if (S.focus === k && !did()) base.push('aSupport' + st + '0');
      }
  }
  if (gl && S.focus && S.region) base.push(S.ed + 'Zones');
  const keep = new Set([...base, ...files.map((k) => keyOf(k, sceneTier(k)))]);
  if (['high', 'ultra'].includes(S.profile)) files.forEach((k) => keep.add(k + '1'));
  evict(keep);
  try {
    if ([...keep].some((k) => !cache.has(k))) {
      $('#loading').hidden = false;
      $('#loading').textContent = 'Cargando ' + views[S.mode][0].toLowerCase() + '…';
    }
    const warm = Promise.all(base.map(getAsset));
    if (S.layers.arterial || S.layers.venous || S.layers.stellate) {
      const cold = !jobsIndex[S.ed];
      await Promise.all([getIndex(S.ed), warm]);
      if (req !== revision) return;
      if (cold || (S.focus && $('#trace') == null && S.method === 'inspect')) ui();
    }
    if ([...keep].some((k) => !cache.has(k))) {
      $('#loading').hidden = false;
      $('#loading').textContent = 'Preparando ' + views[S.mode][0].toLowerCase() + '…';
      await warm;
      if (req !== revision) return;
      draw();
      for (let k of [...keep].filter((k) => !cache.has(k)).sort((a, b) => INDEX[a].bytes - INDEX[b].bytes)) {
        if (req !== revision) return;
        $('#loading').textContent =
          'Afinando detalle · ' + [...keep].filter((i) => cache.has(i)).length + ' / ' + keep.size;
        await getAsset(k);
      }
    }
    if (req !== revision) return;
    evict(keep);
    ready = true;
    $('#loading').hidden = true;
    draw();
  } catch (e) {
    if (req === revision) fail(e);
  }
}
function createProgram(v, f) {
  let p = gl.createProgram();
  for (let [typ, code] of [
    [gl.VERTEX_SHADER, v],
    [gl.FRAGMENT_SHADER, f],
  ]) {
    const sh = gl.createShader(typ);
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(p, i);
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}
function use(program) {
  gl.useProgram(program.p);
  return program.u;
}
function initGL() {
  if (!gl) return;
  sliceKey = '';
  GPU = {
    mesh: createProgram(vertex, fragment),
    gesture: createProgram(gestureVS, gestureFS),
    free: createProgram(freeVS, freeFS),
    plane: createProgram(planeVS, planeFS),
    mix: {},
    layers: [],
    targets: 0,
    cap: gl.createTexture(),
    field: gl.createTexture(),
    lumen: gl.createTexture(),
    noise: gl.createTexture(),
    zones: gl.createTexture(),
  };
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0, 0, 0, 0);
  gl.activeTexture(gl.TEXTURE10);
  gl.bindTexture(gl.TEXTURE_3D, GPU.zones);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 1, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array(4));
  for (let prop of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_3D, prop, gl.NEAREST);
  for (let prop of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R])
    gl.texParameteri(gl.TEXTURE_3D, prop, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE14);
  gl.bindTexture(gl.TEXTURE_3D, GPU.noise);
  let a = new Uint8Array(64 ** 3),
    t = 730304;
  for (let i = 0; i < a.length; i++) {
    t = (1664525 * t + 1013904223) >>> 0;
    a[i] = t >>> 24;
  }
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 64, 64, 64, 0, gl.RED, gl.UNSIGNED_BYTE, a);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  sliceKey = '';
  const anchors = UNITS.map((p, i) => DATA.a.contact[i].point).map((a) =>
    [2, 0, 1].map((j, i) => a[j] * 0.030096 + DATA.a.origin[i]),
  );
  GPU.tips = { a: anchors.flat(), d: DATA.d.papilla.flatMap((o) => o.world) };
}
function upload(info, data) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  let vertices = gl.createBuffer(),
    indices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, data.v, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.idx, gl.STATIC_DRAW);
  for (let [i, n, type, normal, off] of [
    [0, 3, gl.SHORT, false, 0],
    [1, 2, gl.BYTE, true, 6],
    [2, 4, gl.UNSIGNED_BYTE, false, 8],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, type, normal, 12, off);
  }
  gl.bindVertexArray(null);
  return {
    vao,
    vertices,
    indices,
    info,
    size: data.v.byteLength + data.idx.byteLength,
    wide: info.nv > 65535,
  };
}
function freeTargets() {
  for (const t of [...GPU.layers, GPU.read])
    if (t) {
      gl.deleteTexture(t.color);
      gl.deleteTexture(t.depth);
      gl.deleteFramebuffer(t.fbo);
    }
  GPU.layers = [];
  GPU.read = null;
  GPU.targets = 0;
}
function target(w, h, out = false) {
  gl.activeTexture(gl.TEXTURE0);
  let fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  function tex(depth, at) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (let key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
    for (let key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    gl.texStorage2D(gl.TEXTURE_2D, 1, depth ? gl.DEPTH_COMPONENT24 : gl.RGBA8, w, h);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t, 0);
    return t;
  }
  const color = tex(false, gl.COLOR_ATTACHMENT0),
    depth = tex(!out, out ? gl.COLOR_ATTACHMENT1 : gl.DEPTH_ATTACHMENT);
  if (out) gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Memoria gráfica insuficiente');
  GPU.targets += w * h * 8;
  return { w, h, fbo, color, depth };
}
function transform() {
  const c = Math.cos(S.yaw),
    s = Math.sin(S.yaw),
    b = Math.cos(S.pitch),
    a = Math.sin(S.pitch),
    w = canvas.clientWidth,
    h = canvas.clientHeight;
  const compact = document.body.classList.contains('zen');
  let top = compact
    ? 0
    : S.mode === 'cut'
      ? mobile()
        ? h < 410
          ? 68
          : 112
        : 156
      : S.focus || S.mode === 'review'
        ? mobile()
          ? 60
          : 92
        : 0;
  const sideways = sheetWide() && !compact,
    phone = mobile() && !compact;
  if (phone)
    top = sideways ? 0 : S.mode === 'cut' ? 155 : hierarchy() ? 124 : S.mode === 'dissect' ? 77 : top;
  if (!mobile() && S.mode === 'dissect' && !compact) top = 99;
  const lateral =
    sideways && (hierarchy() || S.mode === 'dissect' || S.mode === 'cut') ? Math.min(316, w * 0.44) : 0;
  const p = (did() ? 11.65 : 8.45) * (S.mode === 'cut' && S.axis === 1 ? 0.7 : 1),
    ratio =
      Math.min(
        (Math.max(100, h - top - (compact ? 19 : sideways ? 17 : phone ? 64 : 85)) * 0.95) / p,
        ((w - lateral) * (mobile() ? 0.94 : 0.82)) / ((did() ? 11.65 : 8.45) * (did() ? 0.84 : 0.75)),
      ) * S.zoom;
  const r = branch(),
    piv = r
      ? routePoint(r, 3 * Math.floor(r[3].length / 6))
      : ID.pivot ? ID.pivot : S.mode === 'papilla' && S.region
        ? DATA[S.ed].papilla[S.region - 1].world
        : S.followTrack && S.mode === 'review'
          ? TRACKS[S.track - 1].world
          : null;
  let px = S.x,
    py = S.y;
  if (piv) {
    px -= ratio * (c * piv[0] + s * piv[2]);
    py += ratio * (a * s * piv[0] + b * piv[1] - a * c * piv[2]);
  }
  return {
    w,
    h,
    rotation: [c, a * s, -s * b, 0, b, a, s, -a * c, b * c],
    scale: [(ratio * 2) / w, (ratio * 2) / h],
    pan: [
      (2 * px - lateral) / w,
      (-2 * py + (compact ? 0 : sideways ? 0 : phone ? top - 51 : top * 0.62)) / h,
    ],
    ratio,
  };
}
// En la guía territorial sólo se comparan grupos con un equivalente venoso.
function matchLevel(k, l) {
  const map = (n) => (S.focus === 'both' && k === 'venous' ? (n === 2 ? -2 : n > 2 ? n - 1 : n) : n);
  return S.level < 0 || l === map(S.level) || (S.pair !== 0 && l === map(S.level + S.pair));
}
function order() {
  const batches = [],
    t = activeTier();
  const put = (obj, op, rank) => {
    if (op < 0.005) return;
    let batch = batches.find(
      (b) => Math.abs(b.op - op) < 0.002 && ((S.depth && !S.focus) || b.rank === rank),
    );
    if (!batch) {
      batch = { op, rank, items: [] };
      batches.push(batch);
    }
    batch.items.push(obj);
  };
  const visible = items(),
    neighbors = new Map(nextMap().map(([lv, alpha]) => [lv, alpha]));
  if (
    moving &&
    t === 0 &&
    !did() &&
    (S.focus === 'arterial' || S.focus === 'venous') &&
    S.layers[S.focus] &&
    S.level >= 0 &&
    S.level <= (S.focus === 'arterial' ? 5 : 4)
  )
    visible.push({
      k: S.focus,
      op: S.layers[S.focus],
      file: 'aSupport' + (S.focus === 'arterial' ? 'A' : 'V'),
    });
  for (let { k, op, file } of visible) {
    const item =
      (moving && t === 0 && file.includes('Branch') && cache.get(file.replace('Branch', 'Drag') + '0')) ||
      cache.get(keyOf(file, moving ? t : sceneTier(file))) ||
      cache.get(file + '1') ||
      cache.get(file + '0');
    if (!item) continue;
    const vascular = /arterial|venous|stellate/.test(k);
    const focused =
      S.focus &&
      ((S.focus === 'both' && vascular) || S.focus === k || (S.focus === 'venous' && k === 'stellate'));
    const regional = (S.region && k === 'medulla') || (S.mode === 'review' && k === 'probe');
    if (!focused && !regional && (!vascular || S.limit === 9)) {
      put({ item, k, start: 0, len: item.info.nf * 3 }, op, 0);
      continue;
    }
    const tracing = focused && (S.trace || (S.region && S.level >= 0 && !S.trace));
    if (tracing) put({ item, k, start: 0, len: item.info.nf * 3 }, op * S.ghost, 0);
    let prev = null;
    for (let [l, r, start, len] of item.info.groups) {
      if (vascular && l > S.limit - (k === 'venous' && S.mode === 'dissect' && S.limit !== 9 ? 1 : 0))
        continue;
      if (focused && hierarchy() && !matchLevel(k, l)) {
        if (neighbors.has(l)) {
          if (prev?.adjacent === l && prev.start + prev.len === start) prev.len += len;
          else {
            prev = { item, k, start, len, role: l < S.level ? 'prox' : 'dist', adjacent: l };
            put(prev, op * neighbors.get(l), l < S.level ? 2 : 1);
          }
        } else prev = null;
        continue;
      }

      const select =
        (!focused || (matchLevel(k, l) && (!S.territory || S.territory === r))) &&
        (!regional || (k === 'probe' ? S.track : S.region) === r);
      if (tracing && !select) continue;
      const hi = !!(select && (focused || regional));
      const guide =
        !select &&
        focused &&
        S.guidePath &&
        !tracing &&
        !S.pair &&
        S.ghost > 0 &&
        S.focus === k &&
        S.level >= (k === 'arterial' ? 3 : 2) &&
        S.level <= (k === 'arterial' ? 5 : 4) &&
        l === S.level - 1;
      if (prev && prev.select === select && prev.guide === guide && prev.start + prev.len === start) {
        prev.len += len;
        continue;
      }
      prev = { item, k, start, len, hi, select, guide };
      put(
        prev,
        op * (select ? 1 : guide ? Math.min(0.67, S.ghost * 2.19) : S.ghost),
        hi ? (focused ? 3 : 2) : guide ? 2 : select ? 1 : 0,
      );
    }
  }
  if (rim() && cache.has(S.ed + 'Rim')) put({ cap: true }, S.layers.outer, 0);
  if (!rim() && cutting() && cache.has(S.ed + 'Slice') && cache.has(S.ed + 'Relief'))
    put({ cap: true }, 1, 0);
  batches.sort((a, b) => (S.depth && !S.focus ? b.op - a.op : a.rank - b.rank));
  if (batches.length > 7)
    for (let x of batches.splice(7))
      batches
        .reduce((a, b) => (Math.abs(x.op - a.op) < Math.abs(x.op - b.op) ? a : b))
        .items.push(...x.items);
  return batches;
}
function common(u, m) {
  gl.uniformMatrix3fv(u.rot, false, m.rotation);
  gl.uniform2fv(u.scale, m.scale);
  gl.uniform2fv(u.pan, m.pan);
}
function drawBatch(batch, m, full) {
  if (!batch) return;
  const free = !full && !cutting() && !S.region && !branch();
  let active = full ? GPU.mesh : free ? GPU.free : GPU.gesture,
    u = use(active);
  common(u, m);
  const path = branch() && batch.items.every((i) => i.hi && i.k === S.focus) ? branch() : null;
  if (full) {
    gl.uniform3fv(u['tips[0]'], GPU.tips[S.ed]);
    gl.uniform1i(u.grain, 14);
    gl.uniform1i(u.shade, S.light);
    gl.uniform1i(u.isDid, +did());
    gl.uniform1i(u.paint, +full);
    gl.uniform1i(u.pattern, +S.texture);
    // El último grupo usa nueve valores de cobertura por nivel y origen.
    batch.soft =
      S.level >= 0 &&
      (S.focus === 'arterial' || S.focus === 'venous') &&
      batch.items.every((i) => i.hi && i.k === S.focus);
    gl.uniform1i(u.softGroup, +batch.soft);
    gl.uniform1i(u.readAxis, +(S.readAxis && !did() && !S.provenance));
    gl.uniform1i(u.backing, +(S.mode === 'dissect'));

    gl.uniform1f(u.reach, path ? path[1] / 1000 : 0);
    if (path) {
      const line = [];
      for (let i = 0; i <= 12; i++)
        line.push(...routePoint(path, 3 * Math.round(((path[3].length / 3 - 1) * i) / 12)));
      gl.uniform3fv(u['axisLine[0]'], line);
    }
    gl.uniform1i(u.mark, +S.contacts);
    gl.uniform1i(u.isMotion, +moving);
    gl.uniform1f(u.expose, S.exposure);
  } else {
    if (!free) gl.uniform1f(u.traced, path ? path[1] * 0.001 : 0);
    if (path) {
      let line = [];
      for (let i = 0; i <= 12; i++)
        line.push(...routePoint(path, 3 * Math.round(((path[3].length / 3 - 1) * i) / 12)));
      gl.uniform3fv(u['centerPath[0]'], line);
    }
    gl.uniform1i(u.mark, +S.contacts);
    gl.uniform1i(u.shade, S.light);
    gl.uniform1f(u.expose, S.exposure);
  }
  if (!free) {gl.uniform1i(u.cutSign, S.side);gl.uniform1f(u.planeD, planeD());}
  gl.uniform1f(u.opacity, full ? 1 : batch.op);
  if (!free) gl.uniform1i(u.areaMap, 10);
  const region = S.focus && S.region && S.level >= 0 && !S.trace ? S.region : 0;
  if (region && cache.has(S.ed + 'Zones')) {
    const d = DATA[S.ed],
      [y, z, x] = d.dims.map((t) => Math.ceil(t / 2));
    gl.activeTexture(gl.TEXTURE10);
    gl.bindTexture(gl.TEXTURE_3D, GPU.zones);
    if (GPU.zoneEd !== S.ed) {
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage3D(
        gl.TEXTURE_3D,
        0,
        gl.R8,
        x,
        z,
        y,
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        cache.get(S.ed + 'Zones').volume,
      );
      GPU.zoneEd = S.ed;
    }
    gl.uniform3fv(u.originMap, d.origin);
    gl.uniform1f(u.mapScale, 5 / d.step);
  }
  for (let { k, item, start, len, hi, cap, role } of batch.items) {
    if (cap) {
      gl.disable(gl.CULL_FACE);
      renderCap(m, full);
      use(active);
      continue;
    }
    let [, color, idx, code] = anatomy[k];
    if (!free) gl.uniform1i(u.cutAxis, cutting() && (S.mode === 'cut' || k === 'outer' || k === 'cortex') ? S.axis : -1);
    if (!free) gl.uniform1i(u.zone, hi && k === S.focus && GPU.zoneEd === S.ed ? region : 0);
    let src = item.info.origin || 0;
    if (path && (path[5] === 2 ? src !== 3 : src !== 0)) continue;
    if (rim() && k === 'outer' && item.info.chunks[0].includes('Wall')) {
      color = [0.69, 0.306, 0.245];
      idx = 1;
      code = 55;
    }
    if (role) color = color.map((v, i) => v * 0.68 + [0.59, 0.74, 0.82][i] * 0.32);
    gl.uniform1i(u.kind, idx);
    if (full) gl.uniform1i(u.code, (k === 'probe' && !hi ? 54 : code) + 64 * src);
    gl.uniform3fv(
      u.tint,
      S.provenance && src
        ? src === 3
          ? [1, 0.72, 0.22]
          : src === 1
            ? [0.04, 1, 0.84]
            : [0.79, 0.48, 1]
        : color,
    );
    gl.uniform1f(u.power, hi && S.boost ? 1.16 : 1);
    if (!full) {
      gl.uniform1i(u.strip, +!!item.info.strip);
      if (!item.info.strip && (!src || src === 3) && !cutting() && idx <= 6) gl.enable(gl.CULL_FACE);
      else gl.disable(gl.CULL_FACE);
    }
    gl.bindVertexArray(item.vao);
    gl.drawElements(
      gl.TRIANGLES,
      len,
      item.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
      start * (item.wide ? 4 : 2),
    );
  }
  gl.bindVertexArray(null);
  gl.disable(gl.CULL_FACE);
}
function compose(b, w, h,m) {
  const n = b.length,
    u = use((GPU.mix[n] ??= createProgram(screenVS, mixShader(n))));
  const t = (GPU.read ??= target(w, h, true));
  gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
  for (let i = 0; i < n; i++) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, GPU.layers[i].color);
    gl.activeTexture(gl.TEXTURE0 + n + i);
    gl.bindTexture(gl.TEXTURE_2D, GPU.layers[i].depth);
  }
  gl.uniform1iv(
    u['col[0]'],
    b.map((_, i) => i),
  );
  gl.uniform1iv(
    u['depth[0]'],
    b.map((_, i) => i + n),
  );
  gl.uniform1fv(
    u['alpha[0]'],
    b.map((a) => a.op),
  );
  gl.uniform1i(
    u.coverage,
    b.findIndex((t) => t.soft),
  );
  connectNames(u,m);
  gl.uniform1i(u.systemId, S.focus === 'arterial' ? 20 : 30);
  gl.uniform1i(u.respect, +(S.depth && !S.focus));
  gl.uniform2f(u.pixel, 1 / w, 1 / h);
  gl.uniform1f(u.shadow, S.light === 2 || S.profile === 'perf' || moving ? 0 : 0.98);
  gl.disable(gl.DEPTH_TEST);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.readBuffer(gl.COLOR_ATTACHMENT0);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
  gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  if (!S.labels&&!S.measure){gl.bindFramebuffer(gl.FRAMEBUFFER,null);ID.visible.clear();pick=null;return}
  gl.readBuffer(gl.COLOR_ATTACHMENT1);
  const pixels = pick && pick.w === w && pick.h === h ? pick.pixels : new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  pick = { w, h, pixels };
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
function draw() {
  if (!queued && !contextLost && !document.hidden) {
    queued = true;
    requestAnimationFrame(render);
  }
}
function motion() {
  moving = true;
  clearTimeout(timer);
  timer = setTimeout(settle, 165);
  draw();
}
function settle() {
  if (!moving || S.automatic) return;
  moving = false;
  last = 0;
  clearTimeout(timer);
  draw();
}
function render(ts) {
  queued = false;
  if (contextLost) return;
  try {
    if (S.automatic && gl) {
      S.yaw += Math.min(0.05, (ts - (last || ts)) * 0.00032);
      moving = true;
    }
    if (moving && last) {
      const dt = ts - last;
      if (dt > (mobile() && S.layers.arterial && S.layers.venous ? 25 : 29)) {
        slow++;
        fast = 0;
      } else if (dt < 20) {
        fast++;
        slow = 0;
      }
      if (slow >= 3) {
        slow = 0;
        bias = Math.min(bias + 1, 2);
      }
      if (fast > 32) {
        fast = 0;
        bias = Math.max(0, bias - 1);
      }
    }
    last = moving ? ts : 0;
    refreshSlice();
    if (!gl) return;
    const m = transform();
    if (!m.w || !m.h) return;
    const b = order(),
      n = b.length;
    const draft = !ready || (moving&&!(S.automatic&&S.labels));
    const fac = Math.min(
      !ready ? Math.min(1, resolution()) : resolution(),
      Math.sqrt((lowMemory ? 3700000 : mobile() ? 6550000 : 10000000) / (n + 1) / m.w / m.h),
      3900 / Math.max(m.w, m.h),
    );
    const w = Math.max(1, Math.round(m.w * fac)),
      h = Math.max(1, Math.round(m.h * fac));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (moving && lowMemory && GPU.targets > 19500000) freeTargets();
    if (!draft && GPU.read && (GPU.read.w !== w || GPU.read.h !== h || GPU.layers.length !== n))
      freeTargets();
    gl.viewport(0, 0, w, h);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    if (!n || draft) {
      if (!n) {
        pick = null;
        lastLabels = [];
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (let batch of b) {
        if (batch.op > 0.998) gl.disable(gl.BLEND);
        else gl.enable(gl.BLEND);
        if (!S.depth || S.focus) gl.clear(gl.DEPTH_BUFFER_BIT);
        drawBatch(batch, m, false);
      }
    } else {
      gl.disable(gl.BLEND);
      for (let i = 0; i < n; i++) {
        let t = (GPU.layers[i] ??= target(w, h));
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        drawBatch(b[i], m, true);
      }
      compose(b, w, h,m);
      if (S.mode === 'cut' && S.show2D && S.style === 0 && (!mobile() || current === 'layers'))
        renderPreview(m);
    }
    frames++;
    if (moving && branch() && S.labels) $('#marks').innerHTML = markerBranch(m);
    $('#marks').style.visibility = !ready || (moving && !(S.labels && branch())) || !n ? 'hidden' : 'visible';
    if(!n&&!draft){ID.visible.clear();readCard()}
    if (!draft) hud(m, n);
    if (S.automatic) draw();
  } catch (e) {
    fail(e);
  }
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  contextLost = true;
  ready = false;
  revision++;
  S.automatic = false;
  cache.clear();
  mem.gpu = mem.vol = 0;
  $('#loading').textContent = 'Restaurando gráficos…';
  $('#loading').hidden = false;
});
canvas.addEventListener('webglcontextrestored', () => {
  contextLost = false;
  initGL();
  requestScene();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) draw();
});
