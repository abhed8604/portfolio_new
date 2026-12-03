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

uniform vec3 uWaterNear;
uniform vec3 uSailTint;
uniform vec3 uSunColor;
uniform vec2 uSunPos;
uniform float uLanternIntensity;

out vec4 fragColor;

void main() {
  vec2 sampleUv = vUv;
  float distBelow = 0.0;

  if (uIsReflection > 0.5) {
    if (vScreenUv.y > vWaterlineY) {
      discard;
    }
    distBelow = max(0.0, vWaterlineY - vScreenUv.y);
    float wobble = sin(vScreenUv.y * 118.0 - uTime * 3.1) * (0.008 + distBelow * 0.14);
    float secondary = sin(vScreenUv.y * 230.0 + uTime * 2.2) * 0.004;
    sampleUv.x += wobble + secondary;
  }

  float inBounds =
    step(0.0, sampleUv.x) * step(sampleUv.x, 1.0) *
    step(0.0, sampleUv.y) * step(sampleUv.y, 1.0);
  vec2 clampedUv = clamp(sampleUv, 0.0, 1.0);
  vec4 tex = textureLod(uShipTex, clampedUv, 0.8);
  tex.a *= inBounds;
  float localV = clamp((clampedUv.y - uBaseUvY) / max(0.001, 0.89 - uBaseUvY), 0.0, 1.0);

  // Stern lantern anchor positioned on aft poop-deck cabin overhang
  vec2 lanternPos = vec2(0.245, 0.445);
  vec2 lanternDelta = vec2(
    (sampleUv.x - lanternPos.x) * uShipAspect,
    (sampleUv.y - lanternPos.y)
  );
  if (uIsReflection > 0.5) {
    lanternDelta.y *= 0.42;
  }
  float lanternDist = length(lanternDelta);
  float flicker = 0.88 + 0.12 * sin(uTime * 11.3) * sin(uTime * 17.7);
  float lanternCore = exp(-lanternDist * lanternDist * 450.0);
  float lanternHalo = exp(-lanternDist * lanternDist * 72.0) * 0.42;
  vec3 lanternColor = vec3(2.35, 1.48, 0.48) * uLanternIntensity * flicker;

  // Lower hull vs billowing sails coloring with stronger silhouette contrast
  vec3 woodDark = vec3(0.11, 0.06, 0.04);
  vec3 woodWarm = vec3(0.36, 0.18, 0.10);
  vec3 hullCol = mix(woodDark, woodWarm, smoothstep(0.06, 0.38, localV));
  // Turquoise water bounce light along hull keel
  hullCol += uWaterNear * smoothstep(0.16, 0.0, localV) * 0.48;

  // Billowing sails with sculpted fold shading and golden backlit rim facing sunPos
  float foldShade = 0.66 + 0.24 * sin(sampleUv.x * 20.0 + localV * 5.0);
  vec3 sailCol = uSailTint * foldShade;

  vec2 dirToSun = normalize(vec2((uSunPos.x - vScreenUv.x) * uAspect, uSunPos.y - vScreenUv.y) + vec2(0.0001));
  vec2 rimStep = vec2(dirToSun.x / uShipAspect, dirToSun.y) * 0.012;
  vec2 shiftedUv = clampedUv + rimStep;
  float shiftedInBounds =
    step(0.0, shiftedUv.x) * step(shiftedUv.x, 1.0) *
    step(0.0, shiftedUv.y) * step(shiftedUv.y, 1.0);
  float shiftedAlpha = textureLod(uShipTex, clamp(shiftedUv, 0.0, 1.0), 0.8).a * shiftedInBounds;
  float rimLight = clamp(tex.a - shiftedAlpha, 0.0, 1.0);
  sailCol += uSunColor * rimLight * 0.85;
  hullCol += uSunColor * rimLight * 0.35;

  float isSail = smoothstep(0.40, 0.44, localV);
  vec3 shipColor = mix(hullCol, sailCol, isSail);
  shipColor += lanternColor * (lanternCore * 1.18 + lanternHalo * 0.46);

  if (uIsReflection > 0.5) {
    float reflFade = exp(-distBelow * 7.2) * 0.54;
    vec3 reflCol = mix(shipColor, uWaterNear * 0.95, 0.38);
    float outAlpha = max(tex.a, clamp((lanternCore + lanternHalo) * 0.85, 0.0, 1.0)) * reflFade;
    if (outAlpha < 0.01) {
      discard;
    }
    fragColor = vec4(reflCol, outAlpha);
    return;
  }

  float outAlpha = max(tex.a, clamp((lanternCore + lanternHalo) * 1.2, 0.0, 1.0));
  if (outAlpha < 0.01) {
    discard;
  }
  fragColor = vec4(shipColor, outAlpha);
}
