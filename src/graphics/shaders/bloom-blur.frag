#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uSourceTex;
uniform vec2 uDirection;

out vec4 fragColor;

void main() {
  vec3 sum = texture(uSourceTex, vUv).rgb * 0.22702703;
  sum += texture(uSourceTex, vUv + uDirection * 1.0).rgb * 0.19459459;
  sum += texture(uSourceTex, vUv - uDirection * 1.0).rgb * 0.19459459;
  sum += texture(uSourceTex, vUv + uDirection * 2.0).rgb * 0.12162162;
  sum += texture(uSourceTex, vUv - uDirection * 2.0).rgb * 0.12162162;
  sum += texture(uSourceTex, vUv + uDirection * 3.0).rgb * 0.05405405;
  sum += texture(uSourceTex, vUv - uDirection * 3.0).rgb * 0.05405405;
  sum += texture(uSourceTex, vUv + uDirection * 4.0).rgb * 0.01621622;
  sum += texture(uSourceTex, vUv - uDirection * 4.0).rgb * 0.01621622;

  fragColor = vec4(sum, 1.0);
}
