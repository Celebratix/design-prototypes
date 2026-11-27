import { useSharedValue } from 'react-native-reanimated';
import { useKeyboardHandler, type NativeEvent } from 'react-native-keyboard-controller';

export type KeyboardMotion = ReturnType<typeof useKeyboardMotion>;
export function useKeyboardMotion() {
  const height = useSharedValue(0);
  const progress = useSharedValue(0);
  const update = (event: NativeEvent) => {
    'worklet';
    height.set(-Math.max(0, event.height));
    progress.set(Math.max(0, Math.min(1, event.progress)));
  };
  useKeyboardHandler({
    // onStart is the destination; display-link frames are the current position.
    onMove: update,
    onInteractive: update,
    onEnd: update,
  }, []);
  return { height, progress };
}
