// Browser and older-platform fallback for the default native glass appearance.
export const glassAppearance = {
  fallbackFill: 'rgba(36,36,36,0.86)',
  border: 'rgba(255,255,255,0.25)',
  sheen: 'linear-gradient(180deg,rgba(255,255,255,0.025),transparent 48%,rgba(255,255,255,0.025))',
  shadow: '0 8px 15px rgba(0,0,0,0.04),inset 0 0.5px 0 rgba(255,255,255,0.15)',
} as const;
