export const TUNING = {
  desktopCellSize: 6,
  mobileCellSize: 5,
  maxCells: 55000,
  maxDpr: 2,
  horizonY: 0.42,
  shipWaterlineY: 0.34,
  shipDesktopX: 0.72,
  shipMobileX: 0.5,
  dotMinRadius: 0.32,
  dotMaxRadius: 0.46,
  dotEdgeSoftness: 0.08,
  gapFloor: 0.14,
  dotPeak: 1.26,
  bloomThresholdHDR: 0.85,
  bloomThresholdLDR: 0.68,
  bloomIntensity: 0.72,
  vignetteStrength: 0.22,
  particleCount: 104,
  scrollDamping: 0.085,
} as const;

export type TuningConfig = typeof TUNING;
