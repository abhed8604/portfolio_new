#version 300 es
precision highp float;

in vec2 vUv;
uniform sampler2D uSceneTex;
uniform float uThreshold;
out vec4 fragColor;

void main() {
  vec3 color = texture(uSceneTex, vUv).rgb;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float maxCh = max(color.r, max(color.g, color.b));
  float energy = max(luma, maxCh * 0.74);

  float knee = uThreshold * 0.35;
  float soft = clamp(energy - uThreshold + knee, 0.0, 2.0 * knee);
  soft = (soft * soft) / max(4.0 * knee, 0.0001);
  float contribution = max(soft, energy - uThreshold) / max(energy, 0.0001);

  fragColor = vec4(color * max(contribution, 0.0), 1.0);
}
