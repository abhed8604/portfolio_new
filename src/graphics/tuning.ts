export const TUNING = {
  desktopCellSize: 6,
  mobileCellSize: 5,
  maxCells: 55000,
  maxDpr: 2,
  horizonY: 0.42,
  shipWaterlineY: 0.34,
  shipDesktopX: 0.75,
  shipMobileX: 0.5,
  dotMinRadius: 0.36,
  dotMaxRadius: 0.48,
  dotEdgeSoftness: 0.11,
  gapFloor: 0.25,
  dotPeak: 1.15,
  bloomThresholdHDR: 0.86,
  bloomThresholdLDR: 0.66,
  bloomIntensity: 0.78,
  saturationBoost: 1.10,
  vignetteStrength: 0.13,
  particleCount: 110,
  scrollDamping: 0.055,
} as const;

export type TuningConfig = typeof TUNING;
