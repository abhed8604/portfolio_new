#version 300 es
precision highp float;

layout(location = 0) in vec2 aSeedPos;
layout(location = 1) in float aSeedPhase;
layout(location = 2) in float aSeedSpeed;

uniform float uTime;
uniform vec2 uParticleDrift;

out float vSeedPhase;
out float vAlpha;

void main() {
  // Serene organic harmonic sway + continuous CPU-integrated climate drift
  float sway =
    sin(uTime * 0.58 + aSeedPhase * 12.566) * 0.024 +
    cos(uTime * 0.34 + aSeedPhase * 6.283) * 0.011;
  float x = fract(aSeedPos.x + uParticleDrift.x * aSeedSpeed + sway);
  float y = fract(aSeedPos.y + uParticleDrift.y * aSeedSpeed);

  float edgeFadeX = smoothstep(0.0, 0.08, x) * smoothstep(1.0, 0.92, x);
  float edgeFadeY = smoothstep(0.06, 0.22, y) * smoothstep(1.0, 0.88, y);
  float twinkle = 0.78 + 0.22 * sin(uTime * 1.05 + aSeedPhase * 21.0);

  vSeedPhase = aSeedPhase;
  vAlpha = edgeFadeX * edgeFadeY * twinkle * 0.72;

  gl_Position = vec4(vec2(x, y) * 2.0 - 1.0, 0.0, 1.0);
  gl_PointSize = mix(1.9, 3.1, fract(aSeedPhase * 7.13));
}
