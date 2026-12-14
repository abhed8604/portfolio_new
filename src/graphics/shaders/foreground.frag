#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uFgTexDawn;
uniform sampler2D uFgTexCanals;
uniform sampler2D uFgTexSakura;
uniform sampler2D uFgTexDrum;

uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uLayoutMode;
uniform vec4 uFgWeights;
uniform float uOpacityScale;
uniform vec2 uSunPos;
uniform vec3 uSunColor;
uniform vec3 uRimTint;
uniform vec3 uSkyHorizon;

out vec4 fragColor;

void sampleForegroundSprite(
  sampler2D tex,
  float weight,
  vec2 fgUv,
  vec2 rimStep,
  inout vec3 accumColor,
  inout float accumAlpha
) {
  if (weight <= 0.005) {
    return;
  }
  vec4 c = textureLod(tex, fgUv, 0.25);
  float alpha = c.a * weight;
  if (alpha <= 0.002) {
    return;
  }
  vec2 shifted = clamp(fgUv + rimStep, 0.0, 1.0);
  float shiftedA = textureLod(tex, shifted, 0.35).a;
  float rim = clamp(c.a - shiftedA, 0.0, 1.0);
  vec3 lit = mix(c.rgb, c.rgb * mix(vec3(1.0), uSkyHorizon, 0.18), 0.20);
  lit += uSunColor * uRimTint * rim * 0.26;

  accumColor += lit * alpha;
  accumAlpha += alpha;
}

void main() {
  float totalWeight =
    (uFgWeights.x + uFgWeights.y + uFgWeights.z + uFgWeights.w) * clamp(uOpacityScale, 0.0, 1.0);
  if (totalWeight <= 0.005) {
    discard;
  }

  float isSplit = step(1.5, uLayoutMode);
  float isLandscape = step(2.5, uLayoutMode);
  float isDesktop = isSplit * (1.0 - isLandscape);
  vec2 foreParallax = uPointer * 0.0208;
  float fgW = isDesktop > 0.5 ? 0.44 : (isLandscape > 0.5 ? 0.34 : 0.40);
  float fgH = fgW * uAspect / 1.6;
  float maxH = isDesktop > 0.5 ? 0.50 : (isLandscape > 0.5 ? 0.42 : 0.22);
  if (fgH > maxH) {
    fgH = maxH;
    fgW = fgH * 1.6 / max(0.25, uAspect);
  }

  // Overscan corner beyond (1, 1) so full cursor parallax never exposes a gap at right/top borders
  const vec2 OVERSCAN = vec2(0.022, 0.022);
  vec2 shift = clamp(vec2(foreParallax.x * 0.42, foreParallax.y * 0.28), -OVERSCAN, OVERSCAN);
  vec2 rel = vec2(
    1.0 - ((1.0 + OVERSCAN.x - vUv.x) + shift.x) / max(0.001, fgW + OVERSCAN.x),
    1.0 - ((1.0 + OVERSCAN.y - vUv.y) + shift.y) / max(0.001, fgH + OVERSCAN.y)
  );

  if (rel.x < 0.0 || rel.x > 1.0 || rel.y < 0.0 || rel.y > 1.0) {
    discard;
  }

  // Wind sway anchored firmly to top-right viewport hinge (1, 1); zero sway on Water 7 stone arch (.y)
  float hangDist = clamp(1.0 - min(rel.x, rel.y), 0.0, 1.0);
  float leafWeight = clamp(uFgWeights.x + uFgWeights.z + uFgWeights.w * 0.65, 0.0, 1.0);
  float sway = sin(uTime * 0.78 + rel.x * 4.2 + rel.y * 3.1) * 0.011 * hangDist * leafWeight;
  vec2 fgUv = clamp(rel + vec2(sway, sway * 0.45), 0.0, 1.0);

  vec2 dirToSun = normalize(vec2((uSunPos.x - vUv.x) * uAspect, uSunPos.y - vUv.y) + vec2(0.0001));
  vec2 rimStep = vec2(dirToSun.x / 1.6, dirToSun.y) * 0.012;

  vec3 accumColor = vec3(0.0);
  float accumAlpha = 0.0;
  sampleForegroundSprite(uFgTexDawn, uFgWeights.x, fgUv, rimStep, accumColor, accumAlpha);
  sampleForegroundSprite(uFgTexCanals, uFgWeights.y, fgUv, rimStep, accumColor, accumAlpha);
  sampleForegroundSprite(uFgTexSakura, uFgWeights.z, fgUv, rimStep, accumColor, accumAlpha);
  sampleForegroundSprite(uFgTexDrum, uFgWeights.w, fgUv, rimStep, accumColor, accumAlpha);

  if (accumAlpha <= 0.01) {
    discard;
  }

  vec3 finalCol = accumColor / max(0.001, accumAlpha);
  float finalAlpha =
    clamp(accumAlpha * clamp(uOpacityScale, 0.0, 1.0), 0.0, 1.0) *
    smoothstep(0.0, 0.08, rel.x) *
    smoothstep(0.0, 0.08, rel.y);
  if (finalAlpha <= 0.01) {
    discard;
  }

  fragColor = vec4(finalCol, finalAlpha);
}
