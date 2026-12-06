#version 300 es
precision highp float;

in vec2 vUv;

uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uHorizonY;
uniform float uScrollProgress;
uniform float uTransitionMist;
uniform float uChapterWeights[5];

uniform vec3 uSkyZenith;
uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform vec3 uHorizonHaze;
uniform vec3 uWaterFar;
uniform vec3 uWaterNear;

uniform vec3 uIslandShadowA;
uniform vec3 uIslandMidA;
uniform vec3 uIslandHighlightA;
uniform vec3 uRimTintA;
uniform float uCliffLanternsA;
uniform float uLanternIntensityA;
uniform float uChapterIndexA;

uniform vec3 uIslandShadowB;
uniform vec3 uIslandMidB;
uniform vec3 uIslandHighlightB;
uniform vec3 uRimTintB;
uniform float uCliffLanternsB;
uniform float uLanternIntensityB;
uniform float uChapterIndexB;

uniform vec3 uSunColor;
uniform vec2 uSunPos;
uniform float uBeamIntensity;
uniform float uStarIntensity;

uniform sampler2D uIslandTexA;
uniform sampler2D uIslandTexB;
uniform float uIslandAspectA;
uniform float uIslandAspectB;
uniform float uIslandPanA;
uniform float uIslandPanB;
uniform float uIslandScaleB;
uniform float uIslandOpacityA;
uniform float uIslandOpacityB;
uniform float uIslandExtraHazeB;
uniform float uClimateBlend;

out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    value += amp * valueNoise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

vec4 sampleIslandSprite(
  sampler2D tex,
  float islandAspect,
  float panX,
  float islandScale,
  vec2 uv,
  vec2 midParallax,
  out vec2 outIslandUv
) {
  float isDesktop = step(1.1, uAspect);
  float maxW = mix(0.94, 0.56, isDesktop);
  float boxH = min(0.36, maxW * uAspect / max(0.25, islandAspect)) * islandScale;
  float boxW = boxH * islandAspect / uAspect;
  float centerX = mix(0.50, 0.68, isDesktop) + panX + midParallax.x * mix(0.45, 1.0, islandScale);

  vec2 islandUv = vec2(
    (uv.x - (centerX - boxW * 0.5)) / max(0.001, boxW),
    (uv.y - uHorizonY) / max(0.001, boxH)
  );
  outIslandUv = islandUv;

  float inBounds =
    step(0.0, islandUv.x) * step(islandUv.x, 1.0) *
    step(0.0, islandUv.y) * step(islandUv.y, 1.0);
  vec4 sampled = textureLod(tex, clamp(islandUv, 0.0, 1.0), mix(0.85, 0.35, islandScale));
  sampled.a *= inBounds;
  return sampled;
}

// Procedural 4-sail wooden windmill rotor mask & shade centered on hub (0,0) in aspect-corrected coords
void evalWindmillRotor(vec2 delta, float theta, out float outMask, out float outIsTimber) {
  float r = length(delta);
  outMask = 0.0;
  outIsTimber = 0.0;
  if (r > 0.225) {
    return;
  }

  float hub = 1.0 - smoothstep(0.017, 0.022, r);
  float c = cos(theta);
  float s = sin(theta);
  vec2 b0 = vec2(c * delta.x - s * delta.y, s * delta.x + c * delta.y);
  vec2 b1 = vec2(-b0.y, b0.x);
  vec2 b2 = -b0;
  vec2 b3 = vec2(b0.y, -b0.x);

  float spars = 0.0;
  float sails = 0.0;

  for (int i = 0; i < 4; i++) {
    vec2 b = i == 0 ? b0 : (i == 1 ? b1 : (i == 2 ? b2 : b3));
    float sparBand = (1.0 - smoothstep(0.005, 0.009, abs(b.x))) *
      smoothstep(0.014, 0.022, b.y) * smoothstep(0.214, 0.206, b.y);
    float rib = step(0.43, abs(fract(b.y * 28.0) - 0.5)) *
      smoothstep(0.004, 0.008, b.x) * smoothstep(0.044, 0.039, b.x) *
      smoothstep(0.046, 0.052, b.y) * smoothstep(0.205, 0.198, b.y);
    float sailBand = smoothstep(0.005, 0.010, b.x) * smoothstep(0.045, 0.039, b.x) *
      smoothstep(0.046, 0.054, b.y) * smoothstep(0.206, 0.198, b.y);
    spars = max(spars, max(sparBand, rib * 0.85));
    sails = max(sails, sailBand * (1.0 - rib * 0.72));
  }

  outMask = clamp(max(hub, max(spars, sails)), 0.0, 1.0);
  outIsTimber = clamp(max(hub, spars), 0.0, 1.0);
}

