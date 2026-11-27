export const scanTextRippleShader = `
uniform shader image;
uniform float2 origin;
uniform float density;
uniform float sceneScale;
uniform float progress;
uniform float strength;
uniform float spread;
uniform float distortion;
uniform float highlight;
uniform float3 tint;
uniform float direction;
half4 main(float2 xy) {
  float2 p = (xy / density - origin) / sceneScale;
  float t = clamp(progress, 0.0, 1.0);
  float front = mix(-180.0, 260.0, t);
  float topDown = step(0.5, direction);
  float envelope = mix(sin(t * 3.14159265), smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.94, 1.0, t)), topDown);
  float distanceToWave = mix(abs(length(p) - sqrt(t) * 300.0), abs(p.y - front), topDown);
  float wave = (1.0 - smoothstep(0.0, spread, distanceToWave)) * envelope;
  float2 displacement = float2(mix(p.x / max(length(p), 1.0), 0.0, topDown), -1.0) * wave * min(strength * distortion, 18.0);
  half4 sample = image.eval(xy + displacement * density);
  float3 litColor = mix(float3(1.0), tint, 0.3) * sample.a;
  return half4(mix(sample.rgb, litColor, wave * min(strength * highlight, 0.95)), sample.a);
}
`;
