#version 300 es
precision highp float;

in vec2 vUv;

uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uHorizonY;
uniform float uScrollProgress;
uniform float uTransitionMist;
uniform vec4 uChapterWeights;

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
uniform float uCliffLanternsA;
uniform float uLanternIntensityA;
uniform float uChapterIndexA;

uniform vec3 uIslandShadowB;
uniform vec3 uIslandMidB;
uniform vec3 uIslandHighlightB;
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
uniform float uIslandOpacityA;
uniform float uIslandOpacityB;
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

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(0.0001, dot(ba, ba)), 0.0, 1.0);
  return length(pa - ba * h);
}

float sampleIslandMask(
  sampler2D tex,
  float islandAspect,
  float panX,
  vec2 uv,
  vec2 midParallax,
  out vec2 outIslandUv
) {
  float isDesktop = step(1.1, uAspect);
  float maxW = mix(0.94, 0.54, isDesktop);
  float boxH = min(0.35, maxW * uAspect / max(0.25, islandAspect));
  float boxW = boxH * islandAspect / uAspect;
  float centerX = mix(0.50, 0.58, isDesktop) + panX + midParallax.x;

  vec2 islandUv = vec2(
    (uv.x - (centerX - boxW * 0.5)) / max(0.001, boxW),
    (uv.y - uHorizonY) / max(0.001, boxH)
  );
  outIslandUv = islandUv;

  float inBounds =
    step(0.0, islandUv.x) * step(islandUv.x, 1.0) *
    step(0.0, islandUv.y) * step(islandUv.y, 1.0);
  float texAlpha = textureLod(tex, clamp(islandUv, 0.0, 1.0), 0.7).a;
  return texAlpha * inBounds;
}

// Layer 1: Far distant horizon silhouettes (0.22x parallax + heavy haze)
vec3 paintFarHorizon(vec2 uv, vec3 sky, vec3 horizonMistColor, vec2 farParallax) {
  float fx = uv.x + farParallax.x;
  float fy = uv.y - uHorizonY + farParallax.y * 0.35;
  float skyT = clamp((uv.y - uHorizonY) / max(0.001, 1.0 - uHorizonY), 0.0, 1.0);
  float isDesktop = step(1.1, uAspect);

  // Ch 0: Soft East Blue distant coastal headlands
  float ridgeNoise = fbm(vec2(fx * 6.5, 2.1));
  float hDawn = (0.030 + 0.025 * sin(fx * 4.2 + 0.45) + 0.018 * ridgeNoise) *
    smoothstep(0.08, 0.42, fx);

  // Ch 1: Distant iconic Mt. Fujiyama peeking gently on the right shoulder + misty ridge
  float fujiCx = mix(0.68, 0.73, isDesktop);
  float fujiDx = abs(fx - fujiCx);
  float slope = clamp(1.0 - fujiDx / 0.21, 0.0, 1.0);
  float fujiCone = pow(slope, 1.35) * 0.220;
  float craterDip = 0.005 * smoothstep(0.032, 0.0, fujiDx);
  float fujiProfile = min(fujiCone, 0.172 - craterDip);
  float wanoRidge = 0.034 + 0.020 * fbm(vec2(fx * 8.0 + 3.0, 4.2));
  float hWano = max(fujiProfile, wanoRidge);

  // Ch 2: Distant Water 7 misty sea-cliffs
  float hCanals = 0.038 + 0.034 * smoothstep(0.35, 0.72, fbm(vec2(fx * 6.2, 7.1)));

  // Ch 3: Monumental Red Line wall stretching across the silver-blue night horizon
  float mesaNoise = fbm(vec2(fx * 10.5, 9.4)) - 0.5;
  float hCalm = 0.082 + 0.014 * smoothstep(-0.2, 0.2, mesaNoise);

  float farH =
    hDawn * uChapterWeights.x +
    hWano * uChapterWeights.y +
    hCanals * uChapterWeights.z +
    hCalm * uChapterWeights.w;

  if (fy > 0.0 && fy < farH + 0.01) {
    float mask = smoothstep(farH + 0.005, farH - 0.004, fy);
    vec3 baseSil = mix(uSkyMid, uSkyTop, 0.35) * 0.58;

    // Snow cap across upper Mt. Fujiyama slope (Ch 1)
    float snowLine = smoothstep(0.118, 0.152, fy) * step(fujiDx, 0.095);
    vec3 fujiSnow = mix(uSkyHorizon, uSunColor * 0.90, 0.35);
    baseSil = mix(baseSil, fujiSnow, snowLine * uChapterWeights.y * 0.62);

    // Wash heavily into distant horizon atmospheric haze
    float topFade = smoothstep(farH, farH - 0.028, fy);
    vec3 farCol = mix(baseSil, horizonMistColor, 0.68 + topFade * 0.12);
    sky = mix(sky, farCol, mask * 0.88);
  }

  // Water 7 faint distant sky-cloud shelves high on the upper horizon
  if (uChapterWeights.z > 0.01) {
    float shelfBand = exp(-pow((skyT - 0.54) / 0.09, 2.0));
    float shelfDensity = smoothstep(0.56, 0.80, fbm(vec2(fx * 3.8 + 14.0, skyT * 8.0)));
    vec3 shelfCol = mix(horizonMistColor, uSkyHorizon * 1.05, 0.45);
    sky = mix(sky, shelfCol, shelfBand * shelfDensity * uChapterWeights.z * 0.24);
  }

  return sky;
}

