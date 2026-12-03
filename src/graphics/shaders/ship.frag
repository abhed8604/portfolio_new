#version 300 es
precision highp float;

in vec2 vUv;
in vec2 vScreenUv;
in float vWaterlineY;

uniform sampler2D uShipTex;
uniform float uTime;
uniform float uAspect;
uniform float uShipAspect;
uniform float uBaseUvY;
uniform float uIsReflection;

uniform vec3 uSkyHorizon;
uniform vec3 uWaterNear;
uniform vec3 uSailTint;
uniform vec3 uSunColor;
uniform vec2 uSunPos;
uniform float uLanternIntensity;
uniform float uStarIntensity;

out vec4 fragColor;

void main() {
  vec2 sampleUv = vUv;
  float distBelow = 0.0;

  if (uIsReflection > 0.5) {
    if (vScreenUv.y > vWaterlineY) {
      discard;
    }
    distBelow = max(0.0, vWaterlineY - vScreenUv.y);
    float wobble = sin(vScreenUv.y * 52.0 - uTime * 1.15) * (0.005 + distBelow * 0.11);
    float secondary = sin(vScreenUv.y * 98.0 + uTime * 0.85) * 0.0024;
    sampleUv.x += wobble + secondary;
  }

  float inBounds =
    step(0.0, sampleUv.x) * step(sampleUv.x, 1.0) *
    step(0.0, sampleUv.y) * step(sampleUv.y, 1.0);
  vec2 clampedUv = clamp(sampleUv, 0.0, 1.0);
  vec4 tex = textureLod(uShipTex, clampedUv, 0.35);
  tex.a *= inBounds;
  float localV = clamp((clampedUv.y - uBaseUvY) / max(0.001, 0.89 - uBaseUvY), 0.0, 1.0);

  // Softly flickering golden stern lantern anchor
  vec2 lanternPos = vec2(0.245, 0.445);
  vec2 lanternDelta = vec2(
    (sampleUv.x - lanternPos.x) * uShipAspect,
    (sampleUv.y - lanternPos.y)
  );
  if (uIsReflection > 0.5) {
    lanternDelta.y *= 0.45;
  }
  float lanternDist = length(lanternDelta);
  float flicker = 0.93 + 0.07 * sin(uTime * 1.9) * sin(uTime * 3.1);
  float lanternCore = exp(-lanternDist * lanternDist * 450.0);
  float lanternHalo = exp(-lanternDist * lanternDist * 72.0) * 0.40;
  vec3 lanternColor = vec3(2.25, 1.44, 0.50) * uLanternIntensity * flicker;

  // Climate-lit hull wood tones with turquoise sea-bounce along the keel
  vec3 woodDark = mix(vec3(0.13, 0.08, 0.06), uSkyHorizon, 0.18);
  vec3 woodWarm = mix(vec3(0.38, 0.21, 0.13), uSkyHorizon, 0.18);
  vec3 hullCol = mix(woodDark, woodWarm, smoothstep(0.06, 0.38, localV));
  hullCol += uWaterNear * smoothstep(0.18, 0.0, localV) * 0.46;

  // Warm backlit ivory/sunset sail cloth shading facing uSunPos
  float foldShade = 0.73 + 0.19 * sin(sampleUv.x * 18.0 + localV * 5.0);
  vec3 sailCol = uSailTint * foldShade;

  vec2 dirToSun = normalize(vec2((uSunPos.x - vScreenUv.x) * uAspect, uSunPos.y - vScreenUv.y) + vec2(0.0001));
  vec2 rimStep = vec2(dirToSun.x / uShipAspect, dirToSun.y) * 0.011;
  vec2 shiftedUv = clampedUv + rimStep;
  float shiftedInBounds =
    step(0.0, shiftedUv.x) * step(shiftedUv.x, 1.0) *
    step(0.0, shiftedUv.y) * step(shiftedUv.y, 1.0);
  float shiftedAlpha = textureLod(uShipTex, clamp(shiftedUv, 0.0, 1.0), 0.35).a * shiftedInBounds;

  float rimLight = clamp(tex.a - shiftedAlpha, 0.0, 1.0);
  sailCol += uSunColor * rimLight * 0.65;
  hullCol += uSunColor * rimLight * 0.28;

  float isSail = smoothstep(0.34, 0.50, localV);
  vec3 shipColor = mix(hullCol, sailCol, isSail);
  shipColor += lanternColor * (lanternCore * 1.12 + lanternHalo * 0.42);

  if (uIsReflection > 0.5) {
    float reflFade = exp(-distBelow * 7.2) * 0.52;
    vec3 reflCol = mix(shipColor, uWaterNear * 0.96, 0.38);
    float outAlpha = max(tex.a, clamp((lanternCore + lanternHalo) * 0.85, 0.0, 1.0)) * reflFade;

    // Gentle trailing wake shimmer (daylight turquoise -> Calm Belt bioluminescent aqua-cyan)
    float wakeBand = smoothstep(0.014, 0.0, distBelow);
    float wakeLength = smoothstep(0.04, 0.24, clampedUv.x) * smoothstep(0.80, 0.50, clampedUv.x);
    float wakeRipple = 0.62 + 0.38 * sin(clampedUv.x * 44.0 - uTime * 1.65);
    float bioGlow = mix(1.0, 1.55, smoothstep(0.25, 0.90, uStarIntensity));
    float wakeAlpha = wakeBand * wakeLength * wakeRipple * 0.44 * mix(1.0, 1.30, uStarIntensity);
    vec3 dayWake = mix(uWaterNear * 1.25, uSkyHorizon, 0.52);
    vec3 nightBioWake = vec3(0.34, 1.38, 1.46);
    vec3 wakeCol = mix(dayWake, nightBioWake, smoothstep(0.25, 0.90, uStarIntensity)) * bioGlow;

    reflCol = mix(reflCol, wakeCol, clamp(wakeAlpha * 1.45, 0.0, 0.82));
    outAlpha = max(outAlpha, wakeAlpha);

    if (outAlpha < 0.01) {
      discard;
    }
    fragColor = vec4(reflCol, outAlpha);
    return;
  }

  float outAlpha = max(tex.a, clamp((lanternCore + lanternHalo) * 1.15, 0.0, 1.0));
  if (outAlpha < 0.01) {
    discard;
  }
  fragColor = vec4(shipColor, outAlpha);
}
