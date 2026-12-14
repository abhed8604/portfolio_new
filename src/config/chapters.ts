export type ClimateId =
  | 'dawn_coast'
  | 'water_city'
  | 'wano_twilight'
  | 'drum_peaks'
  | 'calm_belt';

export type ChapterSectionId =
  | 'overview'
  | 'projects'
  | 'experience'
  | 'toolkit'
  | 'contact';

export type RgbColor = readonly [number, number, number];

export interface ChapterConfig {
  readonly id: ClimateId;
  readonly index: 0 | 1 | 2 | 3 | 4;
  readonly sectionId: ChapterSectionId;
  readonly navLabel: string;
  readonly chapterLabel: string;
  readonly eyebrow: string;
  readonly islandName: string;
  readonly dockTitle: string;
  readonly accentHex: string;
  readonly skyZenith: RgbColor;
  readonly skyTop: RgbColor;
  readonly skyMid: RgbColor;
  readonly skyHorizon: RgbColor;
  readonly horizonHaze: RgbColor;
  readonly waterFar: RgbColor;
  readonly waterNear: RgbColor;
  readonly islandShadow: RgbColor;
  readonly islandMid: RgbColor;
  readonly islandHighlight: RgbColor;
  readonly rimTint: RgbColor;
  readonly sunColor: RgbColor;
  readonly sunPos: readonly [number, number];
  readonly beamIntensity: number;
  readonly starIntensity: number;
  readonly cliffLanterns: number;
  readonly lanternIntensity: number;
  readonly sailTint: RgbColor;
  readonly islandT: number;
  readonly shipT: number;
  readonly sunT: number;
  readonly shipX: number;
  readonly shipScale: number;
  readonly particleColor: RgbColor;
  readonly particleDrift: readonly [number, number];
  readonly bloomScale: number;
  readonly waveSpeed: number;
  readonly waveAmp: number;
}

export type ClimatePreset = ChapterConfig;

/**
 * Single chronological source of truth for scroll-spy, Log Pose bar, WebGL climates,
 * and CSS accents: sunrise (01) -> afternoon (02) -> sunset (03) -> dusk (04) -> night (05).
 */
