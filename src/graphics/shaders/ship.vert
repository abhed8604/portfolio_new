#version 300 es
precision highp float;

const vec2 QUAD_UV[6] = vec2[6](
  vec2(0.0, 0.0),
  vec2(1.0, 0.0),
  vec2(1.0, 1.0),
  vec2(0.0, 0.0),
  vec2(1.0, 1.0),
  vec2(0.0, 1.0)
);

uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uShipAspect;
uniform float uBaseUvY;
uniform float uShipWaterlineY;
uniform float uShipX;
uniform float uShipScale;
uniform float uLayoutMode;
uniform float uIsReflection;
uniform float uStarIntensity;
uniform float uScrollVelocity;

out vec2 vUv;
out vec2 vScreenUv;
out float vWaterlineY;

void main() {
  vec2 uv = QUAD_UV[gl_VertexID];
  vUv = uv;

  // Dual-harmonic heave + pitch dampened gracefully in Calm Belt (0.25x)
  float motionScale = mix(1.0, 0.25, smoothstep(0.4, 0.95, uStarIntensity));
  float bobY = (sin(uTime * 1.15) * 0.0045 + sin(uTime * 2.1 + 0.7) * 0.0016) * motionScale;
  float pitchRad = cos(uTime * 0.82 + 0.5) * 0.028 * motionScale;
  float waterline = uShipWaterlineY + bobY;
  vWaterlineY = waterline;

  float effectiveAspect = min(uAspect, 2.15);
  float baseShipH = uLayoutMode > 2.5 ? 0.34 : (uLayoutMode > 1.5 ? 0.35 : (uLayoutMode > 0.5 ? 0.28 : 0.25));
  float shipH = baseShipH * uShipScale;
  float shipW = shipH * uShipAspect / max(0.25, effectiveAspect);

  // Layer 4 midground depth: 0.85x pointer parallax + scroll velocity forward surge
  float surgeX = clamp(uScrollVelocity, -1.0, 1.0) * 0.014;
  float shipCenterX = uShipX + surgeX + uPointer.x * 0.0136;

  vec2 localPos = vec2(
    (uv.x - 0.5) * shipW * uAspect,
    (uv.y - uBaseUvY) * shipH
  );

  float c = cos(pitchRad);
  float s = sin(pitchRad);
  vec2 rotated = vec2(
    localPos.x * c - localPos.y * s,
    localPos.x * s + localPos.y * c
  );

  float screenY = uIsReflection > 0.5
    ? waterline - rotated.y * 0.90
    : waterline + rotated.y;

  vec2 screenUv = vec2(
    shipCenterX + rotated.x / uAspect,
    screenY
  );
  vScreenUv = screenUv;

  vec2 ndc = screenUv * 2.0 - 1.0;
  gl_Position = vec4(ndc, 0.0, 1.0);
}
