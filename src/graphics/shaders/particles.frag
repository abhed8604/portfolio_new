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

  float falloff = exp(-r * r * 3.6) * smoothstep(1.0, 0.30, r);
  vec3 tintShift = mix(
    vec3(1.14, 0.94, 0.84),
    vec3(0.88, 1.12, 1.14),
    fract(vSeedPhase * 13.71)
  );

  fragColor = vec4(uParticleColor * tintShift, falloff * vAlpha);
}
