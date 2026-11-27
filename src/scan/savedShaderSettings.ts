import { clampShaderValue, defaultScanRippleOptions, shaderControls, type ScanRippleOptions } from './scanRippleOptions';
export const shaderSettingsKey = 'scan-shader-settings-v1';
export function decodeShaderSettings(raw: string): ScanRippleOptions {
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid shader settings');
  const saved = parsed as Record<string, unknown>;
  const options = { ...defaultScanRippleOptions };
  if (typeof saved.fullScreenSuccess === 'boolean') options.fullScreenSuccess = saved.fullScreenSuccess;
  if (saved.fillVersion === 2 && (saved.direction === 'center' || saved.direction === 'top-down')) options.direction = saved.direction;
  for (const control of shaderControls) {
    const value = saved[control.key];
    if (typeof value === 'number' && Number.isFinite(value)) options[control.key] = clampShaderValue(value, control);
  }
  return options;
}