// Layer 1: Far distant horizon silhouettes (0.22x parallax + atmospheric haze)
vec3 paintFarHorizon(vec2 uv, vec3 sky, vec3 horizonMistColor, vec2 farParallax) {
  float fx = uv.x + farParallax.x;
  float fy = uv.y - uHorizonY + farParallax.y * 0.35;
  float skyT = clamp((uv.y - uHorizonY) / max(0.001, 1.0 - uHorizonY), 0.0, 1.0);
  float isDesktop = step(1.1, uAspect);

  // Ch 0: Conical Mt. Colubo rising behind Foosha on the left shoulder + East Blue headlands
  float coluboCx = mix(0.28, 0.49, isDesktop);
  float coluboDx = abs(fx - coluboCx);
  float coluboSlope = clamp(1.0 - coluboDx / 0.145, 0.0, 1.0);
  float coluboPeak = pow(coluboSlope, 1.25) * 0.195;
  float ridgeNoise = fbm(vec2(fx * 6.5, 2.1));
  float hDawnBase = (0.028 + 0.022 * sin(fx * 4.2 + 0.45) + 0.014 * ridgeNoise) *
    smoothstep(0.06, 0.38, fx);
  float hDawn = max(coluboPeak, hDawnBase);

  // Ch 1: Distant Water 7 misty sea-cliffs
  float hCanals = 0.032 + 0.026 * smoothstep(0.35, 0.72, fbm(vec2(fx * 6.2, 7.1)));

  // Ch 2: Iconic flat-topped volcanic silhouette of Mt. Fujiyama behind Flower Capital
  float fujiCx = mix(0.68, 0.77, isDesktop);
  float fujiDx = abs(fx - fujiCx);
  float slope = clamp(1.0 - fujiDx / 0.21, 0.0, 1.0);
  float fujiCone = pow(slope, 1.35) * 0.225;
  float craterDip = 0.006 * smoothstep(0.034, 0.0, fujiDx);
  float fujiProfile = min(fujiCone, 0.175 - craterDip);
  float wanoRidge = 0.032 + 0.020 * fbm(vec2(fx * 8.0 + 3.0, 4.2));
  float hWano = max(fujiProfile, wanoRidge);

  // Ch 3: Drum Peaks cold alpine foothills in winter haze
  float hDrum = 0.044 + 0.026 * sin(fx * 5.2 + 1.1) + 0.020 * fbm(vec2(fx * 7.5, 5.2));

  // Ch 4: Monumental sheer dark dull-crimson Red Line wall stretching across the far night horizon
  float mesaNoise = fbm(vec2(fx * 10.5, 9.4)) - 0.5;
  float hCalm = 0.088 + 0.013 * smoothstep(-0.2, 0.2, mesaNoise);

  float farH =
    hDawn * uChapterWeights[0] +
    hCanals * uChapterWeights[1] +
    hWano * uChapterWeights[2] +
    hDrum * uChapterWeights[3] +
    hCalm * uChapterWeights[4];

  if (fy > 0.0 && fy < farH + 0.01) {
    float mask = smoothstep(farH + 0.005, farH - 0.004, fy);
    vec3 baseSil = mix(uSkyMid, uSkyTop, 0.35) * 0.62;

    // Mt. Colubo deep emerald-slate shadow tint in Dawn Coast
    vec3 coluboTint = vec3(0.08, 0.25, 0.24);
    baseSil = mix(baseSil, coluboTint, uChapterWeights[0] * smoothstep(0.02, 0.16, fy) * 0.55);

    // Snow-capped Mt. Fujiyama summit in Wano golden-rose dusk
    float snowLine = smoothstep(0.118, 0.152, fy) * step(fujiDx, 0.095);
    vec3 fujiSnow = mix(uSkyHorizon, uSunColor * 0.92, 0.42);
    baseSil = mix(baseSil, fujiSnow, snowLine * uChapterWeights[2] * 0.68);

    // Monumental Red Line wall in dark dull-crimson basalt
    vec3 redLineCol = vec3(0.24, 0.06, 0.09);
    baseSil = mix(baseSil, redLineCol, uChapterWeights[4] * 0.85);

    float topFade = smoothstep(farH, farH - 0.026, fy);
    float hazeMix = mix(0.64, 0.38, uChapterWeights[4]);
    vec3 farCol = mix(baseSil, horizonMistColor, hazeMix + topFade * 0.12);
    sky = mix(sky, farCol, mask * 0.88);
  }

  // Drum Peaks: Hiriluk's softly billowing pink cherry-blossom snow cloud above Drum Castle
  if (uChapterWeights[3] > 0.005 && skyT > 0.24 && skyT < 0.84) {
    float sakuraCx = mix(0.50, 0.68, isDesktop) + farParallax.x * 0.8;
    vec2 sc = vec2((uv.x - sakuraCx) * uAspect / 0.34, (skyT - 0.54) / 0.155);
    float scDist = length(sc);
    float plumeDrift = fbm(vec2(uv.x * 6.5 - uTime * 0.012, skyT * 8.5 + uTime * 0.006));
    float plumeMask = smoothstep(1.12, 0.22, scDist + (plumeDrift - 0.5) * 0.56);
    float blossomSpark = smoothstep(0.42, 0.85, fbm(vec2(uv.x * 16.0, skyT * 18.0 + uTime * 0.01)));
    vec3 hirilukPink = mix(vec3(0.92, 0.48, 0.66), vec3(1.22, 0.72, 0.86), blossomSpark);
    sky = mix(sky, hirilukPink, plumeMask * 0.52 * uChapterWeights[3]);
  }

  // Water 7 & Drum Peaks faint distant high-altitude clouds
  float shelfActive = uChapterWeights[1] + uChapterWeights[3] * 0.65;
  if (shelfActive > 0.01) {
    float shelfBand = exp(-pow((skyT - 0.54) / 0.09, 2.0));
    float shelfDensity = smoothstep(0.56, 0.80, fbm(vec2(fx * 3.8 + 14.0, skyT * 8.0)));
    vec3 shelfCol = mix(horizonMistColor, uSkyHorizon * 1.05, 0.45);
    sky = mix(sky, shelfCol, shelfBand * shelfDensity * shelfActive * 0.22);
  }

  return sky;
}

