import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export function dragImpact() {
  if (Platform.OS === 'ios') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}
