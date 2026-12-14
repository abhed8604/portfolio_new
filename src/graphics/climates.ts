import {
  CHAPTERS,
  type ChapterConfig,
  type ChapterSectionId,
  type ClimateId,
  type ClimatePreset,
  type RgbColor,
} from '../config/chapters';

export {
  CHAPTERS,
  type ChapterConfig,
  type ChapterSectionId,
  type ClimateId,
  type ClimatePreset,
  type RgbColor,
};

export const CLIMATES = CHAPTERS;

export interface MutableClimateState {
  skyZenith: [number, number, number];
  skyTop: [number, number, number];
  skyMid: [number, number, number];
  skyHorizon: [number, number, number];
  horizonHaze: [number, number, number];
  waterFar: [number, number, number];
  waterNear: [number, number, number];
  islandShadow: [number, number, number];
  islandMid: [number, number, number];
  islandHighlight: [number, number, number];
  rimTint: [number, number, number];
  sunColor: [number, number, number];
  sunPos: [number, number];
  beamIntensity: number;
  starIntensity: number;
  cliffLanterns: number;
  lanternIntensity: number;
  sailTint: [number, number, number];
  islandT: number;
  shipT: number;
  sunT: number;
  shipX: number;
  shipScale: number;
  particleColor: [number, number, number];
  particleDrift: [number, number];
  bloomScale: number;
  waveSpeed: number;
  waveAmp: number;
}

export function createMutableClimateState(): MutableClimateState {
  const c = CHAPTERS[0];
  return {
    skyZenith: [c.skyZenith[0], c.skyZenith[1], c.skyZenith[2]],
    skyTop: [c.skyTop[0], c.skyTop[1], c.skyTop[2]],
    skyMid: [c.skyMid[0], c.skyMid[1], c.skyMid[2]],
    skyHorizon: [c.skyHorizon[0], c.skyHorizon[1], c.skyHorizon[2]],
    horizonHaze: [c.horizonHaze[0], c.horizonHaze[1], c.horizonHaze[2]],
    waterFar: [c.waterFar[0], c.waterFar[1], c.waterFar[2]],
    waterNear: [c.waterNear[0], c.waterNear[1], c.waterNear[2]],
    islandShadow: [c.islandShadow[0], c.islandShadow[1], c.islandShadow[2]],
    islandMid: [c.islandMid[0], c.islandMid[1], c.islandMid[2]],
    islandHighlight: [c.islandHighlight[0], c.islandHighlight[1], c.islandHighlight[2]],
    rimTint: [c.rimTint[0], c.rimTint[1], c.rimTint[2]],
    sunColor: [c.sunColor[0], c.sunColor[1], c.sunColor[2]],
    sunPos: [c.sunPos[0], c.sunPos[1]],
    beamIntensity: c.beamIntensity,
    starIntensity: c.starIntensity,
    cliffLanterns: c.cliffLanterns,
    lanternIntensity: c.lanternIntensity,
    sailTint: [c.sailTint[0], c.sailTint[1], c.sailTint[2]],
    islandT: c.islandT,
    shipT: c.shipT,
    sunT: c.sunT,
    shipX: c.shipX,
    shipScale: c.shipScale,
    particleColor: [c.particleColor[0], c.particleColor[1], c.particleColor[2]],
    particleDrift: [c.particleDrift[0], c.particleDrift[1]],
    bloomScale: c.bloomScale,
    waveSpeed: c.waveSpeed,
    waveAmp: c.waveAmp,
  };
}

function lerpVec3(
  out: [number, number, number],
  a: RgbColor,
  b: RgbColor,
  t: number,
): void {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
  out[2] = a[2] + (b[2] - a[2]) * t;
}

function lerpVec2(
  out: [number, number],
  a: readonly [number, number],
  b: readonly [number, number],
  t: number,
): void {
  out[0] = a[0] + (b[0] - a[0]) * t;
  out[1] = a[1] + (b[1] - a[1]) * t;
}

export function interpolateClimate(
  primaryIndex: number,
  secondaryIndex: number,
  blend: number,
  out: MutableClimateState,
): void {
  const a = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, primaryIndex))];
  const b = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, secondaryIndex))];
  const t = Math.max(0, Math.min(1, blend));

  lerpVec3(out.skyZenith, a.skyZenith, b.skyZenith, t);
  lerpVec3(out.skyTop, a.skyTop, b.skyTop, t);
  lerpVec3(out.skyMid, a.skyMid, b.skyMid, t);
  lerpVec3(out.skyHorizon, a.skyHorizon, b.skyHorizon, t);
  lerpVec3(out.horizonHaze, a.horizonHaze, b.horizonHaze, t);
  lerpVec3(out.waterFar, a.waterFar, b.waterFar, t);
  lerpVec3(out.waterNear, a.waterNear, b.waterNear, t);
  lerpVec3(out.islandShadow, a.islandShadow, b.islandShadow, t);
  lerpVec3(out.islandMid, a.islandMid, b.islandMid, t);
  lerpVec3(out.islandHighlight, a.islandHighlight, b.islandHighlight, t);
  lerpVec3(out.rimTint, a.rimTint, b.rimTint, t);
  lerpVec3(out.sunColor, a.sunColor, b.sunColor, t);
  lerpVec2(out.sunPos, a.sunPos, b.sunPos, t);

  out.beamIntensity = a.beamIntensity + (b.beamIntensity - a.beamIntensity) * t;
  out.starIntensity = a.starIntensity + (b.starIntensity - a.starIntensity) * t;
  out.cliffLanterns = a.cliffLanterns + (b.cliffLanterns - a.cliffLanterns) * t;
  out.lanternIntensity = a.lanternIntensity + (b.lanternIntensity - a.lanternIntensity) * t;

  lerpVec3(out.sailTint, a.sailTint, b.sailTint, t);
  out.islandT = a.islandT + (b.islandT - a.islandT) * t;
  out.shipT = a.shipT + (b.shipT - a.shipT) * t;
  out.sunT = a.sunT + (b.sunT - a.sunT) * t;
  out.shipX = a.shipX + (b.shipX - a.shipX) * t;
  out.shipScale = a.shipScale + (b.shipScale - a.shipScale) * t;

  lerpVec3(out.particleColor, a.particleColor, b.particleColor, t);
  lerpVec2(out.particleDrift, a.particleDrift, b.particleDrift, t);
  out.bloomScale = a.bloomScale + (b.bloomScale - a.bloomScale) * t;
  out.waveSpeed = a.waveSpeed + (b.waveSpeed - a.waveSpeed) * t;
  out.waveAmp = a.waveAmp + (b.waveAmp - a.waveAmp) * t;
}
