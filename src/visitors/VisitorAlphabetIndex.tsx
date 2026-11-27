import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('');
export function VisitorAlphabetIndex({ top, height, onJump }: { top: number; height: number; onJump: (letter: string) => void }) {
  const last = useRef(''); const [active, setActive] = useState('');
  const start = top + Math.max(0, height - top - 10 - 404) / 2;
  function jump(y: number) {
    const letter = letters[Math.max(0, Math.min(26, Math.floor((y - start) / 15)))];
    if (last.current !== letter) { last.current = letter; setActive(letter); feedback(); onJump(letter); }
  }
  const pan = usePanGesture({ minDistance: 0, runOnJS: true,
    onActivate: e => { last.current = ''; jump(e.absoluteY); }, onUpdate: e => jump(e.absoluteY), onDeactivate: () => setActive('') });
  return <GestureDetector gesture={pan}><View collapsable={false} accessibilityRole="adjustable" accessibilityLabel="Visitor alphabet index"
    accessibilityValue={{ text: active || 'A' }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={e => { const index = Math.max(0, letters.indexOf(last.current || 'A')); const next = Math.max(0, Math.min(26, index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))); last.current = letters[next]; setActive(letters[next]); onJump(letters[next]); }}
    style={[styles.root, { top }]}><View pointerEvents="none" style={styles.letters}>{letters.map(letter => <Text key={letter} style={[styles.letter, active === letter && { color: colors.text }]}>{letter}</Text>)}</View></View></GestureDetector>;
}
const styles = StyleSheet.create({ root: { position: 'absolute', right: 0, bottom: 10, width: 20, alignItems: 'flex-end', justifyContent: 'center', paddingRight: 2, zIndex: 5 },
  letters: { gap: 1, alignItems: 'center' }, letter: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, color: colors.secondaryIcon, textAlign: 'center', width: 10 } });
