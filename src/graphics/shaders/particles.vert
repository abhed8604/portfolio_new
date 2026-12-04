#version 300 es
precision highp float;

layout(location = 0) in vec2 aSeedPos;
layout(location = 1) in float aSeedPhase;
layout(location = 2) in float aSeedSpeed;

uniform float uTime;
uniform vec2 uParticleDrift;
uniform float uWinterSparkle;

out float vSeedPhase;
out float vAlpha;

void main() {
  // Serene organic harmonic sway + gentle alpine flutter in Drum Peaks winter wind
  float sway =
    sin(uTime * 0.62 + aSeedPhase * 12.566) * 0.026 +
    cos(uTime * 0.36 + aSeedPhase * 6.283) * 0.012 +
    sin(uTime * 1.25 + aSeedPhase * 18.84) * 0.015 * uWinterSparkle;
  float x = fract(aSeedPos.x + uParticleDrift.x * aSeedSpeed + sway);
  float y = fract(aSeedPos.y + uParticleDrift.y * aSeedSpeed);

  float edgeFadeX = smoothstep(0.0, 0.08, x) * smoothstep(1.0, 0.92, x);
  float edgeFadeY = smoothstep(0.05, 0.20, y) * smoothstep(1.0, 0.88, y);
  float twinkle = 0.76 + 0.24 * sin(uTime * 1.10 + aSeedPhase * 21.0);

  vSeedPhase = aSeedPhase;
  vAlpha = edgeFadeX * edgeFadeY * twinkle * mix(0.76, 0.86, uWinterSparkle);

  gl_Position = vec4(vec2(x, y) * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = mix(1.8, 3.3, fract(aSeedPhase * 7.13));
}