export const CHAPTERS: readonly ChapterConfig[] = [
  {
    id: 'dawn_coast',
    index: 0,
    sectionId: 'overview',
    navLabel: 'Overview',
    chapterLabel: '01',
    eyebrow: '01 — Overview',
    islandName: 'Dawn Coast',
    dockTitle: 'I · Dawn Coast',
    accentHex: '#6CCFA0',
    skyZenith: [0.09, 0.39, 0.69],
    skyTop: [0.19, 0.56, 0.84],
    skyMid: [0.40, 0.77, 0.92],
    skyHorizon: [0.80, 0.95, 0.96],
    horizonHaze: [0.74, 0.92, 0.95],
    waterFar: [0.08, 0.46, 0.68],
    waterNear: [0.04, 0.30, 0.50],
    islandShadow: [0.05, 0.24, 0.18],
    islandMid: [0.14, 0.62, 0.34],
    islandHighlight: [0.48, 0.96, 0.44],
    rimTint: [1.08, 0.98, 0.70],
    sunColor: [1.56, 1.34, 0.88],
    sunPos: [0.76, 0.70],
    beamIntensity: 0.42,
    starIntensity: 0.0,
    cliffLanterns: 0.0,
    lanternIntensity: 0.45,
    sailTint: [1.02, 0.98, 0.90],
    islandT: 0.58,
    shipT: 0.29,
    sunT: 0.75,
    shipX: 0.59,
    shipScale: 0.96,
    particleColor: [1.06, 1.18, 0.90],
    particleDrift: [0.024, 0.012],
    bloomScale: 0.90,
    waveSpeed: 0.85,
    waveAmp: 0.85,
  },
  {
    id: 'water_city',
    index: 1,
    sectionId: 'projects',
    navLabel: 'Projects',
    chapterLabel: '02',
    eyebrow: '02 — Projects',
    islandName: 'Water 7',
    dockTitle: 'II · Water 7',
    accentHex: '#78C4E6',
    skyZenith: [0.10, 0.38, 0.77],
    skyTop: [0.22, 0.57, 0.88],
    skyMid: [0.47, 0.81, 0.94],
    skyHorizon: [0.85, 0.96, 0.99],
    horizonHaze: [0.79, 0.93, 0.98],
    waterFar: [0.13, 0.52, 0.72],
    waterNear: [0.06, 0.35, 0.54],
    islandShadow: [0.10, 0.24, 0.32],
    islandMid: [0.48, 0.62, 0.68],
    islandHighlight: [0.95, 0.76, 0.58],
    rimTint: [1.12, 1.06, 0.92],
    sunColor: [1.54, 1.44, 1.16],
    sunPos: [0.68, 0.73],
    beamIntensity: 0.34,
    starIntensity: 0.0,
    cliffLanterns: 0.0,
    lanternIntensity: 0.22,
    sailTint: [1.02, 1.00, 0.96],
    islandT: 0.48,
    shipT: 0.73,
    sunT: 0.46,
    shipX: 0.84,
    shipScale: 0.92,
    particleColor: [1.05, 1.22, 1.28],
    particleDrift: [0.026, 0.008],
    bloomScale: 0.92,
    waveSpeed: 1.28,
    waveAmp: 1.15,
  },
  {
    id: 'wano_twilight',
    index: 2,
    sectionId: 'experience',
    navLabel: 'Experience',
    chapterLabel: '03',
    eyebrow: '03 — Experience',
    islandName: 'Wano Harbor',
    dockTitle: 'III · Wano Harbor',
    accentHex: '#DF9AA8',
    skyZenith: [0.14, 0.08, 0.28],
    skyTop: [0.44, 0.13, 0.42],
    skyMid: [0.80, 0.24, 0.46],
    skyHorizon: [0.98, 0.54, 0.42],
    horizonHaze: [0.90, 0.48, 0.50],
    waterFar: [0.22, 0.13, 0.32],
    waterNear: [0.10, 0.07, 0.21],
    islandShadow: [0.16, 0.07, 0.18],
    islandMid: [0.58, 0.20, 0.40],
    islandHighlight: [1.04, 0.46, 0.76],
    rimTint: [1.34, 0.62, 0.88],
    sunColor: [1.74, 0.98, 0.54],
    sunPos: [0.74, 0.54],
    beamIntensity: 0.38,
    starIntensity: 0.12,
    cliffLanterns: 1.0,
    lanternIntensity: 0.95,
    sailTint: [1.04, 0.84, 0.82],
    islandT: 0.63,
    shipT: 0.25,
    sunT: 0.76,
    shipX: 0.60,
    shipScale: 0.94,
    particleColor: [1.48, 0.60, 0.94],
    particleDrift: [-0.032, -0.022],
    bloomScale: 1.02,
    waveSpeed: 0.76,
    waveAmp: 0.90,
  },
  {
    id: 'drum_peaks',
    index: 3,
    sectionId: 'toolkit',
    navLabel: 'Toolkit',
    chapterLabel: '04',
    eyebrow: '04 — Toolkit',
    islandName: 'Drum Peaks',
    dockTitle: 'IV · Drum Peaks',
    accentHex: '#8CC4EA',
    skyZenith: [0.03, 0.11, 0.28],
    skyTop: [0.12, 0.30, 0.56],
    skyMid: [0.30, 0.52, 0.76],
    skyHorizon: [0.92, 0.78, 0.77],
    horizonHaze: [0.84, 0.74, 0.78],
    waterFar: [0.04, 0.20, 0.38],
    waterNear: [0.08, 0.36, 0.52],
    islandShadow: [0.06, 0.13, 0.30],
    islandMid: [0.20, 0.38, 0.62],
    islandHighlight: [0.88, 0.95, 1.00],
    rimTint: [1.12, 0.94, 0.96],
    sunColor: [1.38, 1.12, 1.06],
    sunPos: [0.75, 0.74],
    beamIntensity: 0.28,
    starIntensity: 0.16,
    cliffLanterns: 0.55,
    lanternIntensity: 0.78,
    sailTint: [0.95, 0.96, 1.03],
    islandT: 0.47,
    shipT: 0.74,
    sunT: 0.68,
    shipX: 0.84,
    shipScale: 0.88,
    particleColor: [1.26, 1.20, 1.24],
    particleDrift: [-0.016, -0.026],
    bloomScale: 1.04,
    waveSpeed: 1.05,
    waveAmp: 1.25,
  },
  {
    id: 'calm_belt',
    index: 4,
    sectionId: 'contact',
    navLabel: 'Contact',
    chapterLabel: '05',
    eyebrow: '05 — Contact',
    islandName: 'Calm Belt',
    dockTitle: 'V · Calm Belt',
    accentHex: '#68C9C3',
    skyZenith: [0.03, 0.06, 0.14],
    skyTop: [0.05, 0.12, 0.26],
    skyMid: [0.08, 0.22, 0.38],
    skyHorizon: [0.14, 0.36, 0.52],
    horizonHaze: [0.14, 0.34, 0.48],
    waterFar: [0.04, 0.12, 0.24],
    waterNear: [0.02, 0.08, 0.16],
    islandShadow: [0.04, 0.09, 0.16],
    islandMid: [0.10, 0.24, 0.36],
    islandHighlight: [0.42, 0.80, 0.92],
    rimTint: [0.68, 1.08, 1.24],
    sunColor: [1.38, 1.54, 1.70],
    sunPos: [0.64, 0.74],
    beamIntensity: 0.18,
    starIntensity: 1.0,
    cliffLanterns: 0.0,
    lanternIntensity: 1.30,
    sailTint: [0.84, 0.92, 1.02],
    islandT: 0.46,
    shipT: 0.77,
    sunT: 0.56,
    shipX: 0.77,
    shipScale: 0.88,
    particleColor: [0.78, 1.28, 1.38],
    particleDrift: [0.010, 0.016],
    bloomScale: 1.06,
    waveSpeed: 0.35,
    waveAmp: 0.25,
  },
] as const;
