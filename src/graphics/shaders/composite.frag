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
uniform float uUiScrim;
uniform float uChartRoom;

out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Chroma-preserving filmic luminance curve (avoids pale pastel desaturation in Wano/Dawn skies)
vec3 chromaToneMap(vec3 hdr) {
  float luma = max(0.0001, dot(hdr, vec3(0.2126, 0.7152, 0.0722)));
  float targetLuma = luma / (1.0 + luma * 0.42);
  vec3 mapped = hdr * (targetLuma / luma);
  float coreWhiten = smoothstep(2.4, 6.2, luma) * 0.08;
  mapped = mix(mapped, vec3(min(targetLuma, 1.0)), coreWhiten);
  return pow(clamp(mapped, 0.0, 1.0), vec3(1.06));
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

  // Colored bloom halation blended AFTER dot mask so bright lanterns/sakura/moon glow cleanly
  vec3 bloomHalf = texture(uBloomHalfTex, vUv).rgb;
  vec3 bloomQuarter = texture(uBloomQuarterTex, vUv).rgb;
  vec3 bloom = bloomHalf * 0.44 + bloomQuarter * 0.56;
  vec3 hdr = dots + bloom * uBloomIntensity;

  vec3 mapped = chromaToneMap(hdr);
  float mappedLuma = dot(mapped, vec3(0.2126, 0.7152, 0.0722));
  vec3 vivid = clamp(mix(vec3(mappedLuma), mapped, uSaturationBoost), 0.0, 1.0);

  // Dynamic UI contrast zone in the shader itself (smoothly relaxes to 0 in Scene View)
  vec2 centered = vUv - 0.5;
  float radialVig = dot(centered, centered) * uVignetteStrength * 1.90;
  float desktopScrim = uIsDesktop > 0.5 ? smoothstep(0.54, 0.06, vUv.x) * 0.36 : 0.0;
  float mobileScrim = uIsDesktop <= 0.5 ? 0.15 : 0.0;
  float scrimFactor = (desktopScrim + mobileScrim) * clamp(uUiScrim, 0.0, 1.0) * (1.0 - clamp(uChartRoom, 0.0, 1.0));
  vivid *= max(0.0, 1.0 - radialVig - scrimFactor);

  // Calm midnight-navy nautical blueprint overlay when reading a Ship's Log case study
  if (uChartRoom > 0.005) {
    float gridX = smoothstep(0.988, 1.0, cos(vUv.x * 16.0 * 3.14159));
    float gridY = smoothstep(0.988, 1.0, cos(vUv.y * 10.0 * 3.14159));
    float chartLines = max(gridX, gridY);
    vec3 calmed = vivid * vec3(0.20, 0.25, 0.34) + vec3(0.015, 0.032, 0.064);
    calmed += vec3(0.07, 0.12, 0.17) * chartLines;
    vivid = mix(vivid, calmed, clamp(uChartRoom, 0.0, 1.0));
  }

  // Triangular hash dither (~ +/- 0.5 / 255) eliminates 8-bit sky gradient banding
  float tpdf = hash12(gl_FragCoord.xy) + hash12(gl_FragCoord.xy + vec2(37.1, 17.3)) - 1.0;
  vivid = clamp(vivid + tpdf * (0.5 / 255.0), 0.0, 1.0);

  fragColor = vec4(vivid, 1.0);
}
