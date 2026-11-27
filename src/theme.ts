// Values read from Figma frames 281:13949 and 624:28904.
export const colors = {
  background: '#0e0e0e', shell: '#151515', text: '#ffffff',
  secondaryText: '#ffffffa3', secondaryIcon: '#adadad',
  input: '#ffffff12', control: '#ffffff17', border: '#ffffff0f', warning: '#ffe7a3',
  tertiaryText: '#ffffff7a', checked: '#ffffff3d', pending: '#ffffff7a',
  purple: '#c4b5fd', pink: '#ffb7d4', orange: '#ffd0a3', teal: '#9eebda',
} as const;
export const fonts = { regular: 'InterRegular', medium: 'InterMedium', semibold: 'InterSemibold', bold: 'InterBold', displayBold: 'InterDisplayBold', displaySemibold: 'InterDisplaySemibold' } as const;
export const motion = { damping: 24, stiffness: 240, mass: 0.85 } as const;
export const assets = {
  event: require('../assets/figma/event.png'),
  overview: require('../assets/figma/overview.svg'), scan: require('../assets/figma/scan.svg'),
  sell: require('../assets/figma/sell-mask.svg'), attendees: require('../assets/figma/attendees.svg'),
  plus: require('../assets/figma/plus.svg'), chevron: require('../assets/figma/chevron.svg'),
  divider: require('../assets/figma/divider.svg'), dividerTop: require('../assets/figma/divider-top.svg'),
  dividerLast: require('../assets/figma/divider-last.svg'),
  cellular: require('../assets/figma/cellular.svg'), wifi: require('../assets/figma/wifi.svg'), battery: require('../assets/figma/battery.svg'),
  guestAdd: require('../assets/figma/guest-add.svg'), search: require('../assets/figma/guest-search.svg'), filter: require('../assets/figma/guest-filter.svg'),
  guestDivider: require('../assets/figma/guest-divider.svg'), guests: require('../assets/figma/guests-mask.svg'),
  ticketOutline: require('../assets/figma/ticket-outline.svg'), visitors: require('../assets/figma/visitors.svg'),
  guestBattery: require('../assets/figma/guest-battery.svg'),
};