// Layer 2: Story Island + Procedural Chapter Life (0.50x parallax + medium haze)
vec3 paintSingleIsland(
  sampler2D tex,
  float islandAspect,
  float panX,
  float opacity,
  float storyIdx,
  vec2 uv,
  vec2 sunPos,
  vec2 midParallax,
  vec3 shadowCol,
  vec3 midCol,
  vec3 highlightCol,
  float cliffLanterns,
  float lanternIntensity,
  vec3 horizonMistColor,
  vec3 skyBehind
) {
  if (opacity <= 0.005) {
    return skyBehind;
  }

  vec2 islandUv;
  float islandAlpha = sampleIslandMask(tex, islandAspect, panX, uv, midParallax, islandUv);
  vec3 result = skyBehind;

  vec2 dirToSun = normalize(vec2((sunPos.x - uv.x) * uAspect, sunPos.y - uv.y) + vec2(0.0001));
  vec2 texelOffset = vec2(dirToSun.x / uAspect, dirToSun.y) * 0.0055;
  vec2 dummyUv;
  float shiftedAlpha = sampleIslandMask(
    tex,
    islandAspect,
    panX,
    uv + texelOffset,
    midParallax,
    dummyUv
  );

  // Water 7 Aqueduct Waterfalls + Calm Belt Archway Mist (computed inside cutout arch openings)
  bool inIslandBox =
    islandUv.x > 0.0 && islandUv.x < 1.0 &&
    islandUv.y > 0.0 && islandUv.y < 1.0;

  if (inIslandBox && islandAlpha < 0.55) {
    vec2 upUv = vec2(islandUv.x, clamp(islandUv.y + 0.095, 0.0, 1.0));
    float overheadAlpha = textureLod(tex, upUv, 0.8).a;
    float archPocket = (1.0 - smoothstep(0.08, 0.50, islandAlpha)) *
      smoothstep(0.32, 0.78, overheadAlpha) *
      step(0.18, islandUv.x) * step(islandUv.x, 0.82) *
      step(0.005, islandUv.y) * step(islandUv.y, 0.34);

    // Ch 2: Water 7 cascading waterfall ribbons through the arches
    float wWater = clamp(1.0 - abs(storyIdx - 2.0), 0.0, 1.0);
    if (archPocket > 0.01 && wWater > 0.01) {
      float cascade = fbm(vec2(islandUv.x * 48.0, islandUv.y * 8.5 + uTime * 1.15));
      float splashMist = smoothstep(0.10, 0.0, islandUv.y);
      vec3 fallCol = mix(uWaterNear * 1.15, uSkyHorizon * 1.12, 0.58 + 0.30 * cascade);
      float fallWeight = archPocket * (0.34 + 0.38 * smoothstep(0.38, 0.82, cascade) + splashMist * 0.32);
      result = mix(result, fallCol, clamp(fallWeight, 0.0, 0.82) * wWater * opacity);
    }

    // Ch 3: Calm Belt silver-teal archway mist
    float wArch = smoothstep(2.2, 2.9, storyIdx);
    if (archPocket > 0.01 && wArch > 0.01) {
      float driftMist = fbm(vec2(islandUv.x * 9.0 - uTime * 0.045, islandUv.y * 12.0));
      vec3 mistGlow = mix(uHorizonHaze, vec3(0.45, 0.82, 0.88), 0.42);
      result = mix(result, mistGlow, archPocket * smoothstep(0.35, 0.78, driftMist) * 0.48 * wArch * opacity);
    }
  }

  // Paint solid island silhouette, foliage depth, backlit sun rim, & coastal aerial fade
  if (islandAlpha > 0.005) {
    float sway = sin(uTime * 0.65 + islandUv.x * 11.0 + islandUv.y * 5.0) * 0.010;
    float foliageN = fbm(vec2(islandUv.x * 11.0 + sway, islandUv.y * 8.6 - uTime * 0.015));
    float detailN = fbm(vec2(islandUv.x * 22.0 - uTime * 0.02, islandUv.y * 18.0));
    float heightFactor = smoothstep(0.06, 0.76, islandUv.y);
    float sunProximity = exp(-abs(uv.x - sunPos.x) * 1.45);

    vec3 envShadow = mix(shadowCol, uSkyHorizon, 0.18);
    vec3 envMid = mix(midCol, uSkyHorizon, 0.18);

    vec3 shadedBody = mix(
      envShadow,
      envMid,
      smoothstep(0.20, 0.72, foliageN * 0.64 + heightFactor * 0.44)
    );
    float canopyHighlight = smoothstep(
      0.50,
      0.86,
      foliageN * 0.56 + detailN * 0.24 + heightFactor * 0.42 + sunProximity * 0.18
    );
    vec3 paintedIsland = mix(shadedBody, highlightCol, canopyHighlight);

    // Soft backlit sun/moon rim facing uSunPos
    float sunRim = clamp(islandAlpha - shiftedAlpha, 0.0, 1.0);
    float softEdge = smoothstep(0.92, 0.28, islandAlpha) * islandAlpha;
    float lunarBoost = mix(1.0, 1.38, smoothstep(2.2, 3.0, storyIdx));
    paintedIsland += highlightCol * sunRim * 0.46 + uSunColor * (sunRim * 0.38 * lunarBoost + softEdge * 0.13);

    // Ch 0: Warm pulsing Harbor Pier Beacon on right-side Dawn pier
    float wDawn = clamp(1.0 - abs(storyIdx - 0.0), 0.0, 1.0);
    if (wDawn > 0.01) {
      vec2 pierDelta = vec2((islandUv.x - 0.835) * islandAspect, islandUv.y - 0.115);
      float pierDist = length(pierDelta);
      float beaconPulse = 0.80 + 0.20 * sin(uTime * 1.35);
      float beaconGlow = exp(-pierDist * pierDist * 260.0) + exp(-pierDist * pierDist * 46.0) * 0.34;
      paintedIsland += vec3(2.15, 1.38, 0.54) * beaconGlow * beaconPulse * wDawn * lanternIntensity;
    }

    // Ch 1: Warm golden lantern windows along Wano lower pagoda & cliff tiers
    if (cliffLanterns > 0.005 && islandUv.y > 0.04 && islandUv.y < 0.44 && islandAlpha > 0.62) {
      vec2 lanternGrid = vec2(islandUv.x * 24.0, islandUv.y * 12.0);
      vec2 cellId = floor(lanternGrid);
      float rnd = hash12(cellId + vec2(5.7, 11.3));
      if (rnd > 0.64) {
        vec2 center = vec2(0.3 + 0.4 * fract(rnd * 17.3), 0.3 + 0.4 * fract(rnd * 31.7));
        float distL = length(fract(lanternGrid) - center);
        float pulse = 0.82 + 0.18 * sin(uTime * (1.25 + rnd * 1.4) + rnd * 25.0);
        float glow = exp(-distL * distL * 24.0) * pulse;
        paintedIsland += vec3(2.08, 1.24, 0.48) * glow * cliffLanterns * lanternIntensity;
      }
    }

    // Aerial perspective: blend lower island smoothly into horizon coastal mist
    float baseMist = smoothstep(0.26, 0.0, islandUv.y);
    float transitMist = (1.0 - opacity) * 0.56 + uTransitionMist * 0.40;
    paintedIsland = mix(paintedIsland, horizonMistColor, clamp(baseMist * 0.45 + transitMist, 0.0, 0.78));

    float maskWeight = smoothstep(0.02, 0.86, islandAlpha) * opacity;
    result = mix(result, paintedIsland, maskWeight);
  }

  // Ch 0: 3 tiny peaceful gliding News Coo gulls above upper sky
  float wBirds = clamp(1.0 - abs(storyIdx - 0.0), 0.0, 1.0);
  if (wBirds > 0.01 && uv.y > uHorizonY + 0.14 && islandAlpha < 0.15) {
    for (int i = 0; i < 3; i++) {
      float fi = float(i);
      vec2 bCenter = vec2(
        fract(0.46 + fi * 0.11 + uTime * (0.011 + fi * 0.002) + panX * 0.5),
        uHorizonY + 0.25 + fi * 0.045 + sin(uTime * 0.7 + fi * 2.3) * 0.010
      );
      vec2 bp = vec2((uv.x - bCenter.x) * uAspect, uv.y - bCenter.y);
      if (abs(bp.x) < 0.020 && abs(bp.y) < 0.014) {
        float wingFlap = sin(uTime * 3.1 + fi * 1.9) * 0.0035;
        float vWing = abs(bp.x) * 0.42 + wingFlap * smoothstep(0.003, 0.014, abs(bp.x));
        float birdDist = abs(bp.y - vWing);
        float birdMask = smoothstep(0.0028, 0.0007, birdDist) * smoothstep(0.016, 0.004, abs(bp.x));
        vec3 gullCol = mix(uIslandShadowA, uSkyMid, 0.28);
        result = mix(result, gullCol, birdMask * 0.72 * wBirds * opacity);
      }
    }
  }

  // Ch 2: Distant Puffing Tom sea train gliding peacefully along the waterline
  float wTrain = clamp(1.0 - abs(storyIdx - 2.0), 0.0, 1.0);
  if (wTrain > 0.01 && uv.y > uHorizonY && uv.y < uHorizonY + 0.032) {
    float trainHeadX = mix(0.40, 0.92, fract(uTime * 0.016 + 0.15)) + panX * 0.35 + midParallax.x * 0.5;
    vec2 td = vec2(uv.x - trainHeadX, uv.y - (uHorizonY + 0.007));
    float trainEdgeFade = smoothstep(0.36, 0.45, trainHeadX) * smoothstep(0.95, 0.86, trainHeadX);

    // 4 warm glowing Sea Train carriages moving steadily rightward
    float trainLights = 0.0;
    for (int k = 0; k < 4; k++) {
      float fk = float(k);
      vec2 lc = vec2((uv.x - (trainHeadX - fk * 0.014)) * uAspect, uv.y - (uHorizonY + 0.0065));
      trainLights += exp(-dot(lc, lc) * 42000.0);
    }
    // Delicate trailing white steam puffs drifting upward behind funnel
    float steamPuffs = 0.0;
    for (int p = 0; p < 3; p++) {
      float fp = float(p);
      float drift = fract(uTime * 0.28 + fp * 0.33);
      vec2 sp = vec2(
        (uv.x - (trainHeadX - 0.006 - drift * 0.042)) * uAspect,
        uv.y - (uHorizonY + 0.012 + drift * 0.014)
      );
      steamPuffs += exp(-dot(sp, sp) * 8500.0) * (1.0 - drift) * 0.55;
    }

    vec3 trainLightCol = vec3(1.95, 1.32, 0.62);
    vec3 steamCol = mix(horizonMistColor, vec3(1.0), 0.65);
    result += trainLightCol * trainLights * 0.95 * wTrain * trainEdgeFade * opacity;
    result = mix(result, steamCol, clamp(steamPuffs * 0.65, 0.0, 0.6) * wTrain * trainEdgeFade * opacity);
  }

  return result;
}

