// NG 1.4. Las modalidades son filtros de dibujo. El nivel anatómico se conserva en cada cara.
const hierarchy = () => S.focus === 'venous' || S.focus === 'arterial';
const methods = [
  ['solo', 'Aislar', 'Aislamiento puro', 'eye'],
  ['context', 'Contexto', 'Contexto anatómico', 'layers'],
  ['chain', 'Continuidad', 'Continuidad vascular', 'tree'],
  ['inspect', 'Inspección', 'Inspección individual y regional', 'focus'],
];
const stages = [
  [
    'Superficie y cápsula',
    { outer: 1 },
    'En Capas puedes activar la cápsula ilustrativa y regular su transparencia.',
  ],
  [
    'Corteza',
    { cortex: 1, medulla: 0.33 },
    'La corteza rodea a la médula y se prolonga entre las pirámides. Regula la opacidad cortical para observar la transición.',
  ],
  [
    'Médula y columnas',
    { outer: 0.57, medulla: 1, bertin: 0.48 },
    'Las columnas de Bertin se continúan con la corteza. El reborde marca la apertura de la disección.',
  ],
  [
    'Pirámides y papilas',
    { outer: 0.87, medulla: 1, collector: 0.69 },
    'El marfil señala polos próximos al colector. El contacto entre máscaras solo orienta la identificación.',
  ],
  [
    'Sistema colector',
    { outer: 0.18, medulla: 0.19, collector: 1 },
    'Sigue los cálices hacia la pelvis y la unión ureteropélvica. El sistema colector es interpretativo.',
  ],
  [
    'Sistema arterial',
    { outer: 0.18, medulla: 0.24, collector: 0.22, arterial: 1 },
    'Explora el trayecto entre pirámides. En Capas puedes ampliar el árbol hasta la red cortical.',
  ],
  [
    'Sistema venoso',
    { outer: 0.18, medulla: 0.24, collector: 0.22, venous: 1 },
    'Explora las confluencias hacia el hilio. El modelo venoso tiene trazados propios.',
  ],
  [
    'Vasos y colector',
    { outer: 1, medulla: 0.73, collector: 1, arterial: 1, venous: 1 },
    'El reborde y su cara interna son una ventana de exposición ilustrativa. La sección plana está en Corte progresivo.',
  ],
];
const rim = () => S.mode === 'dissect' && S.stage !== 0 && S.layers.outer > 0;
const sheetWide = () => matchMedia('(max-height:540px) and (orientation:landscape)').matches;
function setStage(i) {
  if(ready&&!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.animate([{opacity:.69},{opacity:1}],{duration:270});
  S.stage = Math.max(0, Math.min(stages.length - 1, i));
  S.layers = { ...stages[S.stage][1] };
  S.contacts = i === 3;
  S.limit = i >= 5 && i < 7 ? 4 : 3;
  S.focus = '';
  S.region = 0;
  S.trace = 0;
  S.twig = false;
  S.pos = S.windowPos ?? ([50,50,58,50,46,46,46,49][S.stage] + (did()?0:2));
}
function saveReferences() {
  if (!hierarchy() || !['context', 'inspect'].includes(S.method)) return;
  for (const k of ['medulla', 'cortex', 'bertin', 'collector']) S.references[k] = S.layers[k] || 0;
}
function setMethod(k) {
  saveReferences();
  if (S.trace) {
    S.trace = 0;
    home();
  }
  S.method = k;
  S.pair = 0;
  S.guidePath = false;
  S.ghost = 0;
  S.limit = 9;
  S.region = 0;
  S.layers = { [S.focus]: 1 };
  if (k === 'context' || k === 'inspect') Object.assign(S.layers, S.references);
  if (S.level < 0 && k !== 'context') S.level = S.focus === 'arterial' ? 3 : 2;
  if (k === 'chain') S.ghost = 0.05;
}
function shiftTree() {
  const a = S.focus === 'arterial';
  const level = S.level < 0 ? -1 : a ? [0, 1, 1, 2, 3, 4, 5][S.level] : [0, 1, 3, 4, 5, 6, 5][S.level];
  const method = S.method;
  if (S.trace) {
    S.trace = 0;
    home();
  }
  S.mode = a ? 'vf' : 'af';
  S.focus = a ? 'venous' : 'arterial';
  S.level = level;
  setMethod(method);
  ui();
  requestScene();
}
function methodStrip() {
  return (
    '<div class="methodStrip">' +
    methods
      .map(
        ([k, t, alt, ic]) =>
          `<button data-method="${k}" title="${alt}" aria-label="${alt}" aria-pressed="${k === S.method}" ${cls(k === S.method)}>${icon(ic)}<span>${t}</span></button>`,
      )
      .join('') +
    '</div>'
  );
}
function nextMap() {
  if (!hierarchy() || S.method !== 'chain' || S.level < 0) return [];
  const stars = did() && S.focus === 'venous';
  if (stars && S.level === 6) return [[4, 0.5, 'Hacia el hilio']];
  const a = [];
  if (S.level > 0) a.push([S.level - 1, 0.54, 'Proximal']);
  if (S.level + 1 < levels().length && !(stars && S.level === 5))
    a.push([S.level + 1, S.level + 1 === (S.focus === 'arterial' ? 6 : 5) ? 0.105 : 0.24, 'Distal']);
  if (stars && S.level === 4) a.push([6, 0.13, 'Estrelladas']);
  return a;
}
function panelHierarchy() {
  const description = {
    solo: 'Solo se dibuja el nivel seleccionado. Un extremo puede continuar en otro nivel.',
    context: 'Ajusta las referencias por separado. El nivel activo queda en primer plano.',
    chain:
      'El brillo principal identifica la selección. Los niveles vecinos son una referencia visual, sin inferir uniones.',
    inspect:
      'Toca una rama o elige un eje. La región indica la vecindad más próxima, sin demostrar perfusión.',
  }[S.method];
  const list = nextMap()
    .map(
      ([l, op, title]) =>
        `<button class="stepLegend" data-level="${l}"><i style="opacity:${Math.max(0.32, op)}"></i>${title} · ${levels()[l]}</button>`,
    )
    .join('');
  return (
    methodStrip() +
    `<button data-axisnames15 class="cta" aria-pressed="${ID.individual&&S.labels}">${icon('tag15')} ${ID.individual&&S.labels?'Ocultar':'Mostrar'} nombres de vasos</button>` +
    '<p class="note">' +
    description +
    '</p>' +
    list +
    (S.method === 'inspect' ? branchMenu() : '') +
    tierMenu() +
    (S.method === 'context' || S.method === 'inspect'
      ? '<button class="cta" data-refs>Transparencias de referencia</button>'
      : '') +
    check('boost', 'Realzar selección') +
    (branchList().length
      ? check('mapLines', 'Guías de ejes visibles') +
        '<p class="note">Trazos gráficos finos sobre recorridos identificados. El grosor de la línea es ilustrativo.</p>'
      : '') +
    (!did() && S.level >= (S.focus === 'arterial' ? 3 : 2) && S.level <= (S.focus === 'arterial' ? 5 : 4)
      ? check('readAxis', 'Destacar zonas con eje') +
        '<p class="note">El brillo distingue la superficie próxima a ejes registrados. No modifica el calibre. Desactívalo para leer toda la superficie por igual.</p>'
      : '') +
    (S.method !== 'inspect'
      ? '<button class="cta" data-method="inspect">Explorar por región o ID</button>'
      : '')
  );
}
function dissectionPanel() {
  return (
    '<div class="deck">' +
    cat('Disección por capas') +
    stages.map(([t], i) => btn('stage', i, '<b>' + (i + 1) + '</b>' + t, S.stage === i)).join('') +
    '</div><p class="note">' +
    stages[S.stage][2] +
    '</p>' +
    (rim()
      ? '<div class="row">Apertura de la ventana <output id="windowValue">' +
        Math.round(100 - S.pos) +
        ' %</output></div><input id="windowPos" aria-label="Ventana de disección" type="range" min="24" max="78" step="0.25" value="' +
        (100 - S.pos) +
        '">'
      : '') +
    '<button class="cta" data-reset>Restaurar disección</button>' +
    cat('Combinación libre')
  );
}
function simpleMap() {
  const t = branch();
  if (!t) return '';
  const rel = t[6];
  return (
    `<div class="miniAxis"><button data-skip="-1" aria-label="Eje anterior">‹</button><button data-filecard><b>${t[0]}</b> · ${t[4] ? 'P' + t[4] + ' · ' : ''}${mm(t)} ${t[7] ? ' · Revisar' : ''}</button><button data-skip="1" aria-label="Eje siguiente">›</button><button data-entire aria-label="Volver al nivel">×</button></div>` +
    `<div class="hops">${rel?.[1] ? btn('hop', rel[1], 'Proximal') : rel && rel[0] != null ? btn('prox', rel[0], 'Nivel de inserción') : ''}${rel?.[2]?.length ? btn('hop', rel[2][0], 'Distal' + (rel[2].length > 1 ? ' · 1/' + rel[2].length : '')) : ''}${btn('filecard', '1', 'Ficha')}</div>`
  );
}
function drawExplore() {
  const drill = hierarchy(),
    cut = S.mode === 'cut',
    dis = S.mode === 'dissect',
    t = branch();
  for (let [k, v] of Object.entries({
    treeView: drill,
    cutView: cut,
    dissection: dis,
    following: !!t,
    ven: S.focus === 'venous',
  }))
    document.body.classList.toggle(k, v);
  const st = $('#stageDock'),
    bar = $('#readDock'),
    card = $('#axisCard');
  st.hidden = !dis;
  bar.hidden = !drill;
  card.hidden = !t;
  if (dis) {
    st.innerHTML = `<button data-stepstage="-1" aria-label="Capa anterior" ${S.stage === 0 ? 'disabled' : ''}>‹</button><button data-open="layers"><span>${S.stage + 1} / 8</span>${stages[S.stage][0]}</button><button data-stepstage="1" aria-label="Capa siguiente" ${S.stage === 7 ? 'disabled' : ''}>›</button><button data-reset aria-label="Restaurar disección">${icon('rotate')}</button><div class="sequence">${stages.map((x, i) => '<i class="' + (i <= S.stage ? 'at' : '') + '"></i>').join('')}</div>`;
  }
  if (drill) {
    const v = S.focus === 'venous';
    const label = levels()[S.level] || 'Todos los niveles';
    bar.innerHTML =
      `<div class="jump"><button data-switchtree aria-label="Cambiar de sistema" title="Cambiar arteria o vena">${atlasIcon(v ? 'vf' : 'af')}<b>${v ? 'V' : 'A'}</b></button><button data-levelstep="-1" aria-label="Nivel anterior">‹</button><button data-open="layers" class="lvName">${label}</button><button data-levelstep="1" aria-label="Nivel siguiente">›</button><button data-axisnames15 title="Nombres individuales" aria-label="Nombres individuales" aria-pressed="${ID.individual&&S.labels}">${icon('tag15')}</button><button data-fast aria-label="${S.method === 'inspect' ? 'Buscar un eje' : 'Ajustar referencias'}">${icon(S.method === 'inspect' ? 'focus' : 'sliders')}</button></div>` +
      methodStrip();
    card.innerHTML = simpleMap();
  }
  if (cut) $('#see2D').classList.toggle('on', S.show2D && !mobile());
  const op = $('#windowPos');
  if (op) op.style.setProperty('--pc', ((+op.value - 24) / 54) * 100 + '%');
  document.querySelectorAll('.phead').forEach((h) => {
    if (!h.querySelector('.pull')) {
      const b = document.createElement('button');
      b.className = 'pull';
      b.dataset.pull = '';
      b.setAttribute('aria-label', 'Cambiar altura del panel');
      h.prepend(b);
    }
  });
}
function showSection(k) {
  if (mobile()) openPanel('layers');
  const a = $(k);
  if (!a) return;
  if (mobile()) sheet(1);
  $('#layers').scrollTop +=
    a.getBoundingClientRect().top -
    $('#layers').getBoundingClientRect().top -
    $('#layers .phead').offsetHeight -
    6;
}
function sheet(i) {
  if (!current) return;
  const s = $('#' + current);
  s.dataset.size = String(clip(i, 0, 2));
}
function enterCompact() {
  closePanel();
  document.body.classList.add('zen');
  $('#back').hidden = false;
  $('#inspect').hidden = true;
  draw();
}
function leaveCompact() {
  document.body.classList.remove('zen');
  $('#back').hidden = true;
  draw();
}
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) leaveCompact();
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || measuring) return;
  const d = b.dataset;
  if ('pull' in d) {
    sheet((+$('#' + current).dataset.size + 1) % 3);
    return;
  }
  if ('switchtree' in d) return shiftTree();
  if ('stage' in d || 'stepstage' in d) {
    setStage('stage' in d ? +d.stage : S.stage + +d.stepstage);
    closePanel();
    ui();
    requestScene();
    return;
  }
  if ('filecard' in d) return showSection('.traceMenu');
  if ('refs' in d) return showSection('#controls');
  if ('fast' in d) {
    if (S.method === 'inspect') return showSection('.traceMenu');
    if (S.method !== 'context') {
      setMethod('context');
      ui();
      requestScene();
    }
    return showSection('#controls');
  }
  if ('method' in d) {
    const repeat = d.method === S.method;
    if (!repeat) {
      setMethod(d.method);
      ui();
      requestScene();
    }
    if (d.method === 'inspect' && (!branch() || repeat)) showSection('.traceMenu');
    else if (repeat && d.method === 'context') showSection('#controls');
    else closePanel();
  }
});
let grip = null;
document.addEventListener('pointerdown', (e) => {
  const head = e.target.closest('aside.open .phead');
  if (!head || !mobile() || !current || e.target.closest('button:not(.pull)')) return;
  grip = { y: e.clientY, start: +$('#' + current).dataset.size, k: current, id: e.pointerId };
  if (e.target.closest('.pull')) e.target.setPointerCapture(e.pointerId);
});
document.addEventListener('pointerup', (e) => {
  if (!grip || grip.id !== e.pointerId) return;
  const diff = grip.y - e.clientY,
    g = grip;
  grip = null;
  if (g.k !== current || Math.abs(diff) < 23) return;
  const target = g.start + (diff > 0 ? 1 : -1);
  if (target < 0 || diff < -220) closePanel();
  else sheet(target);
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('.pull')) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    { capture: true, once: true },
  );
});
document.addEventListener('pointercancel', () => (grip = null));