// Layer 2: Full-Color Painted Story Island + Procedural Chapter Life (0.50x parallax)
vec3 paintSingleIsland(
  sampler2D tex,
  float islandAspect,
  float panX,
  float islandScale,
  float extraHaze,
  float opacity,
  float storyIdx,
  vec2 uv,
  vec2 sunPos,
  vec2 midParallax,
  vec3 highlightCol,
  vec3 rimTint,
  float cliffLanterns,
  float lanternIntensity,
  vec3 horizonMistColor,
  vec3 skyBehind
) {
  if (opacity <= 0.005) {
    return skyBehind;
  }

  vec2 islandUv;
  vec4 sampled = sampleIslandSprite(tex, islandAspect, panX, islandScale, uv, midParallax, islandUv);
  float islandAlpha = sampled.a;
  vec3 result = skyBehind;

  vec2 dirToSun = normalize(vec2((sunPos.x - uv.x) * uAspect, sunPos.y - uv.y) + vec2(0.0001));
  vec2 texelOffset = vec2(dirToSun.x / uAspect, dirToSun.y) * 0.0052;
  vec2 dummyUv;
  float shiftedAlpha = sampleIslandSprite(
    tex,
    islandAspect,
    panX,
    islandScale,
    uv + texelOffset,
    midParallax,
    dummyUv
  ).a;

  bool inIslandBox =
    islandUv.x > 0.0 && islandUv.x < 1.0 &&
    islandUv.y > 0.0 && islandUv.y < 1.0;

  // Water 7 Aqueduct Waterfalls (open arches x in [0.25, 0.78], y in [0.06, 0.48]) + Calm Belt arch mist
  if (inIslandBox && islandAlpha < 0.55) {
    vec2 upUv = vec2(islandUv.x, clamp(islandUv.y + 0.14, 0.0, 1.0));
    float overheadAlpha = textureLod(tex, upUv, 0.7).a;
    float archBase = (1.0 - smoothstep(0.08, 0.50, islandAlpha)) *
      smoothstep(0.32, 0.78, overheadAlpha);

    float wWater = clamp(1.0 - abs(storyIdx - 1.0), 0.0, 1.0);
    if (
      archBase > 0.01 &&
      wWater > 0.01 &&
      islandUv.x > 0.25 && islandUv.x < 0.78 &&
      islandUv.y > 0.065 && islandUv.y < 0.48
    ) {
      float cascade = fbm(vec2(islandUv.x * 52.0, islandUv.y * 9.5 + uTime * 1.25));
      float splashMist = smoothstep(0.14, 0.065, islandUv.y);
      vec3 fallCol = mix(uWaterNear * 1.24, uSkyHorizon * 1.18, 0.62 + 0.28 * cascade);
      float fallWeight = archBase * (0.38 + 0.40 * smoothstep(0.36, 0.80, cascade) + splashMist * 0.36);
      result = mix(result, fallCol, clamp(fallWeight, 0.0, 0.88) * wWater * opacity);
    }

    float wArch = smoothstep(3.2, 3.9, storyIdx);
    if (archBase > 0.01 && wArch > 0.01 && islandUv.y < 0.62 && islandUv.x > 0.24) {
      float driftMist = fbm(vec2(islandUv.x * 9.0 - uTime * 0.045, islandUv.y * 12.0));
      vec3 mistGlow = mix(uHorizonHaze, vec3(0.48, 0.86, 0.94), 0.50);
      result = mix(result, mistGlow, archBase * smoothstep(0.32, 0.76, driftMist) * 0.50 * wArch * opacity);
    }
  }

  // Composite FULL-COLOR painted island artwork directly with atmospheric harmony & sun rim
  if (islandAlpha > 0.005) {
    vec3 paintedIsland = sampled.rgb;

    // Gentle climate atmospheric scatter so full-color illustration integrates into chapter light
    vec3 atmTint = mix(uSkyHorizon, highlightCol, 0.25);
    paintedIsland = mix(paintedIsland, atmTint, 0.11);

    // Subtle sunlit breeze shimmer on canopy leaves/blossoms
    float breezeShimmer = sin(uTime * 0.68 + islandUv.x * 13.0 + islandUv.y * 6.0) * 0.5 + 0.5;
    float canopyBand = smoothstep(0.28, 0.78, islandUv.y);
    paintedIsland *= 1.0 + (breezeShimmer - 0.5) * 0.06 * canopyBand;

    // Directional ~1-cell climate-synced sun/moon rim light along outer silhouette edges
    float sunRim = clamp(islandAlpha - shiftedAlpha, 0.0, 1.0);
    float softEdge = smoothstep(0.92, 0.28, islandAlpha) * islandAlpha;
    float lunarBoost = mix(1.0, 1.48, smoothstep(3.2, 4.0, storyIdx));
    paintedIsland += rimTint * sunRim * 0.54 + uSunColor * (sunRim * 0.34 * lunarBoost + softEdge * 0.10);

    // Ch 2: Warm glowing architectural lanterns inside Wano Shogun castle keep [0.28..0.44, 0.47..0.75]
    float wWanoTower = clamp(1.0 - abs(storyIdx - 2.0), 0.0, 1.0);
    if (cliffLanterns > 0.005 && wWanoTower > 0.01 && islandAlpha > 0.68) {
      float inPagoda =
        step(0.28, islandUv.x) * step(islandUv.x, 0.44) *
        step(0.47, islandUv.y) * step(islandUv.y, 0.75);
      if (inPagoda > 0.5) {
        vec2 lanternGrid = vec2(islandUv.x * 34.0, islandUv.y * 22.0);
        vec2 cellId = floor(lanternGrid);
        float rnd = hash12(cellId + vec2(5.7, 11.3));
        if (rnd > 0.58) {
          vec2 center = vec2(0.35 + 0.3 * fract(rnd * 17.3), 0.35 + 0.3 * fract(rnd * 31.7));
          float distL = length(fract(lanternGrid) - center);
          float pulse = 0.82 + 0.18 * sin(uTime * (1.25 + rnd * 1.4) + rnd * 25.0);
          float glow = exp(-distL * distL * 24.0) * pulse;
          paintedIsland += vec3(2.20, 1.28, 0.48) * glow * cliffLanterns * lanternIntensity;
        }
      }
    }

    // Gentle lower shoreline coastal mist, distant horizon haze & chapter crossfade mist
    float baseMist = smoothstep(0.18, 0.0, islandUv.y);
    float transitMist = (1.0 - opacity) * 0.48 + uTransitionMist * 0.36;
    float mistBlend = clamp(max(baseMist * 0.32 + transitMist, extraHaze), 0.0, 0.88);
    paintedIsland = mix(paintedIsland, horizonMistColor, mistBlend);

    float maskWeight = smoothstep(0.02, 0.84, islandAlpha) * opacity;
    result = mix(result, paintedIsland, maskWeight);
  }

  // Ch 0: Animated 4-blade Wooden Windmill Rotor on Foosha tower hub (0.448, 0.785)
  float wDawn = clamp(1.0 - abs(storyIdx - 0.0), 0.0, 1.0);
  if (inIslandBox && wDawn > 0.01 && islandScale > 0.65) {
    vec2 wmDelta = vec2((islandUv.x - 0.448) * islandAspect, islandUv.y - 0.785);
    float bladeMask;
    float isTimber;
    evalWindmillRotor(wmDelta, uTime * 0.48, bladeMask, isTimber);
    if (bladeMask > 0.01) {
      vec3 timberCol = mix(uIslandShadowA * 1.35, vec3(0.38, 0.21, 0.10), 0.68);
      vec3 sailCol = mix(vec3(0.95, 0.88, 0.72), uSunColor * 0.86, 0.22);
      vec3 bladeCol = mix(sailCol, timberCol, isTimber);
      bladeCol = mix(bladeCol, horizonMistColor, clamp(extraHaze, 0.0, 0.82));
      result = mix(result, bladeCol, bladeMask * wDawn * opacity);
    }

    // Harbor Pier Beacon on island-dawn right pier bollard (0.962, 0.068)
    vec2 pierDelta = vec2((islandUv.x - 0.962) * islandAspect, islandUv.y - 0.068);
    float pierDist = length(pierDelta);
    float beaconPulse = 0.82 + 0.18 * sin(uTime * 1.35);
    float beaconGlow = exp(-pierDist * pierDist * 300.0) + exp(-pierDist * pierDist * 52.0) * 0.40;
    result += vec3(2.25, 1.44, 0.52) * beaconGlow * beaconPulse * wDawn * lanternIntensity * opacity * (1.0 - extraHaze * 0.8);
  }

  // Ch 1: Water 7 Summit Fountain Plume (0.514, 0.928) & Puffing Tom Sea Train on elevated viaduct
  float wTrain = clamp(1.0 - abs(storyIdx - 1.0), 0.0, 1.0);
  if (inIslandBox && wTrain > 0.01) {
    vec2 fDelta = vec2((islandUv.x - 0.514) * islandAspect, islandUv.y - 0.905);
    if (abs(fDelta.x) < 0.09 && fDelta.y > -0.14 && fDelta.y < 0.085) {
      float sprayArc = exp(-(fDelta.x * fDelta.x) * 1400.0) * smoothstep(-0.02, 0.03, fDelta.y) * smoothstep(0.08, 0.02, fDelta.y);
      float cascadeDrop = exp(-pow(abs(fDelta.x) - 0.024, 2.0) * 3200.0) * smoothstep(-0.14, -0.04, fDelta.y) * smoothstep(0.035, -0.02, fDelta.y);
      float sprayShimmer = fbm(vec2(fDelta.x * 95.0, fDelta.y * 42.0 - uTime * 2.2));
      float fountainMask = (sprayArc + cascadeDrop * 0.78) * (0.45 + 0.55 * sprayShimmer);
      vec3 sprayCol = mix(uSkyHorizon * 1.12, vec3(1.18, 1.28, 1.34), 0.55);
      result = mix(result, sprayCol, clamp(fountainMask * 0.75, 0.0, 0.85) * wTrain * opacity * (1.0 - extraHaze * 0.85));
    }
  }

  if (wTrain > 0.01 && uv.y > uHorizonY && uv.y < uHorizonY + 0.040 && islandScale > 0.65) {
    float viaductY = uHorizonY + 0.0082;
    float trackSpan = smoothstep(0.36, 0.42, uv.x) * smoothstep(0.97, 0.92, uv.x);
    float railBand = (1.0 - smoothstep(0.0010, 0.0022, abs(uv.y - viaductY))) * trackSpan;
    float pierPillars = step(0.84, cos((uv.x - midParallax.x * 0.35) * 160.0)) *
      step(uHorizonY, uv.y) * step(uv.y, viaductY) * trackSpan;
    vec3 viaductCol = mix(uIslandShadowA, uWaterFar, 0.32);
    result = mix(result, viaductCol, clamp(max(railBand * 0.88, pierPillars * 0.72), 0.0, 0.88) * wTrain * opacity * (1.0 - extraHaze));

    float trainHeadX = mix(0.42, 0.94, fract(uTime * 0.016 + 0.15)) + panX * 0.35 + midParallax.x * 0.5;
    float trainEdgeFade = smoothstep(0.38, 0.47, trainHeadX) * smoothstep(0.96, 0.88, trainHeadX);

    float trainLights = 0.0;
    for (int k = 0; k < 4; k++) {
      float fk = float(k);
      vec2 lc = vec2((uv.x - (trainHeadX - fk * 0.016)) * uAspect, uv.y - (viaductY + 0.0038));
      trainLights += exp(-dot(lc, lc) * 9500.0);
    }

    float steamPuffs = 0.0;
    for (int p = 0; p < 3; p++) {
      float fp = float(p);
      float drift = fract(uTime * 0.28 + fp * 0.33);
      vec2 sp = vec2(
        (uv.x - (trainHeadX - 0.008 - drift * 0.044)) * uAspect,
        uv.y - (viaductY + 0.009 + drift * 0.015)
      );
      steamPuffs += exp(-dot(sp, sp) * 7200.0) * (1.0 - drift) * 0.55;
    }

    vec3 trainLightCol = vec3(1.88, 1.28, 0.58);
    vec3 steamCol = mix(horizonMistColor, vec3(1.0), 0.65);
    result += trainLightCol * trainLights * 0.80 * wTrain * trainEdgeFade * opacity * (1.0 - extraHaze);
    result = mix(result, steamCol, clamp(steamPuffs * 0.65, 0.0, 0.6) * wTrain * trainEdgeFade * opacity * (1.0 - extraHaze));
  }

  // Ch 2: Flanking Torii Shrine Lanterns on Flower Capital right spit (0.735, 0.095) & (0.860, 0.092)
  float wWano = clamp(1.0 - abs(storyIdx - 2.0), 0.0, 1.0);
  if (inIslandBox && cliffLanterns > 0.005 && wWano > 0.01 && islandScale > 0.65) {
    vec2 toriiL = vec2((islandUv.x - 0.735) * islandAspect, islandUv.y - 0.095);
    vec2 toriiR = vec2((islandUv.x - 0.860) * islandAspect, islandUv.y - 0.092);
    float pulseL = 0.84 + 0.16 * sin(uTime * 1.4 + 0.8);
    float pulseR = 0.84 + 0.16 * sin(uTime * 1.3 + 3.1);
    float gL = (exp(-dot(toriiL, toriiL) * 290.0) + exp(-dot(toriiL, toriiL) * 48.0) * 0.34) * pulseL;
    float gR = (exp(-dot(toriiR, toriiR) * 290.0) + exp(-dot(toriiR, toriiR) * 48.0) * 0.34) * pulseR;
    result += vec3(2.22, 1.30, 0.52) * (gL + gR) * cliffLanterns * lanternIntensity * wWano * opacity * (1.0 - extraHaze);
  }

  // Ch 0: 3 peaceful gliding News Coo gulls above upper sky
  if (wDawn > 0.01 && uv.y > uHorizonY + 0.13 && islandAlpha < 0.15 && islandScale > 0.65) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 bCenter = vec2(
        fract(0.50 + fi * 0.11 + uTime * (0.011 + fi * 0.002) + panX * 0.5),
        uHorizonY + 0.23 + fi * 0.042 + sin(uTime * 0.7 + fi * 2.3) * 0.010
      );
      vec2 bp = vec2((uv.x - bCenter.x) * uAspect, uv.y - bCenter.y);
      if (abs(bp.x) < 0.020 && abs(bp.y) < 0.014) {
        float wingFlap = sin(uTime * 3.1 + fi * 1.9) * 0.0035;
        float vWing = abs(bp.x) * 0.42 + wingFlap * smoothstep(0.003, 0.014, abs(bp.x));
        float birdDist = abs(bp.y - vWing);
        float birdMask = smoothstep(0.0028, 0.0007, birdDist) * smoothstep(0.016, 0.004, abs(bp.x));
        vec3 gullCol = mix(uIslandShadowA, uSkyMid, 0.24);
        result = mix(result, gullCol, birdMask * 0.74 * wDawn * opacity);
      }
    }
  }

  // Ch 3: Single crisp pinpoint Drum Castle summit window (0.506, 0.782) + cold alpine ridge mist
  float wDrum = clamp(1.0 - abs(storyIdx - 3.0), 0.0, 1.0);
  if (inIslandBox && wDrum > 0.01) {
    vec2 castleDelta = vec2((islandUv.x - 0.506) * islandAspect, islandUv.y - 0.782);
    float castleDist = length(castleDelta);
    float castlePulse = 0.88 + 0.12 * sin(uTime * 1.45);
    float castleGlow = exp(-castleDist * castleDist * 4800.0) + exp(-castleDist * castleDist * 420.0) * 0.16;
    result += vec3(1.62, 1.14, 0.54) * castleGlow * castlePulse * wDrum * lanternIntensity * opacity * (1.0 - extraHaze * 0.8);

    float ridgeMist = fbm(vec2(islandUv.x * 11.0 - uTime * 0.032, islandUv.y * 8.0)) *
      smoothstep(0.0, 0.25, islandUv.y) * smoothstep(0.58, 0.18, islandUv.y);
    result = mix(result, mix(uHorizonHaze, vec3(0.86, 0.94, 1.0), 0.55), ridgeMist * 0.20 * wDrum * opacity);
  }

  // Ch 4: Two tiny pinpoint glinting Sea King eyes (0.145, 0.796) & (0.128, 0.810) inside head silhouette
  float wCalm = smoothstep(3.2, 3.9, storyIdx);
  if (inIslandBox && wCalm > 0.01 && islandAlpha > 0.60) {
    vec2 eye1 = vec2((islandUv.x - 0.145) * islandAspect, islandUv.y - 0.796);
    vec2 eye2 = vec2((islandUv.x - 0.128) * islandAspect, islandUv.y - 0.810);
    float glintCycle = 0.24 + 0.76 * pow(0.5 + 0.5 * sin(uTime * 0.85), 4.0);
    float gE1 = exp(-dot(eye1, eye1) * 5400.0) + exp(-dot(eye1, eye1) * 620.0) * 0.20;
    float gE2 = (exp(-dot(eye2, eye2) * 6200.0) + exp(-dot(eye2, eye2) * 720.0) * 0.16) * 0.85;
    vec3 eyeCol = vec3(1.92, 1.48, 0.56);
    result += eyeCol * (gE1 + gE2) * glintCycle * wCalm * opacity * (1.0 - extraHaze * 0.8);
  }

  return result;
}

