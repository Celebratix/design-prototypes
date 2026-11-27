export type ScanWaveDirection = 'center' | 'top-down';
export type ScanRippleOptions = {
  direction: ScanWaveDirection; fullScreenSuccess: boolean;
  // Migrate the filled-window reveal to top-to-bottom once; later choices still save.
  fillVersion: 2;
  duration: number; strength: number; spread: number; distortion: number; highlight: number; glow: number; reveal: number; formation: number;
};
export const defaultScanRippleOptions: ScanRippleOptions = {
  direction: 'top-down', fullScreenSuccess: true, fillVersion: 2, duration: 220, strength: 1, spread: 28, distortion: 3.5, highlight: 0.45, glow: 0.2, reveal: 0.62, formation: 0.32,
};
export type ShaderControl = { key: Exclude<keyof ScanRippleOptions, 'direction' | 'fullScreenSuccess' | 'fillVersion'>; label: string; min: number; max: number; step: number; format: (value: number) => string };
const percent = (v: number) => `${Math.round(v * 100)}%`;
export const shaderControls: ShaderControl[] = [
  { key: 'duration', label: 'Duration', min: 80, max: 1200, step: 5, format: v => `${v}ms` },
  { key: 'strength', label: 'Strength', min: 0, max: 3, step: 0.05, format: percent },
  { key: 'spread', label: 'Spread', min: 4, max: 100, step: 1, format: v => `${v}px` },
  { key: 'distortion', label: 'Distortion', min: 0, max: 8, step: 0.25, format: v => `${v}px` },
  { key: 'highlight', label: 'Highlight', min: 0, max: 1, step: 0.01, format: percent },
  { key: 'glow', label: 'Glow', min: 0, max: 0.8, step: 0.01, format: percent },
  { key: 'reveal', label: 'Check reveal', min: 0.1, max: 0.78, step: 0.01, format: percent },
  { key: 'formation', label: 'Circle formation', min: 0.1, max: 0.7, step: 0.01, format: percent },
];
export function clampShaderValue(value: number, control: Pick<ShaderControl, 'min' | 'max' | 'step'>) {
  return Number(Math.max(control.min, Math.min(control.max, control.min + Math.round((value - control.min) / control.step) * control.step)).toFixed(2));
}
