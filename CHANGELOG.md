# Changelog

## v2.6.0-exp

### Added
- Experimental Apple Human Interface Guidelines (2026) UI layer with Liquid Glass materials reserved strictly for floating navigation and controls (bottom tab dock, top menu & quick-add pills, popovers, dropdowns, and toast banners) while keeping content cards crisp and opaque.
- Scroll edge fade effects and a sticky collapsing inline header title in the floating top bar.
- Concentric corner geometry tokens across cards, nested containers, buttons, inputs, and modal sheets.
- Quick Glance Widgets strip on the Dashboard (Today Left, Pending, and Savings) with one-tap deep links.
- Adaptive multi-device layouts supporting phones, wider foldable / Duo screens, and a persistent translucent macOS-style desktop split-view sidebar with keyboard shortcuts (`1`–`4`, `N`, `M`, `Esc`) and hover polish.
- Accessibility controls in Settings → Appearance & Preferences: Liquid Glass UI toggle, Quick Glance Widgets toggle, Reduce Transparency, Increase Contrast, and Dynamic Text Size (Compact / Default / Large).

### Fixed
- Enforced tabular numerals (`tabular-nums`) across all currency figures, balances, and meters for clean vertical alignment.
- Standardized comfortable tap target heights and crisp keyboard focus rings across controls.

## v2.5.0

### Added
- Top total summary card on the Pendings / Incoming tab with Lent Out, Receivables, Paid, overdue count, and collection progress bar.
- Partial payment support on Pendings / Lent cards (25%, 50%, 75%, Full quick chips, live remaining preview, payment notes, and inline payment history).
- Partial & full pending/lent collection directly inside Transactions -> Income with full wallet and history reconciliation.
- Wrapped presets grid in Transactions (no horizontal scrolling) with a `+` button at the end to create new presets inline.
- 5 Most Recent Notes quick-pick chips, a Past Notes dropdown accessible without typing, and Note Memory auto-fill when picking a note first.
- Automatic update scan on launch with a multi-version What's New popup (Newly Added, Fixed, Removed), Download & Install action, and per-version "Never show again" mute.

### Fixed
- Reconciled partial payment edits, deletions, and receipt records so wallet balances, pending balances, and Change History stay strictly balanced.
- Improved visual shade separation between background canvas, cards, raised elements, and inputs across Dark and Light themes.
- Colored deducted expense amounts red in Transaction History while keeping income green and leaving all other colored values untouched.

### Removed
- Removed horizontal scrolling from the transaction presets strip in favor of a full visible wrapped grid.

## v2.4.24

### Added
- Universal money-change confirmation modal, contextual feature spotlight tips, and interactive guided tutorial.
