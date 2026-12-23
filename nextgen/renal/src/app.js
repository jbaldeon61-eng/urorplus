const icons = {
 search15:'M18 15a8 8 0 1 0-3 3l5 5 3-3z M7 12c-3-6 7-8 7-3 0 3-3 1-3 4q-1 3-4-1M12 11l3 3',
 pin15:'M8 3h8M9 3l-1 7-3 4v1h14v-1l-3-4-1-7M12 15v7',
 tag15:'M7 16c-6-4 0-15 7-12q6 3 1 7h-3q-2 0-2 4t-3 1 M12 13a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0 M15 14l3 4h5',
 info15:'M3 4h18v16H3zM7 8q-4 6 1 7l3-6q-1-3-4-1M14 9h4m-4 4h4',
 
  sliders:
    'M3 6h5m4 0h9M3 18h9m4 0h5M3 12h12m4 0h2M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M19 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  info: 'M12 3a9 9 0 1 0 .01 18A9 9 0 1 0 12 3M12 11v6M12 7.5v.5',
  full: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  home: 'M3 10V5h5m8 0h5v5M3 14v5h5m8 0h5v-5M12 8a4 4 0 1 0 .01 8A4 4 0 0 0 12 8',
  rotate: 'M6 9C-1 11 1 17 12 17s13-6 6-8M6 5v4H2M12 3v18',
  flip: 'M5 9a8 8 0 0 1 13-3l2 3m0-5v5h-5M4 15a8 8 0 0 0 14 3M4 20v-5h5',
  tag: 'M3 3h8l10 10-8 8L3 11ZM8 7v1',
  views: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  layers: 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
  outer: 'M7 17C1 12 5 3 12 3c8 0 11 13 6 17-4 3-8-1-7-4s2-4-2-3c-2 1-1 3-2 4z',
  tree: 'M3 12h5c6 0 4-8 10-8h2M7 12c6 0 5 8 12 8M12 12h9M15 16l4-1M15 6l5 2',
  pyr: 'M12 3 3 18l10 3 8-4zM12 3l1 18M3 18l10-3 8 2',
  cut: 'M5 4h14L6 19zM12 20h7v-9M2 12h20',
  eye: 'M2 12Q12-2 22 12 12 26 2 12M12 9a3 3 0 1 0 .01 6A3 3 0 0 0 12 9',
  hide: 'M3 3l18 18M5 8l-3 4q7 10 15 5m3-2 2-3q-6-8-13-5',
  focus: 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M7 12h10m-5-5v10',
};
const icon = (n) => '<i data-icon="' + n + '"></i>';
function drawIcons() {
  all('[data-icon]:empty').forEach(
    (i) => (i.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + icons[i.dataset.icon] + '"/></svg>'),
  );
}
const anatomy = {
  capsule: ['Cápsula ilustrativa', [0.97,0.77,0.62], 10,56],
  outer: ['Superficie', [0.77, 0.305, 0.24], 0, 10],
  cortex: ['Corteza', [0.8, 0.33, 0.27], 1, 11],
  medulla: ['Pirámides', [0.99, 0.69, 0.53], 2, 12],
  bertin: ['Bertin', [0.91, 0.52, 0.41], 3, 13],
  sinus: ['Seno renal', [0.89, 0.72, 0.49], 7, 14],
  collector: ['Colector', [1, 0.797, 0.44], 4, 40],
  arterial: ['Arterias', [0.99, 0.105, 0.18], 5, 20],
  venous: ['Venas', [0.16, 0.48, 0.98], 6, 30],
  pelvis: ['Pelvis y uréter', [0.98, 0.7, 0.3], 4, 40],
  calyces: ['Cálices', [1, 0.85, 0.59], 4, 40],
  stellate: ['Venas estrelladas', [0.28, 0.58, 1], 8, 36],
  probe: ['Trayectos', [0.781, 0.512, 1.0], 9, 53],
};
const A = { arterial: 1 },
  V = { venous: 1 },
  C = { collector: 1 },
  M = { medulla: 1 };
const views = {
  dissect: ['Disección', 'cut', { outer: 1, ...M, ...C, ...A, ...V }],
  outer: ['Superficie', 'outer', { outer: 1 }],
  cut: ['Corte progresivo', 'cut', { outer: 1 }],
  medulla: ['Pirámides', 'pyr', M],
  arterial: ['Sistema arterial', 'tree', A, '#ff737f'],
  venous: ['Sistema venoso', 'tree', V, '#76b4ff'],
  vascular: ['Arterias y venas', 'layers', { ...A, ...V }],
  collector: ['Sistema colector', 'tree', C, '#f8ca82'],
  mixed: ['Vasos y estructuras', 'layers', { arterial: 0.57, venous: 0.57, medulla: 0.88, collector: 1 }],
  af: ['Jerarquía arterial', 'focus', { ...A, medulla: 0.44 }, '#ff8890'],
  vf: ['Jerarquía venosa', 'focus', { ...V, medulla: 0.44 }, '#88bdff'],
  fine: ['Red cortical', 'focus', { arterial: 0.91, venous: 0.71 }],
  review: ['Trayectos HiP-CT', 'review', { probe: 1, outer: 0.105, medulla: 0.078 }, '#d8baff'],
  cortex: ['Corteza', 'outer', { cortex: 1 }],
  both: ['Corteza y médula', 'layers', { cortex: 0.2, ...M }],
  bertin: ['Columnas de Bertin', 'layers', { bertin: 1 }],
  bertinpyr: ['Bertin y pirámides', 'layers', { bertin: 0.76, ...M }],
  sinus: ['Seno renal', 'outer', { sinus: 0.61, ...C }],
  medcollector: ['Colector y pirámides', 'pyr', { ...C, medulla: 0.63 }],
  hilum: ['Relaciones hiliares', 'layers', { outer: 0.14, ...C, ...A, ...V }],
  core: ['Integración vascular', 'layers', { outer: 0.22, ...A, ...V, collector: 0.75 }],
  net: ['Vasos y colector', 'layers', { ...A, ...V, ...C }],
  aa: ['Arterias, pirámides y colector', 'layers', { arterial: 0.65, ...M, ...C }],
  va: ['Venas, pirámides y colector', 'layers', { venous: 0.65, ...M, ...C }],
  am: ['Arterias y pirámides', 'layers', { arterial: 0.67, ...M }],
  vm: ['Venas y pirámides', 'layers', { venous: 0.67, ...M }],
  ac: ['Arterias y colector', 'layers', { ...A, ...C }],
  vc: ['Venas y colector', 'layers', { ...V, ...C }],
  stars: ['Venas estrelladas', 'tree', { stellate: 1, outer: 0.12 }],
  guide: ['Territorios arteriales', 'focus', { ...A, venous: 0.62 }],
  papilla: ['Papilas y cálices', 'pyr', { medulla: 0.72, collector: 0.48 }],
  capsule: ['Cápsula ilustrativa', 'outer', { capsule:1 }],
  measure: ['Medidas ilustrativas', 'outer', { outer: 1 }],
};
let current = '',
  toaster,
  lastTest = '',
  measuring = false;
