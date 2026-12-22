# Description (`@synerise/ds-description`)

> Displays labelled key-value pairs in one of several layout modes (table, inline, corner, numbered-list).

## Package structure

```
src/
  Description.tsx         — design switch: LegacyDescription, or NucleonDescription under design="nucleon"
  LegacyDescription.tsx   — the legacy root container
  Description.types.ts    — DescriptionProps, DescriptionType, DescriptionRatio
  Description.styles.tsx  — styled wrapper; applies layout CSS per type/ratio
  index.ts                — public exports
  Row/
    DescriptionRow.tsx      — design switch: LegacyDescriptionRow, or NucleonDescriptionRow
    LegacyDescriptionRow.tsx — the legacy label+value row
    DescriptionRow.types.ts — DescriptionRowProps, RowTexts
    DescriptionRow.styles.ts — all row-level styled-components
    Copy.tsx                — standalone copyable icon (deprecated)
    Copy.types.ts           — CopyProps
    Star.tsx                — internal active/inactive star indicator
    Star.types.ts           — StarProps (internal)
  NucleonDescription/     — the Nucleon adapter (see "Nucleon adapter" below)
    NucleonDescription.tsx  — a Description as one PropertyList, or a wrapper whose rows draw their own
    NucleonDescriptionRow.tsx — row props → a PropertyList row; a row on its own as a one-row list
    NucleonDescriptionContext.ts — the list layout and copy labels a row drawing its own list takes
    NucleonDescription.map.ts — MAPPING, toListLayout, toLabels
  __specs__/
    Description.spec.tsx    — Vitest + React Testing Library tests
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Description` and `DescriptionRow` render Nucleon's `PropertyList` (not Nucleon's
`Description`, which is a hint line). `DescriptionCopyable` stays legacy in both designs (deprecated). The legacy files
are unchanged; the styles files stay, so deep `dist/Row/DescriptionRow.styles` imports still resolve. The value span
carries the static classes of `ValueWrapper` and `RowValue` (no styles), so selectors built on those still find the
value; `RowWrapper` has no element under the `<dl>` (its rows are a subgrid), so selectors built on it match nothing.

- **Rows**: when every child is a `DescriptionRow` (Fragments and arrays flattened, empty children dropped), the
  adapter reads their props into one `PropertyList` (`<dl>`). Otherwise (a row inside an app component, a bare
  `FormattedMessage`) the root is a `div` and each `DescriptionRow` draws a one-row `PropertyList` with the list's
  layout from `NucleonDescriptionContext`; other children render as given. Rows whose copy `texts` differ take that
  path too, since one list has one set of labels. A `DescriptionRow` on its own is a table row.
