import React from 'react';
import { Slot } from 'expo-router';

// Web keeps its layout preview; iOS resolves PrototypeNavigator.ios.tsx.
export function PrototypeNavigator() { return <Slot />; }
