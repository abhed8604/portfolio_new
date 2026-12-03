export type ClimateId = 'dawn_coast' | 'sakura_harbor' | 'canal_city' | 'calm_belt';

export interface ClimatePreset {
  readonly index: 0 | 1 | 2 | 3;
  readonly id: ClimateId;
  readonly label: string;
  readonly shortLabel: string;
  readonly skyTop: Float32Array;
  readonly skyMid: Float32Array;
  readonly skyHorizon: Float32Array;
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
}

export interface MutableClimateState {
  readonly skyTop: Float32Array;
  readonly skyMid: Float32Array;
  readonly skyHorizon: Float32Array;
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
    skyTop: rgb(0.16, 0.56, 0.78),
    skyMid: rgb(0.46, 0.82, 0.86),
    skyHorizon: rgb(1.0, 0.92, 0.62),
    waterFar: rgb(0.06, 0.44, 0.54),
    waterNear: rgb(0.12, 0.68, 0.72),
    islandShadow: rgb(0.07, 0.24, 0.14),
    islandMid: rgb(0.24, 0.64, 0.18),
    islandHighlight: rgb(0.92, 1.05, 0.28),
    sailTint: rgb(1.05, 0.96, 0.78),
    sunColor: rgb(1.55, 1.38, 0.88),
    sunPos: vec2(0.36, 0.72),
    beamIntensity: 0.78,
    particleColor: rgb(1.25, 1.35, 0.48),
    lanternIntensity: 0.75,
    starIntensity: 0.0,
    cliffLanterns: 0.0,
  },
  {
    index: 1,
    id: 'sakura_harbor',
    label: 'Sakura Harbor',
    shortLabel: 'Sakura',
    skyTop: rgb(0.34, 0.14, 0.36),
    skyMid: rgb(0.88, 0.34, 0.24),
    skyHorizon: rgb(1.1, 0.76, 0.3),
    waterFar: rgb(0.06, 0.36, 0.48),
    waterNear: rgb(0.14, 0.62, 0.68),
    islandShadow: rgb(0.24, 0.08, 0.12),
    islandMid: rgb(0.88, 0.26, 0.14),
    islandHighlight: rgb(1.25, 0.72, 0.22),
    sailTint: rgb(1.1, 0.78, 0.62),
    sunColor: rgb(1.6, 1.05, 0.45),
    sunPos: vec2(0.32, 0.64),
    beamIntensity: 0.72,
    particleColor: rgb(1.45, 0.68, 0.82),
    lanternIntensity: 1.45,
    starIntensity: 0.0,
    cliffLanterns: 1.0,
  },
  {
    index: 2,
    id: 'canal_city',
    label: 'Canal City',
    shortLabel: 'Canals',
    skyTop: rgb(0.08, 0.38, 0.76),
    skyMid: rgb(0.26, 0.68, 0.9),
    skyHorizon: rgb(0.98, 0.8, 0.56),
    waterFar: rgb(0.05, 0.32, 0.62),
    waterNear: rgb(0.14, 0.66, 0.82),
    islandShadow: rgb(0.14, 0.2, 0.34),
    islandMid: rgb(0.76, 0.42, 0.3),
    islandHighlight: rgb(1.12, 0.84, 0.46),
    sailTint: rgb(1.04, 0.94, 0.84),
    sunColor: rgb(1.45, 1.32, 0.98),
    sunPos: vec2(0.62, 0.72),
    beamIntensity: 0.68,
    particleColor: rgb(0.82, 1.3, 1.45),
    lanternIntensity: 0.95,
    starIntensity: 0.0,
    cliffLanterns: 0.35,
  },
  {
    index: 3,
    id: 'calm_belt',
    label: 'Calm Belt',
    shortLabel: 'Calm',
    skyTop: rgb(0.06, 0.08, 0.24),
    skyMid: rgb(0.14, 0.22, 0.48),
    skyHorizon: rgb(0.24, 0.66, 0.74),
    waterFar: rgb(0.04, 0.16, 0.34),
    waterNear: rgb(0.08, 0.48, 0.6),
    islandShadow: rgb(0.06, 0.1, 0.24),
    islandMid: rgb(0.16, 0.34, 0.54),
    islandHighlight: rgb(0.42, 1.08, 1.12),
    sailTint: rgb(0.72, 0.94, 1.1),
    sunColor: rgb(1.35, 1.45, 1.6),
    sunPos: vec2(0.46, 0.76),
    beamIntensity: 0.48,
    particleColor: rgb(1.48, 0.92, 0.36),
    lanternIntensity: 1.65,
    starIntensity: 1.0,
    cliffLanterns: 0.0,
  },
] as const;

export function createMutableClimateState(): MutableClimateState {
  return {
    skyTop: new Float32Array(3),
    skyMid: new Float32Array(3),
    skyHorizon: new Float32Array(3),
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
  };
}

function lerpVec(a: Float32Array, b: Float32Array, t: number, out: Float32Array): void {
  const inv = 1 - t;
  for (let i = 0; i < out.length; i++) {
    out[i] = a[i] * inv + b[i] * t;
  }
}

export function interpolateClimate(
  a: ClimatePreset,
  b: ClimatePreset,
  t: number,
  out: MutableClimateState,
): void {
  const clamped = Math.min(1, Math.max(0, t));
  lerpVec(a.skyTop, b.skyTop, clamped, out.skyTop);
  lerpVec(a.skyMid, b.skyMid, clamped, out.skyMid);
  lerpVec(a.skyHorizon, b.skyHorizon, clamped, out.skyHorizon);
  lerpVec(a.waterFar, b.waterFar, clamped, out.waterFar);
  lerpVec(a.waterNear, b.waterNear, clamped, out.waterNear);
  lerpVec(a.islandShadow, b.islandShadow, clamped, out.islandShadow);
  lerpVec(a.islandMid, b.islandMid, clamped, out.islandMid);
  lerpVec(a.islandHighlight, b.islandHighlight, clamped, out.islandHighlight);
  lerpVec(a.sailTint, b.sailTint, clamped, out.sailTint);
  lerpVec(a.sunColor, b.sunColor, clamped, out.sunColor);
  lerpVec(a.sunPos, b.sunPos, clamped, out.sunPos);
  lerpVec(a.particleColor, b.particleColor, clamped, out.particleColor);

  const inv = 1 - clamped;
  out.beamIntensity = a.beamIntensity * inv + b.beamIntensity * clamped;
  out.lanternIntensity = a.lanternIntensity * inv + b.lanternIntensity * clamped;
  out.starIntensity = a.starIntensity * inv + b.starIntensity * clamped;
  out.cliffLanterns = a.cliffLanterns * inv + b.cliffLanterns * clamped;
}