vec3 sampleSkyAndIsland(vec2 uv, vec2 sunPos, vec3 horizonMistColor) {
  vec2 skyParallax = uPointer * 0.0020;
  vec2 farParallax = uPointer * 0.0035 + vec2(-uScrollProgress * 0.035, 0.0);
  vec2 midParallax = uPointer * 0.0080 + vec2(-uScrollProgress * 0.078, 0.0);

  float skyT = clamp((uv.y - uHorizonY) / max(0.001, 1.0 - uHorizonY), 0.0, 1.0);

  // Layer 0: Smooth 4-stop serene sky gradient
  vec3 lowMid = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.34, skyT));
  vec3 midTop = mix(lowMid, uSkyTop, smoothstep(0.28, 0.68, skyT));
  vec3 sky = mix(midTop, uSkyZenith, smoothstep(0.60, 1.0, skyT));

  // Soft horizon glow corona biased beneath sun/moon azimuth
  float sunHorizDx = (uv.x - sunPos.x) * 1.55;
  float sunHorizBias = exp(-(sunHorizDx * sunHorizDx));
  sky += uSkyHorizon * (1.0 - smoothstep(0.0, 0.30, skyT)) * sunHorizBias * 0.12;

  // Night Sky: Delicate Milky Way, twinkling stars, & slow breathing aurora (Calm Belt)
  if (uStarIntensity > 0.005) {
    float mwCoord = (uv.x - 0.52) * 0.62 + (skyT - 0.56) * 0.78;
    float mwBand = exp(-(mwCoord * mwCoord) * 8.5) * fbm(vec2(uv.x * 4.5, skyT * 5.2));
    sky += vec3(0.14, 0.25, 0.44) * mwBand * smoothstep(0.14, 0.42, skyT) * uStarIntensity * 0.46;

    vec2 starGrid = vec2((uv.x + skyParallax.x * 0.5) * uAspect * 54.0, skyT * 54.0);
    vec2 starId = floor(starGrid);
    vec2 starLocal = fract(starGrid) - 0.5;
    float starRnd = hash12(starId);
    float mwBoost = 0.012 * exp(-(mwCoord * mwCoord) * 7.0);
    if (starRnd > (0.968 - mwBoost)) {
      float twinkle = 0.74 + 0.26 * sin(uTime * (0.95 + starRnd * 1.6) + starRnd * 40.0);
      float starDisc = smoothstep(0.34, 0.04, length(starLocal));
      vec3 starHue = mix(vec3(0.72, 0.90, 1.18), vec3(1.16, 0.98, 0.70), fract(starRnd * 73.1));
      sky += starHue * starDisc * twinkle * smoothstep(0.08, 0.34, skyT) * uStarIntensity * 0.92;
    }

    float aurWave1 = sin(uv.x * 3.8 + uTime * 0.085 + fbm(vec2(uv.x * 2.2, uTime * 0.025)) * 2.2);
    float aurDist1 = (skyT - (0.58 + aurWave1 * 0.12)) * 3.5;
    float aurBand1 = exp(-(aurDist1 * aurDist1));
    float aurWave2 = sin(uv.x * 5.8 - uTime * 0.070 + fbm(vec2(uv.x * 3.4 + 9.0, uTime * 0.022)) * 2.0);
    float aurDist2 = (skyT - (0.43 + aurWave2 * 0.09)) * 3.9;
    float aurBand2 = exp(-(aurDist2 * aurDist2));
    float curtainNoise = 0.48 + 0.52 * fbm(vec2(uv.x * 8.5 - uTime * 0.025, skyT * 2.8));

    vec3 auroraCol1 = mix(vec3(0.16, 0.74, 0.66), vec3(0.34, 0.36, 0.76), smoothstep(0.28, 0.85, uv.x));
    vec3 auroraCol2 = mix(vec3(0.20, 0.68, 0.68), vec3(0.70, 0.62, 0.36), smoothstep(0.20, 0.82, skyT));
    sky += (auroraCol1 * aurBand1 + auroraCol2 * aurBand2 * 0.70) * curtainNoise * uStarIntensity * 0.38;
  }

  // Celestial Sun Orb smoothly morphing into Crescent Moon in Calm Belt
  vec2 sunDelta = vec2((uv.x - sunPos.x) * uAspect, uv.y - sunPos.y);
  float sunDist = length(sunDelta);
  float sunOrb = smoothstep(0.050, 0.015, sunDist);
  float moonDisc = smoothstep(0.044, 0.036, sunDist);
  float moonCut = smoothstep(0.039, 0.031, length(sunDelta - vec2(0.017, 0.010)));
  float crescentMoon = max(0.0, moonDisc - moonCut);
  float orbShape = mix(sunOrb * 1.15, crescentMoon * 1.38, smoothstep(0.20, 0.85, uStarIntensity));
  float sunCorona = exp(-sunDist * 5.8) * 0.28 + exp(-sunDist * 14.0) * 0.42;
  sky += uSunColor * (orbShape + sunCorona);

  // Two-plane painterly clouds moving at calm meditative speed (~40% slower)
  vec2 sunDir2 = normalize(vec2(sunPos.x - uv.x, sunPos.y - uv.y) + vec2(0.0001));
  float cloudNightFade = mix(1.0, 0.42, uStarIntensity);

  // Plane 0A: High wispy cirrus
  vec2 cirrusUv = vec2(
    uv.x * uAspect * 1.10 - uTime * 0.0030 + skyParallax.x * 1.5,
    skyT * 5.2 + skyParallax.y
  );
  float cirrusRaw = fbm(cirrusUv);
  float cirrusLit = fbm(cirrusUv + sunDir2 * 0.12);
  float cirrusRim = clamp(cirrusRaw - cirrusLit, 0.0, 0.35);
  float cirrusBand = smoothstep(0.50, 0.64, skyT) * (1.0 - smoothstep(0.84, 0.98, skyT));
  float cirrusMask = smoothstep(0.50, 0.78, cirrusRaw) * cirrusBand;
  vec3 cirrusCol = mix(mix(uSkyTop, uSkyMid, 0.65), uSunColor * 0.84, clamp(exp(-sunDist * 2.2) * 0.55 + cirrusRim * 1.6, 0.0, 1.0));
  sky = mix(sky, cirrusCol, cirrusMask * 0.30 * cloudNightFade);

  // Plane 0B: Mid-altitude sunlit cumulus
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
  vec3 cumulusLitCol = mix(uSkyHorizon * 0.92, uSunColor * 0.86, 0.55);
  vec3 cumulusCol = mix(cumulusShade, cumulusLitCol, clamp(exp(-sunDist * 1.9) * 0.65 + cumulusRim * 1.8 + 0.18, 0.0, 1.0));
  sky = mix(sky, cumulusCol, cumulusMask * 0.42 * cloudNightFade);

  // Layer 1: Far distant horizon backdrop
  sky = paintFarHorizon(uv, sky, horizonMistColor, farParallax);

  // Layer 3A: Volumetric god-rays (5-6 soft diagonal rays) & gentle horizon mist veil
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
  sky += uSunColor * clamp(shafts * 0.40, 0.0, 0.32) * uBeamIntensity;

  // Soft horizon atmospheric mist veil (amplified cleanly by uTransitionMist during sails)
  float horizonHazeDist = (uv.y - uHorizonY) / (0.058 + uTransitionMist * 0.085);
  float horizonHaze = exp(-(horizonHazeDist * horizonHazeDist));
  float mistDrift = 0.72 + 0.28 * fbm(vec2(uv.x * 5.5 - uTime * 0.018, uv.y * 22.0));
  sky = mix(sky, horizonMistColor, clamp((horizonHaze * 0.40 + horizonHaze * uTransitionMist * 0.95) * mistDrift, 0.0, 0.78));

  // Layer 2: Story Island(s) + Animated Procedural Life
  sky = paintSingleIsland(
    uIslandTexA,
    uIslandAspectA,
    uIslandPanA,
    uIslandOpacityA,
    uChapterIndexA,
    uv,
    sunPos,
    midParallax,
    uIslandShadowA,
    uIslandMidA,
    uIslandHighlightA,
    uCliffLanternsA,
    uLanternIntensityA,
    horizonMistColor,
    sky
  );

  if (uClimateBlend > 0.001 && uIslandOpacityB > 0.005) {
    sky = paintSingleIsland(
      uIslandTexB,
      uIslandAspectB,
      uIslandPanB,
      uIslandOpacityB,
      uChapterIndexB,
      uv,
      sunPos,
      midParallax,
      uIslandShadowB,
      uIslandMidB,
      uIslandHighlightB,
      uCliffLanternsB,
      uLanternIntensityB,
      horizonMistColor,
      sky
    );
  }

  return sky;
}

