export const TUNING = {
  desktopCellSize: 6,
  mobileCellSize: 5,
  maxCells: 55000,
  maxDpr: 2,
  horizonY: 0.42,
  shipWaterlineY: 0.34,
  shipDesktopX: 0.72,
  shipMobileX: 0.5,
  dotMinRadius: 0.33,
  dotMaxRadius: 0.47,
  dotEdgeSoftness: 0.08,
  gapFloor: 0.16,
  dotPeak: 1.3,
  bloomThresholdHDR: 0.72,
  bloomThresholdLDR: 0.58,
  bloomIntensity: 0.88,
  saturationBoost: 1.18,
  vignetteStrength: 0.16,
  particleCount: 104,
  scrollDamping: 0.085,
} as const;

export type TuningConfig = typeof TUNING;
