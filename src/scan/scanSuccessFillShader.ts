export const scanSuccessFillShader = `
uniform float scale;
uniform float progress;
uniform float3 tint;
half4 main(float2 xy) {
  float2 p = xy / scale - float2(129.0);
  float2 q = abs(p) - float2(89.0);
  float shape = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 40.0;
  float aa = 0.5 / scale;
  float clip = 1.0 - smoothstep(-aa, aa, shape);
  float t = clamp(progress, 0.0, 1.0);
  float radius = 168.0 * t;
  float reveal = 1.0 - smoothstep(radius - aa, radius + aa, length(p));
  if (t <= 0.0) reveal = 0.0;
  if (t >= 1.0) reveal = 1.0;
  float alpha = clip * reveal * 0.72;
  return half4(tint * alpha, alpha);
}
`;