// Layer 6: Foreground framing silhouette tucked neatly into the top-right corner (1.30x parallax)
vec3 paintForegroundFraming(vec2 uv, vec2 sunPos, vec3 sceneCol) {
  float isDesktop = step(1.1, uAspect);
  float minX = mix(0.76, 0.72, isDesktop);
  float minY = mix(0.76, 0.64, isDesktop);
  if (uv.x < minX || uv.y < minY) {
    return sceneCol;
  }

  vec2 foreParallax = uPointer * 0.0208 + vec2(-uScrollProgress * 0.14, 0.0);
  float scale = mix(1.45, 1.0, isDesktop);
  float sway = sin(uTime * 0.72 + uv.x * 4.5) * 0.006;
  vec2 p = vec2(
    (uv.x - 1.0 + foreParallax.x * 0.45) * uAspect,
    uv.y - 1.0 + foreParallax.y * 0.30 + sway
  ) * scale;
  vec2 dSun = normalize(vec2((sunPos.x - uv.x) * uAspect, sunPos.y - uv.y) + vec2(0.0001));

  // Ch 0: Delicate arching coastal foliage / tapered palm fronds in top-right corner
  float frondMask = 0.0;
  float frondLit = 0.0;
  if (uChapterWeights.x > 0.01) {
    for (int f = 0; f < 3; f++) {
      float ff = float(f);
      vec2 root = vec2(0.03, 0.03);
      vec2 tip = vec2(-0.20 - ff * 0.045, -0.07 - ff * 0.075);
      vec2 dir = tip - root;
      float lenSq = max(0.0001, dot(dir, dir));
      float proj = clamp(dot(p - root, dir) / lenSq, 0.0, 1.0);
      // Graceful gravity arch along frond spine
      vec2 spine = root + dir * proj - vec2(0.0, proj * proj * 0.042);
      float perpDist = length(p - spine);
      float taper = sin(proj * 3.14159);
      float feather = 0.62 + 0.38 * sin(proj * 36.0 + ff * 2.1);
      float width = (0.003 + 0.022 * taper * feather) * smoothstep(1.0, 0.85, proj);
      float mask = smoothstep(width + 0.005, width - 0.003, perpDist) * smoothstep(0.02, 0.12, proj);
      frondMask = max(frondMask, mask);
      frondLit = max(frondLit, mask * taper * (0.4 + 0.6 * proj));
    }
  }

  // Ch 1: Graceful curved sakura blossom branch & warm rose flower clusters
  float branchMask = 0.0;
  float blossomMask = 0.0;
  if (uChapterWeights.y > 0.01) {
    float twig1 = sdSegment(p, vec2(0.04, -0.02), vec2(-0.24, -0.15));
    float twig2 = sdSegment(p, vec2(-0.08, -0.08), vec2(-0.16, -0.20));
    branchMask = smoothstep(0.011, 0.004, min(twig1, twig2));
    float clusterNoise = fbm(p * 28.0 + vec2(3.1, 7.4));
    float cDist = min(
      length(p - vec2(-0.14, -0.10)),
      min(length(p - vec2(-0.22, -0.15)), length(p - vec2(-0.15, -0.19)))
    );
    blossomMask = smoothstep(0.064, 0.016, cDist - clusterNoise * 0.028);
  }

  // Ch 2: Crisp Water 7 top-right stone arch corner spandrel with sunlit sandstone rim
  float stoneMask = 0.0;
  float stoneRim = 0.0;
  if (uChapterWeights.z > 0.01) {
    vec2 archOrigin = vec2(-0.16, -0.16);
    float archRadius = length(p - archOrigin);
    float inCornerBox = step(-0.21, p.x) * step(-0.18, p.y);
    stoneMask = inCornerBox * smoothstep(0.115, 0.135, archRadius);
    stoneRim = inCornerBox * exp(-pow((archRadius - 0.132) / 0.016, 2.0));
  }

  // Ch 3: Minimal Calm Belt rigging cord & softly swaying warm corner ship lantern
  float rigMask = 0.0;
  float lanternGlow = 0.0;
  if (uChapterWeights.w > 0.01) {
    float rope1 = sdSegment(p, vec2(0.03, -0.02), vec2(-0.24, 0.03));
    float rope2 = sdSegment(p, vec2(-0.12, -0.01), vec2(-0.12, -0.12));
    rigMask = smoothstep(0.005, 0.0018, min(rope1, rope2));
    float lDist = length(p - vec2(-0.12, -0.12));
    lanternGlow = exp(-lDist * lDist * 900.0) * (0.85 + 0.15 * sin(uTime * 1.9));
  }

  vec3 cornerRim = mix(uIslandHighlightA, uIslandHighlightB, uClimateBlend);
  float rimFactor = clamp(dot(normalize(-p + vec2(0.001)), dSun) * 0.5 + 0.5, 0.0, 1.0);

  vec3 frondCol = mix(uIslandShadowA * 0.72, cornerRim, (0.18 + 0.32 * rimFactor) * frondLit);
  sceneCol = mix(sceneCol, frondCol, frondMask * uChapterWeights.x * 0.86);

  vec3 woodDark = uIslandShadowB * 0.76;
  vec3 petalCol = mix(vec3(0.86, 0.44, 0.52), vec3(1.10, 0.76, 0.74), rimFactor * 0.65);
  sceneCol = mix(sceneCol, woodDark, branchMask * uChapterWeights.y * 0.90);
  sceneCol = mix(sceneCol, petalCol, blossomMask * uChapterWeights.y * 0.88);

  vec3 stoneCol = mix(uIslandShadowA * 0.68, cornerRim, 0.15 + 0.45 * stoneRim);
  sceneCol = mix(sceneCol, stoneCol, stoneMask * uChapterWeights.z * 0.84);

  sceneCol = mix(sceneCol, uIslandShadowB * 0.68, rigMask * uChapterWeights.w * 0.80);
  sceneCol += vec3(1.88, 1.24, 0.50) * lanternGlow * uChapterWeights.w;

  return sceneCol;
}

