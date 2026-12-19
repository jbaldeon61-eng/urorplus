const levelsA = [
  'Arteria renal',
  'Divisiones hiliares',
  'Segmentarias',
  'Interlobares',
  'Arcuatas',
  'Interlobulillares',
  'Red cortical fina',
];
const levelsV = [
  'Vena renal',
  'Tributarias hiliares',
  'Venas interlobares',
  'Venas arcuatas',
  'Venas interlobulillares',
  'Red venosa cortical',
  'Venas estrelladas',
];
const labelOf = (id) =>
  ({
    10: 'Superficie renal',
    11: 'Corteza',
    12: 'Pirámide medular',
    13: 'Columnas de Bertin',
    14: 'Seno renal',
    15: 'Parénquima',
    16: S.mode === 'papilla' ? 'Polo papilar estimado' : 'Interfaz medular',
    40: 'Colector',
    43: 'Cálices superiores',
    44: 'Cálices',
    45: 'Pelvis renal',
    46: 'Cálices inferiores',
    47: 'Uréter proximal',
    48: 'Unión ureteropélvica',
    51: 'Rama arterial',
    52: 'Rama venosa',
    53: 'T' + (TRACKS[S.track - 1]?.id ?? '') + ' · En estudio',
    54: 'Trayecto en estudio',
  })[id] || (id < 30 ? levelsA[id - 20] : levelsV[id - 30]);
const markColor = (id) =>
  id === 53
    ? '#e5c6ff'
    : id === 51 || (id >= 20 && id < 30)
      ? '#ff9192'
      : id === 52 || (id >= 30 && id < 40)
        ? '#89bfff'
        : id >= 40
          ? '#ffdb90'
          : '#a0f4dd';
