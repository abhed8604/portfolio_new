#version 300 es
precision highp float;

layout(location = 0) in vec2 aSeedPos;
layout(location = 1) in float aSeedPhase;
layout(location = 2) in float aSeedSpeed;

uniform float uTime;
uniform float uStarIntensity;

out float vSeedPhase;
out float vAlpha;

void main() {
  float riseMode = smoothstep(0.3, 0.8, uStarIntensity);
  float t = uTime * aSeedSpeed * 0.065;

  // Drift diagonally across the breeze, or gently upward for night lantern embers
  float sway = sin(uTime * 1.35 + aSeedPhase * 12.566) * 0.025;
  float x = fract(aSeedPos.x + t * (1.15 - riseMode * 0.85) + sway);
  float fallY = fract(aSeedPos.y - t * 0.42);
  float riseY = fract(aSeedPos.y + t * 0.58);
  float y = mix(fallY, riseY, riseMode);

  // Soft edge fade so wrapped particles enter and exit seamlessly
  float edgeFadeX = smoothstep(0.0, 0.08, x) * smoothstep(1.0, 0.92, x);
  float edgeFadeY = smoothstep(0.06, 0.22, y) * smoothstep(1.0, 0.88, y);
  float twinkle = 0.68 + 0.32 * sin(uTime * 2.4 + aSeedPhase * 21.0);

  vSeedPhase = aSeedPhase;
  vAlpha = edgeFadeX * edgeFadeY * twinkle * 0.78;

  gl_Position = vec4(vec2(x, y) * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = mix(1.8, 2.6, fract(aSeedPhase * 7.13));
}
