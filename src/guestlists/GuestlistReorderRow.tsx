import React, { useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { SheetNativeGestureContext, sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { fonts } from '../theme';
import { dragImpact } from './dragHaptics';
import type { GuestlistDefinition } from './guestlistModel';

type Drag = { id: SharedValue<string>; origin: SharedValue<number>; offset: SharedValue<number>; target: SharedValue<number> };
export function GuestlistReorderRow({ list, index, count, active, drag, onMove, onDrag, onEdit, onDelete }: {
  list: GuestlistDefinition; index: number; count: number; active: boolean; drag: Drag;
  onMove: (id: string, index: number) => void; onDrag: (dragging: boolean) => void; onEdit: () => void; onDelete: () => void;
}) {
  const parentPan = useContext(SheetNativeGestureContext);
  const touch = useSheetTouch(sheetTouch.control);
  const pan = usePanGesture({
    enabled: active, block: parentPan ?? undefined, minDistance: 2, maxPointers: 1, runOnJS: false,
    cancelsTouchesInView: true, cancelsJSResponder: true,
    onActivate: event => {
      'worklet';
      const offset = Math.max(-index * 40, Math.min((count - index - 1) * 40, event.translationY));
      drag.id.set(list.id); drag.origin.set(index); drag.target.set(Math.round(index + offset / 40)); drag.offset.set(offset);
      scheduleOnRN(onDrag, true); scheduleOnRN(dragImpact);
    },
    onUpdate: event => {
      'worklet';
      const offset = Math.max(-index * 40, Math.min((count - index - 1) * 40, event.translationY));
      drag.offset.set(offset);
      const next = Math.round(index + offset / 40);
      if (next !== drag.target.value) { drag.target.set(next); scheduleOnRN(feedback); }
    },
    onDeactivate: event => {
      'worklet';
      const target = event.canceled ? index : drag.target.value;
      if (!event.canceled) scheduleOnRN(dragImpact);
      drag.offset.set(withSpring((target - index) * 40, { duration: 180, dampingRatio: 1 }, finished => {
        if (!finished) return;
        if (target === index) { drag.id.set(''); drag.offset.set(0); }
        else scheduleOnRN(onMove, list.id, target);
        scheduleOnRN(onDrag, false);
      }));
    },
  });
  const style = useAnimatedStyle(() => {
    const selected = drag.id.value === list.id;
    const from = drag.origin.value, to = drag.target.value;
    const shifted = drag.id.value && !selected ? (from < index && index <= to ? -40 : to <= index && index < from ? 40 : 0) : 0;
    return { zIndex: selected ? 2 : 0, backgroundColor: selected ? '#ffffff12' : 'transparent',
      transform: [{ translateY: selected ? drag.offset.value + (from - index) * 40 : withSpring(shifted, { duration: 180, dampingRatio: 1 }) }] };
  });
  return <GestureDetector gesture={pan}><Animated.View collapsable={false} style={[styles.row, { top: index * 40 }, style]}>
    <View style={styles.leading}>
      <Animated.View accessible accessibilityRole="adjustable" accessibilityLabel={`Reorder ${list.name}`}
        accessibilityHint="Drag to reorder. Adjust to move up or down." accessibilityValue={{ text: `Position ${index + 1} of ${count}` }}
        accessibilityActions={[{ name: 'increment', label: 'Move down' }, { name: 'decrement', label: 'Move up' }]}
        onAccessibilityAction={event => onMove(list.id, Math.max(0, Math.min(count - 1, index + (event.nativeEvent.actionName === 'increment' ? 1 : -1))))} style={styles.handle}>
        <Image pointerEvents="none" source={require('../../assets/figma/guestlist-editor/drag.svg')} style={styles.icon} />
      </Animated.View>
      <Text numberOfLines={1} style={[styles.name, { color: list.color }]}>{list.name}</Text>
    </View>
    <View style={styles.actions}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${list.name}`} onTouchStart={touch} onPress={onEdit} style={[styles.button, styles.edit]}>
        <Image source={require('../../assets/figma/guestlist-editor/edit.svg')} style={styles.icon} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${list.name}`} onTouchStart={touch} onPress={onDelete} style={styles.button}>
        <Image source={require('../../assets/figma/guestlist-editor/trash.svg')} style={styles.icon} />
      </Pressable>
    </View>
  </Animated.View></GestureDetector>;
}
const styles = StyleSheet.create({
  row: { position: 'absolute', left: 0, right: 0, height: 40, flexDirection: 'row', alignItems: 'center', gap: 56, paddingLeft: 12, paddingRight: 4, borderRadius: 14 },
  leading: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center' }, handle: { width: 32, height: 40, justifyContent: 'center' },
  name: { flex: 1, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 },
  actions: { flexDirection: 'row' }, button: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  edit: { alignItems: 'flex-end', paddingRight: 4 }, icon: { width: 20, height: 20 },
});
