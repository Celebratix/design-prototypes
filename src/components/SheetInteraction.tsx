import { createContext, useContext } from 'react';
import type { ScrollView } from 'react-native';
import { type PanGesture } from 'react-native-gesture-handler';
import { useAnimatedRef, useSharedValue } from 'react-native-reanimated';

export const sheetTouch = { surface: 0, scroll: 1, control: 2, text: 3 } as const;
export function useSheetInteraction(scrollPriority = false) {
  return { scrollRef: useAnimatedRef<ScrollView>(), scrollPriority, scrollOffset: useSharedValue(0), scrollTouch: useSharedValue(false), kind: useSharedValue(0), startedAt: useSharedValue(0), blocked: useSharedValue(false), dragging: useSharedValue(false) };
}
export type SheetInteraction = ReturnType<typeof useSheetInteraction>;
export const SheetNativeGestureContext = createContext<PanGesture | null>(null);
export const SheetInteractionContext = createContext<SheetInteraction | null>(null);
export function useSheetTouch(kind: number) {
  const interaction = useContext(SheetInteractionContext);
  return () => {
    // The innermost control wins over a containing scroll view.
    if (interaction && kind > interaction.kind.get()) interaction.kind.set(kind);
  };
}
