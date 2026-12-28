# Changelog

## v2.8.0

### Added
- Customizable Themes & Accent Colors in Settings → Appearance & Preferences: choose from 6 curated themes (Obsidian Dark default, Crisp Light, Midnight Navy, Graphite Slate, Forest Night, Warm Paper) plus 8 accent color swatches and a custom hex color picker with instant live preview and a Reset Default button.
- Prompted first-time users to pick their Theme & Accent Color directly on the Welcome screen and Step 1 of Setup (defaulting to Obsidian Dark + Emerald).

### Fixed
- Fixed screen flickering when typing amounts or values inside the Transactions screen by removing permanent GPU layer hints (`will-change` / `backface-visibility`) from `.tx-fullscreen`, locking entrance animations on re-renders, preserving scroll position, and pausing resize reflows while the transaction editor is active.
- Removed the green focus-outline rectangle around the transaction digit input area and other text inputs.

### Removed
- Removed all email login and cloud sync features, UI elements, sidebar/settings account cards, and Android auth deep-link manifest hooks (returning to clean local-first privacy with JSON backup & CSV import).

## v2.7.5

### Fixed
- Fixed signing in on a new desktop browser or phone getting stuck in Setup instead of opening the Dashboard: fresh un-setup devices now perform a clean cloud pull and never overwrite cloud `setupCompleted` or wallet balances with local `Date.now()` defaults.
- Added automatic per-record change-timestamp stamping and delete tombstone tracking on save so cross-device delta merges stay strictly accurate across edits and deletions.
- Added automatic recovery if a previous desktop login accidentally wrote `setupCompleted: false` over a populated cloud account, immediately transporting signed-in users straight to their Dashboard.

## v2.7.4

### Fixed
- Positioned top toast notifications below the navigation header bar and added a dismiss `×` button so alerts never overlap or block the Back, Menu, or Sync buttons.
- Cleaned up the Account profile status pill to stay compact and single-line, moving detailed cloud sync error notices into a dedicated inline alert box without duplicate toast popups.

### Removed
- Removed the 6-digit email verification code (OTP) sign-in option so authentication stays streamlined with Email + Password.

## v2.7.3

### Added
- Upgraded the top-bar `+` button into a Liquid Glass floating quick-add popover (matching the Filter popover animation and layout) letting you choose directly from Expense, Income, Transfer, Recurring Bill / Income, Lend Money, Incoming / Receivable, Borrowed Money, Savings Goal, General Savings, Wallet / Credit Card, and Budget Category.

## v2.7.2

### Added
- Added Email Sign In / Create Account directly inside the Setup Wizard (on both Step 1 Welcome and the final Step 5 Review screen) so users can restore an existing cloud account to skip setup or link a new account that syncs immediately upon completion.

### Fixed
- Fixed Net Worth & Financial Insights failing to open when tapped (resolved an undefined month-label reference `MONTHS_SHORT` → `_MONTH_NAMES`).
- Fixed date formatting helper references (`formatISO` → `toISO`) in Monthly Recurring Bills advancement and CSV Statement date normalization.

## v2.7.1

### Added
- Redesigned Sign In, Create Account, and 6-Digit Email Code screens with a centered brand header, Sign In / Create Account pill switcher, password visibility toggle, confirm password validation, inline feedback banners, loading states, and Enter-key submission.
- Added a clean Account Profile screen with live sync status pill, Sync Now, Update Password, Sign Out, and two-step Erase Cloud Data confirmation.
- Added direct "Sign In to Sync Account" button right on the Welcome screen so new devices and desktop browsers can restore synced accounts immediately.

### Fixed
- Pre-configured BuddG's Supabase cloud backend directly inside the app so devices connect and sync out of the box without manually pasting URLs or API keys.

### Removed
- Removed the manual Supabase server URL / API key input card and unconfigured Google/Phone SMS auth tabs for a cleaner login experience.

## v2.7.0

### Added
- Cross-platform Account & Cloud Sync powered by Supabase Auth + offline-first per-record delta merging: sign in with Google/Gmail OAuth (including Android `buddg://auth-callback` deep linking), Email + Password, Email OTP, or Phone SMS OTP, or stay in Local Guest Mode.
- Full Credit Card & BNPL accounts engine: track credit limits, current owed, available credit, utilization bar, statement cutoff/due dates, non-double-counted Pay Card Bill transfers, and monthly Installment Plans with 1-tap monthly posting.
- Recurring Bills & Scheduled Income manager with weekly, bi-weekly, and monthly cycles, 1-tap Log Now, and optional 30-day upcoming bills deduction in Projected Amount.
- Net Worth & Financial Insights dashboard featuring estimated Net Worth breakdown, current-month income/expense/savings-rate summary, 6-month cashflow bar chart, and top spending categories.
- Privacy Mode eye toggle in the top bar (and keyboard shortcut `P`) to mask all amounts (`₱••••`) plus a salted SHA-256 4-digit PIN App Lock in Settings → Appearance & Preferences.
- CSV Bank & E-Wallet Statement Importer inside Settings → Data & Backup with automatic column detection and duplicate flagging (while preserving manual JSON Export/Import).
- Included `supabase-schema.sql` (Row Level Security table setup) and `vercel.json` for instant cross-platform Web/Desktop hosting.

### Fixed
- Separated Credit Card debt from liquid wallet cash in Projected Amount calculations so spending on credit cards never distorts spendable cash and card bill payments never double-count as expenses.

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