vec3 sampleSkyAndIsland(vec2 uv, vec2 sunPos, vec3 horizonMistColor) {
  vec2 skyParallax = uPointer * 0.0020;
  vec2 farParallax = uPointer * 0.0035 + vec2(-uScrollProgress * 0.035, 0.0);
  vec2 midParallax = uPointer * 0.0080 + vec2(-uScrollProgress * 0.078, 0.0);

  float skyT = clamp((uv.y - uHorizonY) / max(0.001, 1.0 - uHorizonY), 0.0, 1.0);

  // Layer 0: Rich 4-stop serene sky gradient
  vec3 lowMid = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.34, skyT));
  vec3 midTop = mix(lowMid, uSkyTop, smoothstep(0.28, 0.68, skyT));
  vec3 sky = mix(midTop, uSkyZenith, smoothstep(0.60, 1.0, skyT));

  float sunHorizDx = (uv.x - sunPos.x) * 1.55;
  float sunHorizBias = exp(-(sunHorizDx * sunHorizDx));
  sky += uSkyHorizon * (1.0 - smoothstep(0.0, 0.30, skyT)) * sunHorizBias * 0.14;

  // Night Sky: Milky Way, twinkling starfield, & slow breathing aurora (Calm Belt)
  if (uStarIntensity > 0.005) {
    float mwCoord = (uv.x - 0.52) * 0.62 + (skyT - 0.56) * 0.78;
    float mwBand = exp(-(mwCoord * mwCoord) * 8.5) * fbm(vec2(uv.x * 4.5, skyT * 5.2));
    sky += vec3(0.14, 0.25, 0.44) * mwBand * smoothstep(0.14, 0.42, skyT) * uStarIntensity * 0.48;

    vec2 starGrid = vec2((uv.x + skyParallax.x * 0.5) * uAspect * 54.0, skyT * 54.0);
    vec2 starId = floor(starGrid);
    vec2 starLocal = fract(starGrid) - 0.5;
    float starRnd = hash12(starId);
    float mwBoost = 0.012 * exp(-(mwCoord * mwCoord) * 7.0);
    if (starRnd > (0.968 - mwBoost)) {
      float twinkle = 0.74 + 0.26 * sin(uTime * (0.95 + starRnd * 1.6) + starRnd * 40.0);
      float starDisc = smoothstep(0.34, 0.04, length(starLocal));
      vec3 starHue = mix(vec3(0.72, 0.90, 1.18), vec3(1.16, 0.98, 0.70), fract(starRnd * 73.1));
      sky += starHue * starDisc * twinkle * smoothstep(0.08, 0.34, skyT) * uStarIntensity * 0.95;
    }

    float aurWave1 = sin(uv.x * 3.8 + uTime * 0.085 + fbm(vec2(uv.x * 2.2, uTime * 0.025)) * 2.2);
    float aurDist1 = (skyT - (0.58 + aurWave1 * 0.12)) * 3.5;
    float aurBand1 = exp(-(aurDist1 * aurDist1));
    float aurWave2 = sin(uv.x * 5.8 - uTime * 0.070 + fbm(vec2(uv.x * 3.4 + 9.0, uTime * 0.022)) * 2.0);
    float aurDist2 = (skyT - (0.43 + aurWave2 * 0.09)) * 3.9;
    float aurBand2 = exp(-(aurDist2 * aurDist2));
    float curtainNoise = 0.48 + 0.52 * fbm(vec2(uv.x * 8.5 - uTime * 0.025, skyT * 2.8));

    vec3 auroraCol1 = mix(vec3(0.16, 0.78, 0.70), vec3(0.36, 0.38, 0.80), smoothstep(0.28, 0.85, uv.x));
    vec3 auroraCol2 = mix(vec3(0.22, 0.72, 0.72), vec3(0.74, 0.66, 0.38), smoothstep(0.20, 0.82, skyT));
    sky += (auroraCol1 * aurBand1 + auroraCol2 * aurBand2 * 0.72) * curtainNoise * uStarIntensity * 0.40;
  }

  // Celestial Sun Orb smoothly morphing into Crescent Moon in Calm Belt
  vec2 sunDelta = vec2((uv.x - sunPos.x) * uAspect, uv.y - sunPos.y);
  float sunDist = length(sunDelta);
  float sunOrb = smoothstep(0.050, 0.015, sunDist);
  float moonDisc = smoothstep(0.044, 0.036, sunDist);
  float moonCut = smoothstep(0.039, 0.031, length(sunDelta - vec2(0.017, 0.010)));
  float crescentMoon = max(0.0, moonDisc - moonCut);
  float orbShape = mix(sunOrb * 1.15, crescentMoon * 1.40, smoothstep(0.20, 0.85, uStarIntensity));
  float sunCorona = exp(-sunDist * 5.6) * 0.28 + exp(-sunDist * 13.5) * 0.44;
  sky += uSunColor * (orbShape + sunCorona);

  // Two-plane painterly clouds with bright backlit rims
  vec2 sunDir2 = normalize(vec2(sunPos.x - uv.x, sunPos.y - uv.y) + vec2(0.0001));
  float cloudNightFade = mix(1.0, 0.42, uStarIntensity);

  vec2 cirrusUv = vec2(
    uv.x * uAspect * 1.10 - uTime * 0.0030 + skyParallax.x * 1.5,
    skyT * 5.2 + skyParallax.y
  );
  float cirrusRaw = fbm(cirrusUv);
  float cirrusLit = fbm(cirrusUv + sunDir2 * 0.12);
  float cirrusRim = clamp(cirrusRaw - cirrusLit, 0.0, 0.35);
  float cirrusBand = smoothstep(0.50, 0.64, skyT) * (1.0 - smoothstep(0.84, 0.98, skyT));
  float cirrusMask = smoothstep(0.50, 0.78, cirrusRaw) * cirrusBand;
  vec3 cirrusCol = mix(mix(uSkyTop, uSkyMid, 0.65), uSunColor * 0.86, clamp(exp(-sunDist * 2.2) * 0.55 + cirrusRim * 1.65, 0.0, 1.0));
  sky = mix(sky, cirrusCol, cirrusMask * 0.30 * cloudNightFade);

  vec2 cumulusUv = vec2(
    uv.x * uAspect * 1.85 - uTime * 0.0052 + skyParallax.x * 2.2,
    skyT * 3.0 + skyParallax.y * 1.4
  );
  float cumulusRaw = fbm(cumulusUv);
  float cumulusLit = fbm(cumulusUv + sunDir2 * 0.16);
  float cumulusRim = clamp(cumulusRaw - cumulusLit, 0.0, 0.45);
  float cumulusBand = smoothstep(0.14, 0.28, skyT) * (1.0 - smoothstep(0.54, 0.70, skyT));
  float cumulusMask = smoothstep(0.47, 0.76, cumulusRaw) * cumulusBand;
  vec3 cumulusShade = mix(uSkyMid, uSkyTop, 0.32);
  vec3 cumulusLitCol = mix(uSkyHorizon * 0.94, uSunColor * 0.88, 0.56);
  vec3 cumulusCol = mix(cumulusShade, cumulusLitCol, clamp(exp(-sunDist * 1.9) * 0.65 + cumulusRim * 1.8 + 0.18, 0.0, 1.0));
  sky = mix(sky, cumulusCol, cumulusMask * 0.44 * cloudNightFade);

  // Layer 1: Far distant horizon backdrop
  sky = paintFarHorizon(uv, sky, horizonMistColor, farParallax);

  // Layer 3A: Volumetric god-rays & gentle horizon mist veil
  vec2 beamDir = normalize(vec2(0.45, -0.89));
  vec2 perpDir = vec2(-beamDir.y, beamDir.x);
  float across = dot(sunDelta, perpDir);
  float along = dot(sunDelta, beamDir);
  float fanCoord = across / (0.18 + max(0.0, along) * 0.55);
  float shaftLobes = 0.60 + 0.40 * sin(fanCoord * 4.2 + fbm(vec2(fanCoord * 1.5, along * 0.6 - uTime * 0.015)) * 1.6);
  float shaftMod = fbm(vec2(fanCoord * 1.4 + uTime * 0.022, along * 0.70 - uTime * 0.014));
  float shafts =
    smoothstep(0.32, 0.78, shaftMod * 0.72 + shaftLobes * 0.34) *
    smoothstep(-0.08, 0.34, along) *
    exp(-max(0.0, along) * 1.50) *
    exp(-(fanCoord * fanCoord) * 0.34);
  sky += uSunColor * clamp(shafts * 0.42, 0.0, 0.34) * uBeamIntensity;

  float horizonHazeDist = (uv.y - uHorizonY) / (0.056 + uTransitionMist * 0.085);
  float horizonHaze = exp(-(horizonHazeDist * horizonHazeDist));
  float mistDrift = 0.72 + 0.28 * fbm(vec2(uv.x * 5.5 - uTime * 0.018, uv.y * 22.0));
  sky = mix(sky, horizonMistColor, clamp((horizonHaze * 0.38 + horizonHaze * uTransitionMist * 0.95) * mistDrift, 0.0, 0.76));

  // Layer 2: Approaching Horizon Preview / Incoming Island (behind current island), then Current Island
  if (uIslandOpacityB > 0.005) {
    sky = paintSingleIsland(
      uIslandTexB,
      uIslandAspectB,
      uIslandPanB,
      uIslandScaleB,
      uIslandExtraHazeB,
      uIslandOpacityB,
      uChapterIndexB,
      uv,
      sunPos,
      midParallax,
      uIslandHighlightB,
      uRimTintB,
      uCliffLanternsB,
      uLanternIntensityB,
      horizonMistColor,
      sky
    );
  }

  sky = paintSingleIsland(
    uIslandTexA,
    uIslandAspectA,
    uIslandPanA,
    1.0,
    0.0,
    uIslandOpacityA,
    uChapterIndexA,
    uv,
    sunPos,
    midParallax,
    uIslandHighlightA,
    uRimTintA,
    uCliffLanternsA,
    uLanternIntensityA,
    horizonMistColor,
    sky
  );

  return sky;
}

