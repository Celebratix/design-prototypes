# Design prototypes

Interactive mobile prototypes for exploring and testing Celebratix designs.

## Organizer prototype

An Expo SDK 58 / React Native app covering Overview, Scan, Sell, Guests, and Visitors. Includes guestlists, guest and visitor details, filter sheets, demo check-ins, ticket status changes, and scanner feedback states.

This is a design prototype using sample data. Sales, charges, check-ins, and offline mode are simulated; there is no production backend or payment integration. The scanner uses the real camera as a preview with demo result controls. In-memory changes reset when the app reloads.

## Run on iPhone

Use Node.js 24 or later and an Expo Go version compatible with SDK 58.

```sh
npm ci
npm start
```

Keep your computer and iPhone on the same Wi-Fi, then scan the QR code with Expo Go. Keep the server running while testing. If needed, use `npm run tunnel` to reach the development server over a temporary tunnel.

Native Liquid Glass requires iOS 26 or later. Browser previews approximate native materials and interactions.

## Commands

| Command | Purpose |
| --- | --- |
| `npm start` | Start Expo Go preview on the local network |
| `npm run tunnel` | Start Expo Go preview through a temporary tunnel |
| `npm run web` | Open the browser preview |
| `npm run check` | Check TypeScript |
| `npm run lint` | Run lint |
| `npm run build:ios` | Export the iOS JavaScript bundle and assets |
| `npm run dev` | Start a development-build preview |
| `npm run build:dev:ios` | Build a signed iPhone development app using EAS |

`build:ios` is an export check, not a signed installable app.

## TestFlight handoff

- Bundle identifier: `io.celebratix.organizerprototype`.
- Expo project is already linked in `app.json`; the maintainer needs access to that Expo project or should link a team-owned project.
- `eas.json` currently contains development-device and simulator profiles. A store-distribution profile and submission setup are still needed for TestFlight.
- An authorized Apple Developer team member must configure signing and the App Store Connect app record.
- The app icon currently uses placeholder event artwork; replace it with the intended distribution icon before release.
- The optional local module in `modules/organizer-menu-icons` is retained for future custom menu icons. Current menus use Apple SF Symbols; see its README.

Build and submission credentials belong in the build service, never in this repository. Generated exports, dependencies, local environment files, and signing keys are ignored.

[Design source](https://www.figma.com/design/Apc10BYwVq3c6WxtolFIvA/Mobile--Organizer)
