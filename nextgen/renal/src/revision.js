// Dos catálogos de observación independientes. El orden empieza en el hilio.
const descriptions = {
  arterial: [
    'Tronco proximal hasta la primera división del modelo.',
    'Ramas principales antes de la distribución segmentaria. El límite se estima sobre la malla.',
    'Ramas que distribuyen la sangre por territorios. La asignación es orientativa.',
    'Trayectos por las columnas renales entre las pirámides.',
    'Arcos junto a las bases de las pirámides, en el límite corticomedular.',
    'Ramas corticales radiales que parten de las arcuatas hacia la superficie.',
    'Ramas pequeñas agrupadas por calibre y posición. No se distinguen arteriolas individuales.',
  ],
  venous: [
    'Tronco de salida de la sangre del riñón.',
    'Ramas que confluyen hacia la vena renal. El límite se estima sobre la malla.',
    'Recogen el drenaje de las arcuatas y discurren entre pirámides hacia el seno.',
    'Recogen la sangre cortical junto a las bases de las pirámides.',
    'Venas corticales radiales que drenan hacia las arcuatas.',
    'Red fina de la corteza. Los trayectos se agrupan por tamaño y posición.',
    'Grupo superficial ilustrativo. Recoge sangre subcapsular hacia las venas interlobulillares.',
  ],
};
function canPair(dir) {
  const i = S.level + dir;
  return (
    S.level >= 0 && i >= 0 && i < levels().length && !(S.focus === 'venous' && Math.max(i, S.level) === 6)
  );
}
function tierMenu() {
  const v = S.focus === 'venous',
    t = v ? 'venous' : 'arterial';
  return `<div class="tiers ${v ? 'blue' : 'red'}">
 <div class="row"><b>${v ? 'Drenaje venoso' : S.focus === 'both' ? 'Guía arterial' : 'Árbol arterial'}</b>${btn('level', -1, 'Todos', S.level < 0)}</div>
 <div class="tierList">${levels()
   .map((name, i) => btn('level', i, `<span>${v && i === 6 ? '✧' : i + 1}</span>${name}`, i === S.level))
   .join('')}</div>
 ${hierarchy() ? '' : branchMenu()}
 <div class="tierDetail"><b>${v ? 'Drenaje hacia el hilio' : 'Del hilio a la corteza'}</b>${descriptions[t][S.level] || (v ? 'La numeración va del hilio a la periferia. El retorno venoso discurre en sentido inverso.' : 'Selecciona un nivel para seguir su distribución.')}</div>
 </div>`;
}
function inspectVessel(id, src, near) {
  const box = $('#inspect'),
    v = id >= 30,
    source =
      src === 3
        ? did()
          ? 'Rama didáctica · NG 1.3'
          : 'Reconstrucción interpretativa · NG 1.3'
        : did()
          ? 'Modelo didáctico'
          : src === 1
            ? 'Unión inferida'
            : src === 2
              ? 'Extensión ilustrativa'
              : 'Clasificación estimada sobre la malla';
  $('#toast').hidden = true;
  box.style.setProperty('--accent', markColor(id));
  box.innerHTML = `<div><strong>${labelOf(id)} · ${(id % 10) + 1}</strong><small>${source}</small>${near ? '<small>' + catalogue(id)[near - 1][0] + ' · ' + (catalogue(id)[near - 1][4] ? 'P' + catalogue(id)[near - 1][4] + ' estimada' : 'Sin región') + ' · ' + mm(catalogue(id)[near - 1]) + '</small>' : ''}</div><div class="inspectActions">${near ? `<button data-isolate="${id}" data-src="${src}" data-follow="${near}">Seguir</button>` : ''}<button data-isolate="${id}" data-src="${src}">Aislar nivel</button></div><button data-dismiss aria-label="Cerrar">×</button>`;
  box.hidden = false;
}
function isolateVessel(id, src, near = 0) {
  const { yaw, pitch, x, y, zoom, twig, links } = S,
    ven = id >= 30,
    k = ven ? 'venous' : 'arterial';
  preset(ven ? 'vf' : 'af');
  Object.assign(S, {
    yaw,
    pitch,
    x,
    y,
    zoom,
    level: id % 10,
    ghost: 0,
    twig: twig || src === 2,
    links: links || src === 1,
    layers: { [k]: 1 },
  });
  S.method = near ? 'inspect' : 'solo';
  if (near) {
    S.ghost = 0;
    focusBranch(near);
  }
  ui();
  requestScene();
}
function reviewPanel() {
  const t = TRACKS[S.track - 1];
  return `<div class="reviewPanel">
 <div class="row"><b>Trayecto candidato</b><small>${S.track} / ${TRACKS.length}</small></div>
 ${select(
   'track',
   TRACKS.map((t, i) => [i + 1, 'T' + t.id + '   ·   ' + t.length.toFixed(2).replace('.', ',') + ' mm']),
   S.track,
 )}
 <p class="note">Señal tubular en la corteza. Su identidad vascular sigue sin confirmar. Se muestra aparte de ambos árboles.</p>
 <div class="category">Cortes perpendiculares</div>
 <canvas id="trackImage" width="304" height="100" aria-label="Tres cortes del trayecto"></canvas>
 <div class="sampling"><small>25 %</small><small>50 %</small><small>75 %</small></div>
 <div class="category">A lo largo del eje</div>
 <canvas id="strip" width="${t.n}" height="100" aria-label="Reconstrucción curva de la línea central"></canvas>
 <p class="note">HiP-CT · Cada recuadro abarca 5,02 mm de alto. Los porcentajes indican la posición a lo largo del trayecto.</p>
 <div class="chips"><button data-trackzoom>Acercar</button><button data-trackloc>Ir al corte</button></div></div>`;
}
const trackCache = new Map();
async function paintTrack() {
  const t = TRACKS[S.track - 1],
    img = $('#trackImage'),
    strip = $('#strip');
  try {
    if (!trackCache.has(t.id))
      trackCache.set(
        t.id,
        resource('track' + t.id).then((d) => new Uint8Array(d.volume)),
      );
    const buf = await trackCache.get(t.id);
    if (!img.isConnected) return;
    function fill(canvas, offset, start, w) {
      const ctx = canvas.getContext('2d'),
        a = ctx.createImageData(w, 100);
      for (let i = 0; i < 100 * w; i++) {
        let j = i * 4;
        a.data[j] = a.data[j + 1] = a.data[j + 2] = buf[offset + i];
        a.data[j + 3] = 255;
      }
      ctx.putImageData(a, start, 0);
    }
    for (let j = 0; j < 3; j++) fill(img, 10000 * j, 102 * j, 100);
    fill(strip, 30000, 0, t.n);
    img.dataset.track = t.id;
  } catch (e) {
    trackCache.delete(t.id);
    toast('No se pudieron cargar los cortes de T' + t.id);
  }
}
function centerTrack() {
  const t = TRACKS[S.track - 1];
  S.x = S.y = 0;
  S.zoom = 4;
  S.automatic = false;
  moving = false;
  S.followTrack = true;
  draw();
}
function locateTrack() {
  const t = TRACKS[S.track - 1],
    n = S.track;
  preset('cut');
  S.track = n;
  S.target = { voxel: t.voxel, name: 'T' + t.id, track: true };
  S.style = 1;
  S.overlays = 0;
  S.angle = false;
  S.axis = 2;
  setPos((100 * t.voxel[1]) / (axisLength() - 1));
  home();
  ui();
  requestScene();
}