void main() {
  vec2 horizonParallax = uPointer * 0.0040;
  vec2 sunPos = uSunPos + horizonParallax * vec2(1.0, 0.65);
  vec3 horizonMistColor = mix(uHorizonHaze, uSunColor * 0.74, 0.26);

  vec3 outCol;
  if (vUv.y >= uHorizonY) {
    outCol = sampleSkyAndIsland(vUv, sunPos, horizonMistColor);
  } else {
    // Layer 5: Multi-plane ocean mirror + sleek horizontal reflection bands + pinpoint glints
    float d = clamp((uHorizonY - vUv.y) / max(0.001, uHorizonY), 0.0, 1.0);
    float waveAmp = mix(0.18, 1.35, d);
    float primaryWobble = sin(vUv.y * 44.0 - uTime * 0.92) * 0.0048;
    float secondaryWobble = sin(vUv.y * 86.0 + uTime * 0.72 + vUv.x * 7.5) * 0.0020;
    float rippleNoise =
      (valueNoise(vec2(vUv.x * 11.0 + uTime * 0.14, log(d + 0.04) * 5.0 - uTime * 0.34)) - 0.5) * 0.0048;

    vec2 reflUv = vec2(
      vUv.x + (primaryWobble + secondaryWobble + rippleNoise) * waveAmp,
      uHorizonY + (uHorizonY - vUv.y) * 0.92
    );

    vec3 refl = sampleSkyAndIsland(reflUv, sunPos, horizonMistColor);
    vec3 waterBody = mix(uWaterFar, uWaterNear, smoothstep(0.0, 0.85, d));

    float mirrorZone = smoothstep(0.16, 0.0, d);
    float reflWeight = mix(0.76, 0.26, pow(max(0.0, d), 0.72));
    vec3 ocean = mix(waterBody, refl, reflWeight);

    float waterHorizonMist = smoothstep(0.14, 0.0, d);
    ocean = mix(ocean, horizonMistColor, clamp(waterHorizonMist * (0.30 + uTransitionMist * 0.82) + mirrorZone * uTransitionMist * 0.20, 0.0, 0.76));

    // Sun/Moon reflection column with crisp horizontal bands + delicate pinpoint diamond glints
    float colWidth = mix(0.055, 0.20, d);
    float colDelta = (vUv.x - sunPos.x) / colWidth;
    float colMask = exp(-(colDelta * colDelta));
    float sunColZone = smoothstep(0.18, 0.94, colMask) * smoothstep(0.02, 0.26, d);

    float hRibbon = sin(log(d + 0.03) * 44.0 - uTime * 1.15 + sin(vUv.x * 16.0 - uTime * 0.4) * 0.65);
    float sleekStreak = smoothstep(0.45, 0.97, hRibbon) * colMask * (0.10 + 0.20 * smoothstep(0.0, 0.7, d));

    vec2 sparkUv = vec2(vUv.x * 144.0 * uAspect + uTime * 0.34, log(d + 0.035) * 44.0 - uTime * 0.44);
    float g1 = valueNoise(sparkUv);
    float g2 = valueNoise(sparkUv * vec2(1.48, 1.62) - vec2(uTime * 0.26, -uTime * 0.36));
    float pinpoint = pow(clamp(g1 * g2 * 1.78, 0.0, 1.0), 16.0);

    float crestNoise = valueNoise(vec2(vUv.x * 15.0 * uAspect - uTime * 0.16, d * 19.0 + uTime * 0.22));
    float crest = smoothstep(0.75, 0.96, crestNoise);

    vec3 waterSpec = min(uSunColor * (sleekStreak * 0.42 + pinpoint * 1.18 * sunColZone), vec3(1.12));
    ocean += waterSpec;
    ocean += mix(uWaterNear * 1.15, uSunColor, 0.24) * crest * (0.04 + 0.10 * smoothstep(0.44, 1.0, d));

    // Ch 2 (Wano): 6 softly bobbing Toro Nagashi floating paper lanterns + Nyquist-safe reflections
    if (uChapterWeights[2] > 0.005 && vUv.y < 0.25) {
      float spanMin = mix(0.16, 0.50, step(1.1, uAspect));
      float spanW = 0.94 - spanMin;
      vec3 glowAcc = vec3(0.0);
      for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float lx = spanMin + fract(fi * 0.185 - uTime * (0.0065 + fi * 0.0008)) * spanW;
        float ly = 0.060 + mod(fi * 0.058, 0.145) + sin(uTime * 0.85 + fi * 1.9) * 0.0045;
        float edgeFade = smoothstep(spanMin, spanMin + 0.06, lx) * smoothstep(0.95, 0.88, lx);

        vec2 lDelta = vec2((vUv.x - lx) * uAspect, vUv.y - ly);
        float lCore = exp(-dot(lDelta, lDelta) * 2800.0);
        float lAura = exp(-dot(lDelta, lDelta) * 260.0) * 0.48;

        float underFlag = step(vUv.y, ly);
        float rDx = (vUv.x - lx) * uAspect;
        float rDy = max(0.0, ly - vUv.y);
        float reflRipple = 0.65 + 0.35 * sin(rDy * 80.0 - uTime * 1.4 + fi * 3.0);
        float reflBeam = exp(-(rDx * rDx) * 4200.0) * exp(-rDy * 34.0) * underFlag * reflRipple;

        glowAcc += vec3(2.40, 1.12, 0.36) * (lCore + lAura + reflBeam * 0.78) * edgeFade;
      }
      ocean += glowAcc * uChapterWeights[2];
    }

    outCol = ocean;
  }

  fragColor = vec4(outCol, 1.0);
}