const levels = () => (S.focus === 'venous' ? (did() ? levelsV : levelsV.slice(0, 6)) : levelsA);
function home() {
  S.followTrack = false;
  S.x = S.y = 0;
  S.yaw = did() ? 0.21 : -0.22;
  S.pitch = did() ? 0.04 : -0.055;
  S.zoom = 1;
  if (S.mode === 'hilum') {
    S.yaw = did() ? -0.72 : Math.PI + 0.64;
  }
  if (S.mode === 'cut') {
    S.yaw = S.axis === 0 ? -Math.PI / 2 : 0;
    S.pitch = S.axis === 1 ? Math.PI / 2 : 0;
    if (S.angle) {
      if (S.axis !== 1) S.yaw += S.side * 0.345;
      S.pitch += S.axis === 1 ? -0.34 : 0.128;
    }
    if (S.side === -1) {
      if (S.axis === 1) S.pitch = -S.pitch;
      else S.yaw += Math.PI;
    }
  }
  if (S.mode === 'collector') {
    S.zoom = did() ? 1.21 : 1.46;
    S.x = transform().ratio * (did() ? 1.68 : 0.58);
    S.y = -transform().ratio * 0.39;
  }
  if (did() && (S.layers.arterial || S.layers.venous)) S.x = transform().ratio * 0.93;
  if (!did() && mobile() && S.mode !== 'cut' && (S.layers.arterial || S.layers.venous))
    S.x = transform().ratio * 0.14;
}
function preset(k, phase = 7) {
  clearChoice();
  if (!gl) k = 'cut';
  $('#inspect').hidden = true;
  if (!views[k] || (did() && k === 'review') || (!did() && ['stars', 'guide', 'measure'].includes(k)))
    k = 'dissect';
  moving = false;
  last = 0;
  clearTimeout(timer);
  Object.assign(S, {
    mode: k,
    target: null,
    angle: k === 'cut',
    automatic: false,
    layers: { ...views[k][2] },
    focus: k === 'af' ? 'arterial' : k === 'vf' ? 'venous' : k === 'guide' ? 'both' : '',
    level: k === 'vf' ? 3 : k === 'guide' ? -1 : 4,
    track: 1,
    trace: 0,
    additions: true,
    guidePath: true,
    region: 0,
    territory: 0,
    ghost: k === 'review' ? 0.25 : k === 'af' || k === 'vf' ? 0.125 : 0.13,
    pair: 0,
    axis: 2,
    pos: did() ? 50 : 53.74,
    cuts: did() ? [65, 55, 50] : [58, 55, 53.74],
    side: 1,
    style: 0,
    contrast: 1,
    overlays: k === 'cut' ? 3 : 0,
    contacts: k === 'papilla',
    show2D: k === 'cut',
    limit: k === 'dissect' ? (did() ? 4 : 3) : k === 'hilum' ? 4 : 9,
    twig: k === 'fine',
    measure: k === 'measure' ? 1 : 0,
  });
  S.method = 'context';
  S.windowPos = undefined;
  S.readAxis ??= true;
  S.references = { medulla: 0.13, bertin: 0.043, cortex: 0.024, collector: 0.125 };
  if (hierarchy()) {
    S.ghost = 0;
    S.guidePath = false;
    S.layers = { [S.focus]: 1, ...S.references };
  }
  if (k === 'dissect') {
    S.entryStage = phase;
    setStage(phase);
  }
  closePanel();
  $('#layers').scrollTop = 0;
  home();
  ui();
  requestScene();
}
function closePanel() {
  if (!current) return;
  const p = $('#' + current);
  p.classList.remove('open');
  if (p.classList.contains('dialog')) p.hidden = true;
  $('#scrim').hidden = true;
  current = '';
}
function openPanel(k) {
  closePanel();
  let el = $('#' + k);
  el.hidden = false;
  el.scrollTop = 0;
  if (k === 'layers') draw();
  if (!mobile() && !el.classList.contains('dialog')) return;
  el.classList.add('open');
  el.dataset.size = ['reference', 'info'].includes(k) ? '2' : k === 'camera' ? '0' : '1';
  current = k;
  $('#scrim').hidden = false;
}
function toast(t) {
  $('#toast').textContent = t;
  $('#toast').hidden = false;
  clearTimeout(toaster);
  toaster = setTimeout(() => ($('#toast').hidden = true), 2400);
}
function cls(x) {
  return x ? ' class="on"' : '';
}
const btn = (k, v, t, on = false) => '<button data-' + k + '="' + v + '"' + cls(on) + '>' + t + '</button>';
const chips = (k, opts, n) =>
  '<div class="chips">' + opts.map(([v, t]) => btn(k, v, t, v === n)).join('') + '</div>';
