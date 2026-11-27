import React from 'react';
import { Button, Host, Menu, Section } from '@expo/ui/swift-ui';
import { accessibilityLabel, buttonStyle, font, foregroundStyle, frame, menuOrder } from '@expo/ui/swift-ui/modifiers';
import { GlassSurface } from '../components/GlassSurface';
import { feedback } from '../prototype/PrototypeProvider';
import { scanDemoStates, type ScanDemoMenuProps } from './scanDemoStates';

export function ScanDemoMenu({ selected, onSelect }: ScanDemoMenuProps) {
  return <GlassSurface style={{ width: 180, height: 44, borderRadius: 22 }}>
    <Host matchContents colorScheme="dark" ignoreSafeArea="all" style={{ width: 180, height: 44 }}>
      <Menu label="Demo" systemImage="chevron.down" modifiers={[buttonStyle('plain'), font({ family: 'Inter-Medium', size: 14 }), foregroundStyle('#ffffff'), frame({ width: 180, height: 44 }), menuOrder('fixed'), accessibilityLabel('Scan demo states')]}>
        {scanDemoStates.filter(item => item.id !== 'late-entry').map(item => <Button key={item.id} label={item.label} systemImage={selected === item.id ? 'checkmark' : item.icon}
          onPress={() => { feedback(); onSelect(item.id); }} />)}
        <Section title="Staff decision"><Button label="Late entry" systemImage={selected === 'late-entry' ? 'checkmark' : 'clock.badge.exclamationmark'} onPress={() => { feedback(); onSelect('late-entry'); }} /></Section>
      </Menu>
    </Host>
  </GlassSurface>;
}
