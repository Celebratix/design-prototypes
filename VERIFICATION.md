# Verification

## Latest checks — 27 November 2026

- TypeScript passes.
- iOS JavaScript bundle and assets exported successfully during the Late entry update.
- Tab bar expand/collapse was subsequently removed, along with Guests and Visitors content fades; TypeScript passes after those changes.
- Lint currently reports an existing `react-hooks/refs` issue in the Guests alphabet-index responder. This is unrelated to the tab-transition changes.

Native rendering, camera permissions, haptics, keyboard behavior, and signed-build compatibility should be verified on an iPhone before sharing a TestFlight release. A successful bundle export does not prove a signed standalone build runs correctly.
