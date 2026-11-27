import React from 'react';
import { View, type ViewProps, type ViewStyle } from 'react-native';

import { glassAppearance } from './glassAppearance';

// Layout-check fallback. iOS renders Apple's real glass in GlassSurface.tsx.
export function GlassSurface({ children, style, interactive: _interactive, effectVisible = true, ...props }: ViewProps & { interactive?: boolean; effectVisible?: boolean }) {
  return <View {...props} style={[{
    transitionProperty: 'opacity', transitionDuration: '120ms',
    backgroundColor: glassAppearance.fallbackFill, borderWidth: 0.5, borderColor: glassAppearance.border,
    backgroundImage: glassAppearance.sheen,
    backdropFilter: 'blur(22px) saturate(150%)',
    boxShadow: glassAppearance.shadow,
  } as ViewStyle, style, !effectVisible && { opacity: 0 }]}>{children}</View>;
}
