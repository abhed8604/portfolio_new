export type ClimateId = 'dawn_coast' | 'sakura_harbor' | 'canal_city' | 'calm_belt';

export interface ClimatePreset {
  readonly index: 0 | 1 | 2 | 3;
  readonly id: ClimateId;
  readonly label: string;
  readonly shortLabel: string;
  readonly seaSubtitle: string;
  readonly skyZenith: Float32Array;
  readonly skyTop: Float32Array;
  readonly skyMid: Float32Array;
  readonly skyHorizon: Float32Array;
  readonly horizonHaze: Float32Array;
  readonly waterFar: Float32Array;
  readonly waterNear: Float32Array;
  readonly islandShadow: Float32Array;
  readonly islandMid: Float32Array;
  readonly islandHighlight: Float32Array;
  readonly sailTint: Float32Array;
  readonly sunColor: Float32Array;
  readonly sunPos: Float32Array;
  readonly beamIntensity: number;
  readonly particleColor: Float32Array;
  readonly lanternIntensity: number;
  readonly starIntensity: number;
  readonly cliffLanterns: number;
  readonly windBias: number;
  readonly particleDriftX: number;
  readonly particleDriftY: number;
}

export interface MutableClimateState {
  readonly skyZenith: Float32Array;
  readonly skyTop: Float32Array;
  readonly skyMid: Float32Array;
  readonly skyHorizon: Float32Array;
  readonly horizonHaze: Float32Array;
  readonly waterFar: Float32Array;
  readonly waterNear: Float32Array;
  readonly islandShadow: Float32Array;
  readonly islandMid: Float32Array;
  readonly islandHighlight: Float32Array;
  readonly sailTint: Float32Array;
  readonly sunColor: Float32Array;
  readonly sunPos: Float32Array;
  beamIntensity: number;
  readonly particleColor: Float32Array;
  lanternIntensity: number;
  starIntensity: number;
  cliffLanterns: number;
  windBias: number;
  particleDriftX: number;
  particleDriftY: number;
}

function rgb(r: number, g: number, b: number): Float32Array {
  return new Float32Array([r, g, b]);
}

function vec2(x: number, y: number): Float32Array {
  return new Float32Array([x, y]);
}

export const CLIMATES: readonly [
  ClimatePreset,
  ClimatePreset,
  ClimatePreset,
  ClimatePreset,
] = [
  {
    index: 0,
    id: 'dawn_coast',
    label: 'Dawn Coast',
    shortLabel: 'Dawn',
    seaSubtitle: 'I · EAST BLUE — DAWN COAST',
    skyZenith: rgb(0.14, 0.42, 0.7),
    skyTop: rgb(0.24, 0.56, 0.78),
    skyMid: rgb(0.56, 0.8, 0.84),
    skyHorizon: rgb(0.98, 0.89, 0.7),
    horizonHaze: rgb(0.95, 0.88, 0.74),
    waterFar: rgb(0.11, 0.43, 0.55),
    waterNear: rgb(0.16, 0.62, 0.68),
    islandShadow: rgb(0.09, 0.25, 0.19),
    islandMid: rgb(0.25, 0.55, 0.3),
    islandHighlight: rgb(0.72, 0.86, 0.42),
    sailTint: rgb(1.0, 0.94, 0.82),
    sunColor: rgb(1.38, 1.24, 0.9),
    sunPos: vec2(0.62, 0.74),
    beamIntensity: 0.74,
    particleColor: rgb(1.18, 1.12, 0.74),
    lanternIntensity: 0.85,
    starIntensity: 0.0,
    cliffLanterns: 0.65,
    windBias: 0.8,
    particleDriftX: 0.032,
    particleDriftY: -0.01,
  },
  {
    index: 1,
    id: 'sakura_harbor',
    label: 'Wano Harbor',
    shortLabel: 'Wano',
    seaSubtitle: 'II · NEW WORLD — WANO HARBOR',
    skyZenith: rgb(0.22, 0.19, 0.38),
    skyTop: rgb(0.42, 0.28, 0.46),
    skyMid: rgb(0.84, 0.52, 0.5),
    skyHorizon: rgb(0.98, 0.8, 0.56),
    horizonHaze: rgb(0.96, 0.76, 0.6),
    waterFar: rgb(0.13, 0.34, 0.46),
    waterNear: rgb(0.19, 0.5, 0.57),
    islandShadow: rgb(0.26, 0.13, 0.19),
    islandMid: rgb(0.68, 0.34, 0.34),
    islandHighlight: rgb(0.98, 0.72, 0.64),
    sailTint: rgb(1.02, 0.86, 0.74),
    sunColor: rgb(1.42, 1.1, 0.72),
    sunPos: vec2(0.55, 0.65),
    beamIntensity: 0.68,
    particleColor: rgb(1.24, 0.86, 0.9),
    lanternIntensity: 1.35,
    starIntensity: 0.0,
    cliffLanterns: 1.0,
    windBias: 0.6,
    particleDriftX: 0.026,
    particleDriftY: -0.015,
  },
  {
    index: 2,
    id: 'canal_city',
    label: 'Water 7',
    shortLabel: 'Water 7',
    seaSubtitle: 'III · PARADISE — WATER 7',
    skyZenith: rgb(0.11, 0.34, 0.66),
    skyTop: rgb(0.2, 0.49, 0.78),
    skyMid: rgb(0.44, 0.72, 0.88),
    skyHorizon: rgb(0.95, 0.87, 0.7),
    horizonHaze: rgb(0.9, 0.86, 0.76),
    waterFar: rgb(0.09, 0.36, 0.6),
    waterNear: rgb(0.17, 0.6, 0.76),
    islandShadow: rgb(0.2, 0.24, 0.34),
    islandMid: rgb(0.68, 0.46, 0.36),
    islandHighlight: rgb(0.96, 0.84, 0.64),
    sailTint: rgb(1.0, 0.96, 0.88),
    sunColor: rgb(1.36, 1.24, 0.96),
    sunPos: vec2(0.66, 0.73),
    beamIntensity: 0.66,
    particleColor: rgb(0.92, 1.18, 1.28),
    lanternIntensity: 0.9,
    starIntensity: 0.0,
    cliffLanterns: 0.45,
    windBias: 0.95,
    particleDriftX: 0.038,
    particleDriftY: -0.007,
  },
  {
    index: 3,
    id: 'calm_belt',
    label: 'Calm Belt',
    shortLabel: 'Calm Belt',
    seaSubtitle: 'IV · GRAND LINE — CALM BELT',
    skyZenith: rgb(0.04, 0.08, 0.21),
    skyTop: rgb(0.07, 0.14, 0.32),
    skyMid: rgb(0.13, 0.27, 0.46),
    skyHorizon: rgb(0.26, 0.56, 0.64),
    horizonHaze: rgb(0.24, 0.5, 0.6),
    waterFar: rgb(0.04, 0.16, 0.3),
    waterNear: rgb(0.08, 0.36, 0.48),
    islandShadow: rgb(0.07, 0.12, 0.22),
    islandMid: rgb(0.18, 0.34, 0.48),
    islandHighlight: rgb(0.56, 0.82, 0.88),
    sailTint: rgb(0.8, 0.92, 1.02),
    sunColor: rgb(1.18, 1.26, 1.38),
    sunPos: vec2(0.58, 0.78),
    beamIntensity: 0.4,
    particleColor: rgb(1.28, 0.92, 0.5),
    lanternIntensity: 1.52,
    starIntensity: 1.0,
    cliffLanterns: 0.0,
    windBias: 0.16,
    particleDriftX: 0.006,
    particleDriftY: 0.017,
  },
] as const;

