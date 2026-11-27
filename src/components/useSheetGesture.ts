import { GestureStateManager, usePanGesture } from 'react-native-gesture-handler';
import { type SharedValue, cancelAnimation, measure, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { type SheetInteraction, sheetTouch } from './SheetInteraction';
import { sheetPull, shouldDismissSheet, shouldDismissFullSheet } from './sheetGestureMath';

const spring = { stiffness: 380, damping: 36, mass: 0.85 };
function touchTime() { 'worklet'; return Date.now(); }
export function useSheetGesture({ availableHeight, baseHeight, slide, interaction, closing, fullHeightOnly = false, onDismiss }: {
  availableHeight: SharedValue<number>; baseHeight: SharedValue<number>; slide: SharedValue<number>;
  fullHeightOnly?: boolean; interaction: SheetInteraction; closing: SharedValue<boolean>; onDismiss: (velocity: number) => void;
}) {
  const expansion = useSharedValue(0);
  const dragStart = useSharedValue(0);
  const activationSlop = useSharedValue(0);
  const start = useSharedValue(0);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const direction = useSharedValue(0);
  const active = useSharedValue(false);
  const draggingDown = useSharedValue(false);
  function move(distance: number) {
    'worklet';
    if (fullHeightOnly) {
      expansion.set(1); slide.set(sheetPull(dragStart.value + Math.max(0, distance - activationSlop.value), availableHeight.value)); return;
    }
    const travel = Math.max(1, availableHeight.value - baseHeight.value);
    if (direction.value === 1) {
      if (start.value > 0.5) {
        // From the upper detent, resize the same surface toward its partial height.
        expansion.set(Math.max(0, Math.min(1, start.value - distance / travel)));
        slide.set(sheetPull(Math.max(0, distance - start.value * travel), baseHeight.value));
      } else {
        expansion.set(start.value);
        slide.set(sheetPull(dragStart.value + distance, baseHeight.value));
      }
    } else {
      const p = start.value - distance / travel;
      expansion.set(Math.max(0, Math.min(1, p)));
      slide.set(p > 1 ? -Math.min(18, (p - 1) * travel * 0.16) : 0);
    }
  }
  function settle(target: number, velocity: number, heightOnly = false) {
    'worklet';
    const travel = Math.max(1, availableHeight.value - baseHeight.value);
    const finished = (done?: boolean) => {
      'worklet';
      if (done) { draggingDown.set(false); interaction.dragging.set(false); }
    };
    expansion.set(withSpring(target, { ...spring, velocity: -velocity / travel, overshootClamping: true }, heightOnly ? finished : undefined));
    slide.set(withSpring(0, { ...spring, velocity: heightOnly ? 0 : velocity }, heightOnly ? undefined : finished));
  }
  const pan = usePanGesture({
    manualActivation: true, minDistance: 0, maxPointers: 1, runOnJS: false,
    cancelsTouchesInView: true, cancelsJSResponder: true,
    onTouchesDown: event => {
      'worklet';
      if (closing.value || event.numberOfTouches !== 1) { GestureStateManager.fail(event.handlerTag); return; }
      const touch = event.allTouches[0];
      if (!touch) return;
      originX.set(touch.absoluteX); originY.set(touch.absoluteY); active.set(false);
      const bounds = fullHeightOnly ? measure(interaction.scrollRef) : null;
      interaction.scrollTouch.set(!!bounds && touch.absoluteX >= bounds.pageX && touch.absoluteX <= bounds.pageX + bounds.width
        && touch.absoluteY >= bounds.pageY && touch.absoluteY <= bounds.pageY + bounds.height);
      activationSlop.set(0);
      interaction.kind.set(sheetTouch.surface); interaction.startedAt.set(touchTime()); interaction.blocked.set(false);
    },
    onTouchesMove: event => {
      'worklet';
      if (event.numberOfTouches !== 1 || closing.value) { GestureStateManager.fail(event.handlerTag); return; }
      if (active.value) return;
      const touch = event.allTouches[0];
      if (!touch) return;
      const dx = touch.absoluteX - originX.value, dy = touch.absoluteY - originY.value;
      const kind = interaction.kind.value;
      if ((Math.abs(dx) > 3 && Math.abs(dx) > Math.abs(dy) * 1.2)
        || (kind === sheetTouch.text && touchTime() - interaction.startedAt.value > 180)
        || (dy < -2 && (kind === sheetTouch.text || expansion.value >= 0.98))) {
        interaction.blocked.set(true); GestureStateManager.fail(event.handlerTag); return;
      }
      if (fullHeightOnly) {
        // Decide once at the start of a gesture. A list already scrolled away
        // from its top keeps the entire gesture, even if it reaches the top.
        const fromScroll = interaction.scrollTouch.value || kind === sheetTouch.scroll;
        if (dy < -2 || (fromScroll && interaction.scrollOffset.value > 1)) {
          interaction.blocked.set(true); GestureStateManager.fail(event.handlerTag); return;
        }
        if (dy < (fromScroll ? 48 : 4) || dy < Math.abs(dx) * 1.25) return;
        activationSlop.set(fromScroll ? 48 : 0);
        direction.set(1); GestureStateManager.activate(event.handlerTag); return;
      }
      // Native recognition precedes the scroll view's own touch slop. Movement
      // and dismissal are separate: retain the existing 10pt release threshold.
      const threshold = kind >= sheetTouch.control ? 4 : 2;
      if (Math.abs(dy) < threshold || Math.abs(dy) < Math.abs(dx) * 1.25) return;
      direction.set(dy > 0 ? 1 : -1);
      GestureStateManager.activate(event.handlerTag);
    },
    onActivate: event => {
      'worklet';
      active.set(true); cancelAnimation(slide); cancelAnimation(expansion);
      start.set(expansion.value); dragStart.set(slide.value);
      draggingDown.set(direction.value === 1); interaction.dragging.set(true);
      // Absolute coordinates retain the initial movement across activation.
      move(event.absoluteY - originY.value);
    },
    onUpdate: event => { 'worklet'; move(event.absoluteY - originY.value); },
    onDeactivate: event => {
      'worklet';
      active.set(false);
      if (event.canceled) { settle(start.value > 0.5 ? 1 : 0, 0); return; }
      const distance = event.absoluteY - originY.value;
      const velocity = event.velocityY;
      if (fullHeightOnly) {
        if (shouldDismissFullSheet(distance, velocity, interaction.scrollTouch.value)) {
          slide.set(withSpring(availableHeight.value + 16, { ...spring, velocity, overshootClamping: true }));
          scheduleOnRN(onDismiss, Math.max(0, velocity));
        } else settle(1, velocity);
        return;
      }
      if (direction.value === 1 && start.value > 0.5) {
        // A downward swipe visits the partial detent before it can dismiss.
        settle(shouldDismissSheet(distance, velocity / 1000) ? 0 : 1, velocity, true); return;
      }
      if (direction.value === 1 && shouldDismissSheet(distance, velocity / 1000)) {
        // Continue on the UI thread immediately, even if JS is busy finishing
        // an edit. JS only coordinates keyboard dismissal and modal cleanup.
        slide.set(withSpring(availableHeight.value + 16, { ...spring, velocity, overshootClamping: true }));
        scheduleOnRN(onDismiss, Math.max(0, velocity)); return;
      }
      const projected = expansion.value - velocity * 0.18 / Math.max(1, availableHeight.value - baseHeight.value);
      const target = direction.value === 1 ? start.value > 0.5 ? 1 : 0
        : velocity > 150 ? 0 : distance < -48 || velocity < -350 || projected > 0.5 ? 1 : 0;
      settle(target, velocity);
    },
    onTouchesUp: event => { 'worklet'; if (!active.value) GestureStateManager.fail(event.handlerTag); },
    onFinalize: () => {
      'worklet';
      if (active.value) { active.set(false); settle(start.value > 0.5 ? 1 : 0, 0); }
    },
  });
  return { expansion, draggingDown, pan };
}
