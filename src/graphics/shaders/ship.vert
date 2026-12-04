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
uniform float uIsDesktop;
uniform float uIsReflection;

out vec2 vUv;
out vec2 vScreenUv;
out float vWaterlineY;

void main() {
  vec2 uv = QUAD_UV[gl_VertexID];
  vUv = uv;

  // Tranquil prime-ratio swell physics for serene buoyant motion
  float bobY = sin(uTime * 0.85) * 0.0055 + sin(uTime * 0.43 + 1.2) * 0.0026;
  float pitchRad = sin(uTime * 0.68 + 0.5) * 0.022;
  float waterline = uShipWaterlineY + bobY;
  vWaterlineY = waterline;

  float shipH = mix(0.26, 0.35, uIsDesktop) * uShipScale;
  float shipW = shipH * uShipAspect / max(0.25, uAspect);
  // Layer 4 midground depth: 0.85x pointer parallax
  float shipCenterX = uShipX + uPointer.x * 0.0136;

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
