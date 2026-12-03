#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uSceneTex;
uniform sampler2D uBloomHalfTex;
uniform sampler2D uBloomQuarterTex;
uniform vec2 uGridSize;

uniform float uDotMinRadius;
uniform float uDotMaxRadius;
uniform float uDotEdgeSoftness;
uniform float uGapFloor;
uniform float uDotPeak;
uniform float uBloomIntensity;
uniform float uSaturationBoost;
uniform float uVignetteStrength;
uniform float uIsDesktop;

out vec4 fragColor;

vec3 acesToneMap(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 cellCoord = vUv * uGridSize;
  vec2 cellCenterUv = (floor(cellCoord) + 0.5) / uGridSize;
  vec2 cellOffset = fract(cellCoord) - 0.5;
  float dist = length(cellOffset);

  vec3 cellColor = texture(uSceneTex, cellCenterUv).rgb;
  float luma = dot(cellColor, vec3(0.2126, 0.7152, 0.0722));

  float dotRadius = mix(uDotMinRadius, uDotMaxRadius, clamp(luma, 0.0, 1.0));
  float dotMask = 1.0 - smoothstep(dotRadius - uDotEdgeSoftness, dotRadius + uDotEdgeSoftness, dist);

  vec3 dots = cellColor * mix(uGapFloor, uDotPeak, dotMask);

  // Soft dreamy film halation blended AFTER the dot mask
  vec3 bloomHalf = texture(uBloomHalfTex, vUv).rgb;
  vec3 bloomQuarter = texture(uBloomQuarterTex, vUv).rgb;
  vec3 bloom = bloomHalf * 0.44 + bloomQuarter * 0.56;
  bloom = mix(bloom, bloom * vec3(1.05, 0.99, 0.92), 0.40);
  vec3 hdr = dots + bloom * uBloomIntensity;

  // Saturation-preserving filmic ACES tone mapping
  vec3 mapped = acesToneMap(hdr);
  float mappedLuma = dot(mapped, vec3(0.2126, 0.7152, 0.0722));
  vec3 vivid = clamp(mix(vec3(mappedLuma), mapped, uSaturationBoost), 0.0, 1.0);

  // Gentle edge framing vignette and subtle left editorial contrast aid
  vec2 centered = vUv - 0.5;
  float radialVig = dot(centered, centered) * uVignetteStrength * 2.05;
  float leftReadability = uIsDesktop > 0.5 ? smoothstep(0.46, 0.04, vUv.x) * 0.07 : 0.0;
  vivid *= max(0.0, 1.0 - radialVig - leftReadability);

  fragColor = vec4(vivid, 1.0);
}