// Guía bidimensional sobre fragmentos con el código y la profundidad del nivel.
function graphicAxes(m) {
  if (
    !S.mapLines ||
    !pick ||
    !hierarchy() ||
    S.trace ||
    S.provenance ||
    S.level < 0 ||
    S.level >= (S.focus === 'venous' ? 5 : 6)
  )
    return '';
  const { pixels: p, w, h } = pick,
    active = routeId(),
    q = m.rotation;
  let ink = '';
  for (const t of branchList()) {
    if ((t[5] === 2 && !S.additions) || t[7] || (S.region && t[4] !== S.region)) continue;
    let prev = false;
    for (let i = 0; i < t[3].length; i += 3) {
      const v = routePoint(t, i),
        [x, y] = proj(v, m),
        a = Math.floor((x * w) / m.w),
        b = Math.floor(h - (y * h) / m.h),
        j = (b * w + a) * 4;
      const code = p[j];
      const d = (1 - (2 * (p[j + 1] * 256 + p[j + 2])) / 65535) * 8;
      const z = v[0] * q[2] + v[1] * q[5] + v[2] * q[8];
      if (
        a < 0 ||
        b < 0 ||
        a >= w ||
        b >= h ||
        code % 64 !== active ||
        code >= 192 !== (t[5] === 2) ||
        Math.abs(z - d) > t[1] / 1000 + 0.046
      ) {
        prev = false;
        continue;
      }
      ink += (prev ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      prev = true;
    }
  }
  return ink
    ? '<path fill="none" stroke="' +
        (S.focus === 'arterial' ? '#ffccc0' : '#9fe0ff') +
        '" stroke-width="' +
        (mobile() ? '.82' : '1.03') +
        '" opacity=".66" stroke-linecap="round" d="' +
        ink +
        '"/>'
    : '';
}
