#version 300 es
precision highp float;

in float vSeedPhase;
in float vAlpha;

uniform vec3 uParticleColor;
uniform float uWinterSparkle;
uniform float uSignalPulse;

out vec4 fragColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  float r = length(d) * 2.0;
  if (r > 1.0) {
    discard;
  }

  float falloff = exp(-r * r * 2.6) * smoothstep(1.0, 0.22, r);
  float seedSplit = fract(vSeedPhase * 13.71);
  vec3 tintShift = mix(
    vec3(1.14, 0.95, 0.88),
    vec3(0.90, 1.12, 1.14),
    seedSplit
  );
  // Drum Peaks: crisp icy snow crystals paired with soft pale rose-peach winter sakura petals
  vec3 winterFlakeTint = mix(
    vec3(1.16, 1.22, 1.32),
    vec3(1.22, 0.90, 0.96),
    smoothstep(0.45, 0.85, seedSplit)
  );
  vec3 finalTint = mix(tintShift, winterFlakeTint, clamp(uWinterSparkle, 0.0, 1.0));
  vec3 emberCol = mix(uParticleColor * finalTint, vec3(1.52, 1.12, 0.48), clamp(uSignalPulse, 0.0, 1.0) * 0.55);

  fragColor = vec4(emberCol, falloff * vAlpha * (1.0 + uSignalPulse * 0.25));
}
