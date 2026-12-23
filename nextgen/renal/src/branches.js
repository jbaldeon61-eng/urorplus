// El número de fila pertenece al catálogo íntegro. Filtrar la lista nunca cambia el ID.
const nearLevels16={"a":{"23":[true,true,true,true,false,true,false,true,false,true,true,true,true,true],"24":[true,true,true,true,true,true,false,true,false,true,true,true,true,true],"25":[true,true,true,true,true,true,false,true,false,true,true,true,true,true],"32":[true,true,true,true,true,true,true,true,true,true,true,true,true,true],"33":[true,true,true,true,true,true,false,true,false,true,true,true,true,true],"34":[true,true,true,true,true,true,false,true,false,true,true,true,true,true]},"d":{"23":[true,true,true,true,true,true,true,true,true,true],"24":[true,true,true,true,true,true,true,true,true,true],"25":[true,true,true,true,true,true,true,true,true,true],"32":[true,true,true,true,true,true,true,true,true,true],"33":[true,true,true,true,true,true,true,true,true,true],"34":[true,true,true,true,true,true,true,true,true,true]}};
function regionNote16(count){
  if(!S.region)return '';
  const i=S.region,covered=nearLevels16[S.ed]?.[routeId()]?.[i-1];
  const caveat=!did()&&[5,7,9].includes(i)?' Base y papila inciertas.':'';
  const why=count ? '' : !S.additions&&branchList().some(t=>t[4]===i&&t[5]===2)
    ?' Hay trayectos interpretativos ocultos por el filtro de origen.'
    :covered===true?' Hay superficie de este nivel en la vecindad, sin eje individual asignado a esta región.'
    :covered===false?' Sin superficie cercana en la malla de referencia de este nivel. El atlas no permite concluir que falten vasos en el órgano.':'';
  return '<p class="note" data-region16>Proximidad estimada a P'+i+'. La vecindad no define un territorio.'+caveat+why+'</p>';
}
const routeId = () =>
  S.focus && S.focus !== 'both' && S.level >= 0 ? (S.focus === 'venous' ? 30 : 20) + S.level : 0;
const catalogue = (id) => (did() ? DROUTES : ROUTES)[id] || [];
const branchList = () => catalogue(routeId());
const branch = () => (S.trace ? branchList()[S.trace - 1] : null);
const routePoint = (r, i) => [r[3][i] / 1000, r[3][i + 1] / 1000, r[3][i + 2] / 1000];
const mm = (r) => r[2].toFixed(2).replace('.', ',') + ' mm';
function eligibleRoutes() {
  return branchList()
    .map((b, i) => i + 1)
    .filter((i) => {
      const r = branchList()[i - 1];
      return (!S.region || r[4] === S.region) && (S.additions || r[5] !== 2);
    });
}
function goAxis(code) {
  const lib = did() ? DROUTES : ROUTES;
  for (const [id, list] of Object.entries(lib)) {
    const i = list.findIndex((t) => t[0] === code);
    if (i < 0) continue;
    const focus = id >= 30 ? 'venous' : 'arterial';
    if (S.focus !== focus) preset(focus === 'venous' ? 'vf' : 'af');
    S.level = id % 10;
    S.additions = true;
    S.region = 0;
    selectBranch(i + 1);
    return true;
  }
  return false;
}
const routeSource = (r) => r[5]===4?'Eje identificado en NG 1.5':
  r[5] === 2
    ? did()
      ? 'Rama didáctica'
      : 'Rama interpretativa'
    : r[5] === 3
      ? 'Eje identificado en NG 1.4'
      : r[5] === 1
        ? 'Eje de la malla previa'
        : 'Trayecto de NG 1.2';