const cat = (t) => '<div class="category">' + t + '</div>';
const select = (id, options, v) =>
  '<select aria-label="' +
  id +
  '" id="' +
  id +
  '">' +
  options
    .map(
      ([n, label]) => '<option value="' + n + '" ' + (v == n ? 'selected' : '') + '>' + label + '</option>',
    )
    .join('') +
  '</select>';
const check = (k, t, on = S[k]) =>
  '<label><input type="checkbox" id="' + k + '" ' + (on ? 'checked' : '') + '>' + t + '</label>';
const range = (k, val, title) =>
  '<input type="range" aria-label="' +
  title +
  '" id="' +
  k +
  '" value="' +
  Math.round(val * 100) +
  '" min="0" max="100">';
const cams = [
  ['front', 'Frontal'],
  ['rear', 'Reversa'],
  ['side', 'Lateral'],
  ['hilum', 'Hilio'],
  ['rotate', 'Giro automático'],
  ['flip', 'Girar 180°'],
  ['minus', 'Alejar'],
  ['plus', 'Acercar'],
  ['home', 'Centrar'],
  ['zen', 'Solo modelo'],
];
function ui() {
  indexNames();
  if (S.trace && !S.layers[S.focus]) {
    S.trace = 0;
    home();
  }
  const keys = Object.keys(views).filter(k=>k!=='capsule')
    .filter((k) => k !== 'papilla')
    .filter((k) => (did() ? k !== 'review' : !['stars', 'guide', 'measure'].includes(k)));
  function list(a) {
    return a
      .map(
        (k) =>
          '<button style="--t:' +
          (views[k][3] || '#9ebfd0') +
          '" data-view="' +
          k +
          '"' +
          cls(S.mode === k) +
          '>' +
          atlasIcon(k) +
          views[k][0] +
          '</button>',
      )
      .join('');
  }
  $('h1').textContent = views[S.mode][0];
  all('[data-ed]').forEach((b) => b.classList.toggle('on', b.dataset.ed === S.ed));
  $('#viewList').innerHTML =
    cat('Anatomía') +
    list([...keys.slice(0, 2),'capsule', ...keys.slice(2, 4), 'papilla']) +
    cat('Sistemas') +
    list(keys.slice(4, 9)) +
    cat('Observación') +
    list(keys.slice(9, did() ? 12 : 13)) +
    (!did() ? '<button class="cta" data-reference>' + atlasIcon('mpr') + 'Cortes HiP-CT</button>' : '') +
    '<details ' +
    (keys.indexOf(S.mode) >= (did() ? 12 : 13) ? 'open' : '') +
    '><summary>Más vistas</summary>' +
    list(keys.slice(did() ? 12 : 13)) +
    '</details>';
  $('#note').innerHTML = did()
    ? '<b>Modelo didáctico</b>10 unidades ilustrativas'
    : '<b>Espécimen HiP-CT</b>14 regiones candidatas';
  all('[data-names]').forEach((b) => b.classList.toggle('on', S.labels));
  $('#quality span').textContent = profiles[S.profile];
  $('#cutDock').hidden = S.mode !== 'cut';
  if ($('#sourcePhoto')) $('#sourcePhoto').ontoggle = null;
  $('#inspect').hidden = true;
  const review = S.mode === 'review';
  $('#levelFloat').hidden = !S.focus && !review;
  $('#levelFloat').style.setProperty(
    '--accent',
    review ? '#dbbaff' : S.focus === 'venous' ? '#a1ceff' : '#ffa5a7',
  );
  $('#activeLevel').textContent = S.focus
    ? levels()[S.level] || 'Todos los niveles'
    : review
      ? 'T' + TRACKS[S.track - 1].id + ' · Ver cortes'
      : '';
  if (branch()) $('#activeLevel').textContent = branch()[0] + ' · ' + mm(branch());
  document.body.classList.toggle('dock', S.mode === 'cut' || !!S.focus || review);
  all('#cutDock [data-cutview]').forEach((b) =>
    b.classList.toggle('on', +b.dataset.cutview === S.overlays && S.style === 0),
  );
  all('[data-axis]').forEach((b) => b.classList.toggle('on', +b.dataset.axis === S.axis));
  setPos(S.pos);
  let focus = '';
  if (S.focus)
    focus =
      tierMenu() +
      select(
        'pair',
        [
          [0, 'Solo selección'],
          ...(canPair(1) ? [[1, 'Con el nivel siguiente']] : []),
          ...(canPair(-1) ? [[-1, 'Con el nivel anterior']] : []),
        ],
        S.pair,
      ) +
      cat('Opacidad del contexto') +
      range('ghost', S.ghost, 'Opacidad del contexto') +
      (S.focus !== 'both' &&
      S.level >= (S.focus === 'arterial' ? 3 : 2) &&
      S.level <= (S.focus === 'arterial' ? 5 : 4) &&
      !S.pair &&
      !S.region &&
      !S.trace
        ? check('guidePath', 'Referencia proximal')
        : '') +
      check('boost', 'Realzar selección') +
      '<p class="note">Toca un vaso para ver su origen y aislar el nivel. La referencia proximal se muestra atenuada.</p>';
  if (S.mode === 'guide')
    focus +=
      select(
        'territory',
        [
          [0, 'Todos los territorios'],
          [1, 'Superior'],
          [2, 'Anterosuperior'],
          [3, 'Anteroinferior'],
          [4, 'Inferior'],
          [5, 'Posterior'],
        ],
        S.territory,
      ) +
      '<p class="note">La asignación venosa sigue proximidad. Puede haber comunicación entre territorios.</p>';
  if (S.mode === 'papilla') {
    focus =
      cat('Polos papilares') +
      '<p class="note">El turquesa indica el polo medular próximo al cáliz. ' +
      (did()
        ? 'Representación esquemática.'
        : 'La interfaz es estimada. P1 puede agrupar varias unidades. P5, P7 y P9 quedan sin papila asignada.') +
      '</p>' +
      select(
        'papFocus',
        [
          [0, 'Todas las unidades'],
          ...DATA[S.ed].papilla.map((o, i) => [
            i + 1,
            'P' + (i + 1) + (o.eligible ? ' · Polo estimado' : ' · En revisión'),
          ]),
        ],
        S.region,
      );
    if (S.region && DATA[S.ed].papilla[S.region - 1].contact)
      focus += '<button class="cta" data-loc="contact">Seccionar por la interfaz</button>';
  }
  if (S.measure)
    focus =
      select(
        'measure',
        [
          [1, 'Longitud'],
          [2, 'Ancho'],
          [3, 'Espesor'],
          [4, 'Referencia cortical'],
          [5, 'Referencia del seno'],
        ],
        S.measure,
      ) + '<p class="note">Cotas del modelo educativo.</p>';
  if (!S.focus && ['mixed', 'vascular', 'net', 'core', 'hilum'].includes(S.mode)) {
    focus +=
      cat('Énfasis') +
      chips('emphasis', [
        ['balance', 'Equilibrio'],
        ['arterial', 'Arterias'],
        ['venous', 'Venas'],
        ...(S.mode === 'mixed'
          ? [
              ['medulla', 'Pirámides'],
              ['collector', 'Colector'],
            ]
          : []),
      ]);
  }
  if (S.focus && S.mode !== 'guide')
    focus +=
      cat('Referencias') +
      chips('context', [
        ['solo', 'Aislar'],
        ['medulla', 'Pirámides'],
        ['pillars', 'Pirámides + Bertin'],
        ['collector', 'Colector'],
        ['topo', 'Topografía'],
      ]);
  if (S.mode === 'cut') {
    focus =
      cat('Plano de sección') +
      chips(
        'angle',
        [
          [1, 'Oblicuo'],
          [0, 'De frente'],
        ],
        +S.angle,
      ) +
      cat('Mostrar en el corte') +
      chips(
        'cutview',
        [
          [3, 'Tejidos'],
          [15, 'Con vasos'],
          [19, 'Bertin y papilas'],
          [0, 'Parénquima'],
        ],
        S.style === 0 ? S.overlays : -1,
      );
    if (S.target?.track)
      focus += '<button class="cta reviewLink" data-returntrack>Volver a ' + S.target.name + '</button>';
    $('#layers').insertBefore($('#slicePanel'), $('#controls'));
  }
  if (hierarchy()) focus = panelHierarchy();
  if (S.mode === 'dissect') focus = dissectionPanel();
  if (review) focus = reviewPanel();
  if (S.focus && !did()) focus += '<button class="cta reviewLink" data-review>Ver trayectos HiP-CT</button>';
  $('#focus').innerHTML = focus;
  if (review) paintTrack();
  document.body.classList.toggle('sectioning', S.mode === 'cut');
  const layers = Object.keys(anatomy).filter(
    (k) => (k !== 'capsule'||S.mode!=='cut'&&!rim()) && (k !== 'probe' || review) && (S.mode !== 'vf' || k !== 'stellate') && INDEX[fileOf(k) + '0'],
  );
  if (hierarchy()) {
    const orderRef = [S.focus, 'medulla', 'bertin', 'cortex', 'collector'];
    layers.splice(0, layers.length, ...orderRef.filter((k) => layers.includes(k)));
  }
  $('#controls').innerHTML =
    (S.focus ? cat(hierarchy() ? 'Opacidad de las estructuras' : 'Estructuras') : '') +
    layers
      .map((k) => {
        const [name, rgb] = anatomy[k],
          v = S.layers[k] || 0;
        return (
          '<div class="layer ' +
          (v ? '' : 'off') +
          '" style="--tone:rgb(' +
          rgb.map((t) => Math.round(t * 255)) +
          ')"><div class="row">' +
          btn('layer', k, '<i class="dot"></i>' + name) +
          (v ? '<output>' + Math.round(v * 100) + ' %</output>' : '') +
          '<button class="eye" data-layer="' +
          k +
          '" aria-label="Alternar ' +
          name +
          '">' +
          icon(v ? 'eye' : 'hide') +
          '</button></div>' +
          (v ? range('opacity-' + k, v, 'Opacidad de ' + name) : '') +
          '</div>'
        );
      })
      .join('') +
    (S.layers.arterial || S.layers.venous
      ? cat('Reconstrucción') +
        (S.mode !== 'cut' && S.mode !== 'fine' ? check('additions', 'Ramas NG 1.3') : '') +
        (!did() ? check('links', 'Uniones inferidas') : '') +
        (did() && S.focus ? '' : check('twig', 'Extensión cortical ilustrativa')) +
        (S.additions || S.twig || S.links
          ? check('provenance', 'Distinguir reconstrucción') +
            (S.provenance
              ? '<p class="note">Ámbar para ramas de NG 1.3. En anatomía, turquesa para uniones y violeta para extensiones corticales. Las mallas previas conservan su color.</p>'
              : '')
          : '') +
        (S.focus
          ? ''
          : select(
              'limit',
              [
                [9, 'Árbol completo'],
                [1, 'Tronco y ramas hiliares'],
                [2, 'Hasta nivel 3'],
                [3, 'Hasta nivel 4'],
                [4, 'Hasta nivel 5'],
                [5, 'Hasta nivel 6'],
              ],
              S.limit,
            ))
      : '') +
    (S.layers.bertin && !did() ? check('selective', 'Bertin selectivo') : '');
  $('#slicePanel').hidden = !(S.show2D || !gl);
  if (S.show2D || !gl) {
    $('#sliceOptions').innerHTML =
      select(
        'style',
        did()
          ? [
              [0, 'Tejido ilustrado'],
              [3, 'Mapa de color'],
            ]
          : [
              [0, 'Tejido y relieve'],
              [1, 'Señal en grises'],
              [2, 'Señal y color'],
              [3, 'Mapa de color'],
            ],
        S.style,
      ) +
      (!did() ? cat('Contraste') + range('contrast', (S.contrast - 0.5) / 1.5, 'Contraste') : '') +
      ['Seno', 'Colector', 'Arterias', 'Venas', 'Columnas de Bertin']
        .map((t, i) => check('overlay' + i, t, S.overlays & (1 << i)))
        .join('') +
      (!did()
        ? '<details id="sourcePhoto"><summary>Serie de referencia</summary><p class="note">Imagen JP2 independiente. Puede diferir del plano actual.</p><img id="sourceImg" alt="Corte de referencia del espécimen"></details>'
        : '');
    if ($('#sourcePhoto'))
      $('#sourcePhoto').ontoggle = (e) => {
        if (e.target.open) {
          sliceKey = '';
          draw();
        }
      };
    sliceKey = '';
  }
  let region =
    cat('Unidad medular') +
    select(
      'region',
      [
        [0, 'Todas las regiones'],
        ...Array.from({ length: did() ? 10 : 14 }, (_, i) => [i + 1, 'P' + (i + 1)]),
      ],
      S.region,
    ) +
    check('contacts', 'Marcar interfaz con colector');
  if (S.region) {
    const u = { ...UNITS[S.region - 1], contacto: DATA[S.ed].papilla[S.region - 1].contact };
    region += chips('loc', [
      ['center', 'Centro'],
      ...(u.contacto ? [['contact', 'Interfaz']] : []),
      ...(did() || u.base ? [['base', 'Base']] : []),
    ]);
    if (!did())
      region +=
        '<p class="note">' +
        (u.contacto ? u.contacto + ' vóxeles de interfaz.' : 'Sin contacto directo.') +
        (u.base ? '' : ' Base pendiente.') +
        '</p>';
  }
  if (!did()) region += '<button class="cta" data-reference>Revisar en HiP-CT</button>';
  $('#regionPanel').innerHTML = region + cat('Cámara') + chips('cam', cams.slice(0, 4));
  $('#cameraTools').innerHTML = chips('cam', cams);
  $('#settings').innerHTML =
    cat('Perfil gráfico') +
    select('profile', Object.entries(profiles), S.profile) +
    '<p class="note">Al detener el giro se restaura el detalle del perfil. Máxima calidad requiere más memoria.</p>' +
    cat('Iluminación') +
    select(
      'light',
      [
        [0, 'Tejido · luz suave'],
        [1, 'Relieve · luz lateral'],
        [2, 'Color uniforme'],
      ],
      S.light,
    ) +
    cat('Exposición') +
    range('exposure', (S.exposure - 0.6) / 0.8, 'Exposición') +
    check('texture', 'Microtextura') +
    check('depth', 'Profundidad entre grupos') +
    check('labels', 'Nombres y flechas') +
    cat('Rendimiento') +
    '<button class="cta" id="benchNow">Medir en este dispositivo</button><div id="testOutput" class="note">' +
    (lastTest || 'Prueba local de giro con 48 cuadros medidos.') +
    '</div>';
  all('input[type=range]').forEach((a) => a.style.setProperty('--pc', a.value + '%'));
  drawExplore();
  drawIcons();
}
function setPos(x) {
  S.pos = clip(x, 0, 100);
  $('#cut').value = S.pos;
  $('#cut').style.setProperty('--pc', S.pos + '%');
  $('#pos').textContent = S.pos.toFixed(1).replace('.', ',') + ' %';
  $('#cut').setAttribute('aria-valuetext', 'Plano ' + (planeIndex() + 1) + ' de ' + axisLength());
  $('#planeRead').textContent = (planeAt() * DATA[S.ed].step).toFixed(1).replace('.', ',') + ' mm';
  $('#planeRead').title = 'Distancia al origen del volumen';
  $('#cut').title =
    'Plano ' +
    (planeIndex() + 1) +
    ' de ' +
    axisLength() +
    ' · ' +
    (planeAt() * DATA[S.ed].step).toFixed(2) +
    ' mm desde el origen del volumen';
}
function cam(action) {
  if (action === 'home' && S.trace) {
    S.trace = 0;
    ui();
  }
  if (action === 'rotate') {
    S.automatic = !S.automatic;
    moving = S.automatic;
    last = 0;
  } else {
    S.automatic = false;
    moving = false;
    if (action === 'home') home();
    else if (action === 'zen') {
      const yes = document.body.classList.toggle('zen');
      $('#back').hidden = !yes;
    } else if (action === 'flip') S.yaw += Math.PI;
    else if (action === 'minus' || action === 'plus')
      S.zoom = clip(S.zoom * (action === 'minus' ? 0.82 : 1.22), 0.28, 8);
    else {
      S.yaw = { front: 0, rear: Math.PI, side: Math.PI / 2, hilum: did() ? -0.8 : Math.PI + 0.55 }[action];
      S.pitch = 0;
    }
  }
  closePanel();
  draw();
}
function locationOf(kind) {
  const u = did() ? DATA.d.lobes[S.region - 1] : UNITS[S.region - 1];
  if (!u) return;
  let coords;
  if (did()) {
    let a = kind === 'center' ? u.tip.map((t, i) => (t + u.base[i]) * 0.5) : kind === 'base' ? u.base : u.tip;
    coords = [a[1], a[2], a[0]].map((x, i) => (x - DATA.d.origin[[1, 2, 0][i]]) / 0.04);
  } else
    coords = kind === 'contact' ? DATA.a.contact[S.region - 1].point : kind === 'center' ? u.centro : u[kind];
  if (kind === 'contact') coords = DATA[S.ed].papilla[S.region - 1].point;
  if (!coords) return;
  const reg = S.region;
  const ax = S.mode === 'cut' ? S.axis : 2;
  preset('cut');
  S.angle = false;
  S.axis = ax;
  S.region = reg;
  S.contacts = true;
  S.show2D = true;
  S.target = { voxel: coords, name: 'P' + reg };
  setPos((coords[[2, 0, 1][S.axis]] / (axisLength() - 1)) * 100);
  home();
  ui();
  requestScene();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,[data-close]');
  if (!b || measuring) return;
  const d = b.dataset;
  if ('dismiss' in d) {
    $('#inspect').hidden = true;
    return;
  }
  if ('prox' in d) {
    focusBranch(0);
    S.level = +d.prox;
    setMethod('chain');
    closePanel();
    ui();
    requestScene();
    return;
  }
  if ('hop' in d) return goAxis(d.hop);
  if ('skip' in d) {
    const ids = eligibleRoutes(),
      n = ids.length;
    if (!n) return;
    return selectBranch(ids[(S.trace ? ids.indexOf(S.trace) + +d.skip + n : +d.skip > 0 ? 0 : n - 1) % n]);
  }
  if ('entire' in d) return selectBranch(0);
  if ('isolate' in d) return isolateVessel(+d.isolate, +d.src, +d.follow || 0);
  if ('review' in d) return preset('review');
  if ('trackloc' in d) return locateTrack();
  if ('trackzoom' in d) {
    closePanel();
    return centerTrack();
  }
  if (S.mode === 'review' && 'levelstep' in d) {
    S.layers.probe = 1;
    S.track = ((S.track - 1 + +d.levelstep + TRACKS.length) % TRACKS.length) + 1;
    home();
    ui();
    return requestScene();
  }
  if ('close' in d) return closePanel();
  if ('open' in d) return openPanel(d.open);
  if ('reference' in d) return browse('p', S.region ? S.region - 1 : 0);
  if ('series' in d) return browse(d.series);
  if ('refstep' in d) return browse(ref.kind, (ref.i + +d.refstep + sources().length) % sources().length);
  if ('refaxis' in d) {
    ref.axis = +d.refaxis;
    paintRef();
    return;
  }
  if (b.id === 'locate') return locate();
  if (b.id === 'benchNow') return benchmark();
  if (b.id === 'back') {
    leaveCompact();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    return;
  }
  if (b.id === 'full') {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
      document.documentElement.requestFullscreen().then(enterCompact, enterCompact);
    else cam('zen');
    return;
  }
  if ('ed' in d) {
    S.ed = d.ed;
    const h = hierarchy(),
      level = S.level,
      method = S.method;
    preset(S.mode, S.mode === 'dissect' ? S.stage : 7);
    if (h) {
      S.level = Math.min(level, levels().length - 1);
      setMethod(method);
      ui();
      requestScene();
    }
    return;
  }
  if ('view' in d || 'reset' in d)
    return preset(d.view || S.mode, 'reset' in d && S.mode === 'dissect' ? S.entryStage : 7);
  if ('cam' in d) return cam(d.cam);
  if ('loc' in d) return locationOf(d.loc);
  if ('returntrack' in d) {
    const n = S.track;
    preset('review');
    S.track = n;
    ui();
    requestScene();
    return;
  }
  if ('angle' in d) {
    S.angle = +d.angle;
    home();
    closePanel();
  } else if ('cutview' in d) {
    S.overlays = +d.cutview;
    S.contacts = S.overlays === 19;
    S.style = 0;
    closePanel();
  } else if ('emphasis' in d) {
    let t = d.emphasis;
    S.layers = { ...views[S.mode][2] };
    if (t !== 'balance')
      for (let k of Object.keys(S.layers))
        S.layers[k] =
          t === k ? 1 : k === 'outer' ? 0.1 : k === 'medulla' ? 0.32 : k === 'collector' ? 0.54 : 0.2;
  } else if ('context' in d) {
    let t = d.context;
    S.layers = { [S.focus]: 1 };
    S.ghost = t === 'solo' ? 0 : 0.13;
    if (t === 'pillars') Object.assign(S.layers, { medulla: 0.36, bertin: 0.23 });
    else if (t === 'topo')
      Object.assign(S.layers, {
        collector: 0.61,
        medulla: 0.39,
        [S.focus === 'arterial' ? 'venous' : 'arterial']: 0.16,
      });
    else if (t !== 'solo') S.layers[t] = 0.57;
  } else if ('layer' in d) {
    if (hierarchy() && d.layer !== S.focus && !['context', 'inspect'].includes(S.method)) {
      S.method = 'context';
      S.ghost = 0;
    }
    if (hierarchy() && d.layer === S.focus) {
      S.layers[d.layer] = 1;
    } else S.layers[d.layer] = S.layers[d.layer] ? 0 : hierarchy() ? 0.23 : 1;
    saveReferences();
  } else if ('level' in d || 'levelstep' in d) {
    clearChoice();
    if (S.trace) {
      S.trace = 0;
      home();
    }
    S.level =
      'level' in d
        ? +d.level
        : S.level < 0
          ? +d.levelstep < 0
            ? levels().length - 1
            : 0
          : (S.level + levels().length + +d.levelstep) % levels().length;
    if (S.level < (S.focus === 'arterial' ? 3 : 2)) S.region = 0;
    if (hierarchy() && S.level < 0) setMethod('context');
    if (hierarchy() && mobile()) closePanel();
    S.limit = 9;
    if (S.pair && !canPair(S.pair)) S.pair = 0;
    if (S.focus !== 'both' && !S.layers[S.focus]) S.layers[S.focus] = 1;
  } else if ('names' in d) {namePanel(false);return;}
  else if ('axis' in d) {
    S.cuts[S.axis] = S.pos;
    S.axis = +d.axis;
    if (!S.target) setPos(S.cuts[S.axis]);
    else setPos((S.target.voxel[[2, 0, 1][S.axis]] / (axisLength() - 1)) * 100);
    home();
  } else if ('step' in d) setPos(((planeIndex() + +d.step) * 100) / (axisLength() - 1));
  else if (b.id === 'reverse') {
    S.side *= -1;
    home();
  } else if (b.id === 'see2D') {
    S.show2D = mobile() || !S.show2D;
    ui();
    requestScene();
    if (S.show2D) {
      openPanel('layers');
      requestAnimationFrame(() => {
        showSection('#slicePanel');
        if (sheetWide()) sheet(2);
      });
    }
    return;
  } else return;
  ui();
  requestScene();
});
document.addEventListener('change', (e) => {
  const a = e.target,
    k = a.id;
  if (a.type === 'range') {
    settle();
    if (k.startsWith('opacity-') && hierarchy()) requestScene();
    return;
  }
  if (k === 'area' || k === 'papFocus') {
    if (S.trace) focusBranch(0);
    S.region = +a.value;
    if (hierarchy()) S.method = 'inspect';
    S.layers.medulla = S.focus ? 0.36 : 0.72;
    if (!S.focus) S.layers.collector = S.region ? 0.26 : 0.48;
    if (k === 'papFocus') {
      home();
      S.zoom = S.region ? 1.65 : 1;
    }
    if (mobile() && k === 'area') closePanel();
    ui();
    requestScene();
    return;
  }
  if (k === 'trace') return selectBranch(+a.value);
  if (k === 'refIndex') {
    browse(ref.kind, +a.value);
    return;
  }
  if (k === 'refPoints' || a.dataset.refbit) {
    if (a.dataset.refbit) ref.bits ^= +a.dataset.refbit;
    paintRef();
    return;
  }
  if (k.startsWith('overlay')) S.overlays ^= 1 << Number(k.slice(7));
  else if (k in S) {
    S[k] = a.type === 'checkbox' ? a.checked : k === 'profile' ? a.value : +a.value;
    if (k === 'profile') {
      bias = slow = fast = 0;
    }
    if (['region', 'pair', 'additions'].includes(k) && S.trace) focusBranch(0);
    if (k === 'track') {
      home();
      S.layers.probe = 1;
    }
    if (k === 'region') {
      S.target = null;
      if (S.region && hierarchy()) {
        S.method = 'inspect';
        S.ghost = 0;
        S.layers.medulla = 0.27;
      }
      if (S.region && !cutting()) S.layers.medulla = S.focus ? 0.36 : 1;
    }
    if (k === 'measure') {
      home();
      if (S.measure === 3) S.yaw = Math.PI / 2;
    }
  } else return;
  ui();
  requestScene();
});
document.addEventListener('input', (e) => {
  const a = e.target;
  if (a.type !== 'range') return;
  a.style.setProperty('--pc', a.value + '%');
  let k = a.id,
    v = +a.value / 100;
  if (k === 'windowPos') {
    S.pos = S.windowPos = 100 - +a.value;
    $('#windowValue').textContent = Math.round(+a.value) + ' %';
  } else if (k === 'cut') setPos(v * 100);
  else if (k.startsWith('opacity-')) {
    if (hierarchy() && k.slice(8) === S.focus && v < 0.55) {
      a.value = 55;
      v = 0.55;
      a.style.setProperty('--pc', '55%');
    }
    if (k === 'opacity-outer' && S.mode === 'dissect' && v === 0) {
      v = 0.01;
      a.value = 1;
      a.style.setProperty('--pc', '1%');
    }
    S.layers[k.slice(8)] = v;
    saveReferences();
    a.parentNode.querySelector('output').textContent = a.value + ' %';
  } else if (k === 'exposure') S.exposure = 0.6 + v * 0.8;
  else if (k === 'contrast') S.contrast = 0.5 + v * 1.5;
  else if (k === 'ghost') S.ghost = v;
  motion();
});
const fingers = new Map();
let touched = false,
  tapTime = 0,
  initial;
