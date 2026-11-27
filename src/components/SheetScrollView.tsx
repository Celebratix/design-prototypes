import React, { createContext, forwardRef, useContext } from 'react';
import { Platform, ScrollView, StyleSheet, type ScrollViewProps } from 'react-native';
import { GestureDetector, useNativeGesture } from 'react-native-gesture-handler';
import { sheetTouch, SheetInteractionContext, SheetNativeGestureContext, useSheetTouch } from './SheetInteraction';
import Animated, { type SharedValue, useAnimatedProps, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';

export const SheetDragContext = createContext<SharedValue<boolean> | null>(null);
export const SheetScrollView = forwardRef<React.ComponentRef<typeof ScrollView>, ScrollViewProps>(function SheetScrollView({ scrollEnabled = true, onTouchStart, onScroll, style, ...props }, ref) {
  const sheetPan = useContext(SheetNativeGestureContext);
  const interaction = useContext(SheetInteractionContext);
  const nativeScroll = useNativeGesture({ requireToFail: interaction?.scrollPriority ? undefined : sheetPan ?? undefined,
    simultaneousWith: interaction?.scrollPriority ? sheetPan ?? undefined : undefined, disallowInterruption: false, delaysChildPressedState: false });
  const touch = useSheetTouch(sheetTouch.scroll);
  const context = useContext(SheetDragContext);
  const fallback = useSharedValue(false);
  const draggingDown = context ?? fallback;
  const animatedProps = useAnimatedProps(() => ({ scrollEnabled: scrollEnabled && !draggingDown.value }));
  const trackScroll = useAnimatedScrollHandler({ onScroll: event => {
    if (interaction?.scrollPriority) interaction.scrollOffset.set(Math.max(0, event.contentOffset.y));
  } });
  const content = <Animated.ScrollView {...props} style={[styles.clip, interaction?.scrollPriority && Platform.OS === 'web' && styles.webScroll, style]} onScroll={interaction?.scrollPriority ? trackScroll : onScroll} scrollEventThrottle={16} onTouchStart={event => { touch(); onTouchStart?.(event); }} ref={node => {
      if (interaction?.scrollPriority) interaction.scrollRef(node);
      if (typeof ref === 'function') ref(node); else if (ref) ref.current = node;
    }} bounces={false} alwaysBounceVertical={false}
    keyboardDismissMode="none" animatedProps={animatedProps} />;
  return sheetPan ? <GestureDetector gesture={nativeScroll}>{content}</GestureDetector> : content;
});

const styles = StyleSheet.create({ clip: { overflow: 'hidden' }, webScroll: { overflow: 'scroll' } });