void main() {
  vec2 horizonParallax = uPointer * 0.0040;
  vec2 sunPos = uSunPos + horizonParallax * vec2(1.0, 0.65);
  vec3 horizonMistColor = mix(uHorizonHaze, uSunColor * 0.74, 0.28);

  vec3 outCol;
  if (vUv.y >= uHorizonY) {
    outCol = sampleSkyAndIsland(vUv, sunPos, horizonMistColor);
  } else {
    // Layer 5: Multi-plane 3-zone ocean & foreground floating lanterns
    float d = clamp((uHorizonY - vUv.y) / max(0.001, uHorizonY), 0.0, 1.0);
    float waveAmp = mix(0.22, 1.55, d);
    float primaryWobble = sin(vUv.y * 40.0 - uTime * 0.92) * 0.0050;
    float secondaryWobble = sin(vUv.y * 82.0 + uTime * 0.72 + vUv.x * 7.5) * 0.0022;
    float rippleNoise =
      (valueNoise(vec2(vUv.x * 11.0 + uTime * 0.14, log(d + 0.04) * 5.0 - uTime * 0.34)) - 0.5) * 0.0055;

    vec2 reflUv = vec2(
      vUv.x + (primaryWobble + secondaryWobble + rippleNoise) * waveAmp,
      uHorizonY + (uHorizonY - vUv.y) * 0.92
    );

    vec3 refl = sampleSkyAndIsland(reflUv, sunPos, horizonMistColor);
    vec3 waterBody = mix(uWaterFar, uWaterNear, smoothstep(0.0, 0.86, d));

    // Three smooth ocean depth zones
    float mirrorZone = smoothstep(0.16, 0.0, d);
    float reflWeight = mix(0.74, 0.24, pow(max(0.0, d), 0.72));
    vec3 ocean = mix(waterBody, refl, reflWeight);

    // Horizon sheen melting into coastal mist & transition swells
    float waterHorizonMist = smoothstep(0.15, 0.0, d);
    ocean = mix(ocean, horizonMistColor, clamp(waterHorizonMist * (0.34 + uTransitionMist * 0.85) + mirrorZone * uTransitionMist * 0.22, 0.0, 0.78));

    // Mid-water peaceful sun-path sparkles (slowed down so sparkles breathe serenely)
    float colWidth = mix(0.08, 0.30, d);
    float colDelta = (vUv.x - sunPos.x) / colWidth;
    float colMask = exp(-(colDelta * colDelta));

    vec2 glintCoord = vec2(vUv.x * 32.0 * uAspect, log(d + 0.04) * 14.0);
    float n1 = valueNoise(glintCoord + vec2(uTime * 0.20, -uTime * 0.28));
    float n2 = valueNoise(glintCoord * 1.32 + vec2(-uTime * 0.16, uTime * 0.24));
    float sparkle = pow(clamp(n1 * n2 * 2.22, 0.0, 1.0), 4.9);

    // Foreground slower-rolling wave crests with soft sunlit foam highlights
    float crestNoise = valueNoise(vec2(vUv.x * 13.0 * uAspect - uTime * 0.15, d * 17.0 + uTime * 0.24));
    float crest = smoothstep(0.70, 0.94, crestNoise);
    ocean += uSunColor * sparkle * (0.18 + 1.38 * colMask) * 1.08;
    ocean += mix(uWaterNear * 1.18, uSunColor, 0.28) * crest * (0.07 + 0.16 * smoothstep(0.42, 1.0, d));

    float foreShimmer = smoothstep(0.84, 1.0, d);
    ocean += mix(uWaterNear, uSunColor, 0.30) * foreShimmer * 0.11;

    // Ch 1 (Wano): 6 softly bobbing Toro Nagashi floating paper lanterns + vertical reflections
    if (uChapterWeights.y > 0.005 && vUv.y < 0.25) {
      float spanMin = mix(0.16, 0.48, step(1.1, uAspect));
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

        // Vertical golden-amber water reflection column beneath each paper lantern
        float underFlag = step(vUv.y, ly);
        float rDx = (vUv.x - lx) * uAspect;
        float rDy = max(0.0, ly - vUv.y);
        float reflRipple = 0.65 + 0.35 * sin(rDy * 180.0 - uTime * 2.2 + fi * 3.0);
        float reflBeam = exp(-(rDx * rDx) * 4200.0) * exp(-rDy * 34.0) * underFlag * reflRipple;

        glowAcc += vec3(2.40, 1.10, 0.32) * (lCore + lAura + reflBeam * 0.78) * edgeFade;
      }
      ocean += glowAcc * uChapterWeights.y;
    }

    outCol = ocean;
  }

  outCol = paintForegroundFraming(vUv, sunPos, outCol);
  fragColor = vec4(outCol, 1.0);
}
