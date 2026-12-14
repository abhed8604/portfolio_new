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
uniform float uBloomScale;
uniform float uSaturationBoost;
uniform float uVignetteStrength;
uniform float uLayoutMode;
uniform float uContentEdgeX;
uniform float uHorizonY;
uniform float uChapterProgress;
uniform float uUiScrim;
uniform float uChartRoom;
uniform float uReveal;

out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Chroma-preserving filmic luminance curve (vibrant highlights & midtone saturation)
vec3 chromaToneMap(vec3 hdr) {
  float luma = max(0.0001, dot(hdr, vec3(0.2126, 0.7152, 0.0722)));
  float targetLuma = luma / (1.0 + luma * 0.36);
  vec3 mapped = hdr * (targetLuma / luma);
  float coreWhiten = smoothstep(2.6, 6.5, luma) * 0.07;
  mapped = mix(mapped, vec3(min(targetLuma, 1.0)), coreWhiten);
  return pow(clamp(mapped, 0.0, 1.0), vec3(1.03));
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

  // Subtle wide edge gradient: left side on desktop/landscape, top side on mobile/tablet
  float isSplit = step(1.5, uLayoutMode);
  float isLandscape = step(2.5, uLayoutMode);
  float isTablet = step(0.5, uLayoutMode) * (1.0 - isSplit);
  float wideEnd = max(0.56, uContentEdgeX + 0.14);
  float wideMask = smoothstep(wideEnd, 0.04, vUv.x);
  float tallMask = smoothstep(0.28, 0.92, vUv.y);
  float textZone = mix(tallMask, wideMask, isSplit) * clamp(uUiScrim, 0.0, 1.0);

  float soften = max(textZone * 0.22, clamp(uChartRoom, 0.0, 1.0) * 0.62);
  float localGap = mix(uGapFloor, 0.26, soften);
  float localPeak = mix(uDotPeak, 1.20, soften);
  vec3 dots = cellColor * mix(localGap, localPeak, dotMask);

  // Colored bloom halation blended AFTER dot mask & scaled per chapter
  vec3 bloomHalf = texture(uBloomHalfTex, vUv).rgb;
  vec3 bloomQuarter = texture(uBloomQuarterTex, vUv).rgb;
  vec3 bloom = bloomHalf * 0.44 + bloomQuarter * 0.56;
  vec3 hdr = dots + bloom * (uBloomIntensity * uBloomScale);

  vec3 mapped = chromaToneMap(hdr);
  float mappedLuma = dot(mapped, vec3(0.2126, 0.7152, 0.0722));
  vec3 vivid = clamp(mix(vec3(mappedLuma), mapped, uSaturationBoost), 0.0, 1.0);

  // Subtle cool-navy edge gradient (very gentle dimming behind left desktop / top mobile region)
  vec2 centered = vUv - 0.5;
  float radialVig = dot(centered, centered) * uVignetteStrength * 1.90;
  float textMask = isSplit > 0.5 ? wideMask : tallMask;
  float baseScrim = isLandscape > 0.5
    ? wideMask * 0.22
    : (isSplit > 0.5 ? wideMask * 0.22 : (isTablet > 0.5 ? tallMask * 0.24 : tallMask * 0.25));
  float dawnBoost = (1.0 - smoothstep(0.0, 0.75, uChapterProgress)) * 0.05 * textMask;
  float scrimStrength = min(0.30, baseScrim + dawnBoost);
  float scrimFactor = scrimStrength * clamp(uUiScrim, 0.0, 1.0) * (1.0 - clamp(uChartRoom, 0.0, 1.0));
  vec3 scrimAtten = mix(vec3(1.0), vec3(0.42, 0.48, 0.60), scrimFactor);
  vivid *= max(0.0, 1.0 - radialVig) * scrimAtten;

  // Calm midnight-navy nautical blueprint overlay when reading a Ship's Log case study
  if (uChartRoom > 0.005) {
    float gridX = smoothstep(0.988, 1.0, cos(vUv.x * 16.0 * 3.14159));
    float gridY = smoothstep(0.988, 1.0, cos(vUv.y * 10.0 * 3.14159));
    float chartLines = max(gridX, gridY);
    vec3 calmed = vivid * vec3(0.14, 0.18, 0.26) + vec3(0.015, 0.032, 0.064);
    calmed += vec3(0.035, 0.06, 0.09) * chartLines;
    vivid = mix(vivid, calmed, clamp(uChartRoom, 0.0, 1.0));
  }

  // Smooth horizon-outward reveal on cold startup
  if (uReveal < 0.999) {
    float distFromHoriz = abs(vUv.y - uHorizonY);
    float revealMask = smoothstep(uReveal * 1.15 - 0.35, uReveal * 1.15 + 0.05, 1.0 - distFromHoriz);
    vivid = mix(vec3(0.035, 0.051, 0.082), vivid, clamp(revealMask + uReveal * 0.25, 0.0, 1.0));
  }

  // Triangular hash dither (~ +/- 0.5 / 255) eliminates 8-bit sky gradient banding
  float tpdf = hash12(gl_FragCoord.xy) + hash12(gl_FragCoord.xy + vec2(37.1, 17.3)) - 1.0;
  vivid = clamp(vivid + tpdf * (0.5 / 255.0), 0.0, 1.0);

  fragColor = vec4(vivid, 1.0);
}
