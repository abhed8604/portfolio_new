export const TUNING = {
  desktopCellSize: 5,
  mobileCellSize: 4,
  maxCells: 68000,
  maxDpr: 2,
  horizonY: 0.48,
  shipWaterlineY: 0.29,
  shipDesktopX: 0.73,
  shipMobileX: 0.60,
  dotMinRadius: 0.34,
  dotMaxRadius: 0.48,
  dotEdgeSoftness: 0.10,
  gapFloor: 0.12,
  dotPeak: 1.32,
  bloomThresholdHDR: 0.92,
  bloomThresholdLDR: 0.72,
  bloomIntensity: 0.85,
  saturationBoost: 1.24,
  vignetteStrength: 0.14,
  particleCount: 240,
  scrollDamping: 0.18,
} as const;

export type TuningConfig = typeof TUNING;