function branchMenu() {
  const list = branchList(),
    active = branch(),
    keys = eligibleRoutes();
  if (!routeId()) return '';
  const zoneOpts = Array.from({ length: did() ? 10 : 14 }, (_, j) => [j + 1, 'P' + (j + 1) + ' · Vecindad']);
  const intermediate = S.level >= (S.focus === 'arterial' ? 3 : 2);
  let area = intermediate ? select('area', [[0, 'Todas las regiones'], ...zoneOpts], S.region) : '';
  const options = keys.map((i) => [i, list[i - 1][0] + ' · ' + mm(list[i - 1])]);
  const fresh = options.filter(([i]) => list[i - 1][5] === 2);
  const original = options.filter(([i]) => list[i - 1][5] !== 2);
  let detail = '';
  if (active) {
    const rel = active[6],
      go = (id, text) => `<button class="hop" data-hop="${id}">${text} · ${id}</button>`;
    detail = `<p class="note">${routeSource(active)}${active[4] ? ' · P' + active[4] + ' estimada' : ''}<br>${mm(active)} de eje modelado</p>`;
    detail =
      '<div class="record"><b>' +
      levels()[S.level] +
      ' · ' +
      (S.level + 1) +
      '</b><small>' +
      active[0] +
      ' · ' +
      (did() ? 'Ilustrativo' : 'Interpretación') +
      '</small>' +
      detail +
      '<small>Radio de referencia ' +
      (active[1] / 100).toFixed(2).replace('.', ',') +
      ' mm</small><p class="note">' +
      (rel
        ? 'Inserción registrada en ' +
          (levels()[rel[0]] || 'la malla') +
          '. ' +
          (rel[2].length ? rel[2].length + ' enlaces distales.' : 'Sin distal identificado.')
        : 'Sin enlaces individuales confirmados.') +
      '</p></div>';
    if (active[7]) detail += '<p class="note">' + active[7] + ' · Revisar</p>';
    if (rel) {
      detail += rel[1]
        ? go(rel[1], 'Proximal')
        : `<button class="hop" data-prox="${rel[0]}">Ver nivel proximal · ${levels()[rel[0]]}</button>`;
      detail += rel[2].map((id) => go(id, 'Distal')).join('');
    }
    if (active[8]?.length)
      detail +=
        '<p class="note">Vecinos de otro nivel. La distancia entre ejes no demuestra una unión.</p>' +
        active[8]
          .map(([k, z, d]) => go(z, 'Vecino ' + k + ' · ' + String(d).replace('.', ',') + ' mm'))
          .join('');
    detail += '<button class="cta" data-entire>Volver al nivel</button>';
  }
  if (!area && !list.length) return '';
  return `<div class="traceMenu"><div class="row"><b>Recorridos del modelo</b><small>${keys.length}</small></div>
 ${area}${regionNote16(keys.length)}
 ${
   keys.length
     ? `<div class="row"><button data-skip="-1" aria-label="Recorrido anterior">‹</button>
 ${select('trace', [[0, 'Vista general'], ...fresh, ...original], S.trace)}
 <button data-skip="1" aria-label="Recorrido siguiente">›</button></div>`
     : '<p class="note">Sin ejes individuales validados en esta selección.</p>'
 }
 ${detail}</div>`;
}

// Desproyección ortográfica a partir del mismo fragmento que ganó la prueba de identificación.
function pointUnderCursor(i) {
  const { pixels: p, w, h } = pick;
  const { rotation: q, scale, pan } = transform();
  const u = (((((i / 4) % w) + 0.5) / w) * 2 - 1 - pan[0]) / scale[0];
  const v = (((Math.floor(i / 4 / w) + 0.5) / h) * 2 - 1 - pan[1]) / scale[1];
  const t = (1 - (2 * (p[i + 1] * 256 + p[i + 2])) / 65535) * 8;
  return [0, 3, 6].map((j) => (u * q[j] + v * q[j + 1] + t * q[j + 2]) * 1000);
}
function nearestBranch(id, i) {
  const list = catalogue(id);
  if (!list.length) return 0;
  const added = pick.pixels[i] >= 192;
  const [x, y, z] = pointUnderCursor(i);
  let found = 0;
  for (let j = 0; j < list.length; j++) {
    if ((list[j][5] === 2) !== added) continue;
    const [, rad, , p] = list[j];
    const lim = (rad + 14) ** 2;
    for (let k = 3; k < p.length; k += 3) {
      const u = p[k] - p[k - 3],
        v = p[k + 1] - p[k - 2],
        w = p[k + 2] - p[k - 1],
        a = x - p[k - 3],
        b = y - p[k - 2],
        c = z - p[k - 1];
      const s = clip((a * u + b * v + c * w) / (u * u + v * v + w * w || 1));
      if ((a - u * s) ** 2 + (b - v * s) ** 2 + (c - w * s) ** 2 <= lim) {
        if (found) return 0; // Varios ejes compatibles en una unión. Conservar solamente el nivel.
        found = j + 1;
        break;
      }
    }
  }
  return found;
}
function focusBranch(n) {
  clearChoice();
  if (n && hierarchy()) {
    S.method = 'inspect';
    S.ghost = 0;
    for (let k of ['cortex', 'bertin', 'medulla', 'collector'])
      if (S.layers[k]) S.layers[k] = Math.min(0.085, S.layers[k]);
  }
  S.trace = n;
  if (!branch()) {
    S.trace = 0;
    if (hierarchy() && S.method === 'inspect') Object.assign(S.layers, S.references);
    home();
    return;
  }
  const r = branch();
  S.automatic = false;
  moving = false;
  S.x = S.y = 0;
  S.zoom = clip((did() ? 76 : 55) / (r[2] + 5), 1.65, mobile() ? 4.3 : 6.1);
  S.layers[S.focus] = 1;
  S.limit = 9;
  S.pair = 0;
  // transform() mantiene el punto central como pivote también durante el giro.
}
function selectBranch(n) {
  focusBranch(n);
  ui();
  closePanel();
  requestScene();
}
function markerBranch(m) {
  const r = branch();
  if (!r || !S.layers[S.focus]) return '';
  const points = [];
  for (let i = 0; i < r[3].length; i += 3)
    points.push(
      proj(routePoint(r, i), m)
        .map((x) => x.toFixed(2))
        .join(','),
    );
  const color = '#fff3b7';
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="${points.join(' ')}" stroke="#081a2a" opacity=".77" stroke-width="5"/><polyline points="${points.join(' ')}" stroke="${color}" stroke-width="2.25"/>${[points[0], points[points.length - 1]].map((p) => `<circle transform="translate(${p})" r="4" stroke="#102233" stroke-width="1.8" fill="${color}"/>`).join('')}</g>`;
}
