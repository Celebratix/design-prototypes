import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { GuestlistManager } from './GuestlistManager';
import { GuestlistEditor } from './GuestlistEditor';
import { SharedGuestlistAction } from './GuestlistSheetAction';
import { GuestlistFlowAction } from './GuestlistFlowAction';
import { GuestlistContentMotionProvider } from './GuestlistFlowContent';
import { useGuestlistPageMotion, type GuestlistFlow } from './hooks/useGuestlistFlow';

export function GuestlistFlowPages({ flow, children, pickerActive = true }: React.PropsWithChildren<{ flow: GuestlistFlow; pickerActive?: boolean }>) {
  const origin = useGuestlistPageMotion(flow.page === 'origin', -1, flow.freeze);
  const manager = useGuestlistPageMotion(flow.page === 'manage', flow.page === 'editor' ? -1 : 1, flow.freeze);
  const editor = useGuestlistPageMotion(flow.page === 'editor', 1, flow.freeze);
  const footerActive = flow.page === 'manage' || (flow.page === 'origin' && pickerActive);
  const footer = useGuestlistPageMotion(footerActive, 1, flow.freeze);
  return <View style={styles.root}><SharedGuestlistAction value={true}>
    <Animated.View pointerEvents={flow.page === 'origin' ? 'auto' : 'none'} aria-hidden={flow.page !== 'origin'} accessibilityElementsHidden={flow.page !== 'origin'} style={[styles.page, origin.pageStyle]}><GuestlistContentMotionProvider value={origin.contentStyle}>{children}</GuestlistContentMotionProvider></Animated.View>
    <Animated.View pointerEvents={flow.page === 'manage' ? 'auto' : 'none'} aria-hidden={flow.page !== 'manage'} accessibilityElementsHidden={flow.page !== 'manage'} style={[styles.page, manager.pageStyle]}><GuestlistContentMotionProvider value={manager.contentStyle}>
      <GuestlistManager active={flow.page === 'manage'} onBack={flow.back} onEdit={id => flow.edit(id)} onAdd={() => flow.edit()} />
    </GuestlistContentMotionProvider></Animated.View>
    <Animated.View pointerEvents={flow.page === 'editor' ? 'auto' : 'none'} aria-hidden={flow.page !== 'editor'} accessibilityElementsHidden={flow.page !== 'editor'} style={[styles.page, editor.pageStyle]}><GuestlistContentMotionProvider value={editor.contentStyle}>
      <GuestlistEditor key={flow.editor.session} active={flow.page === 'editor'} editingId={flow.editor.id} onBack={flow.back} onExtraHeight={flow.setExtra} />
    </GuestlistContentMotionProvider></Animated.View>
    </SharedGuestlistAction>
    <Animated.View pointerEvents={footerActive ? 'auto' : 'none'} aria-hidden={!footerActive} accessibilityElementsHidden={!footerActive} style={[styles.footer, footer.pageStyle]}>
      <GuestlistFlowAction managing={flow.page === 'manage'} onEdit={() => flow.action('edit')} onAdd={() => flow.edit()}
        editStyle={origin.pageStyle} addStyle={manager.pageStyle} />
    </Animated.View>
  </View>;
}
const styles = StyleSheet.create({ root: { flex: 1, overflow: 'hidden' }, page: { ...StyleSheet.absoluteFill }, footer: { position: 'absolute', bottom: 0, left: 0, right: 0 } });