function identify(x, y) {
  const r = canvas.getBoundingClientRect();
  if (!pick || moving) return;
  const gx = clip(Math.floor(((x - r.x) / r.width) * pick.w), 0, pick.w - 1);
  const gy = clip(pick.h - 1 - Math.floor(((y - r.y) / r.height) * pick.h), 0, pick.h - 1);
  let index = 4 * (gy * pick.w + gx);
  // Facilitar el toque de ramas finas solo en el fondo vacío.
  if (
    S.focus &&
    (!pick.pixels[index] ||
      (hierarchy() &&
        routeId() &&
        pick.pixels[index] % 64 !== routeId() &&
        !(pick.pixels[index] % 64 >= 20 && pick.pixels[index] % 64 < 37)))
  ) {
    const margin = Math.ceil(((mobile() ? 8 : 4) * pick.w) / r.width);
    let best = margin * margin;
    for (let v = Math.max(gy - margin, 0); v <= Math.min(gy + margin, pick.h - 1); v++)
      for (let u = Math.max(gx - margin, 0); u <= Math.min(gx + margin, pick.w - 1); u++) {
        const j = 4 * (v * pick.w + u),
          id = pick.pixels[j] % 64,
          d = (gx - u) ** 2 + (gy - v) ** 2;
        if (
          d < best &&
          id >= 20 &&
          id <= 36 &&
          (S.level === -1 || id === routeId() || (S.focus === 'both' && id % 10 === S.level))
        ) {
          index = j;
          best = d;
        }
      }
  }
  const packedId = pick.pixels[index];
  const id = packedId % 64;
  $('#inspect').hidden = true;
  if ((id >= 20 && id <= 26) || (id >= 30 && id <= 36))
    return inspectVessel(
      id,
      Math.floor(packedId / 64),
      packedId < 64 || packedId >= 192 ? nearestBranch(id, index) : 0,
    );
  if (id === 53 || id === 54) return toast('Trayecto candidato · Identidad sin confirmar');
  if (labelOf(id))
    toast(
      labelOf(id) +
        ' · ' +
        (did()
          ? 'Esquema'
          : packedId >= 128
            ? 'Extensión ilustrativa'
            : packedId >= 64
              ? 'Unión inferida'
              : id === 11
                ? 'Máscara cortical ajustada'
                : id === 10
                  ? 'Superficie ajustada'
                  : 'Interpretación anatómica'),
    );
}
function proj(p, m) {
  let q = m.rotation;
  return [
    (m.w / 2) * (1 + m.pan[0]) + m.ratio * (p[0] * q[0] + p[1] * q[3] + p[2] * q[6]),
    (m.h / 2) * (1 - m.pan[1]) - m.ratio * (p[0] * q[1] + p[1] * q[4] + p[2] * q[7]),
  ];
}
function hud(m, n) {
  const W = m.w,
    H = m.h,
    svg = $('#marks');
  const span = m.ratio <= 120 ? 10 : m.ratio <= 240 ? 5 : 1;
  $('#bar').style.width = span * 0.1 * m.ratio + 'px';
  $('#scaleBox').lastChild.nodeValue = span + ' mm';
  $('#orient small').textContent =
    Math.abs(Math.sin(S.yaw)) > 0.6
      ? 'Oblicua'
      : Math.cos(S.yaw) > 0
        ? did()
          ? 'Anterior'
          : 'Frontal'
        : did()
          ? 'Posterior'
          : 'Reversa';
  $('#orient svg').innerHTML = ['#fa8483', '#81e3b5', '#7fb7ff']
    .map((c, i) => {
      let a = 30 + 18 * m.rotation[3 * i],
        b = 27 - 18 * m.rotation[3 * i + 1];
      return (
        '<path d="M30 27 L' +
        a +
        ' ' +
        b +
        '" stroke="' +
        c +
        '" stroke-width="1.5"/><text fill="' +
        c +
        '" font-size="9" x="' +
        a +
        '" y="' +
        b +
        '">' +
        'XYZ'[i] +
        '</text>'
      );
    })
    .join('');
  $('#status').textContent = 'WebGL 2   ·   ' + Math.round(S.zoom * 100) + ' %   ·   NG 1.4';
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.innerHTML = '';
  lastLabels = [];
  if (!n || !pick) return;
  if (S.measure) {
    const ends = DATA.d.measures[S.measure - 1],
      a = proj(ends[0], m),
      b = proj(ends[1], m),
      mm = Math.hypot(...ends[0].map((x, i) => x - ends[1][i])) * 10;
    const s = (a[0] + b[0]) / 2,
      t = (a[1] + b[1]) / 2;
    svg.innerHTML =
      '<path stroke="#9efff2" stroke-width="2" stroke-dasharray="5 4" d="M' +
      a.join(' ') +
      'L' +
      b.join(' ') +
      '"/><rect x="' +
      (s - 44) +
      '" y="' +
      (t - 13) +
      '" width="88" height="26" rx="6" fill="#0b2636"/><text x="' +
      s +
      '" y="' +
      (t + 5) +
      '" text-anchor="middle" fill="white">' +
      mm.toFixed(1) +
      ' mm</text>';
    return;
  }
  let local = markerBranch(m) || graphicAxes(m);
  if (S.target && currentTarget()) {
    const point = [2, 0, 1].map((j, i) => DATA[S.ed].origin[i] + DATA[S.ed].step * 0.1 * S.target.voxel[j]);
    point[S.axis] = planeD();
    const [x, y] = proj(point, m);
    local =
      '<g transform="translate(' +
      x +
      ' ' +
      y +
      ')"><circle fill="none" stroke="#071820" stroke-width="4" r="11"/><circle fill="none" stroke="#74fff4" stroke-width="2" r="11"/><path stroke="#83fff4" stroke-width="2" d="M-16 0h9M16 0h-9M0 -16v9M0 16v-9"/><rect fill="#09212c" x="-20" y="-38" width="40" height="18" rx="4"/><text y="-25" text-anchor="middle" font-size="12" fill="#95fff7">' +
      S.target.name +
      '</text></g>';
  }
  if (!S.labels) {
    svg.innerHTML = local;
    return;
  }
  const { pixels: p, w, h } = pick,
    found = new Map(),
    step = Math.max(1, Math.floor(Math.sqrt((w * h) / 250000)));
  for (let y = 2; y < h - 2; y += step)
    for (let x = 2; x < w - 2; x += step) {
      let i = (y * w + x) * 4,
        id = p[i] % 64;
      if (!id) continue;
      const adj =
        +(p[i - 4] % 64 === id) +
        (p[i + 4] % 64 === id) +
        (p[i - 4 * w] % 64 === id) +
        (p[i + 4 * w] % 64 === id);
      if (!found.has(id)) found.set(id, { id, count: 0, x: 0, y: 0, list: [] });
      let d = found.get(id);
      d.count++;
      d.x += x;
      d.y += y;
      if (d.list.length < 1000 || d.count % 103 === 0) d.list.push([x, y, i, adj]);
    }
  for (const d of found.values()) {
    d.x /= d.count;
    d.y /= d.count;
  }
  const priority = S.focus && S.level >= 0 ? (S.focus === 'venous' ? 30 : 20) + S.level : 0;
  let seq = [
    priority,
    ...(S.mode === 'cut' && S.overlays & 12 ? [51, 52, 40, 12] : []),
    53,
    16,
    20,
    30,
    45,
    12,
    11,
    14,
    40,
    47,
    13,
    10,
    48,
    43,
    46,
    44,
    21,
    22,
    23,
    24,
    25,
    26,
    31,
    32,
    33,
    34,
    35,
    36,
    51,
    52,
    15,
  ];
  let tags = seq.filter(
    (x, i) => found.has(x) && i === seq.indexOf(x) && labelOf(x) && found.get(x).count >= 2,
  );
  if (S.mode === 'review') tags = tags.filter((i) => i !== 10 && i !== 12 && i !== 54);
  if (S.focus)
    tags = tags.filter(
      (id) =>
        id === priority ||
        (S.pair && id === priority + S.pair) ||
        (S.method === 'chain' && nextMap().some(([lv]) => id === priority - S.level + lv)) ||
        id === 12 ||
        id === 13 ||
        id === 45 ||
        S.level < 0,
    );
  const compact = W < 550,
    land = sheetWide(),
    immersive = document.body.classList.contains('zen'),
    limited = land && !immersive && (hierarchy() || S.mode === 'dissect' || S.mode === 'cut'),
    usable = limited ? W - Math.min(320, W * 0.44) : W,
    fs = (compact || land ? 10.6 : 12.4) + clip((S.zoom - 1) * 0.64, 0, 1.5),
    top = immersive ? 31 : land ? 51 : mobile() ? 72 : 92,
    bottom =
      H -
      (immersive
        ? 75
        : land
          ? 30
          : mobile()
            ? S.mode === 'cut'
              ? 178
              : hierarchy()
                ? S.trace
                  ? 236
                  : 138
                : S.mode === 'dissect'
                  ? 102
                  : 57
            : S.mode === 'cut'
              ? 191
              : hierarchy()
                ? S.trace
                  ? 247
                  : 159
                : S.mode === 'dissect'
                  ? 160
                  : 86);
  if (bottom <= top) {
    svg.innerHTML = local;
    return;
  }
  if (S.trace) tags = tags.filter((i) => i === priority);
  if (hierarchy() && S.level >= 0 && S.method !== 'chain')
    tags = tags.filter((id) => id === priority || id === 12 || (id === 13 && S.layers.bertin >= 0.15));
  let maxN = Math.max(1, Math.min(land ? 2 : 4, Math.floor((bottom - top) / 46)));
  const leftEdge = Math.max(7, usable * 0.5 - 336),
    rightEdge = usable - leftEdge;
  const assigned = [];
  const sides = [[], []];
  for (let id of tags.slice(0, Math.min(compact ? 3 : land ? 3 : S.mode === 'dissect' ? 5 : 6, maxN * 2))) {
    const d = found.get(id);
    let side = +(d.x > ((w * usable) / W) * 0.5);
    if (compact && sides[side].length >= 2 && d.x > w * 0.31 && d.x < w * 0.69) side = 1 - side;
    if (sides[side].length >= maxN) side = 1 - side;
    if (sides[side].length >= maxN) continue;
    let best = Infinity,
      item;
    const r = branch(),
      mid = r && id === priority ? proj(routePoint(r, 3 * Math.floor(r[3].length / 6)), m) : null;
    for (let q of d.list) {
      const X = (q[0] * W) / w,
        Y = H - (q[1] * H) / h;
      if (X < leftEdge - 6 || X > rightEdge + 6 || Y < top - 12 || Y > bottom + 10) continue;
      let score =
        Math.hypot(q[0] - d.x, 0.54 * (q[1] - d.y)) +
        0.8 * (side ? w - q[0] : q[0]) +
        Math.max(0, 3 - q[3]) * 18 +
        Math.max(0, w * (compact ? 0.245 : 0.18) - (side ? w - q[0] : q[0])) * 3.6;
      const close = assigned.reduce((p, t) => Math.min(p, Math.hypot(t[0] - X, t[1] - Y)), 100);
      score +=
        Math.max(0, 57 - close) * 9 +
        Math.max(0, 38 - Math.min(...assigned.map((z) => Math.abs(z[1] - Y)))) * 7;
      if (compact && Math.min(X, usable - X) < 94) score += Math.max(0, 91 - Math.min(X, usable - X)) * 3;
      if (mid) {
        score =
          Math.hypot(q[0] - (mid[0] * w) / W, q[1] - ((H - mid[1]) * h) / H) + Math.max(0, 3 - q[3]) * 2;
      }
      if (score < best) {
        best = score;
        item = q;
      }
    }
    if (!item) continue;
    const [xx, yy, i] = item;
    assigned.push([(xx * W) / w, H - (yy * H) / h]);
    sides[side].push({ id, x: ((xx + 0.5) * W) / w, y: H - ((yy + 0.5) * H) / h, i });
  }
  let paths = '',
    boxes = '';
  sides.forEach((arr, side) => {
    arr.sort((a, b) => a.y - b.y);
    let last = top - 40;
    arr.forEach(({ id, x, y, i }, j) => {
      let preferred = (side ? W - x : x) < W * 0.25 && compact ? y + (j < 1 ? -36 : 34) : y;
      let cy = clip(preferred, last + 40, Math.max(last + 40, bottom - (arr.length - 1 - j) * 40));
      last = cy;
      let label = labelOf(id),
        lines =
          label.length > (compact ? 13 : 19) && label.includes(' ')
            ? [label.slice(0, label.indexOf(' ')), label.slice(label.indexOf(' ') + 1)]
            : [label];
      let width = Math.min(
          usable * (compact ? 0.282 : 0.275),
          Math.max(...lines.map((l) => l.length)) * fs * 0.535 + 14,
        ),
        height = lines.length * (fs + 2) + 9;
      let x0 = side ? rightEdge - width : leftEdge,
        end = side ? x0 : x0 + width,
        ex = end + (side ? -10 : 10),
        c = markColor(id);
      if ((side ? end - x : x - end) < 13 && Math.abs(cy - y) < height * 0.6) {
        const up = y - 34,
          down = y + 34;
        if (up > top && (!j || arr[j - 1].y < up - 37)) cy = up;
        else if (down < bottom && (!arr[j + 1] || arr[j + 1].y > down + 37)) cy = down;
        else if (id !== priority) return;
        last = cy;
      }
      let path = 'M' + end + ' ' + cy + 'H' + ex + 'L' + x + ' ' + y;
      paths +=
        '<path d="' +
        path +
        '" stroke="#061623" fill="none" stroke-width="2.3"/><path d="' +
        path +
        '" stroke="' +
        c +
        '" fill="none" stroke-width="1"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="3.1" fill="#071b26" stroke="' +
        c +
        '"/><circle cx="' +
        x +
        '" cy="' +
        y +
        '" r="1" fill="' +
        c +
        '"/>';
      boxes +=
        '<rect x="' +
        x0 +
        '" y="' +
        (cy - height / 2) +
        '" width="' +
        width +
        '" height="' +
        height +
        '" rx="5" fill="#0b2234" stroke="#315266" fill-opacity=".95"/>';
      lines.forEach(
        (t, l) =>
          (boxes +=
            '<text fill="#edf8ff" font-size="' +
            fs +
            '" text-anchor="middle" x="' +
            (x0 + width / 2) +
            '" y="' +
            (cy + fs * 0.35 + (l - (lines.length - 1) / 2) * (fs + 2)) +
            '" ' +
            (t.length * fs * 0.525 > width - 8
              ? 'textLength="' + (width - 8) + '" lengthAdjust="spacingAndGlyphs"'
              : '') +
            '>' +
            t +
            '</text>'),
      );
      lastLabels.push({ id, label, x, y, match: p[i] % 64 === id });
    });
  });
  svg.innerHTML = local + paths + boxes;
}
