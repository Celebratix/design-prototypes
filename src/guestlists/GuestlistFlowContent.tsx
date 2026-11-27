import React, { createContext, useContext } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

const ContentMotion = createContext<AnimatedStyle<ViewStyle> | undefined>(undefined);
export const GuestlistContentMotionProvider = ContentMotion.Provider;

// Only the body moves sideways; sheet titles and header buttons stay anchored.
export function GuestlistFlowContent({ children }: React.PropsWithChildren) {
  const motion = useContext(ContentMotion);
  return <Animated.View style={[styles.content, motion]}>{children}</Animated.View>;
}
const styles = StyleSheet.create({ content: { flex: 1 } });
