export const scanRippleShader = `
uniform float2 resolution;
uniform float scale;
uniform float progress;
uniform float strength;
uniform float spread;
uniform float distortion;
uniform float highlight;
uniform float glowAmount;
uniform float3 tint;
uniform float direction;

float roundedBox(float2 p, float2 bounds, float radius) {
  float2 q = abs(p) - bounds + radius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}

half4 main(float2 position) {
  float2 p = (position - resolution * 0.5) / scale;
  float t = clamp(progress, 0.0, 1.0);
  float topDown = step(0.5, direction);
  float envelope = mix(sin(t * 3.14159265), smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.94, 1.0, t)), topDown);
  float front = mix(-180.0, 260.0, t);
  float distanceToWave = mix(abs(length(p) - sqrt(t) * 230.0), abs(p.y - front), topDown);
  float wave = (1.0 - smoothstep(0.0, spread, distanceToWave)) * envelope;
  float distance = roundedBox(p, float2(138.0), 47.0) - wave * distortion * 0.857143 * strength;
  float edge = abs(distance);
  float aa = 0.75 / scale;
  float line = 1.0 - smoothstep(2.0 - aa, 2.0 + aa, edge);
  float glow = (1.0 - smoothstep(2.0, 9.0, edge)) * wave * min(glowAmount * strength, 0.8);
  float alpha = clamp(line + glow * (1.0 - line), 0.0, 1.0);
  float3 color = mix(tint, float3(1.0), wave * min(highlight * strength, 0.95));
  return half4(color * alpha, alpha);
}
`;
