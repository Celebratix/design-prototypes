import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { type SharedValue, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';
import { useKeyboardMotion, type KeyboardMotion } from '../hooks/useKeyboardMotion';
import { SheetInteractionContext, SheetNativeGestureContext, useSheetInteraction } from './SheetInteraction';
import { useSheetGesture } from './useSheetGesture';
import { SheetDragContext } from './SheetScrollView';
import { CheckInScrim } from '../guest-list/CheckInScrim';
import { SheetKeyboardDismiss, sheetKeyboardAccessoryHeight } from './SheetKeyboardDismiss';
import { useSheetDismissal } from './useSheetDismissal';
import { useSheetPresentation } from './useSheetPresentation';

export function InsetSheet({ open, onClose, height, animatedHeight, keyboardMotion, freezeContent, onPresented, keyboardOnPresent = false, label, children, inset = true, bottomSafeArea = true, initiallyExpanded = false, edgeToEdge = false, fullHeightOnly = false, overlay, bottomInset = 12, blurBackdrop = false, grabber = false }: {
  open: boolean; onClose: () => void; height?: number; animatedHeight?: SharedValue<number>; keyboardMotion?: KeyboardMotion; freezeContent?: SharedValue<boolean>;
  onPresented?: () => void; keyboardOnPresent?: boolean; label: string; children: React.ReactNode; inset?: boolean; bottomSafeArea?: boolean; initiallyExpanded?: boolean; edgeToEdge?: boolean; fullHeightOnly?: boolean; overlay?: React.ReactNode; bottomInset?: number; blurBackdrop?: boolean; grabber?: boolean;
}) {
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 62 : insets.top;
  const defaultKeyboard = useKeyboardMotion();
  const keyboard = keyboardMotion ?? defaultKeyboard;
  const interaction = useSheetInteraction(fullHeightOnly);
  const keyboardEntrance = useSharedValue(false);
  const keyboardInset = useDerivedValue(() => Math.max(0, -keyboard.height.value)
    + sheetKeyboardAccessoryHeight * (keyboardEntrance.value ? 1 : keyboard.progress.value));
  const availableHeight = useDerivedValue(() => Math.max(0, screenHeight - keyboardInset.value - (inset ? topInset : 0)));
  const [visible, setVisible] = useState(open);
  const verticalGap = inset && !edgeToEdge ? 8 + bottomInset : 0;
  const baseHeight = useSharedValue(height ? height + verticalGap : 0);
  const frozenHeight = useSharedValue(height ? height + verticalGap : 0);
  const cardHeight = useSharedValue(height ?? 0);
  const { closing, slide, scrim, translation, opacity, reset, startClose } = useSheetDismissal({
    screenHeight, keyboard, panelHeight: frozenHeight, dragging: interaction.dragging, onClose, onHidden: () => setVisible(false),
  });
  const { expansion, draggingDown, pan } = useSheetGesture({ availableHeight, baseHeight, slide, interaction, closing, fullHeightOnly, onDismiss: velocity => startClose(true, velocity) });
  const { present, reveal } = useSheetPresentation({ keyboard, slide, scrim, closing, keyboardEntrance, screenHeight });
  if (open && !visible) setVisible(true);
  useEffect(() => {
    if (!open && visible) startClose(false);
  }, [open, visible, startClose]);
  useEffect(() => {
    if (height !== undefined) cardHeight.set(withSpring(height, { duration: 250, dampingRatio: 1, overshootClamping: true }));
  }, [height, cardHeight]);
  function show() {
    reset(); if (fullHeightOnly) interaction.scrollOffset.set(0); interaction.dragging.set(false); draggingDown.set(false); expansion.set(fullHeightOnly || initiallyExpanded ? 1 : 0);
    present(keyboardOnPresent && Platform.OS !== 'web');
    onPresented?.();
  }
  const hasHeight = height !== undefined || animatedHeight !== undefined;
  useAnimatedReaction(() => interaction.dragging.value || closing.value, paused => { if (freezeContent) freezeContent.set(paused); });
  const currentHeight = useDerivedValue(() => {
    const p = Math.max(0, Math.min(1, expansion.value));
    if (closing.value) return frozenHeight.value;
    if (fullHeightOnly) return availableHeight.value;
    if (draggingDown.value) return baseHeight.value + (availableHeight.value - baseHeight.value) * p;
    if (!hasHeight) return p > 0 ? baseHeight.value + (availableHeight.value - baseHeight.value) * p : 0;
    const available = availableHeight.value;
    const collapsed = Math.min((animatedHeight?.value ?? cardHeight.value) + verticalGap, screenHeight * 0.9, available);
    return collapsed + (available - collapsed) * p;
  });
  useAnimatedReaction(() => currentHeight.value, value => {
    if (!closing.value && value > 0) frozenHeight.set(value);
    if (hasHeight && !draggingDown.value && !closing.value && expansion.value === 0) baseHeight.set(value);
  });
  const scrimStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  // Keyboard inset and card size are calculated on the same UI frame. No second layout animator.
  const stageStyle = useAnimatedStyle(() => ({ paddingBottom: keyboardInset.value }));
  const panelStyle = useAnimatedStyle(() => ({
    height: hasHeight || expansion.value > 0 || draggingDown.value || closing.value ? currentHeight.value : undefined,
    maxHeight: Math.min(screenHeight * (0.9 + 0.1 * expansion.value), availableHeight.value),
    transform: [{ translateY: translation.value }], opacity: reveal.value,
  }));
  const expandedBackingStyle = useAnimatedStyle(() => ({ opacity: Math.max(0, Math.min(1, expansion.value)) }));
  const sheetStyle = useAnimatedStyle(() => {
    const p = Math.max(0, Math.min(1, expansion.value));
    return { marginTop: inset && !edgeToEdge ? 8 : 0, marginHorizontal: inset && !edgeToEdge ? 6 : 0, marginBottom: inset && !edgeToEdge ? bottomInset : 0,
      borderTopLeftRadius: inset ? 34 : 30 * (1 - p), borderTopRightRadius: inset ? 34 : 30 * (1 - p),
      borderBottomLeftRadius: inset && !edgeToEdge ? 44 : 0, borderBottomRightRadius: inset && !edgeToEdge ? 44 : 0,
      paddingTop: inset ? 0 : topInset * p,
      paddingBottom: inset ? (bottomSafeArea ? Math.max(0, insets.bottom - 12) * p : 0) : Math.max(insets.bottom, 20),
    };
  });
  return <Modal visible={visible} transparent presentationStyle="overFullScreen" animationType="none"
    statusBarTranslucent onRequestClose={onClose} onShow={show}>
    <GestureHandlerRootView style={styles.root}>
      <Animated.View style={[styles.backdrop, blurBackdrop && { backgroundColor: 'transparent' }, scrimStyle]}>
        {blurBackdrop && <CheckInScrim />}
        <Pressable accessibilityLabel={`Dismiss ${label}`} accessibilityRole="button" onPress={onClose} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View pointerEvents="box-none" style={[styles.stage, stageStyle]}>
        <Animated.View onLayout={event => {
          if (!hasHeight && !closing.get()) {
            frozenHeight.set(event.nativeEvent.layout.height);
            if (expansion.get() === 0 && !draggingDown.get()) baseHeight.set(event.nativeEvent.layout.height);
          }
        }} style={[styles.surround, panelStyle]}>
          {inset && <>
            <Animated.View pointerEvents="none" style={[styles.expandedBacking, expandedBackingStyle]} />
            <View pointerEvents="none" style={styles.bottomBacking} />
          </>}
          <GestureDetector gesture={pan}><Animated.View collapsable={false} role="dialog" aria-modal accessibilityViewIsModal accessibilityLabel={label}
            style={[styles.sheet, !inset && styles.standard, hasHeight && styles.fixed, sheetStyle]}>
            <View pointerEvents="none" style={[styles.topSpacing, !inset && styles.standardTopSpacing]}>{grabber && <View style={{ width: 32, height: 4, marginTop: 1, borderRadius: 100, backgroundColor: '#ffffff1a' }} />}</View>
            <SheetNativeGestureContext.Provider value={pan}><SheetInteractionContext.Provider value={interaction}><SheetDragContext.Provider value={draggingDown}>{children}</SheetDragContext.Provider></SheetInteractionContext.Provider></SheetNativeGestureContext.Provider>
          </Animated.View></GestureDetector>
        </Animated.View>
      </Animated.View>
      <SheetKeyboardDismiss keyboard={keyboard} closing={closing} />
      {overlay}
    </GestureHandlerRootView>
  </Modal>;
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: 'transparent' }, backdrop: { ...StyleSheet.absoluteFill, backgroundColor: '#00000099' },
  stage: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'transparent' }, surround: { backgroundColor: 'transparent', flexShrink: 1 },
  expandedBacking: { ...StyleSheet.absoluteFill, backgroundColor: '#000000' },
  bottomBacking: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 56, backgroundColor: '#000000' },
  sheet: { flexGrow: 1, flexShrink: 1, backgroundColor: '#212121', overflow: 'hidden' }, fixed: { flex: 1 },
  standard: { backgroundColor: '#191919', paddingHorizontal: 20 },
  topSpacing: { height: 16, alignSelf: 'stretch', alignItems: 'center', paddingTop: 5 }, standardTopSpacing: { height: 33, marginHorizontal: -20, paddingTop: 10 },
});
