# Changelog

## v2.6.1

### Added
- Official refreshed interface with refined dark and light contrast palettes, concentric corner geometry, tabular currency alignment, and collapsing top bar title.
- Quick Glance Widgets strip on the Dashboard (Today Left, Pending, and Savings) with one-tap deep links.
- Quick-add transaction button in the top bar matching the Menu pill design.
- Responsive multi-device layouts for phones, tablets/foldables, and desktop split-view with keyboard shortcuts (`1`–`4`, `N`, `M`, `Esc`).
- New thematic target icon for the Goals, Borrowed & Incoming tab and contextual icons replacing all sparkle icons.
- Integrated previous-notes dropdown directly inside the Note textbox (opens on tap without typing) alongside the 5 most recent quick-pick chips.

### Fixed
- Fixed in-app update detection from prerelease builds (bumped to v2.6.1 / build 35), fixed GitHub Release patch note extraction, and added automatic `CHANGELOG.md` fallback so update patch notes always show full details.
- Restored the previous bottom tab dock coloring, icon highlight style, Menu button pill, and diagonal beveled wallet card gradient texture.
- Optimized scrolling and tab swiping performance by removing heavy multi-layer backdrop blurs, scroll edge overlay layers, per-card blurred drop shadows, and redundant scroll DOM writes.
- Changed the inline add-preset button color to neutral gray.

### Removed
- Removed the separate "Past" dropdown button and "5 Most Recent Notes" header text from the transaction note field.
- Removed experimental tags and experimental UI toggle switches for a clean official release.

## v2.5.0

### Added
- Top total summary card on the Pendings / Incoming tab with Lent Out, Receivables, Paid, overdue count, and collection progress bar.
- Partial payment support on Pendings / Lent cards (25%, 50%, 75%, Full quick chips, live remaining preview, payment notes, and inline payment history).
- Partial & full pending/lent collection directly inside Transactions -> Income with full wallet and history reconciliation.
- Wrapped presets grid in Transactions (no horizontal scrolling) with a `+` button at the end to create new presets inline.
- 5 Most Recent Notes quick-pick chips and Note Memory auto-fill when picking a note first.
- Automatic update scan on launch with a multi-version What's New popup (Newly Added, Fixed, Removed), Download & Install action, and per-version "Never show again" mute.

### Fixed
- Reconciled partial payment edits, deletions, and receipt records so wallet balances, pending balances, and Change History stay strictly balanced.
- Colored deducted expense amounts red in Transaction History while keeping income green and leaving all other colored values untouched.

### Removed
- Removed horizontal scrolling from the transaction presets strip in favor of a full visible wrapped grid.

## v2.4.24

### Added
- Universal money-change confirmation modal, contextual feature spotlight tips, and interactive guided tutorial.
