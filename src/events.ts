import { assets } from './theme';
import { event } from './sale';

export const eventOptions = [
  { id: 'music-on', name: event.name, date: 'Today', image: assets.event },
  { id: 'solomun', name: 'Solomun +1', date: 'Sun, 30 Aug', image: require('../assets/figma/event-picker/solomun.png') },
  { id: 'sonny', name: 'Sonny Fodera', date: 'Mon, 31 Aug', image: require('../assets/figma/event-picker/sonny.png') },
  { id: 'mau', name: 'Mau P', date: 'Tue, 1 Sep', image: require('../assets/figma/event-picker/mau.png') },
] as const;
export type EventOption = typeof eventOptions[number];
