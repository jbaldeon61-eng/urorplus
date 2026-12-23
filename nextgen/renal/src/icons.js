// Pictogramas del riñón izquierdo. Todos comparten una cuadrícula de 28 unidades.
const atlasIcon = (() => {
  const salmon = '#ff9986',
    arterial = '#ff7379',
    venous = '#65b7ff',
    urine = '#ffce77',
    med = '#ffb589',
    teal = '#67e6d8',
    pale = '#c4e4f2';
  const p = (d, c = pale, w = 1.65, o = 0) =>
    `<path d="${d}" fill="${c}" fill-opacity="${o}" stroke="${c}" stroke-width="${w}"/>`;
  const dots = (a, c, r = 1.45) =>
    a.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`).join('');
  const K =
    'M10 11C5 11 4 6 8 3.7C13 .5 21 4.6 22.6 11.2C25.6 22.6 16.9 27.7 11.4 24.6C8.2 22.8 9.1 18.8 11.1 17C13.4 14.9 12.5 11.3 10 11Z';
  const kidney = (c = salmon, o = 0.16) => p(K, c, 1.63, o);
  const lobes = p(
    'M9 6Q13 4 15.6 7L13 11Z M18 9Q21 12 20 15L15 13Z M19.4 18Q17 22 13 21L15 16Z',
    med,
    1.1,
    0.69,
  );
  const a =
    p(
      'M2 14H8Q12 14 13 8L14 3M12 11Q15 7 21 7M9 14C15 14 17 20 23 20M16 17L15 24M12 13L21 12',
      arterial,
      1.89,
    ) + p('M17 7L19 3M18 12L22.5 15M20 19L23 17', arterial, 1.35);
  const v =
    p(
      'M2.6 14H10.8Q14 14 16 11L23.5 4M13 13L10 4M15 12L23.5 12M9 14Q15 14 17 19L18.7 24M17 19L23 17',
      venous,
      2.38,
    ) + p('M10 5L6 8M10 5L14 3M19 9L17 5M19 23L23 22', venous, 1.35);
  const pelvis =
    p(
      'M6 25Q5 16 8 13Q14 10 14 6L17 7L15 12L18 12L18 14L14 15L17 19L15 21L11 16Q8 16 8 25',
      urine,
      1.4,
      0.46,
    ) + p('M11 5Q14 9 19 4M19 10Q16 13 20 16M13 22Q15 18 20 19', urine, 1.98);
  const wedge =
    p('M3 8Q12 -1 25 8L14.8 23Q14 24.7 12.7 23Z', med, 1.65, 0.21) +
    p('M7 8L13.2 20M12 6L14 20M17 6L14 20M21 8L14.8 20', med, 1.1);
  const pair =
    p('M2 11H9Q15 11 16 4M13 10L23 8M10 11L15 14', arterial, 2.18) +
    p('M2 17H10Q14 17 17 21L20 24M13 18L22 15M18 21L24 20', venous, 2.3);
  const branches = (vessel) => {
    const c = vessel ? venous : arterial;
    return (
      p('M4 14H11M11 6V22M11 6H22M11 14H19M11 22H22', c, 1.85) +
      dots(
        [
          [4, 14],
          [11, 14],
          [22, 6],
          [19, 14],
          [22, 22],
        ],
        c,
        2.35,
      ) +
      p(vessel ? 'M6 11L3 14L6 17' : 'M17 10L21 14L17 18', pale, 1.72)
    );
  };
  const medSmall = p('M9 6Q14 4 19 7L14 16Z', med, 1.6, 0.34) + p('M11.5 7L14 13M16 7L14 13', med, 1);
  const combine = (z, k) =>
    '<g transform="translate(8 -1) scale(.81)">' +
    z +
    '</g><g transform="translate(0 6) scale(.75)">' +
    k +
    '</g>';
  const map = {
    dissect: kidney() + lobes + p('M3 19Q7 19 10 15M3 14H8M6 14V11', teal, 1.8),
    outer:
      kidney(salmon, 0.42) +
      p('M10 6C14 4 19 8 19.4 12', '#ffd5c6', 1.72) +
      p('M4 14Q8 13 10 15', salmon, 1.8),
    cut:
      kidney(pale, 0.08) +
      p('M2 13L20 9L26 14L8 18Z', teal, 1.6, 0.33) +
      p('M13 6L17 6M16 21L19 20', pale, 1.32),
    medulla: wedge,
    papilla: p('M5 5Q14 1 23 5L16 15Q14 17 12 15Z',med,1.6,.34)+p('M6 13Q11 22 14 20Q19 20 22 13M14 20V26',urine,2.15)+p('M10 7L14 14L18 7',pale,1.24)+dots([[14,16]],teal,2.2),
    arterial:
      a +
      dots(
        [
          [14, 3],
          [21, 7],
          [23, 20],
          [15, 24],
          [21, 12],
        ],
        arterial,
        1.25,
      ),
    venous: v + p('M6 10L2 14L6 18', venous, 1.8),
    vascular: pair,
    collector: pelvis,
    mixed:
      kidney(pale, 0.08) +
      p('M4 22Q5 14 11 14L16 8M11 14L17 18', urine, 1.9) +
      p('M2 10L10 10L13 6M9 10L18 12', arterial, 1.8) +
      p('M2 16H9L16 21M9 16L19 15', venous, 1.8),
    af: branches(false),
    vf: branches(true),
    fine:
      p(
        'M3 16Q13 23 25 12M5 17L6 7L3 4M6 7L10 4M12 18L13 10L10 8M13 10L16 6M20 15L20 7L24 4',
        arterial,
        1.55,
      ) + p('M3 21Q14 28 25 17M8 22L9 12M16 22L17 10M22 18L24 8', venous, 1.55),
    cortex:
      kidney(salmon, 0.52) +
      p('M10 8C6 6 13 3 17 8C23 14 19 23 14 21C11 20 15 18 15 14Q15 9 10 8Z', '#102b39', 1, 1) +
      p('M10 8Q16 9 15 14T13 20', '#ffd0ae', 1.22),
    both: kidney(salmon, 0.29) + lobes,
    bertin:
      p('M3 8Q14 2 25 8M4 20L6 9L11 21M17 21L22 9L24 20', med, 1.32, 0.18) +
      p('M9 7L14 22L19 7Q14 5 9 7Z', teal, 1.65, 0.55),
    bertinpyr:
      p('M1 8Q6 4 12 6L9 22ZM16 6Q21 4 27 8L19 22Z', med, 1.4, 0.39) +
      p('M14 7V21M12 14L14 20L16 14', teal, 2.1),
    sinus: kidney(pale, 0.12) + p('M8 7C20 1 24 23 13 21Q18 16 8 7Z', urine, 1.4, 0.6),
    medcollector: combine(medSmall, pelvis),
    hilum:
      kidney(salmon, 0.12) +
      p('M2 10H10L14 8M10 10L17 12', arterial, 1.9) +
      p('M2 14H13L17 16', venous, 2.1) +
      p('M6 25Q4 15 10 17L14 15', urine, 1.97),
    core: kidney(pale, 0.16) + pair,
    net: pair + p('M6 25Q5 14 11 14L15 11M11 14L19 16', urine, 1.74),
    aa: combine(medSmall, a) + p('M16 25L13 19L17 14M13 19L20 19', urine, 1.9),
    va: combine(medSmall, v) + p('M16 25L13 19L17 14M13 19L20 19', urine, 1.9),
    am: combine(medSmall, a),
    vm: combine(medSmall, v),
    ac: combine(pelvis, a),
    vc: combine(pelvis, v),
    stars:
      p(
        'M6 7L14 14L23 11M17 3L14 14L19 23M4 18L14 14M14 14L8 24M14 14L25 18M6 7L5 3M6 7L2 9M19 23L24 23M17 4L22 4',
        venous,
        1.68,
      ) + dots([[14, 14]], venous, 2.5),
    guide: kidney(arterial, 0.19) + p('M8 10L20 7M12 13L22 12M11 17L22 19M12 13L18 14L18 22', med, 1.5),
    measure:
      p('M2 18L18 2L26 10L10 26Z', teal, 1.65, 0.15) + p('M6 14L10 18M10 10L13 13M14 6L18 10', teal, 1.7),
    review:
      p('M18.6 18.6L25 25M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12Z', '#d4b4ff', 1.8, 0.09) +
      p('M7 15C12 15 11 8 17 8M10 13L16 14', '#c996ff', 2.05) +
      dots(
        [
          [7, 15],
          [17, 8],
          [16, 14],
        ],
        '#dbbdff',
        1.45,
      ),
    capsule: kidney('#f7c894', .19) + p('M12 2C24 0 29 14 23 23Q19 28 14 26',teal,1.8) + p('M11 8Q16 4 19 10Q23 16 19 20',pale,1.2),
    mpr:
      p('M3 10V4H9M19 4H25V10M25 18V24H19M9 24H3V18M5 14H23M14 6V22', teal, 1.7) +
      p('M8 14A6 6 0 1 1 20 14A6 6 0 1 1 8 14Z', pale, 1.45, 0.17),
  };
  return (k) =>
    '<i class="glyph" aria-hidden="true"><svg viewBox="0 0 28 28" stroke-linecap="round" stroke-linejoin="round">' +
    map[k] +
    '</svg></i>';
})();
