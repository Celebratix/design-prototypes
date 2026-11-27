import React from 'react';
import { Button } from '@expo/ui/swift-ui';

type Props = { title: string; iconName: 'circle-plus' | 'pencil'; onPress: () => void };

export function GuestlistMenuAction({ title, iconName, onPress }: Props) {
  return <Button label={title} systemImage={iconName === 'circle-plus' ? 'plus.circle' : 'pencil'} onPress={onPress} />;
}
