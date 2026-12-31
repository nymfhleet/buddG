# Changelog

## v3.1.3-exp

### Added
- **Wallets Tab Card Settings Icon:** Added a compact sliders icon button next to **Audit** on the Wallets header opening a dedicated **Card Settings** sheet to switch **Card Style** (`Physical` | `Custom`), toggle **Group Wallets by Type**, and toggle **Card Surface Texture** on the spot.
- **Optimized Lightweight Card Texture:** Restored tactile diagonal card lines and banknote micro-weave textures via cached inline SVG tiles painted once onto the GPU layer (zero per-frame gradient rasterization; toggleable in Card Settings).
- **Updated Wallet Tap Interactions:** Single-tapping an already-highlighted wallet card now **un-highlights** and collapses it back into the stack; **double-tapping** any wallet card opens the **New Transaction** screen pre-selected with that card (not transaction history).
- **Dynamic Budget Meter & Flex Buffer Gradients:** Styled Budgets' **Integrated Meter** (Cyan-Teal → Accent/Emerald) and **Flex Buffer** (inverse Accent/Emerald → Cyan-Teal) with the same borderless, zero-glow complementary dynamic as Dashboard's Net Worth & Left to Spend across both Dark and Light themes (with Simple Interface neutral fallback).
- **Default Shown Budget Setting:** Added **Default Shown Budget** (`Daily`, `Weekly`, `This Cycle`, `Monthly`) under Settings → Preferences, applied automatically on startup and live on change (also updated Default Opening Tab labels to match current tab names).

### Fixed
- **Eliminated Grouped & Ungrouped Wallet Flickering:** Replaced `display: none` toggling inside `.wstack-card` with pure GPU `opacity` crossfades, synced `.wstack-list` height transitions with `.wstack-slot` `translate3d`, and guarded grouped-mode scrolling to only fire when a tapped card would actually clip off-screen.
- **Optimized Tab-Sliding Performance for Low-End Devices:** Updated `setTab()` to start the GPU slide (`0.22s`) immediately and defer dirty pane re-renders until after the slide completes, switched live swipe dragging from CSS `calc()` to cached pixel transforms without mid-drag `innerHTML` rebuilds, isolated off-screen panes with `contain: layout style paint`, and temporarily paused bottom-nav `backdrop-filter` blur & SVG wave animations during active slides/swipes.

## v3.1.2-exp (Chunks 2 & 3 — Complete)

### Added
- **Daily Category Per-Day Budget Option:** Added a gliding **`Per Day` | `Whole Cycle`** switcher inside both **Add / Edit Category** (`openCategoryEditorModal`) and the **Category Cycle Sheet** (`openCategoryCycleSheet`) with live cycle-total math (`₱X / day × N active days = ₱Y cycle budget`), automatic unit conversion when toggling, and remembered per-category preference (`dailyInputPref`).
- **Budget Grid Multi-Day Edit Restored:** Added an explicit **`Select`** toggle button in the **Budget Grid** header (alongside tile long-press), fixed `renderGridSelectBar()` and `exitGridSelectMode()` to check `activeSettingsSubView === 'budget_grid'`, elevated `#grid-select-bar` (`z-index: 72`) above `#settings-sub`, wired Android hardware Back to exit selection mode before closing the grid, fixed `seeMoreInGrid()` routing, and ensured `jumpToBudgetScope()` / `jumpToBudgetDate()` close the grid overlay cleanly.
- **Borrowed Money — Already Spent Mode:** Added a gliding 3-way **`To Wallet` | `Standalone` | `Already Spent`** selector in **Record Borrowed Money**. Choosing **Already Spent** records debt (`directExpense: true, unspent: 0`) without adding to any wallet balance or `borrowedAvailable`, while still updating Total Owed, Net Worth, and Left to Spend.

### Fixed
- Guarded **Edit Liability**, **Delete Liability**, **Restore Liability**, **Transaction Rows/Details**, and `reverseTxEffect()` for Already-Spent liabilities so deleting or reversing never deducts from wallets or `borrowedAvailable`.

## v3.1.1-exp (Chunk 1)

### Added
- **Inverse-Net-Worth Left to Spend Gradient:** Styled `.hero-wallet-card` as the exact inverse of **Net Worth** (ocean-blue → accent/emerald on dark themes; soft sky-blue → mint-emerald on light themes), with zero border, zero glow, and tuned contrast on all inner badges, bars, and text (preserving native popover colors and Simple Interface fallback).
- **Dedicated Tappable `+ Transact` Button on Wallet Cards:** Upgraded `+ Transact` to a clearly tappable pill button (`.wstack-tap-btn`, themed for colored cards, Wise lime, and light custom cards) and restricted transaction launch strictly to that button (tapping the card body pulses the button instead).

