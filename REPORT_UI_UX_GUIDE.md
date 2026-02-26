# Report UI/UX & Design Rules (AlignX)

This document defines **shared UI/UX rules** for all AlignX reports to ensure a consistent, professional experience across PCF controls/pages.

The goal is to feel **on-brand**, **clean**, and **data-first** (avoid “rainbow UI” that competes with the data colors).

---

## Design principles

- **Data-first**: UI chrome (header, controls, pills) should be subtle. Data-driven colors (legend/tile status colors) must remain the primary color signal.
- **Consistency beats novelty**: reuse the same spacing, typography, and component patterns across reports.
- **Readable at a glance**: clear hierarchy, generous whitespace, predictable layout.
- **Accessible by default**: keyboard navigation, visible focus, sufficient contrast.

---

## Layout rules (shared report structure)

All reports should follow the same vertical structure (even if some rows are optional):

1. **Title row**: report title + total count (or summary).
2. **Legend / context row** (optional): legend on left; context pills/filters on right (e.g., “Clustered by…”, “View by…”, “As of…”).
3. **Content area**: grid/list/columns/cards (report-specific).
4. **Actions bar**: controls (Group By, View By, Filter, Export) aligned consistently (usually top-right).

### Export rule (critical)

- Keep the **exportable content** separate from actions:
  - Export includes: **title + legend + content**
  - Export excludes: **buttons/menus**
- Implementation pattern (report-agnostic):
  - Use a wrapper like `.report-exportable` to wrap export content.
  - Use a separate actions container like `.report-actions-only` outside the exportable wrapper.
  - In Landscape report this is implemented as `.landscape-exportable` and `.landscape-header-actions-only`.

---

## How to apply this guide to a new report

### 1) Pick a prefix and stick to it

- Choose a short prefix per report to avoid CSS collisions.
  - Examples: `landscape-`, `roadmap-`, `portfolio-`, `cost-`
- Rule: **do not** mix prefixes in one report.

### 2) Add the AlignX theme tokens once

- Define the `--ax-*` tokens on the report root container (e.g. `.landscape-root`, `.roadmap-root`).
- All shared UI chrome must reference tokens rather than hard-coded colors.

### 3) Use the standard structure even if some parts are hidden

- Always keep a consistent DOM layout:
  - title row
  - context/legend row (can be conditionally hidden)
  - content area
  - actions area (outside exportable)

### 4) Reuse the shared component behaviors

- Buttons: same default/hover/active/disabled rules.
- Dropdowns: same sizing, hover, selected rules.
- Empty/loading/error states: same voice/tone rules.

---

## Spacing system

Use an 8px-based spacing scale:

- **XS**: 4px
- **S**: 8px
- **M**: 12px / 16px
- **L**: 20px / 24px
- **XL**: 28px / 32px

### Standard paddings/margins

- Page/report padding: **20–24px**
- Space between title row and legend row: **24px**
- Legend row padding: **28px vertical** (keeps header/legend from feeling congested)
- Content grid padding: **32px top**, **24px sides**
- Grid gap: **20px**

---

## Typography

- Font family: `Segoe UI`, system fallbacks.
- Title: **24px / 600**
- Section headings (group titles): **16px / 600**
- Body: **13–14px**
- Pills/badges: **12px / 500–600**

Rules:
- Don’t use more than **2 font weights** per screen (usually 400 and 600).
- Prefer **sentence case** for labels (e.g., “View by”, “Clustered by”).

---

## Brand theme tokens (do not hardcode random hex values)

Use the CSS variables (defined on the report root container, e.g. `.landscape-root`) as the canonical tokens:

```css
--ax-accent: #8c5ffd;         /* Lavender Indigo */
--ax-accent-strong: #633dea;  /* Bluish Purple */
--ax-accent-soft: #f1ecff;    /* soft lavender tint */
--ax-bg: #f7f7f7;             /* White Smoke */
--ax-surface: #ffffff;
--ax-text: #010110;           /* Rich Black */
--ax-muted: #605e5c;
--ax-border: #e1e8ed;
```

### Color usage rules

- **Accent** is used for *state* (selected/active/focus), not as decoration.
- Backgrounds should use `--ax-bg` / `--ax-surface`.
- Text should use `--ax-text` and `--ax-muted`.
- Borders use `--ax-border` (or existing neutral borders where needed).

### Don’t overwhelm with colors

- Do **not** recolor data tiles/legend options to match the brand.
- Do **not** use accent color for large backgrounds.
- Prefer the **soft accent tint** for hover/selected states.

---

## Components and interaction rules

### Action buttons (Group By / View By / Filter / Export)

- Default: white surface, neutral border.
- Hover: **soft accent background + accent border**.
- Active/pressed: slightly darker neutral (keep it subtle).
- Disabled: lower opacity, `cursor: not-allowed`.
- Hit target: minimum **36px** height (current padding is OK).

### Dropdown menus

- Menu width: 180–200px minimum.
- Hover item: soft accent tint.
- Selected item: soft tint + `--ax-accent-strong` text.
- Close on outside click.

### Pills (“Clustered by…”, “View by…”)

- Use soft accent background.
- Keep text readable, avoid heavy borders.

### Badges (counts)

- Use accent border and accent-strong text.
- Keep background white (avoid solid accent fill).

---

## States & empty/error messaging

### Loading

- Show a single, centered loading message/spinner area.
- Avoid layout jumps where possible.

### Empty state (no data / no relationships / no results)

- Message should be short and actionable.
- Prefer short, entity-specific copy.
  - Example for relationship-based reports: “Applications are not linked to **{relationship display name}**.”
  - Example for date-based reports: “No records found for the selected date range.”
- The empty state container should be **full width** within the content area.

### Filtered empty state

- Message: “No applications match the current filter. Try changing or clearing the filter.”

### Error state

- Error message in a clearly styled container.
- Avoid leaking internal logical names/IDs to end users.

---

## Responsiveness rules

- Grid: `repeat(auto-fill, minmax(320px, 1fr))` is the default **when using a card grid**.
- Lists/tables should also follow spacing and typography rules (don’t shrink text below 12px).
- Columns/cards should wrap cleanly without horizontal scroll.
- The action bar must remain usable at typical model-driven app widths.

---

## Accessibility rules (minimum bar)

- Keyboard:
  - All actions reachable via Tab.
  - Dropdowns closable via outside click; also support Escape where feasible (recommended).
- Focus:
  - Always provide a visible focus indicator.
  - Use `--ax-accent` for focus borders.
- Contrast:
  - Ensure text on tinted backgrounds remains readable.

---

## CSS conventions

- Prefix all report styles with a report-specific prefix (e.g. `landscape-`) to avoid collisions.
- Prefer **tokens** (`--ax-*`) over hard-coded colors.
- Keep component styles centralized in the report CSS file.
- Avoid `!important` except for print/export overrides.

---

## PR / change checklist (for any report UI change)

- [ ] Uses theme tokens (`--ax-*`) where applicable
- [ ] Doesn’t recolor data-driven tiles/legend
- [ ] Keeps actions outside exportable container
- [ ] Empty/loading/error states are consistent
- [ ] Hover/active/focus states are defined and accessible
- [ ] Looks correct at narrow widths (wraps cleanly)

