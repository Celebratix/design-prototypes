import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { useToastSwipe } from './useToastSwipe';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { type GuestUndo } from '../guests';
import { colors, fonts } from '../theme';

export function GuestCheckInToast({ undo, partySize, top, enabled = true, actionLabel = 'Undo last guest check-in', onUndo, onDismiss, message: customMessage, detail, testID = 'guest-check-in-toast', icon }: {
  undo: Pick<GuestUndo, 'name' | 'before' | 'after' | 'at'> | null; partySize: number; top: number; enabled?: boolean; actionLabel?: string; onUndo: () => void; onDismiss?: () => void; message?: string; detail?: string; testID?: string; icon?: number;
}) {
  const [expired, setExpired] = useState<Pick<GuestUndo, 'name' | 'before' | 'after' | 'at'> | null>(null);
  const visible = enabled && !!undo && undo !== expired;
  function dismiss() { setExpired(undo); onDismiss?.(); }
  const { pan, style: swipeStyle, dragging } = useToastSwipe(undo, visible, top, dismiss);
  useEffect(() => {
    if (!undo) return;
    let timer: ReturnType<typeof setTimeout>;
    const expire = () => {
      if (dragging.get()) { timer = setTimeout(expire, 150); return; }
      setExpired(undo); onDismiss?.();
    };
    timer = setTimeout(expire, Math.max(0, undo.at + 6000 - Date.now()));
    return () => clearTimeout(timer);
  }, [undo, dragging, onDismiss]);
  const message = customMessage ?? (undo ? `${undo.after > undo.before ? 'Checked' : 'Updated'} ${undo.name} (${undo.after}/${partySize})` : '');
  return <GestureHandlerRootView pointerEvents="box-none" style={[styles.position, { top }]}>
    {visible && <Animated.View testID={testID} entering={FadeInUp.springify().duration(250).dampingRatio(1)} exiting={FadeOutUp.duration(150)} style={styles.frame}>
      <GestureDetector gesture={pan}>
        <Animated.View collapsable={false} onAccessibilityEscape={dismiss} style={[styles.surface, swipeStyle]}>
          <Image source={icon ?? require('../../assets/figma/toast/check-circle.svg')} style={styles.icon} />
          <View style={styles.content}>
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" numberOfLines={1} style={styles.message}>{message}{detail && <Text style={styles.detail}>{detail}</Text>}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} onPress={onUndo} hitSlop={8} style={styles.action}>
              <Text style={styles.actionText}>Undo</Text>
            </Pressable>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>}
  </GestureHandlerRootView>;
}
const styles = StyleSheet.create({
  frame: { flex: 1 },
  position: { position: 'absolute', left: 16, right: 16, height: 52, zIndex: 300 },
  surface: { flex: 1, borderRadius: 20, backgroundColor: '#212121', paddingLeft: 12, paddingRight: 16,
    flexDirection: 'row', alignItems: 'center', gap: 8, overflow: 'hidden' },
  icon: { width: 24, height: 24 },
  content: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 40 },
  message: { flex: 1, minWidth: 0, color: '#ffffff', fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
  detail: { fontFamily: fonts.medium },
  action: { height: 52, justifyContent: 'center' },
  actionText: { color: colors.secondaryText, fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18, letterSpacing: -0.06 },
});
