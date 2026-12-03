#version 300 es
precision highp float;

in vec2 vUv;

uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uHorizonY;

uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform vec3 uWaterFar;
uniform vec3 uWaterNear;

uniform vec3 uIslandShadowA;
uniform vec3 uIslandMidA;
uniform vec3 uIslandHighlightA;
uniform float uCliffLanternsA;
uniform float uLanternIntensityA;

uniform vec3 uIslandShadowB;
uniform vec3 uIslandMidB;
uniform vec3 uIslandHighlightB;
uniform float uCliffLanternsB;
uniform float uLanternIntensityB;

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

float sampleIslandMask(
  sampler2D tex,
  float islandAspect,
  float panX,
  vec2 uv,
  vec2 parallaxOffset,
  out vec2 outIslandUv
) {
  float isDesktop = step(1.1, uAspect);
  float maxW = mix(0.94, 0.60, isDesktop);
  float boxH = min(0.35, maxW * uAspect / max(0.25, islandAspect));
  float boxW = boxH * islandAspect / uAspect;
  float centerX = mix(0.49, 0.37, isDesktop) + panX + parallaxOffset.x;

  vec2 islandUv = vec2(
    (uv.x - (centerX - boxW * 0.5)) / max(0.001, boxW),
    (uv.y - uHorizonY) / max(0.001, boxH)
  );
  outIslandUv = islandUv;

  float inBounds =
    step(0.0, islandUv.x) * step(islandUv.x, 1.0) *
    step(0.0, islandUv.y) * step(islandUv.y, 1.0);
  // Explicit mip LOD avoids quad-derivative mip spikes at the [0,1] mask boundary
  float texAlpha = textureLod(tex, clamp(islandUv, 0.0, 1.0), 0.8).a;
  return texAlpha * inBounds;
}

vec3 paintSingleIsland(
  sampler2D tex,
  float islandAspect,
  float panX,
  vec2 uv,
  vec2 sunPos,
  vec2 parallaxOffset,
  vec3 shadowCol,
  vec3 midCol,
  vec3 highlightCol,
  float cliffLanterns,
  float lanternIntensity,
  vec3 skyBehind
) {
  vec2 islandUv;
  float islandAlpha = sampleIslandMask(tex, islandAspect, panX, uv, parallaxOffset, islandUv);

  // Sample offset towards sun unconditionally to preserve uniform texture derivatives
  vec2 dirToSun = normalize(vec2((sunPos.x - uv.x) * uAspect, sunPos.y - uv.y) + vec2(0.0001));
  vec2 texelOffset = vec2(dirToSun.x / uAspect, dirToSun.y) * 0.0055;
  vec2 dummyUv;
  float shiftedAlpha = sampleIslandMask(
    tex,
    islandAspect,
    panX,
    uv + texelOffset,
    parallaxOffset,
    dummyUv
  );

  if (islandAlpha <= 0.005) {
    return skyBehind;
  }

  float sway = sin(uTime * 1.15 + islandUv.x * 14.0 + islandUv.y * 8.0) * 0.016;
  float foliageN = fbm(vec2(islandUv.x * 11.5 + sway, islandUv.y * 9.0 - uTime * 0.03));
  float detailN = fbm(vec2(islandUv.x * 26.0 - uTime * 0.05, islandUv.y * 22.0));
  float heightFactor = smoothstep(0.06, 0.76, islandUv.y);
  float sunProximity = exp(-abs(uv.x - sunPos.x) * 1.7);

  vec3 shadedBody = mix(
    shadowCol,
    midCol,
    smoothstep(0.22, 0.72, foliageN * 0.66 + heightFactor * 0.44)
  );
  float canopyHighlight = smoothstep(
    0.50,
    0.86,
    foliageN * 0.56 + detailN * 0.24 + heightFactor * 0.42 + sunProximity * 0.18
  );
  vec3 paintedIsland = mix(shadedBody, highlightCol, canopyHighlight);

  float sunRim = clamp(islandAlpha - shiftedAlpha, 0.0, 1.0);
  float softEdge = smoothstep(0.92, 0.28, islandAlpha) * islandAlpha;
  paintedIsland += highlightCol * sunRim * 0.65 + uSunColor * (sunRim * 0.55 + softEdge * 0.18);

  if (cliffLanterns > 0.005 && islandUv.y > 0.04 && islandUv.y < 0.42 && islandAlpha > 0.65) {
    vec2 lanternGrid = vec2(islandUv.x * 24.0, islandUv.y * 12.0);
    vec2 cellId = floor(lanternGrid);
    float rnd = hash12(cellId + vec2(5.7, 11.3));
    if (rnd > 0.62) {
      vec2 center = vec2(0.3 + 0.4 * fract(rnd * 17.3), 0.3 + 0.4 * fract(rnd * 31.7));
      float distL = length(fract(lanternGrid) - center);
      float pulse = 0.78 + 0.22 * sin(uTime * (2.6 + rnd * 3.0) + rnd * 25.0);
      float glow = exp(-distL * distL * 24.0) * pulse;
      paintedIsland += vec3(2.35, 1.32, 0.42) * glow * cliffLanterns * lanternIntensity;
    }
  }

  return mix(skyBehind, paintedIsland, smoothstep(0.02, 0.86, islandAlpha));
}

