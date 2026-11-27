import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';
import { cancelAnimation, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { useKeyboardMotion, type KeyboardMotion } from '../../hooks/useKeyboardMotion';
import { useGuestlists } from './useGuestlists';

const spring = { duration: 250, dampingRatio: 1, overshootClamping: true };
export function useGuestlistFlow(open: boolean, originHeight: number | SharedValue<number>, keyboardMotion?: KeyboardMotion, frozen?: SharedValue<boolean>) {
  const defaultKeyboard = useKeyboardMotion();
  const defaultFreeze = useSharedValue(false);
  const keyboard = keyboardMotion ?? defaultKeyboard, freeze = frozen ?? defaultFreeze;
  const { lists } = useGuestlists();
  const [page, setPage] = useState<'origin' | 'manage' | 'editor'>('origin');
  const [editor, setEditor] = useState<{ id?: string; back: 'origin' | 'manage'; session: number }>({ back: 'origin', session: 0 });
  const [extra, setExtra] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) { setWasOpen(open); if (open) { setPage('origin'); setExtra(0); } }
  const stage = useSharedValue(0);
  const height = useSharedValue(typeof originHeight === 'number' ? originHeight : 456);
  useEffect(() => { stage.set(page === 'origin' ? 0 : page === 'manage' ? 1 : 2); }, [page, stage]);
  const manageHeight = 177 + Math.max(1, lists.length) * 40;
  useAnimatedReaction(() => ({ page: stage.value, origin: typeof originHeight === 'number' ? originHeight : originHeight.value, frozen: freeze.value }), (next, previous) => {
    if (next.frozen) { cancelAnimation(height); return; }
    const target = next.page === 0 ? next.origin : next.page === 1 ? manageHeight : 216 + extra;
    // Follow the original form's keyboard/height animation directly. Only page changes start a new spring.
    height.set(next.page === 0 && previous?.page === 0 && !previous.frozen ? target : withSpring(target, spring));
  }, [originHeight, manageHeight, extra]);
  function edit(id?: string, back: 'origin' | 'manage' = 'manage') {
    setExtra(0); setEditor(current => ({ id, back, session: current.session + 1 })); setPage('editor');
  }
  function back() { Keyboard.dismiss(); setPage(page === 'editor' ? editor.back : 'origin'); }
  function action(action: 'new' | 'edit') { Keyboard.dismiss(); if (action === 'new') edit(undefined, 'origin'); else setPage('manage'); }
  return { page, editor, keyboard, freeze, height, action, edit, back, setExtra };
}
export type GuestlistFlow = ReturnType<typeof useGuestlistFlow>;
export function useGuestlistPageMotion(active: boolean, side: -1 | 1, freeze: SharedValue<boolean>) {
  const opacity = useSharedValue(active ? 1 : 0);
  const offset = useSharedValue(active ? 0 : side < 0 ? -24 : 32);
  const target = useSharedValue({ active, side });
  useEffect(() => { target.set({ active, side }); }, [active, side, target]);
  useAnimatedReaction(() => ({ paused: freeze.value, target: target.value }), next => {
    if (next.paused) { cancelAnimation(opacity); cancelAnimation(offset); return; }
    // Use the same spring as the sheet's height. Retarget from the current
    // position when reversing, and freeze both values during a sheet drag.
    opacity.set(withSpring(next.target.active ? 1 : 0, spring));
    offset.set(withSpring(next.target.active ? 0 : next.target.side < 0 ? -24 : 32, spring));
  });
  const pageStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const contentStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
  return { pageStyle, contentStyle };
}
