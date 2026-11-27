export const scanSuccessShader = `
uniform shader image;
uniform float2 origin;
uniform float density;
uniform float scale;
uniform float progress;
uniform float strength;
uniform float spread;
uniform float highlight;
uniform float revealDuration;
uniform float formation;
uniform float direction;
half4 main(float2 xy) {
  float t = clamp(progress, 0.0, 1.0);
  float2 p = (xy / density - origin) / scale;
  float backing = 1.0 - smoothstep(19.0, 20.0, length(p));
  if (progress >= 1.0) {
    half4 settled = image.eval(xy);
    return half4(settled.rgb, settled.a + backing * (1.0 - settled.a));
  }
  float envelope = sin(t * 3.14159265);
  float growth = 1.0 - pow(1.0 - min(t / formation, 1.0), 3.0);
  float radius = 20.0 * growth;
  float mask = (1.0 - smoothstep(radius - 0.6, radius + 0.6, length(p))) * smoothstep(0.0, 0.05, t);
  float topDown = step(0.5, direction);
  float front = mix(-14.0, 14.0, clamp((t - mix(0.22, 0.25, topDown)) / (revealDuration * mix(1.0, 0.5, topDown)), 0.0, 1.0));
  float sweepPosition = mix(p.x, p.y, topDown);
  float band = max(1.0, spread * 0.08);
  float reveal = 1.0 - smoothstep(front - band, front + band, sweepPosition);
  half4 sample = image.eval(xy);
  float interior = 1.0 - smoothstep(17.0, 18.0, length(p));
  float fill = (1.0 - sample.a) * (1.0 - reveal) * interior;
  float alpha = clamp(sample.a + fill, 0.0, 1.0);
  float3 color = sample.rgb + float3(158.0 / 255.0, 235.0 / 255.0, 218.0 / 255.0) * fill;
  float glint = (1.0 - smoothstep(0.0, band * 1.8, abs(sweepPosition - front))) * envelope * min(highlight * 1.44444 * strength, 0.95);
  color = mix(color, float3(alpha), glint);
  float foregroundAlpha = alpha * mask;
  float backingAlpha = backing * mask;
  return half4(color * mask, foregroundAlpha + backingAlpha * (1.0 - foregroundAlpha));
}
`;
