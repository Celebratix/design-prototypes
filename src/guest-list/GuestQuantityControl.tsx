import { CheckInMotionText } from './CheckInMotionText';
import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import Animated from 'react-native-reanimated';
import { useCheckInControlMotion } from './hooks/useCheckInControlMotion';
import { GlassSurface } from '../components/GlassSurface';
import { feedback } from '../prototype/PrototypeProvider';
import { CheckInScrim } from './CheckInScrim';

type Props = { title: string; value: number; minimum: number; maximum: number; label: string; decreaseLabel: string; increaseLabel: string; onAdjust: (delta: 1 | -1) => void; onClose: () => void; managing?: boolean };
export function GuestQuantityControl({ title, value, minimum, maximum, label, decreaseLabel, increaseLabel, onAdjust, onClose, managing = false }: Props) {
  const { width } = useWindowDimensions();
  const controlWidth = Math.min(managing ? 306 : 310, width * 0.88);
  const { glassVisible, present, dismiss, closing, groupStyle, surfaceStyle, scrimStyle, textOpacity, textBlur } = useCheckInControlMotion(onClose, controlWidth);
  const [ready, setReady] = useState({ modal: false, title: false, count: false });
  const modalReady = useCallback(() => setReady(value => ({ ...value, modal: true })), []);
  const titleReady = useCallback(() => setReady(value => value.title ? value : { ...value, title: true }), []);
  const countReady = useCallback(() => setReady(value => value.count ? value : { ...value, count: true }), []);
  useEffect(() => { if (ready.modal && ready.title && ready.count) present(); }, [ready, present]);
  function adjust(delta: 1 | -1) { if (!closing.get()) { feedback(); onAdjust(delta); } }
  return <Modal visible transparent animationType="none" presentationStyle="overFullScreen" statusBarTranslucent navigationBarTranslucent onRequestClose={dismiss} onShow={modalReady}>
    <View style={styles.root} onAccessibilityEscape={dismiss}>
      <CheckInScrim style={scrimStyle} />
      <Pressable accessibilityRole="button" accessibilityLabel={managing ? 'Close manage guests' : 'Close check-in control'} onPress={dismiss} style={StyleSheet.absoluteFill} />
      <Animated.View testID="guest-check-in-control" accessibilityViewIsModal style={[styles.group, { width: controlWidth, marginTop: managing ? 0 : -30 }]}>
        <View style={styles.titleSlot}><CheckInMotionText onReady={titleReady} variant="title" width={controlWidth} opacity={textOpacity} blur={textBlur}>{title}</CheckInMotionText></View>
        <View style={styles.stage}>
        <Animated.View testID="guest-check-in-surface" style={[styles.surface, surfaceStyle]}>
        <GlassSurface effectVisible={glassVisible} style={styles.glass}>
          <Animated.View style={[styles.stepper, { width: controlWidth, marginLeft: -controlWidth / 2 }, groupStyle]}>
            <Pressable accessibilityRole="button" accessibilityLabel={decreaseLabel} disabled={value <= minimum}
              accessibilityState={{ disabled: value <= minimum }} onPress={() => adjust(-1)} style={[styles.button, value <= minimum && styles.disabled]}>
              <Image source={require('../../assets/figma/check-in-control/minus.svg')} style={styles.icon} />
            </Pressable>
            <CheckInMotionText onReady={countReady} variant={managing ? 'guest-count' : 'count'} width={controlWidth - 112} opacity={textOpacity} blur={textBlur}>{label}</CheckInMotionText>
            <Pressable accessibilityRole="button" accessibilityLabel={increaseLabel} disabled={value >= maximum}
              accessibilityState={{ disabled: value >= maximum }} onPress={() => adjust(1)} style={[styles.button, styles.plus, value >= maximum && styles.disabled]}>
              <Image source={require('../../assets/figma/check-in-control/plus.svg')} style={styles.icon} />
            </Pressable>
          </Animated.View>
        </GlassSurface>
        </Animated.View>
        </View>
      </Animated.View>
    </View>
  </Modal>;
}
const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  // The 104px group starts at y=370 on the 874px Figma frame.
  group: { gap: 16, marginTop: -30, alignItems: 'center' },
  titleSlot: { height: 24, width: '100%', justifyContent: 'center' },
  stage: { height: 64, width: '100%', alignItems: 'center', justifyContent: 'center' },
  surface: { alignSelf: 'center' },
  glass: { flex: 1, borderRadius: 56, overflow: 'hidden' },
  stepper: { position: 'absolute', height: 64, top: '50%', marginTop: -32, left: '50%', paddingHorizontal: 8, paddingVertical: 6, flexDirection: 'row', alignItems: 'center' },
  button: { width: 48, height: 48, borderRadius: 999, backgroundColor: '#ffffff17', justifyContent: 'center', alignItems: 'center' },
  plus: { backgroundColor: '#3280ff' }, disabled: { opacity: 0.6 }, icon: { width: 24, height: 24 },
});