vec3 sampleSkyAndIsland(vec2 uv, vec2 sunPos, vec2 parallaxOffset) {
  float skyT = clamp((uv.y - uHorizonY) / max(0.001, 1.0 - uHorizonY), 0.0, 1.0);

  // Rich 3-stop sky gradient kept saturated just beneath the bloom knee
  vec3 horizonTone = uSkyHorizon * 0.78;
  vec3 midTone = uSkyMid * 0.90;
  vec3 topTone = uSkyTop * 0.96;
  vec3 lowMid = mix(horizonTone, midTone, smoothstep(0.0, 0.44, skyT));
  vec3 sky = mix(lowMid, topTone, smoothstep(0.36, 1.0, skyT));

  // Warm horizon glow toward sun azimuth
  float sunHorizDx = (uv.x - sunPos.x) * 1.65;
  float sunHorizBias = exp(-(sunHorizDx * sunHorizDx));
  sky += uSkyHorizon * (1.0 - smoothstep(0.0, 0.30, skyT)) * sunHorizBias * 0.16;

  // Starfield & vivid aurora ribbons (Calm Belt)
  if (uStarIntensity > 0.005) {
    vec2 starGrid = vec2(uv.x * uAspect * 54.0, skyT * 54.0);
    vec2 starId = floor(starGrid);
    vec2 starLocal = fract(starGrid) - 0.5;
    float starRnd = hash12(starId);
    if (starRnd > 0.965) {
      float twinkle = 0.65 + 0.35 * sin(uTime * (2.2 + starRnd * 4.0) + starRnd * 40.0);
      float starDisc = smoothstep(0.34, 0.04, length(starLocal));
      vec3 starHue = mix(vec3(0.70, 0.98, 1.35), vec3(1.35, 1.02, 0.62), fract(starRnd * 73.1));
      sky += starHue * starDisc * twinkle * smoothstep(0.08, 0.34, skyT) * uStarIntensity * 1.25;
    }

    float aurWave1 = sin(uv.x * 4.8 + uTime * 0.22 + fbm(vec2(uv.x * 2.8, uTime * 0.07)) * 2.8);
    float aurDist1 = (skyT - (0.58 + aurWave1 * 0.14)) * 5.0;
    float aurBand1 = exp(-(aurDist1 * aurDist1));
    float aurWave2 = sin(uv.x * 7.2 - uTime * 0.18 + fbm(vec2(uv.x * 4.2 + 9.0, uTime * 0.06)) * 2.5);
    float aurDist2 = (skyT - (0.42 + aurWave2 * 0.11)) * 5.6;
    float aurBand2 = exp(-(aurDist2 * aurDist2));
    float curtainNoise = 0.45 + 0.55 * fbm(vec2(uv.x * 11.0 - uTime * 0.06, skyT * 3.4));

    vec3 auroraCol1 = mix(vec3(0.12, 1.28, 0.88), vec3(0.56, 0.36, 1.32), smoothstep(0.30, 0.85, uv.x));
    vec3 auroraCol2 = mix(vec3(0.18, 1.12, 0.92), vec3(1.18, 0.90, 0.36), smoothstep(0.20, 0.82, skyT));
    sky += (auroraCol1 * aurBand1 + auroraCol2 * aurBand2 * 0.78) * curtainNoise * uStarIntensity * 0.92;
  }

  // Crisp sun / moon orb and tight corona
  vec2 sunDelta = vec2((uv.x - sunPos.x) * uAspect, uv.y - sunPos.y);
  float sunDist = length(sunDelta);
  float sunOrb = smoothstep(0.052, 0.015, sunDist);
  float sunCorona = exp(-sunDist * 6.5) * 0.34 + exp(-sunDist * 16.0) * 0.55;
  sky += uSunColor * (sunOrb * 1.25 + sunCorona);

  // Sunlit drifting fBM clouds
  vec2 cloudUv = vec2(
    uv.x * uAspect * 1.65 - uTime * 0.012 + parallaxOffset.x * 2.2,
    skyT * 3.2 + parallaxOffset.y * 1.4
  );
  float cloudRaw = fbm(cloudUv);
  float cloudBand = smoothstep(0.12, 0.36, skyT) * (1.0 - smoothstep(0.68, 0.95, skyT));
  float cloudMask = smoothstep(0.47, 0.78, cloudRaw) * cloudBand;
  float cloudSunlit = exp(-sunDist * 2.1);
  vec3 cloudBase = mix(uSkyMid * 0.98, uSkyHorizon * 0.88, 0.50);
  vec3 cloudCol = mix(cloudBase, uSunColor * 0.82, clamp(cloudSunlit * 0.80 + 0.16, 0.0, 1.0));
  sky = mix(sky, cloudCol, cloudMask * 0.44);

  // Distinct glowing diagonal volumetric sunbeams
  float beamAngle = atan(sunDelta.y, sunDelta.x);
  float shafts =
    pow(max(0.0, 0.5 + 0.5 * sin(beamAngle * 13.0 + uTime * 0.24)), 2.8) * 0.72 +
    pow(max(0.0, 0.5 + 0.5 * sin(beamAngle * 21.0 - uTime * 0.16 + 1.1)), 3.6) * 0.48;
  float diagDir = smoothstep(0.35, -0.78, sunDelta.y);
  float beamFalloff = exp(-sunDist * 1.45) * diagDir * uBeamIntensity;
  vec3 sunbeamGlow = uSunColor * shafts * beamFalloff * 0.62;
  sky += sunbeamGlow;

  // Island A pans left (0 -> -1.15); Island B pans in from right (1.15 -> 0)
  sky = paintSingleIsland(
    uIslandTexA,
    uIslandAspectA,
    uIslandPanA,
    uv,
    sunPos,
    parallaxOffset,
    uIslandShadowA,
    uIslandMidA,
    uIslandHighlightA,
    uCliffLanternsA,
    uLanternIntensityA,
    sky
  );

  if (uClimateBlend > 0.001) {
    sky = paintSingleIsland(
      uIslandTexB,
      uIslandAspectB,
      uIslandPanB,
      uv,
      sunPos,
      parallaxOffset,
      uIslandShadowB,
      uIslandMidB,
      uIslandHighlightB,
      uCliffLanternsB,
      uLanternIntensityB,
      sky
    );
  }

  return sky;
}