- **Layout**: `type` → `variant` (table, inline, corner → between, numbered-list → inline). `ratio` (table only):
  50-50 and 25-75 as they are, 40-60 as `grid-template-columns: minmax(0, 2fr) minmax(0, 3fr)` on the list (the
  rows are a subgrid). Size `md`, or `sm` when the list has one child (legacy's `single-row`).
- **Row props**: `label`, `value`, `prefixEl`, `suffixEl`, `copyValue` map 1:1; an empty value shows Nucleon's "–".
  `labelIcon` → `icon` through `toNucleonGlyph`; another node stays before the label. `starType` → `isStarred`.
  The copy labels come from `texts`, else `DS.DESCRIPTION.COPY-VALUE` / `COPIED`.
- **Kept DOM hooks** (no `checkDesignContract`: Description takes no `className`, `style` or ref, so the spec checks
  these): the root carries `ds-description` (+ `single-row`); the label, value, prefix and suffix content sit in
  spans with `ds-description-label` / `-value` / `-prefix` / `-suffix`, the value span also with the `ValueWrapper` and
  `RowValue` static classes. Labels and values wrap instead of truncating,
  and the legacy link colouring and suffix button spacing are gone: Nucleon's look.
- `MAPPING` in `NucleonDescription.map.ts` lists every prop; the decisions are on the batch-6 decision page.

## Public exports

### `Description` (default export)

Root container. Wraps one or more `DescriptionRow` children and controls layout.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'table' \| 'inline' \| 'corner' \| 'numbered-list'` | `'table'` | Layout mode |
| `ratio` | `'50-50' \| '40-60' \| '25-75'` | `'50-50'` | Column width split — only effective when `type='table'` |
| `children` | `JSX.Element \| JSX.Element[]` | — | One or more `DescriptionRow` elements |

> When a single child is passed, vertical padding on inner cells is removed (`singleRow` flag).

### `DescriptionRow`

Renders one label+value row. Used as direct children of `Description`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `React.ReactNode` | — | **Required.** Primary content |
| `label` | `string \| React.ReactNode` | `undefined` | Left-side label; truncated with ellipsis when too long |
| `labelIcon` | `React.ReactNode` | `undefined` | Icon rendered before the label text |
| `prefixEl` | `string \| React.ReactNode` | `undefined` | Element before the value |
| `suffixEl` | `string \| React.ReactNode` | `undefined` | Element after the value |
| `copyValue` | `string` | `undefined` | Renders a copy-to-clipboard icon; the string is what gets copied |
| `starType` | `'active' \| 'inactive'` | `undefined` | Renders a star icon before the value (`active` = yellow, `inactive` = grey) |
| `texts` | `RowTexts` | `undefined` | Override tooltip strings for the copy icon (see below) |

`RowTexts` shape:
```ts
{ copyTooltip?: string; copiedTooltip?: string; }
```
When `texts` is omitted, copy-icon tooltips fall back to `react-intl` message IDs `DS.DESCRIPTION.COPY-VALUE` and `DS.DESCRIPTION.COPIED`.

### `DescriptionCopyable` ⚠️ deprecated

Stand-alone copy-icon component. Exported for legacy use only — **will be removed in a future version**. New code should use `copyValue` on `DescriptionRow` instead.

| Prop | Type | Description |
|------|------|-------------|
| `copyValue` | `string` | String to copy to clipboard |
| `texts` | `RowTexts` | Tooltip text overrides |
| + HTML div attrs | — | Spreads onto the wrapper `<div>` |

## Usage patterns

```tsx
import Description, { DescriptionRow } from '@synerise/ds-description';

// Table layout (default)
<Description type="table" ratio="25-75">
  <DescriptionRow label="Name" value="John Kowalski" />
  <DescriptionRow label="Email" value="j.kowalski@example.com" copyValue="j.kowalski@example.com" />
</Description>

// Inline layout with star and prefix
<Description type="inline">
  <DescriptionRow
    label="Rating"
    value="5 stars"
    starType="active"
    prefixEl={<Avatar>JK</Avatar>}
    suffixEl={<Button>Edit</Button>}
  />
</Description>
```

## Styling

- Container styles in `Description.styles.tsx`; row styles in `Row/DescriptionRow.styles.ts`.
- Uses `var(--ds-*)` tokens (e.g. `--ds-description-line-label-text`, `--ds-description-line-content-text`, `--ds-color-text-brand-default`; the starred icon uses `--ds-color-icon-warning-default`) — no hardcoded hex values.
- Copy icon and `Copyable` wrapper are hidden (`visibility: hidden; opacity: 0`) and revealed via CSS `:hover` on `RowWrapper` — no JS toggle needed.
- `numbered-list` is a valid `DescriptionType` value but has **no dedicated CSS branch** in `Description.styles.tsx`; it falls through to `inlineStyles`.

## Key dependencies

- `@synerise/ds-copy-icon` — copy-to-clipboard icon used inside `DescriptionRow` via `StyledCopyIcon`
- `@synerise/ds-icon` — `Icon`, `CopyClipboardM`, `StarFillM`, `StarM`
- `@synerise/ds-tooltip` — tooltip wrapper on `DescriptionCopyable`
- `copy-to-clipboard` — clipboard write in `DescriptionCopyable`
- `react-intl` — default copy-icon tooltip strings (peer dependency)
- `classnames` — adds `single-row` CSS class on single-child containers

## Implementation notes

- `Star` is an **internal component** — not exported from `index.ts`. Do not import it directly.
- `ratio` is silently ignored for `inline` and `corner` types; the styled-component only applies `getColumnsWidth` in the `table` branch.
- `value` is **required** on `DescriptionRow`; `label` is optional.
- String `value` and string `label` automatically receive a `title` attribute for native browser tooltip on truncation.
- Links (`a`, `[href]`) inside a row inherit the row text colour and get a blue hover state via the `RowWrapper` CSS — no extra props needed.
- `DescriptionCopyable` (Copy) uses `event.stopPropagation()` on mouse enter/leave to prevent bubbling conflicts.
