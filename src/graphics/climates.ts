export type ClimateId = 'dawn_coast' | 'sakura_harbor' | 'canal_city' | 'calm_belt';

export interface ClimatePreset {
  readonly index: 0 | 1 | 2 | 3;
  readonly id: ClimateId;
  readonly label: string;
  readonly skyZenith: Float32Array;
  readonly skyMid: Float32Array;
  readonly skyHorizon: Float32Array;
  readonly waterFar: Float32Array;
  readonly waterNear: Float32Array;
  readonly sunColor: Float32Array;
  readonly sunPos: Float32Array;
  readonly beamIntensity: number;
  readonly particleColor: Float32Array;
  readonly lanternIntensity: number;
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
    skyZenith: rgb(0.04, 0.11, 0.17),
    skyMid: rgb(0.16, 0.36, 0.44),
    skyHorizon: rgb(0.96, 0.68, 0.34),
    waterFar: rgb(0.04, 0.16, 0.22),
    waterNear: rgb(0.07, 0.28, 0.34),
    sunColor: rgb(1.4, 1.05, 0.62),
    sunPos: vec2(0.38, 0.64),
    beamIntensity: 0.55,
    particleColor: rgb(1.15, 0.92, 0.55),
    lanternIntensity: 0.65,
  },
  {
    index: 1,
    id: 'sakura_harbor',
    label: 'Sakura Harbor',
    skyZenith: rgb(0.07, 0.06, 0.14),
    skyMid: rgb(0.42, 0.16, 0.18),
    skyHorizon: rgb(0.95, 0.48, 0.24),
    waterFar: rgb(0.08, 0.11, 0.19),
    waterNear: rgb(0.16, 0.18, 0.25),
    sunColor: rgb(1.35, 0.72, 0.38),
    sunPos: vec2(0.34, 0.54),
    beamIntensity: 0.42,
    particleColor: rgb(1.25, 0.62, 0.74),
    lanternIntensity: 1.35,
  },
  {
    index: 2,
    id: 'canal_city',
    label: 'Canal City',
    skyZenith: rgb(0.04, 0.07, 0.14),
    skyMid: rgb(0.13, 0.24, 0.38),
    skyHorizon: rgb(0.46, 0.68, 0.78),
    waterFar: rgb(0.04, 0.11, 0.2),
    waterNear: rgb(0.09, 0.22, 0.32),
    sunColor: rgb(0.88, 1.08, 1.25),
    sunPos: vec2(0.6, 0.68),
    beamIntensity: 0.48,
    particleColor: rgb(0.78, 0.96, 1.15),
    lanternIntensity: 0.9,
  },
  {
    index: 3,
    id: 'calm_belt',
    label: 'Calm Belt',
    skyZenith: rgb(0.02, 0.04, 0.08),
    skyMid: rgb(0.05, 0.09, 0.17),
    skyHorizon: rgb(0.18, 0.28, 0.42),
    waterFar: rgb(0.02, 0.05, 0.1),
    waterNear: rgb(0.05, 0.12, 0.2),
    sunColor: rgb(1.15, 1.25, 1.45),
    sunPos: vec2(0.46, 0.74),
    beamIntensity: 0.22,
    particleColor: rgb(1.35, 0.78, 0.35),
    lanternIntensity: 1.55,
  },
] as const;