void main() {
  // Subtle +/- 1.5% desktop shader parallax
  vec2 parallaxOffset = uPointer * 0.015;
  vec2 sunPos = uSunPos + parallaxOffset * vec2(1.0, 0.65);

  if (vUv.y >= uHorizonY) {
    vec3 skyCol = sampleSkyAndIsland(vUv, sunPos, parallaxOffset);
    fragColor = vec4(skyCol, 1.0);
    return;
  }

  float d = clamp((uHorizonY - vUv.y) / max(0.001, uHorizonY), 0.0, 1.0);
  float waveAmp = mix(0.22, 1.85, d);
  float primaryWobble = sin(vUv.y * 92.0 - uTime * 2.5) * 0.0072;
  float secondaryWobble = sin(vUv.y * 198.0 + uTime * 1.9 + vUv.x * 16.0) * 0.0036;
  float rippleNoise = (valueNoise(vec2(vUv.x * 26.0 + uTime * 0.35, log(d + 0.04) * 9.0 - uTime * 0.9)) - 0.5) * 0.010;

  vec2 reflUv = vec2(
    vUv.x + (primaryWobble + secondaryWobble + rippleNoise) * waveAmp,
    uHorizonY + (uHorizonY - vUv.y) * 0.92
  );

  vec3 refl = sampleSkyAndIsland(reflUv, sunPos, parallaxOffset);
  vec3 waterBody = mix(uWaterFar, uWaterNear, smoothstep(0.0, 0.85, d));
  float reflWeight = mix(0.62, 0.32, d);
  vec3 ocean = mix(waterBody, refl, reflWeight);

  float colWidth = mix(0.075, 0.28, d);
  float colDelta = (vUv.x - sunPos.x) / colWidth;
  float colMask = exp(-(colDelta * colDelta));

  vec2 glintCoord = vec2(vUv.x * 74.0 * uAspect, log(d + 0.025) * 24.0);
  float n1 = valueNoise(glintCoord + vec2(uTime * 0.85, -uTime * 1.35));
  float n2 = valueNoise(glintCoord * 1.42 + vec2(-uTime * 0.68, uTime * 0.96));
  float sparkle = pow(clamp(n1 * n2 * 2.35, 0.0, 1.0), 6.2);

  float crest = smoothstep(0.74, 0.96, valueNoise(vec2(vUv.x * 22.0 * uAspect - uTime * 0.42, d * 28.0 + uTime * 0.65)));
  ocean += uSunColor * sparkle * (0.25 + 1.85 * colMask) * 1.75;
  ocean += mix(uWaterNear * 1.25, uSunColor, 0.32) * crest * (0.10 + 0.16 * d);

  float foreShimmer = smoothstep(0.82, 1.0, d);
  ocean += mix(uWaterNear, uSunColor, 0.34) * foreShimmer * 0.16;

  fragColor = vec4(ocean, 1.0);
}
