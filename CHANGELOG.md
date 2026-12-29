# Changelog

## v3.0.5-exp

### Fixed
- Refined **Wallets** center-on-highlight math (`usableCenterY = (pane.clientHeight - 74 + 46) / 2`) so tapped cards center between the overlay topbar and floating bottom dock, with extra bottom scroll runway (`195px`).
- Split `pointercancel` from `pointerup` in wallet card swipe gestures so cancelled diagonal scrolls snap back without accidentally opening Transactions or Edit Wallet.
- Fixed Wise lime card button contrast inside the wallet-filtered **All Transactions** hero banner.
- Locked pure matte-black / crisp-white typography and donut ring tracks inside **Left to Spend** and **Budgets** Integrated Meter cards across all 6 themes (keeping popovers themed cleanly and respecting Simple Interface).

### Added
- Added subtle directional emerald (swipe right → Transactions) and amber (swipe left → Edit) reveal track washes during wallet card drags.
- Extended borderless elevated shadow styling to transaction rows and tuned hero stat contrast on **Goals** & **Incoming** cards.

## v3.0.4-exp

### Added
- **Wallets Tab Center-Screen Highlight & Swipe Gestures:** Tapping an unhighlighted card smoothly scrolls to center its peeked face vertically in the viewport (keeping the 3/4 peek physics intact). Tapping an already-highlighted card opens the **Transactions** screen filtered to that wallet (with wallet hero card, balance, quick actions, and search/date/type filters). Swiping a card **right** opens that wallet's transactions, and swiping **left** opens **Edit Wallet** — with reveal badges, elastic resistance, smooth snap-back animation, and isolation from tab/sidebar swiping.
- **12 Additional Bank & E-Wallet Card Designs + Custom SVG Logos:** Added **Security Bank**, **RCBC**, **Chinabank**, **EastWest**, **PNB**, **PSBank**, **CIMB Bank**, **Tonik**, **OwnBank**, **Wise** (lime `#9fe870` with dark ink), **GrabPay**, and **Coins.ph** with auto-detection and custom SVG brand marks (zero purple).
- **Separate Savings & Borrowed Cards Section:** Replaced the small side-by-side summary tiles below the wallet stack with a separated **Savings & Borrowed** section featuring distinct full-width gradient cards with progress/unspent details.
- **Flagship Matte Black / Crisp White Left to Spend Card:** Moved `Left to Spend` to the top-left corner at a larger weight (`15px`), switched Filter to a clean top-right icon-only pill, and styled the card surface to match the active theme (matte obsidian black on dark themes, crisp white on light themes).
- **Budgets & Goals Design Philosophy Rollout:** Applied cohesive borderless elevated cards, matte-black/white Integrated Meter card, squared Summary Graph bars, borderless gradient hero cards across **Goals**, **Incoming**, and **Borrowed** (replacing the plain 2-col Borrowed card), pill controls, and Simple Interface fallbacks.

### Fixed
- Replaced remaining default purple accents (`PALETTE`, setup presets, demo/tutorial seeds, goal templates, and Quick Add category icon) with sky-blue, teal, and amber tones.
- Ensured `allTxWalletFilter` resets across Back, Dashboard links, Quick Access sidebar jumps, and Android hardware back (`closeSettingsSubView`).

## v3.0.3-exp

### Added
- Hybrid **Wallets** card stack: all cards remain full physical size (`200px`) with the bottom card completely unclipped; non-last resting cards show ~1/4 (`60px`) and tapped/peeked cards expand to **3/4 (`150px`)** while cards and sections below smoothly shift down to adjust.
- Added an inline **Edit** pill button inside each peeked/full card face (with `stopPropagation`) alongside monthly Income/Expense pills, big balance, and credit/own-cash details fitting cleanly inside the 3/4 peek window.
- Added daily spent captions directly above each squared bar inside the Dashboard **This Week** graph card (compact without currency symbol, privacy-mode aware).
- Slightly enlarged the main headline numbers on the Dashboard: **Net Worth** (`38px`), **Left to Spend** (`31px`), and **Today's Budget** (`26px`, auto-scaling for long values).

### Fixed
- Restored tapping an already-peeked/highlighted wallet card to open **Wallet History & Actions** (transactions, Expense/Income/Transfer/Pay Bills, Credit Card Pay/Installments) instead of jumping straight to Edit Wallet.
- Reverted the **Left to Spend** card contents, aggregated **Budgets** row, left-side balance amount, and right-side `% free` circle center back to the v3.0.1 layout while keeping center-right vertical alignment and moving the **Filter** button to the top right directly above the circle.

## v3.0.2-exp

### Added
- Equalized the Dashboard greeting and owner name font sizes (`25px`) across 2 crisp rows.
- Replaced Net Worth Income/Expense dots with rising (`trendUp`) and falling (`trendDown`) icons.
- Resized Dashboard duo cards so **Today** is smaller (`0.78fr`) and **This Week** is wider (`1.22fr`); themed **Today** using the user's accent color with animated **white** liquid (plus dark-mode monochrome contrast safety).
- Upgraded **This Week** card with sharp squared bars (`border-radius: 0`), date range label, and explicit **Spent** / **Limit** stats.
- Redesigned **Left to Spend** card: compact top-left **Filter** icon, per-mode budget breakdown (**Daily (+Flex)**, **Weekly**, **Cycle**, **Monthly**) synced to both list and donut ring, tighter label-to-percentage spacing, and exact **Left to Spend** amount centered inside the right-side circle ring (percentage removed from ring center).
- Revamped **Wallets** stack interaction: removed scroll-based auto-highlight (tap-only), sized resting cards to show ~1/4 (`58px`) and highlighted cards to show ~1/2 (`108px`) with lower cards stacked on top, added monthly Income (`trendUp`) & Expense (`trendDown`) pills inside the highlighted half, made tapping the highlighted card open **Edit Wallet** directly (with a **History** shortcut inside Edit), and upgraded the sticky FAB to a **`+ Add wallet`** pill.

