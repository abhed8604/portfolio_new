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
uniform float uSignalPulse;
uniform float uScrollVelocity;

out vec4 fragColor;

void main() {
  vec2 sampleUv = vUv;
  float distBelow = 0.0;

  if (uIsReflection > 0.5) {
    if (vScreenUv.y > vWaterlineY) {
      discard;
    }
    distBelow = max(0.0, vWaterlineY - vScreenUv.y);
    float wobble = sin(vScreenUv.y * 52.0 - uTime * 1.15) * (0.005 + distBelow * 0.105);
    float secondary = sin(vScreenUv.y * 98.0 + uTime * 0.85) * 0.0022;
    sampleUv.x += wobble + secondary;
  }

  float inBounds =
    step(0.0, sampleUv.x) * step(sampleUv.x, 1.0) *
    step(0.0, sampleUv.y) * step(sampleUv.y, 1.0);
  vec2 clampedUv = clamp(sampleUv, 0.0, 1.0);
  vec4 tex = textureLod(uShipTex, clampedUv, 0.15);
  tex.a *= inBounds;
  float localV = clamp((clampedUv.y - uBaseUvY) / max(0.001, 0.92 - uBaseUvY), 0.0, 1.0);

  // Calibrated stern lantern anchor on full-color painted caravel (0.166, 0.433)
  vec2 lanternPos = vec2(0.166, 0.433);
  vec2 lanternDelta = vec2(
    (sampleUv.x - lanternPos.x) * uShipAspect,
    (sampleUv.y - lanternPos.y)
  );
  if (uIsReflection > 0.5) {
    lanternDelta.y *= 0.45;
  }
  float lanternDist = length(lanternDelta);
  float flicker = 0.93 + 0.07 * sin(uTime * 1.9) * sin(uTime * 3.1);
  float pulseWave = 0.85 + 0.15 * sin(uTime * 4.5);
  float effectiveLantern = uLanternIntensity + uSignalPulse * 1.45 * pulseWave;
  float lanternCore = exp(-lanternDist * lanternDist * 440.0);
  float lanternHalo = exp(-lanternDist * lanternDist * (68.0 - uSignalPulse * 28.0)) * (0.42 + uSignalPulse * 0.35);
  vec3 lanternColor = vec3(2.35, 1.46, 0.48) * effectiveLantern * flicker;

  // Full-color painted caravel compositing modulated coherently by climate atmosphere
  vec3 painted = tex.rgb;
  vec3 dayEnv = mix(vec3(1.0), uSailTint, 0.48);
  vec3 nightEnv = vec3(0.54, 0.66, 0.88);
  vec3 shipColor = painted * mix(dayEnv, nightEnv, smoothstep(0.15, 0.95, uStarIntensity));

  // Subtle upward turquoise sea-bounce along the lower hull keel
  shipColor += uWaterNear * smoothstep(0.20, 0.0, localV) * 0.36;

  // Warm stern lantern spill onto nearby aft timbers
  float sternSpill = exp(-lanternDist * lanternDist * 22.0) * tex.a;
  shipColor += vec3(0.75, 0.40, 0.12) * sternSpill * effectiveLantern * 0.45;

  // Sun/moon-facing edge rim highlight
  vec2 dirToSun = normalize(vec2((uSunPos.x - vScreenUv.x) * uAspect, uSunPos.y - vScreenUv.y) + vec2(0.0001));
  vec2 rimStep = vec2(dirToSun.x / uShipAspect, dirToSun.y) * 0.010;
  vec2 shiftedUv = clampedUv + rimStep;
  float shiftedInBounds =
    step(0.0, shiftedUv.x) * step(shiftedUv.x, 1.0) *
    step(0.0, shiftedUv.y) * step(shiftedUv.y, 1.0);
  float shiftedAlpha = textureLod(uShipTex, clamp(shiftedUv, 0.0, 1.0), 0.25).a * shiftedInBounds;

  float rimLight = clamp(tex.a - shiftedAlpha, 0.0, 1.0);
  float rimBoost = mix(0.42, 0.68, smoothstep(0.20, 0.95, uStarIntensity));
  shipColor += uSunColor * rimLight * rimBoost;
  shipColor = mix(shipColor, shipColor + uSkyHorizon * 0.08, 0.35);

  shipColor += lanternColor * (lanternCore * 1.15 + lanternHalo * 0.45);

  if (uIsReflection > 0.5) {
    float reflFade = exp(-distBelow * 7.0) * 0.54;
    vec3 reflCol = mix(shipColor, uWaterNear * 0.96, 0.40);
    float outAlpha = max(tex.a, clamp((lanternCore + lanternHalo) * 0.85, 0.0, 1.0)) * reflFade;

    // Dark water-contact occlusion directly under the hull keel
    float contactBand = smoothstep(0.016, 0.0, distBelow) * smoothstep(0.18, 0.34, clampedUv.x) * smoothstep(0.78, 0.60, clampedUv.x);
    reflCol = mix(reflCol, vec3(0.03, 0.06, 0.11), contactBand * 0.46);
    outAlpha = max(outAlpha, contactBand * 0.40);

    // Trailing V-chevron wake + bow-lantern glow (boosted subtly by scroll velocity)
    float wakeBoost = 1.0 + min(0.55, abs(uScrollVelocity) * 0.45);
    float wakeBand = smoothstep(0.016, 0.0, distBelow);
    float wakeLength = smoothstep(0.04, 0.24, clampedUv.x) * smoothstep(0.84, 0.52, clampedUv.x);
    float wakeRipple = 0.62 + 0.38 * sin(clampedUv.x * 44.0 - uTime * 1.65);
    float bioBlend = smoothstep(0.25, 0.90, uStarIntensity);
    float wakeAlpha = wakeBand * wakeLength * wakeRipple * 0.42 * mix(1.0, 1.32, uStarIntensity) * wakeBoost;
    vec3 dayWake = mix(uWaterNear * 1.28, uSkyHorizon, 0.54);
    vec3 nightBioWake = vec3(0.32, 1.44, 1.54);
    vec3 wakeCol = mix(dayWake, nightBioWake, bioBlend) * mix(1.0, 1.52, bioBlend);
    wakeCol += vec3(1.55, 1.05, 0.42) * uSignalPulse * 0.72;
    // Bow-lantern reflection pool near forward hull
    float bowGlow = exp(-pow((clampedUv.x - 0.72) * 7.5, 2.0)) * smoothstep(0.045, 0.0, distBelow) * uLanternIntensity * 0.32;
    reflCol += vec3(1.45, 0.95, 0.38) * bowGlow;

    reflCol = mix(reflCol, wakeCol, clamp((wakeAlpha + uSignalPulse * wakeBand * wakeLength * 0.25) * 1.35, 0.0, 0.84));
    outAlpha = max(outAlpha, wakeAlpha);

    if (outAlpha < 0.01) {
      discard;
    }
    fragColor = vec4(reflCol, outAlpha);
    return;
  }

  float outAlpha = max(tex.a, clamp((lanternCore + lanternHalo) * 1.12, 0.0, 1.0));
  if (outAlpha < 0.01) {
    discard;
  }
  fragColor = vec4(shipColor, outAlpha);
}
