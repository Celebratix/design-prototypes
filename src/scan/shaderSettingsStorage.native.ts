import { File, Paths } from 'expo-file-system';
import type { ScanRippleOptions } from './scanRippleOptions';
import { decodeShaderSettings, shaderSettingsKey } from './savedShaderSettings';
function settingsFile() { return new File(Paths.document, `${shaderSettingsKey}.json`); }
export function readShaderSettings(): ScanRippleOptions | null {
  const file = settingsFile();
  return file.exists ? decodeShaderSettings(file.textSync()) : null;
}
let pending = Promise.resolve();
export function writeShaderSettings(value: ScanRippleOptions) {
  const operation = pending.then(async () => {
    const file = settingsFile(), payload = JSON.stringify(value);
    await file.write(payload);
    if (await file.text() !== payload) throw new Error('Shader settings could not be saved');
  });
  pending = operation.catch(() => {});
  return operation;
}