### Fixed
- Fixed tapping **Today** and **This Week** cards doing nothing (replaced out-of-scope inline variable assignments with `jumpToBudgetScope('', 'daily'|'weekly')`, plus fixed two `state.flexBuffer` inline scope bugs in Category sheets).
- Converted `.app-topbar` to a pure GPU-composited overlay inside `.main-scroll` with zero `margin-bottom` reflow and lowered scroll-hide thresholds (`delta > 2 && st > 16` to hide, `delta < -2` / `st <= 8` to show) for noticeably smoother hiding/revealing.

## v3.0.1-exp

### Added
- Split Dashboard greeting into 2 clean rows (`Good evening,` + bold owner name) and removed the harsh border on the Net Worth hero card.
- Replaced the scrollable colored shortcut circles with a clean 4-icon theme-matched grid (3 shortcuts + `More`, with `Edit` moved inside `More` and `Pay Bills` removed from shortcuts).
- Added a 2-card row below shortcuts: an animated liquid-wave Today's Budget card (opens Daily Budget) beside a Mini Weekly Graph summary card (opens Weekly Budget).
- Redesigned Left to Spend as a Circle Donut Meter card (Ring on the right; Title, Filter, and breakdown metrics on the left).
- Added scroll-aware auto-hiding topbar (`Menu`, Privacy, Quick Add hide on scroll down and reappear on scroll up, strictly for scrollable screens).
- Upgraded the Wallets tab to true fixed-size physical cards (`190px`) that overlap cleanly and slide open to reveal the full card without clipping, added a visual Card Design picker with authentic PH bank/e-wallet logos inside the Wallet editor, moved Audit to the top-right header, added a sticky bottom-right `+` Add Wallet FAB exclusively on the Wallets tab, and moved Physical Card Look and Group Wallets by Type toggles into Settings → Appearance & Preferences.

### Fixed
- Fixed typing your username in Preferences dismissing the keyboard on every letter (`updateOwnerName` now updates greeting text nodes in-place instead of rebuilding Settings).
- Fixed Android keyboard black-screen flicker when tapping textboxes by removing `visualViewport` height-thrashing and `100dvh` double-resizing, and pausing `backdrop-filter` / background SVG animations while typing (`body.kbd-open`).
- Optimized tab switching and Quick Access sidebar opening by pre-warming the sidebar first during idle, removing `border-radius` / `scale` re-rasterization transitions during drags, disabling bottom-nav blur while swiping, and deferring stale sidebar refreshes until after the slide animation completes.
- Fixed a recursion guard in `refreshBudgetGridSurface()`.

## v3.0.0-exp

### Added
- Experimental v3.0 UI overhaul with pill-shaped controls, friendly colorful cards (zero purple) plus a Simple Interface toggle in Preferences, and an interactive in-app Canvas HSV Color Wheel.
- Personalized time-of-day Dashboard greeting (`Good morning / afternoon / evening, [Name]`) editable in Setup Step 1 and Settings → Appearance & Preferences.
- Colored Net Worth hero card with inline Income/Expense pills tapping into Net Worth & Insights, featuring a multi-segment Circle Donut Meter with side percentage and peso breakdown.
- Circular Dashboard shortcuts featuring an animated liquid-wave Today's Budget circle, Budget Grid, Bills, Wallets, Pay Bills, a `...` More launcher, an Edit button to customize shortcuts, and a dismissible Upcoming Recurring Bill banner.
- Simplified Left to Spend card on Dashboard and a past-3-days Transactions feed with single green/red daily net totals and an All Transactions screen (with date picker, search, and type filters).
- Monthly-default Budgets tab combining Summary + Circle Meter into one card, placing Flex Buffer on its own card below, and separating a dedicated Bills section with a Pay Bills sheet supporting full/partial payments, edit, and undo-safe ledger reconciliation.
- Revamped Wallets tab (replacing the Budget Grid bottom tab; Budget Grid moved to Dashboard shortcuts & Quick Access) with a single-file overlapping physical card stack, realistic card & cash textures, PH bank/e-wallet SVG brand logos (GCash, Maya, BDO, BPI, UnionBank, SeaBank, GoTyme, Landbank, Metrobank, PayPal, SPayLater), scroll & tap highlight expansion, Physical vs. Custom style toggle, and Grouped view toggle.
- Cenisco-style under-stage Quick Access sidebar reveal animation with updated Net Worth, Left to Spend, Pay Bills, Wallets, and Budget Grid shortcuts.

### Fixed
- Fixed Android keyboard black-screen bug on the Transactions screen using `window.visualViewport`-tracked fixed overlays and removing permanent idle transforms on `.app-stage`.
- Positioned the Notes dropdown directly over the recent-notes strip with zero gap and removed the `+ Preset` button beside Save.
- Fixed empty bar graphs and budget meters so zero-value days and dates prior to `appInstalledDate` render genuinely empty instead of tall bars.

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
