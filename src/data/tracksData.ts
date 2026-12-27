import {
  SILVERSTONE_GUIDE_ARCS_PATH,
  SILVERSTONE_GUIDE_RAYS_PATH,
  SILVERSTONE_PIT_PATH,
  SILVERSTONE_PIT_TICKS_PATH,
  SILVERSTONE_TRACK_PATH,
} from './portfolioData';

export interface F1Track {
  id: string;
  name: string;
  gpTitle: string;
  badgeLabel: string;
  countryCode: string;
  lengthMeters: number;
  scaleMeters: number;
  turningDensity: string;
  path: string;
  guideArcsPath?: string;
  guideRaysPath?: string;
  pitPath?: string;
  pitTicksPath?: string;
}

type Pt = readonly [number, number];

/**
 * Converts a closed loop of [x, y] points into a smooth C1-continuous SVG cubic Bezier path.
 */
function buildClosedSmoothPath(points: readonly Pt[], tension = 0.22): string {
  const n = points.length;
  if (n < 3) return '';

  const cmds: string[] = [`M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`];

  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];

    const c1x = p1[0] + (p2[0] - p0[0]) * tension;
    const c1y = p1[1] + (p2[1] - p0[1]) * tension;
    const c2x = p2[0] - (p3[0] - p1[0]) * tension;
    const c2y = p2[1] - (p3[1] - p1[1]) * tension;

    cmds.push(
      `C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
    );
  }

  cmds.push('Z');
  return cmds.join(' ');
}

export const F1_TRACKS: readonly F1Track[] = [
  {
    id: 'silverstone',
    name: 'Silverstone',
    gpTitle: 'Silverstone, Britain',
    badgeLabel: 'SILVERSTONE GP',
    countryCode: 'GBR',
    lengthMeters: 5891,
    scaleMeters: 589.1,
    turningDensity: '275.5°/km',
    path: SILVERSTONE_TRACK_PATH,
    guideArcsPath: SILVERSTONE_GUIDE_ARCS_PATH,
    guideRaysPath: SILVERSTONE_GUIDE_RAYS_PATH,
    pitPath: SILVERSTONE_PIT_PATH,
    pitTicksPath: SILVERSTONE_PIT_TICKS_PATH,
  },
  {
    id: 'monaco',
    name: 'Monaco',
    gpTitle: 'Monte Carlo, Monaco',
    badgeLabel: 'MONACO GP',
    countryCode: 'MCO',
    lengthMeters: 3337,
    scaleMeters: 333.7,
    turningDensity: '545.9°/km',
    path: buildClosedSmoothPath([
      [256, 355],
      [246, 265],
      [258, 196],
      [318, 178],
      [410, 175],
      [485, 162],
      [514, 128],
      [505, 92],
      [548, 62],
      [598, 72],
      [592, 118],
      [542, 134],
      [554, 172],
      [475, 196],
      [392, 206],
      [345, 224],
      [325, 258],
      [304, 294],
      [308, 344],
      [286, 386],
      [252, 384],
    ]),
  },
  {
    id: 'zandvoort',
    name: 'Zandvoort',
    gpTitle: 'Zandvoort, Netherlands',
    badgeLabel: 'DUTCH GP',
    countryCode: 'NLD',
    lengthMeters: 4259,
    scaleMeters: 425.9,
    turningDensity: '379.1°/km',
    path: buildClosedSmoothPath([
      [205, 348],
      [252, 212],
      [302, 82],
      [336, 78],
      [322, 152],
      [345, 182],
      [428, 178],
      [525, 154],
      [624, 146],
      [662, 182],
      [642, 246],
      [584, 294],
      [526, 286],
      [535, 242],
      [588, 226],
      [576, 198],
      [478, 210],
      [388, 218],
      [348, 248],
      [352, 318],
      [318, 378],
      [234, 382],
    ]),
  },
  {
    id: 'austin',
    name: 'Austin',
    gpTitle: 'Austin, United States',
    badgeLabel: 'US GP · COTA',
    countryCode: 'USA',
    lengthMeters: 5513,
    scaleMeters: 551.3,
    turningDensity: '347.0°/km',
    path: buildClosedSmoothPath([
      [245, 352],
      [158, 288],
      [148, 252],
      [204, 246],
      [258, 222],
      [288, 192],
      [328, 204],
      [356, 168],
      [402, 168],
      [432, 134],
      [545, 114],
      [675, 86],
      [698, 96],
      [622, 152],
      [545, 178],
      [485, 204],
      [472, 246],
      [422, 258],
      [378, 282],
      [348, 336],
      [318, 382],
      [278, 382],
    ]),
  },
  {
    id: 'sao-paulo',
    name: 'São Paulo',
    gpTitle: 'Interlagos, Brazil',
    badgeLabel: 'SÃO PAULO GP',
    countryCode: 'BRA',
    lengthMeters: 4309,
    scaleMeters: 430.9,
    turningDensity: '331.9°/km',
    path: buildClosedSmoothPath([
      [295, 294],
      [272, 178],
      [284, 96],
      [335, 62],
      [392, 68],
      [372, 108],
      [332, 128],
      [354, 152],
      [425, 136],
      [498, 112],
      [548, 146],
      [564, 232],
      [548, 326],
      [488, 378],
      [398, 384],
      [354, 344],
      [374, 292],
      [424, 282],
      [462, 242],
      [445, 198],
      [382, 206],
      [342, 252],
      [332, 324],
    ]),
  },
  {
    id: 'marina-bay',
    name: 'Marina Bay',
    gpTitle: 'Marina Bay, Singapore',
    badgeLabel: 'SINGAPORE GP',
    countryCode: 'SGP',
    lengthMeters: 4940,
    scaleMeters: 494.0,
    turningDensity: '322.7°/km',
    path: buildClosedSmoothPath([
      [226, 176],
      [385, 198],
      [545, 212],
      [626, 206],
      [636, 134],
      [662, 118],
      [716, 146],
      [708, 252],
      [642, 306],
      [568, 292],
      [542, 248],
      [435, 254],
      [318, 252],
      [268, 316],
      [212, 354],
      [148, 322],
      [126, 252],
      [164, 218],
      [182, 168],
    ]),
  },
  {
    id: 'suzuka',
    name: 'Suzuka',
    gpTitle: 'Suzuka, Japan',
    badgeLabel: 'JAPANESE GP',
    countryCode: 'JPN',
    lengthMeters: 5807,
    scaleMeters: 580.7,
    turningDensity: '299.2°/km',
    path: buildClosedSmoothPath([
      [584, 266],
      [682, 362],
      [702, 342],
      [622, 248],
      [542, 194],
      [464, 198],
      [428, 218],
      [382, 208],
      [348, 224],
      [304, 212],
      [262, 172],
      [234, 118],
      [194, 94],
      [146, 108],
      [152, 146],
      [208, 174],
      [285, 196],
      [352, 192],
      [394, 152],
      [434, 166],
      [482, 208],
      [536, 232],
    ]),
  },
  {
    id: 'spa',
    name: 'Spa',
    gpTitle: 'Spa-Francorchamps, Belgium',
    badgeLabel: 'BELGIAN GP · SPA',
    countryCode: 'BEL',
    lengthMeters: 7004,
    scaleMeters: 700.4,
    turningDensity: '243.5°/km',
    path: buildClosedSmoothPath([
      [346, 102],
      [314, 58],
      [348, 86],
      [412, 142],
      [478, 204],
      [536, 264],
      [562, 344],
      [534, 386],
      [486, 368],
      [466, 314],
      [446, 278],
      [402, 304],
      [374, 356],
      [324, 382],
      [284, 356],
      [294, 302],
      [348, 254],
      [392, 202],
      [382, 152],
    ]),
  },
  {
    id: 'baku',
    name: 'Baku',
    gpTitle: 'Baku, Azerbaijan',
    badgeLabel: 'AZERBAIJAN GP',
    countryCode: 'AZE',
    lengthMeters: 6003,
    scaleMeters: 600.3,
    turningDensity: '239.9°/km',
    path: buildClosedSmoothPath([
      [475, 224],
      [615, 164],
      [718, 122],
      [742, 152],
      [698, 198],
      [624, 178],
      [568, 208],
      [494, 246],
      [398, 294],
      [338, 352],
      [246, 386],
      [164, 348],
      [126, 286],
      [158, 228],
      [244, 204],
      [322, 232],
      [395, 262],
    ]),
  },
  {
    id: 'monza',
    name: 'Monza',
    gpTitle: 'Monza, Italy',
    badgeLabel: 'ITALIAN GP · MONZA',
    countryCode: 'ITA',
    lengthMeters: 5793,
    scaleMeters: 579.3,
    turningDensity: '161.2°/km',
    path: buildClosedSmoothPath([
      [318, 292],
      [322, 196],
      [326, 118],
      [354, 102],
      [428, 86],
      [512, 62],
      [548, 74],
      [518, 106],
      [438, 132],
      [398, 178],
      [396, 254],
      [388, 336],
      [362, 382],
      [326, 376],
    ]),
  },
];
