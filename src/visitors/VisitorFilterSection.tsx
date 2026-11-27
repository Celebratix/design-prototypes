import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { sheetTouch, useSheetTouch } from '../components/SheetInteraction';
import { feedback } from '../prototype/PrototypeProvider';
import { colors, fonts } from '../theme';
type Props = { title: string; options: readonly string[]; selected: readonly string[]; onToggle: (option: string) => void; collapsible?: boolean };
export function VisitorFilterSection({ title, options, selected, onToggle, collapsible = false }: Props) {
  const [expanded, setExpanded] = useState(false), touch = useSheetTouch(sheetTouch.control);
  const extra = useSharedValue(0);
  useEffect(() => { extra.set(withSpring(expanded ? Math.max(0, options.length - 4) * 40 : 0, { duration: 250, dampingRatio: 1 })); }, [expanded, options.length, extra]);
  const extraStyle = useAnimatedStyle(() => ({ height: extra.value }));
  function row(option: string) { const checked = selected.includes(option);
    return <Pressable key={option} accessibilityRole="checkbox" accessibilityLabel={option} accessibilityState={{ checked }} aria-checked={checked}
      onTouchStart={touch} onPress={() => { feedback(); onToggle(option); }} style={styles.row}><Text style={styles.label}>{option}</Text>
      <Image source={checked ? require('../../assets/figma/event-picker/check.svg') : require('../../assets/figma/filters/check.svg')} style={styles.check} /></Pressable>;
  }
  return <View style={styles.section}><Text accessibilityRole="header" style={styles.heading}>{title}</Text><View>
    {(collapsible ? options.slice(0, 4) : options).map(row)}
    {collapsible && <><Animated.View pointerEvents={expanded ? 'auto' : 'none'} aria-hidden={!expanded} accessibilityElementsHidden={!expanded} style={[styles.extra, extraStyle]}>{options.slice(4).map(row)}</Animated.View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${expanded ? 'Show fewer' : 'Show more'} ${title.toLowerCase()} options`} accessibilityState={{ expanded }}
        onTouchStart={touch} onPress={() => { feedback(); setExpanded(current => !current); }} style={styles.more}><Text style={styles.moreText}>{expanded ? 'Show less' : 'Show more'}</Text></Pressable></>}
  </View></View>;
}
const styles = StyleSheet.create({ section: { gap: 12 }, heading: { color: colors.text, fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 28, letterSpacing: -0.048 },
  row: { height: 40, flexDirection: 'row', alignItems: 'center', gap: 16 }, label: { flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, letterSpacing: -0.06 }, check: { width: 20, height: 20 },
  extra: { overflow: 'hidden' }, more: { height: 30, paddingTop: 10, justifyContent: 'center' }, moreText: { color: '#83adff', fontFamily: fonts.semibold, fontSize: 15, lineHeight: 18, letterSpacing: -0.06 } });
