#version 300 es
precision highp float;

in float vSeedPhase;
in float vAlpha;

uniform vec3 uParticleColor;

out vec4 fragColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d) * 2.0;
  if (r > 1.0) {
    discard;
  }

  float falloff = exp(-r * r * 2.8) * smoothstep(1.0, 0.25, r);
  vec3 tintShift = mix(
    vec3(1.12, 0.95, 0.86),
    vec3(0.90, 1.10, 1.12),
    fract(vSeedPhase * 13.71)
  );

  fragColor = vec4(uParticleColor * tintShift, falloff * vAlpha);
}