### Fixed
- **Fixed Goals / Borrowed / Incoming Swipe Edit, Delete & Take Buttons:** Exported `window.closeOpenSwipeActionCard` (plus `window.renderSettingsSubViewContent` and `window.dismissToast`) so all inline swipe actions run without throwing `ReferenceError`.
- **Eliminated Blue Edge Peek on Returned Swipe Cards:** Hid and offset `.swcard-actions` whenever a card is not actively dragging or open (`visibility: hidden; opacity: 0; transform: translate3d(2px,0,0)`).
- **Upgraded Primary Action Buttons Visibility:** Converted **Collect**, **Receive**, **+ Add** (including General Savings), and **Repay** chips to solid high-contrast filled pill buttons.
- **Fixed Light-Theme Hero Scoping:** Scoped dark-theme hero gradients strictly to `:not([data-theme="light"])` so Light Theme **Net Worth** and **Left to Spend** properly mirror each other.

## v3.1.0-exp

### Added
- **Universal Gliding Segmented Pills:** Added a pure-GPU sliding pill indicator (`.seg-thumb`) across all multi-selection pill bars in the app (Goals/Borrowed/Incoming, Expense/Income/Transfer, Budget Grid Daily/Weekly/Cycle/Monthly, Savings Goal/General Savings, Borrowed Existing/New, Budget Transfer Pull/Send, and Preset Type), preserving previous tab index across re-renders so the pill smoothly glides without forced reflows.
- **Goals / Borrowed / Incoming Directional Slide:** Switching between **Goals**, **Borrowed**, and **Incoming** now slides content smoothly from the left or right matching the tab direction.
- **Harmonious Left to Spend Redesign:** Replaced the unbalanced donut layout with a compact **Segmented Allocation Bar + Wrapping Breakdown Chips** composition featuring a `LEFT TO SPEND` header, `% free` pill + Filter icon button, inline `of ₱...` baseline context, and a sharp squared bar matching the Weekly graph above it.
- **Brighter Borderless Dark-Theme Hero Cards (Zero Glow):** Lifted the dark-theme gradients on **Net Worth**, **Total Savings (Goals)**, **Incoming & Lent**, **Total Owed (Borrowed)**, and the Wallets **Savings / Borrowed** cards with zero border and zero glow shadow.

### Fixed
- **60fps Pure-GPU Wallet Stack (Fixed Lag, Freezes & Card Tearing/Flicker):** Converted `.wstack-slot` vertical stacking from layout-thrashing CSS `height` + `margin-top` transitions to absolute positioning with GPU-only `transform: translate3d(0, Ypx, 0)`, removed `contain: layout paint` and expensive diagonal stripe gradients, and simplified card shadows to eliminate Android WebView tile tearing and disappearing lower cards during transitions.

## v3.0.9-exp

### Fixed
- **Zero-Overlap Wallets Header & Deterministic Stack Centering:** Removed the `position: sticky` bandage from `.wtab-head` so `"Wallets"` never covers or clips wallet cards. Replaced mid-transition `getBoundingClientRect()` scroll reads with exact index-based layout math: upper cards gently open top spacing while keeping `scrollTop = 0`, lower cards that fit on screen (like cards 3–5) collapse the top gap to `8px` and stay at `scrollTop = 0` so both `"Wallets"` and the top cards remain 100% visible, and only deep cards in long stacks (6+ wallets) scroll smoothly to center.
- **Dimensional Gray Gradient & Full Text Contrast (Left to Spend + Budgets Meter):** Upgraded `.hero-wallet-card` and `.integrated-card` to clearly visible diagonal gray gradients (lighter silver-charcoal `#626875 → #3d424d → #242730` on dark themes; deeper slate-graphite `#4f5563 → #2e323c → #181a21` on light themes). Overrode `--text-primary`, `--text-secondary`, `--text-muted`, `--border`, `--track`, `--danger`, and `--accent-text` directly on both cards (while isolating `.anchor-popover` with native popup ink tokens) and removed hardcoded inline color styles so every label, percentage, empty state, and negative amount is clearly readable across all themes.

## v3.0.8-exp

### Fixed
- **Connected Pull-Out Card Extension (Goals, Savings, Incoming & Borrowed):** Rebuilt `.swcard-wrap` using a unified horizontal flex track (`.swcard-track`) holding the card face and action extension side-by-side so hidden buttons stay 100% clipped with zero colored edge bleed when closed and pull smoothly out flush with the card edge (zero gap) when swiped left.
- **Sticky Wallets Header & Collapsing Top Gap:** Made `.wtab-head` (`Wallets` + total + `Audit`) sticky at the top of the Wallets pane (adjusting smoothly with the auto-hiding topbar) so the title stays visible when highlighting lower cards, and replaced the static top margin with a dynamic top spacer that opens only when centering upper cards and smoothly collapses back to `6px` on scroll or when highlighting lower cards.
- **Left to Spend Digits Alignment & Inverted Gray Gradient:** Changed `.lts-circle-layout` to `align-items: flex-start` (with `.lts-ring-col` self-centered) so the Left to Spend amount sits immediately below the title like Net Worth, and inverted the theme gray gradient on both **Left to Spend** and Budgets' **Integrated Meter** (darker slate gray with crisp white text on light themes; lighter elevated charcoal-silver gray on dark themes).

