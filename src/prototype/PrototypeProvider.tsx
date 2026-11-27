import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { Keyboard, Platform, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAnimatedScrollHandler, useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { guestReducer, initialGuestState } from '../guests';
import { visitorReducer, initialVisitorState } from '../visitors/visitorModel';
import { summarize, type Quantities } from '../sale';
import { eventOptions, type EventOption } from '../events';
import type { Tab } from '../components/TabBar';

const routes = { Overview: '/overview', Scan: '/scan', Sell: '/sell', Guests: '/guests', Visitors: '/visitors' } as const;
export function feedback() { if (Platform.OS === 'ios') void Haptics.selectionAsync().catch(() => {}); }

function usePrototypeState() {
  const { width, height } = useWindowDimensions();
  const nativeInsets = useSafeAreaInsets();
  const insets = Platform.OS === 'web' ? { top: 62, bottom: 34 } : nativeInsets;
  const pathname = usePathname();
  const selectedTab: Tab = pathname === '/review-sale' ? 'Sell' : pathname.startsWith('/visitors') ? 'Visitors' : (Object.keys(routes) as Tab[]).find(tab => routes[tab] === pathname) ?? 'Guests';
  const [quantities, setQuantities] = useState<Quantities>({});
  const [reviewQuantities, setReviewQuantities] = useState<Quantities>({});
  const [guestState, guestDispatch] = useReducer(guestReducer, initialGuestState);
  const [visitorState, visitorDispatch] = useReducer(visitorReducer, initialVisitorState);
  const [guestKeyboardVisible, setGuestKeyboardVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventOption>(eventOptions[0]);
  const [eventOpen, setEventOpen] = useState(false);
  const [scanOffline, setScanOffline] = useState(false);
  const guestScrollY = useSharedValue(0), visitorScrollY = useSharedValue(0), sellScrollY = useSharedValue(0), overviewScrollY = useSharedValue(0);
  const onGuestScroll = useAnimatedScrollHandler({ onScroll: e => { guestScrollY.set(e.contentOffset.y); } });
  const onVisitorScroll = useAnimatedScrollHandler({ onScroll: e => { visitorScrollY.set(e.contentOffset.y); } });
  const onOverviewScroll = useAnimatedScrollHandler({ onScroll: e => { overviewScrollY.set(e.contentOffset.y); } });
  const onSellScroll = useAnimatedScrollHandler({ onScroll: e => { sellScrollY.set(e.contentOffset.y); } });
  // An inactive list can keep its offset without changing another tab's chrome.
  const scrollY = useDerivedValue(() => selectedTab === 'Guests' ? guestScrollY.value : selectedTab === 'Visitors' ? visitorScrollY.value : selectedTab === 'Sell' ? sellScrollY.value : selectedTab === 'Overview' ? overviewScrollY.value : 0);
  const summary = summarize(quantities);
  const barBottom = Math.max(insets.bottom - 13, 12);
  useEffect(() => {
    Keyboard.dismiss();
    // Native tab taps update the route outside React event handlers; synchronize shared overlays here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGuestKeyboardVisible(false);
    setEventOpen(false);
  }, [selectedTab]);
  function selectTab(tab: Tab) { feedback(); router.navigate(routes[tab]); }
  return { width, height, insets, quantities, setQuantities, reviewQuantities, setReviewQuantities,
    selectedTab, scanOffline, setScanOffline, guestState, guestDispatch, visitorState, visitorDispatch, guestKeyboardVisible, setGuestKeyboardVisible,
    selectedEvent, setSelectedEvent, eventOpen, setEventOpen, scrollY, guestScrollY, visitorScrollY, overviewScrollY, onOverviewScroll, onGuestScroll, onVisitorScroll, onSellScroll, summary, barBottom, selectTab };
}

const PrototypeContext = createContext<ReturnType<typeof usePrototypeState> | null>(null);
export function PrototypeProvider({ children }: React.PropsWithChildren) {
  return <PrototypeContext.Provider value={usePrototypeState()}>{children}</PrototypeContext.Provider>;
}
export function usePrototype() {
  const value = useContext(PrototypeContext);
  if (!value) throw new Error('PrototypeProvider is required');
  return value;
}