function points() {
  const a = [...fingers.values()],
    b = a[1] || a[0];
  return {
    x: (a[0][0] + b[0]) / 2,
    y: (a[0][1] + b[1]) / 2,
    d: Math.hypot(a[0][0] - b[0], a[0][1] - b[1]),
  };
}
canvas.addEventListener('pointerdown', (e) => {
  if (measuring || !gl) return;
  S.automatic = false;
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  initial = points();
  touched = fingers.size > 1;
});
canvas.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId) || measuring) return;
  let a = points();
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
  let b = points(),
    dx = b.x - a.x,
    dy = b.y - a.y;
  if (Math.hypot(b.x - initial.x, b.y - initial.y) > (e.pointerType === 'touch' ? 6 : 3)) touched = true;
  if (!touched) return;
  if (fingers.size > 1 || e.shiftKey || e.buttons === 2) {
    S.x += dx;
    S.y += dy;
    if (a.d > 1) {
      const z = clip((S.zoom * b.d) / a.d, 0.28, 8),
        r = canvas.getBoundingClientRect(),
        t = transform();
      S.x += (1 - z / S.zoom) * (a.x - r.left - r.width * 0.5 - S.x);
      S.y += (1 - z / S.zoom) * (a.y - r.top - r.height * 0.5 * (1 - t.pan[1]));
      S.zoom = z;
    }
  } else {
    S.yaw += dx * 0.009;
    S.pitch = clip(S.pitch + dy * 0.009, -Math.PI / 2, Math.PI / 2);
  }
  motion();
});
function release(e) {
  if (!fingers.has(e.pointerId)) return;
  fingers.delete(e.pointerId);
  if (fingers.size) {
    initial = points();
    return;
  }
  if (!touched && e.type === 'pointerup') {
    let now = performance.now();
    if (now - tapTime < 280 && tapTime) {
      if (S.trace) {
        S.trace = 0;
        ui();
      }
      $('#inspect').hidden = true;
      home();
      draw();
      tapTime = 0;
    } else {
      identify(e.clientX, e.clientY);
      tapTime = now;
    }
  }
  settle();
}
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, release);
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (!measuring) {
      S.zoom = clip(S.zoom * Math.exp(-e.deltaY * 0.0013), 0.28, 8);
      motion();
    }
  },
  { passive: false },
);
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('#inspect').hidden) $('#inspect').hidden = true;
    else if (current) closePanel();
    else if (document.body.classList.contains('zen')) cam('zen');
    return;
  }
  if (e.target.matches('input,select') || measuring) return;
  if (e.key.toLowerCase() === 'r') cam('home');
  if (e.key.toLowerCase() === 'n') {
    S.labels = !S.labels;
    ui();
    draw();
  }
  if (e.key.startsWith('Arrow')) {
    S.yaw += e.key === 'ArrowLeft' ? -0.1 : e.key === 'ArrowRight' ? 0.1 : 0;
    S.pitch = clip(S.pitch + (e.key === 'ArrowUp' ? -0.1 : e.key === 'ArrowDown' ? 0.1 : 0), -1.57, 1.57);
    motion();
  }
});
window.addEventListener('resize', () => {
  if (current === 'layers' || current === 'modes') closePanel();
  draw();
});
new ResizeObserver(draw).observe(canvas);
async function benchmark() {
  if (!gl || !ready) {
    $('#testOutput').textContent = 'Espera a que cargue el modelo 3D.';
    return;
  }
  const orig = [S.yaw, S.pitch, S.automatic],
    pixel = new Uint8Array(4),
    times = [];
  closePanel();
  clearTimeout(timer);
  S.automatic = false;
  measuring = true;
  last = 0;
  let before = 0;
  const stop = () => (measuring = false);
  window.addEventListener('resize', stop);
  document.addEventListener('visibilitychange', stop);
  $('#meter').hidden = false;
  try {
    for (let i = 1; i <= 54; i++) {
      if (!measuring || contextLost) throw Error('Se interrumpió la medición.');
      S.yaw = orig[0] + Math.sin(i * 0.07) * 0.882;
      S.pitch = orig[1] + Math.sin(i * 0.08) * 0.126;
      moving = true;
      $('#meter').textContent = 'Midiendo giro · ' + Math.max(0, i - 6) + ' / 48';
      draw();
      await new Promise(requestAnimationFrame);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      let now = performance.now();
      if (i > 6) times.push(now - before);
      before = now;
    }
    const fps = 48000 / times.reduce((a, b) => a + b, 0),
      p95 = times.sort((a, b) => a - b)[45];
    lastTest =
      views[S.mode][0] +
      ' · ' +
      profiles[S.profile] +
      ' · ' +
      fps.toFixed(1) +
      ' FPS · p95 de ' +
      p95.toFixed(1) +
      ' ms · ' +
      canvas.width +
      ' × ' +
      canvas.height +
      ' px.';
  } catch (e) {
    lastTest = e.message;
  } finally {
    window.removeEventListener('resize', stop);
    document.removeEventListener('visibilitychange', stop);
    measuring = false;
    moving = false;
    last = 0;
    [S.yaw, S.pitch, S.automatic] = orig;
    $('#meter').hidden = true;
    draw();
    $('#testOutput').textContent = lastTest;
    openPanel('prefs');
    $('#testOutput').scrollIntoView({ block: 'nearest' });
  }
}
window.atlas = {
  get ready() {
    return ready;
  },
  get state() {
    return { ...S };
  },
  get stats() {
    return { frames, labels: lastLabels, mem };
  },
  preset,
  labels(on) {
    S.labels = on;
    ui();
    draw();
  },
};
try {
  initGL();
  preset(params.get('vista') || 'dissect', params.has('vista') ? 7 : 3);
  if (params.get('eje'))
    getIndex(S.ed)
      .then(() => goAxis(params.get('eje')))
      .catch(fail);
  else if (S.focus && params.has('nivel') && levels()[+params.get('nivel')]) {
    S.level = +params.get('nivel');
    ui();
    requestScene();
  }
  if (!gl) {
    $('#status').textContent = 'Solo cortes 2D · WebGL 2 no disponible';
    toast('WebGL 2 no disponible · Usa el panel de cortes 2D');
    openPanel('layers');
    showSection('#slicePanel');
  }
} catch (e) {
  fail(e);
}