export function createMutableClimateState(): MutableClimateState {
  return {
    skyZenith: new Float32Array(3),
    skyTop: new Float32Array(3),
    skyMid: new Float32Array(3),
    skyHorizon: new Float32Array(3),
    horizonHaze: new Float32Array(3),
    waterFar: new Float32Array(3),
    waterNear: new Float32Array(3),
    islandShadow: new Float32Array(3),
    islandMid: new Float32Array(3),
    islandHighlight: new Float32Array(3),
    sailTint: new Float32Array(3),
    sunColor: new Float32Array(3),
    sunPos: new Float32Array(2),
    beamIntensity: 0,
    particleColor: new Float32Array(3),
    lanternIntensity: 0,
    starIntensity: 0,
    cliffLanterns: 0,
    windBias: 0,
    particleDriftX: 0,
    particleDriftY: 0,
  };
}

function lerpVec(a: Float32Array, b: Float32Array, t: number, out: Float32Array): void {
  const inv = 1 - t;
  for (let i = 0; i < out.length; i++) {
    out[i] = a[i] * inv + b[i] * t;
  }
}

function lerpColorPerceptual(
  a: Float32Array,
  b: Float32Array,
  t: number,
  out: Float32Array,
): void {
  const inv = 1 - t;
  for (let i = 0; i < 3; i++) {
    const linA = Math.pow(Math.max(0, a[i]), 2.2);
    const linB = Math.pow(Math.max(0, b[i]), 2.2);
    out[i] = Math.pow(linA * inv + linB * t, 1 / 2.2);
  }
}

export function cosineEase(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return 0.5 - 0.5 * Math.cos(Math.PI * clamped);
}

export function interpolateClimate(
  a: ClimatePreset,
  b: ClimatePreset,
  t: number,
  out: MutableClimateState,
): void {
  const eased = cosineEase(t);
  lerpColorPerceptual(a.skyZenith, b.skyZenith, eased, out.skyZenith);
  lerpColorPerceptual(a.skyTop, b.skyTop, eased, out.skyTop);
  lerpColorPerceptual(a.skyMid, b.skyMid, eased, out.skyMid);
  lerpColorPerceptual(a.skyHorizon, b.skyHorizon, eased, out.skyHorizon);
  lerpColorPerceptual(a.horizonHaze, b.horizonHaze, eased, out.horizonHaze);
  lerpColorPerceptual(a.waterFar, b.waterFar, eased, out.waterFar);
  lerpColorPerceptual(a.waterNear, b.waterNear, eased, out.waterNear);
  lerpColorPerceptual(a.islandShadow, b.islandShadow, eased, out.islandShadow);
  lerpColorPerceptual(a.islandMid, b.islandMid, eased, out.islandMid);
  lerpColorPerceptual(a.islandHighlight, b.islandHighlight, eased, out.islandHighlight);
  lerpColorPerceptual(a.sailTint, b.sailTint, eased, out.sailTint);
  lerpColorPerceptual(a.sunColor, b.sunColor, eased, out.sunColor);
  lerpColorPerceptual(a.particleColor, b.particleColor, eased, out.particleColor);
  lerpVec(a.sunPos, b.sunPos, eased, out.sunPos);

  const inv = 1 - eased;
  out.beamIntensity = a.beamIntensity * inv + b.beamIntensity * eased;
  out.lanternIntensity = a.lanternIntensity * inv + b.lanternIntensity * eased;
  out.starIntensity = a.starIntensity * inv + b.starIntensity * eased;
  out.cliffLanterns = a.cliffLanterns * inv + b.cliffLanterns * eased;
  out.windBias = a.windBias * inv + b.windBias * eased;
  out.particleDriftX = a.particleDriftX * inv + b.particleDriftX * eased;
  out.particleDriftY = a.particleDriftY * inv + b.particleDriftY * eased;
}
