import type { ScanRippleOptions } from './scanRippleOptions';
import { decodeShaderSettings, shaderSettingsKey } from './savedShaderSettings';
export function readShaderSettings(): ScanRippleOptions | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(shaderSettingsKey);
  return raw ? decodeShaderSettings(raw) : null;
}
export async function writeShaderSettings(value: ScanRippleOptions) {
  if (typeof window === 'undefined') return;
  const raw = JSON.stringify(value);
  window.localStorage.setItem(shaderSettingsKey, raw);
  if (window.localStorage.getItem(shaderSettingsKey) !== raw) throw new Error('Shader settings could not be saved');
}
