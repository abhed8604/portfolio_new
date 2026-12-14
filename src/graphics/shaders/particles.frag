#version 300 es
precision highp float;

in float vSeedPhase;
in float vAlpha;
in float vTumble;

uniform vec3 uParticleColor;
uniform float uWinterSparkle;
uniform float uSignalPulse;
uniform float uChapterWeights[5];

out vec4 fragColor;

void main() {
  vec2 d = gl_PointCoord - 0.5;
  // Subtle 2D petal elongation during Wano Twilight
  d.x /= max(0.38, mix(1.0, vTumble, uChapterWeights[2]));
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
  // Wano warm amber embers mixed into lower petal split
  vec3 wanoEmber = mix(vec3(1.12, 0.72, 0.94), vec3(1.58, 0.92, 0.36), step(0.74, seedSplit));
  tintShift = mix(tintShift, wanoEmber, uChapterWeights[2] * 0.55);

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
