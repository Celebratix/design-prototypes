# Native guestlist menu icons

**Currently inactive:** the iPhone menu uses Apple’s `plus.circle` and `pencil`, in Expo Go and development builds alike. This module is retained for a possible future custom-icon version. Enabling it requires wiring `GuestlistMenuAction.ios.tsx` to its native view again; installing a build alone will not switch the current menu to custom icons.

This local Expo module changes the two guestlist menu button labels. The surrounding `@expo/ui` SwiftUI `Menu`, trigger, ordering, actions, and dismissal stay under iOS control.

The circled-plus and pencil are rendered from the existing Figma SVG exports in `assets/figma/guestlist-menu/`. CocoaPods bundles the PNGs at 20pt with 1x, 2x and 3x variants. Native SwiftUI constructs the `Label` and `Image(uiImage:)` together, avoiding the bridged custom-image slot that disappeared in native menu items. Menu typography and interaction remain system-provided.

## Run on iPhone

An iPhone cloud build needs Apple Developer Program signing credentials. Without that membership, a free Apple Account can sign a personal-device build locally through Xcode; those provisioning profiles expire after seven days. This Mac currently has command-line developer tools but no full Xcode installation.

A development build must include this module; Expo Go cannot load new Swift code. Existing Expo Go previews continue to use native SF Symbols. A JavaScript refresh alone cannot activate the custom icons.

From the project root:

1. `npm run build:dev:ios` — build the iPhone development app with EAS. On the first run, follow the Apple signing and device-registration prompts.
2. Install the build using the EAS installation link on the registered iPhone.
3. `npm run dev:tunnel` — start the server for the installed development app.
4. Open the development app and scan the new QR code.

If native sources or resources change, make a new development build. Normal JavaScript edits still refresh live. EAS generates the native app project and links the local module during its build.

For cloud compilation without iPhone signing, use `npm run build:dev:ios:simulator`.

## Device verification

Open both the Filters and guestlist-picker menus. Confirm the exact circled-plus and pencil appear, including on the first opening while offline. Check the standard opening animation, drag-to-select, outside-tap dismissal, menu order, and preserved guest/filter selection.