## v3.0.7-exp

### Added
- **Theme-Adaptive Gray Gradient Cards:** Updated both Dashboard's **Left to Spend** card and Budgets' **Integrated Meter** card to share a smooth theme-adaptive gray gradient (charcoal gray on dark themes, crisp silver-white on light themes), with **Left to Spend** digits positioned tighter under the title.
- **Goals, Borrowed & Incoming Swipe-Left Action Trays:** Removed repetitive bottom pill button bars across Goals, General Savings, Incoming/Lent, and Borrowed cards. Swiping any card left now reveals a hidden extension tray (**Take / Edit** on savings, **Edit / Delete** on Incoming & Borrowed), paired with clean, compact inline **Add / Receive / Repay** chips and streamlined metadata.
- **Wallets Top Space & Tactile Rubber Swipe Cues:** Added top breathing space above the ungrouped wallet stack so top wallets also center comfortably when tapped, plus a minimal circular progress cue that fills solid and triggers haptics once the swipe threshold is reached (executing Edit / History only upon release with rubbery spring snap-back).

### Fixed
- **Unlocked Wallet Card Sliding & Fixed Lower-Card Flicker:** Removed an inherited `transform: none !important;` rule that prevented wallet cards from visually sliding during horizontal swipes, removed `isolation: isolate` that caused lower stacked cards to flicker during expand transitions, and kept swipe tracks unmounted (`display: none`) until actively swiping.
- **Fixed See-Through Filter Popover:** Raised `.hero-wallet-card > .lts-top-bar` z-index above the `.hero-wallet-card > *` rule and forced a solid opaque surface on `.anchor-popover`.
- **Fixed Dashboard Shortcuts Editor:** Removed the hardcoded 3-shortcut `.slice(0, 3)` cap across migration, editor, save, and Dashboard rendering, switched to reliable full-row toggle buttons, enforced a **minimum of 3** shortcuts, and allowed adding more shortcuts cleanly in a wrapping 4-column grid.
- **Eliminated Expense / Transactions Keyboard Flicker:** Isolated `#app-stage` (`visibility: hidden`) while `#tx-fullscreen` is open and suppressed `body.kbd-open` style toggles inside the transaction editor so Android WebView no longer repaints underlying tabs, SVG waves, or bottom-nav blur when the soft keyboard opens.

## v3.0.6-exp

### Added
- **Wallets Tab Center-Screen Highlight & 3 Distinct Card Gestures:** Tapping an unhighlighted card keeps the `3/4` peek physics and smoothly scrolls to center it vertically in the usable viewport between the topbar and bottom dock (with a post-transition settle pass). Tapping an already-highlighted card opens **New Transaction** pre-selected with that card; swiping **right** opens that card's filtered **Transactions** screen (with card hero banner & quick actions); swiping **left** opens **Edit Wallet**. Uses native touch (`touchmove` `{ passive: false }`) + desktop mouse drag with spring snap-back (`cubic-bezier(0.34, 1.4, 0.64, 1)`), directional emerald/amber reveal tracks aligned to the exposed card band, `touchcancel` safety, and full isolation from tab/sidebar swiping.
- **26 Bank & E-Wallet Designs + Custom SVG Logos:** Added **Security Bank**, **RCBC**, **Chinabank**, **EastWest**, **PNB**, **PSBank**, **CIMB Bank**, **Tonik**, **OwnBank**, **Wise** (lime with dark ink), **GrabPay**, and **Coins.ph** with auto-detection and visual card picker support (zero purple).
- **Separate Savings & Borrowed Cards Section:** Placed dedicated full-width **Savings & Goals** (progress meter) and **Borrowed Money** (total owed + unspent pill) gradient cards in a separated section below the wallet stack.
- **Pure Black / Pure White Left to Spend Card:** Moved `Left to Spend` to the top-left corner at `17px` bold, switched Filter to a compact `32px` top-right icon-only pill, and styled the card in pure matte black (`#08080a`) on dark themes and pure white (`#ffffff`) on light themes with locked ink contrast across all 6 themes.
- **Budgets & Goals Full Design Philosophy Rollout:** Rebuilt **Goals**, **Incoming**, and **Borrowed** hero cards using the borderless gradient + translucent pill badge anatomy from Dashboard's Net Worth card; applied the pure black/white treatment to Budgets' **Integrated Meter + Summary** card; styled category, bill, goal, pending, and transaction cards as borderless elevated surfaces with squared summary graph bars and full **Simple Interface** neutral fallbacks.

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
