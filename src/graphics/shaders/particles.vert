#version 300 es
precision highp float;

layout(location = 0) in vec2 aSeedPos;
layout(location = 1) in float aSeedPhase;
layout(location = 2) in float aSeedSpeed;

uniform float uTime;
uniform vec2 uParticleDrift;
uniform float uWinterSparkle;
uniform float uChapterWeights[5];

out float vSeedPhase;
out float vAlpha;
out float vTumble;

void main() {
  float wDawn = uChapterWeights[0];
  float wWater = uChapterWeights[1];
  float wWano = uChapterWeights[2];
  float wDrum = uChapterWeights[3];
  float wCalm = uChapterWeights[4];

  // Chapter-specific sway & vertical shaping
  float dawnSway = sin(uTime * 0.62 + aSeedPhase * 12.566) * 0.022;
  float waterSpray = sin(uTime * 1.45 + aSeedPhase * 16.0) * 0.018 * wWater;
  float wanoSway = sin(uTime * 0.95 + aSeedPhase * 14.0) * 0.030 * wWano;
  float drumSlant = (sin(uTime * 1.25 + aSeedPhase * 18.84) * 0.018 - 0.015 * aSeedSpeed) * wDrum;
  float calmStill = mix(1.0, 0.18, wCalm);

  float sway = (dawnSway + cos(uTime * 0.36 + aSeedPhase * 6.283) * 0.012 + waterSpray + wanoSway + drumSlant) * calmStill;
  float x = fract(aSeedPos.x + uParticleDrift.x * aSeedSpeed * calmStill + sway);
  float rawY = fract(aSeedPos.y + uParticleDrift.y * aSeedSpeed * calmStill);

  // Water 7 spray concentrates slightly closer to horizon/water; Calm Belt splits high stars & deep bio flecks
  float y = rawY;
  if (wWater > 0.5 && aSeedPhase < 0.65) {
    y = mix(rawY, 0.28 + rawY * 0.32, (wWater - 0.5) * 1.4);
  }

  float edgeFadeX = smoothstep(0.0, 0.08, x) * smoothstep(1.0, 0.92, x);
  float edgeFadeY = smoothstep(0.04, 0.18, y) * smoothstep(1.0, 0.88, y);

  float twinkleRate = mix(1.10, 2.20, wCalm);
  float twinkle = 0.72 + 0.28 * sin(uTime * twinkleRate + aSeedPhase * 21.0);
  float petalTumble = mix(1.0, 0.45 + 0.55 * abs(cos(uTime * 2.1 + aSeedPhase * 17.3)), wWano);

  vSeedPhase = aSeedPhase;
  vTumble = petalTumble;
  vAlpha = edgeFadeX * edgeFadeY * twinkle * petalTumble * mix(0.74, 0.88, max(wDrum, wCalm * 0.8));

  gl_Position = vec4(vec2(x, y) * 2.0 - 1.0, 0.0, 1.0);
  float depthPlaneSize = mix(1.8, 3.4, fract(aSeedPhase * 7.13));
  float drumSizeBoost = mix(1.0, 1.18, step(0.55, aSeedSpeed) * wDrum);
  gl_PointSize = depthPlaneSize * drumSizeBoost * (1.0 - wCalm * 0.15);
}
