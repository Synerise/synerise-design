# CardSelect (`@synerise/ds-card-select`)

> A selectable card component with a tick/checkbox indicator, optional icon, tag ribbon, and info tooltip; `CardSelectGroup` lays multiple cards in a CSS grid.

## Package structure

```
src/
  CardSelect.tsx          — the design switch (useDesign): LegacyCardSelect, or NucleonCardSelect under design="nucleon"
  LegacyCardSelect.tsx    — the legacy component (wrapped in styled-components withTheme)
  NucleonCardSelect/      — the Nucleon adapter: NucleonCardSelect.tsx, NucleonCardSelectGroup.tsx,
                            .map.ts (MAPPING, size/align maps), .styles.ts (legacy class hooks, the wrappers, the grid), __specs__/
  CardSelect.types.ts     — CardSelectProps, CardSelectAlignType, CardSelectSizeType
  CardSelect.styles.ts    — all styled-components; uses styled-is for conditional styles
  CardSelectGroup/
    CardSelectGroup.tsx        — the design switch: LegacyCardSelectGroup, or NucleonCardSelectGroup
    LegacyCardSelectGroup.tsx  — grid wrapper; renders from items array or children
    CardSelectGroup.types.ts   — CardSelectGroupProps
    CardSelectGroup.styles.ts  — CSS grid; deprecated CardGroup alias
  constants.ts            — default icon/tick sizes per size variant
  index.ts                — public exports
```

## Nucleon adapter

Under `DSProvider design="nucleon"` `CardSelect` renders Nucleon's `CardSelect` (`@synerise/nucleon/CardSelect`, a
label around a checkbox) inside the two legacy divs, and `CardSelectGroup` lays the cards in a plain grid. The public
API is unchanged; `LegacyCardSelect.tsx` and `LegacyCardSelectGroup.tsx` are the legacy components, unchanged. The full
table is `MAPPING` in `NucleonCardSelect/NucleonCardSelect.map.ts`; the decisions are rows `card-select-NN` of the
batch-10 decision page.

- **State**: `value` → `isChecked`; a pick calls `onClick()` when given, otherwise `onChange(!value)`. The card is a
  checkbox named by its title, in the tab order unless disabled.
- **Content**: `title`, `description` (medium cards only, as before), `icon` as the illustration glyph (a ds-icon
  glyph or `<Icon component>`; any other icon renders the legacy card in a `LegacyDesignScope`).
- **Props**: `size` small/medium → `sm`/`md`; `elementsPosition` left/center/right → `align` start/center/end;
  `tickVisible` → `hasIndicator`; `customTickVisibleComponent` (with `customTickVisible`) → `aside`; `disabled` →
  `isDisabled`; `error` → `isInvalid`; `infoTooltipProps` → `info` (its title, behind an info button named
  `DS.CARD-SELECT.INFO`); `tagProps` → `tag` (a small ds-tag inside the card, in ds-tooltip with `tagTooltipProps`).
- **Dropped with a one-time warning**: `iconSize`, `tickSize`, `raised`, and tooltip props other than the title in
  `infoTooltipProps`.
- **Group**: independent cards in `columns` equal columns (`null` = one row), Nucleon's gaps (24 px, 16 px in small),
  no padding. It is not Nucleon's `CardSelectGroup`, which owns one selection.
- **Kept DOM contract**: `div.ds-card-select-wrapper` > `div.ds-card-select` with `className` and the `value`
  attribute, carrying `CardWrapper`'s and `Container`'s static classes; Nucleon's parts take the static classes of
  `Aside`/`TickIcon` (plus `ds-card-select-tick`), `IconWrapper`, `Main`, `Title` and `Description` without their
  CSS, and the group root `CardSelectGroupWrapper`'s, so selectors on the deep-imported styles still reach them.
  `stretchToFit` makes both divs and the card fill the height. The title and description are spans.

## Public exports

### `CardSelect` (default export)

Wrapped in `withTheme` — do **not** pass `theme` manually (it is `@deprecated`).

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `boolean` | `false` | Whether the card is selected. Controls blue outline + tick state. |
| `onChange` | `(value: boolean) => void` | `undefined` | Fires with toggled boolean on click, **unless** `onClick` is also set. |
| `onClick` | `() => void` | `undefined` | When set, `onChange` is suppressed — use this for custom toggle logic. |
| `size` | `'small' \| 'medium'` | `'medium'` | Card padding, font sizes, icon/tick sizes, gap in group. |
| `title` | `ReactNode` | `undefined` | Card title text. |
| `description` | `ReactNode` | `undefined` | Subtitle text. **Not rendered when `size='small'`**. |
| `icon` | `ReactNode` | `undefined` | Icon element rendered above the title. |
| `iconSize` | `number` | `96` (medium) / `48` (small) | Overrides the default icon size in px. |
| `tickSize` | `number` | `30` (medium) / `24` (small) | Overrides the default tick/check icon size in px. |
| `tickVisible` | `boolean` | `true` | Shows the tick / radio-circle indicator in the top corner. |
| `customTickVisible` | `boolean` | `undefined` | Shows `customTickVisibleComponent` in the opposite corner from the tick. |
| `customTickVisibleComponent` | `ReactNode` | `undefined` | Rendered when `customTickVisible=true`. |
| `elementsPosition` | `'left' \| 'center' \| 'right'` | `'center'` | Aligns title, description, icon, and tick horizontally. |
| `raised` | `boolean` | `undefined` | Uses `@box-shadow-base` / `@box-shadow-active` instead of the 1px border outline. |
| `stretchToFit` | `boolean` | `undefined` | Sets `height: 100%` — use inside a grid to equalise card heights. |
| `disabled` | `boolean` | `undefined` | 40% opacity + `pointer-events: none`. `cursor: not-allowed` on the outer wrapper. |
| `error` | `boolean` | `undefined` | Shows a 2px red-500 outline. |
| `tagProps` | `Omit<TagProps, 'shape'\|'removable'\|'asPill'\|'onRemove'\|'image'\|'texts'>` | `undefined` | Renders a `TagShape.DEFAULT_SQUARE` pill ribbon above the card. |
| `tagTooltipProps` | `TooltipProps` | `undefined` | Wraps the tag ribbon in a `<Tooltip>`. |
| `infoTooltipProps` | `TooltipProps` | `undefined` | Renders an `InfoFillS` icon with tooltip in the top-corner `Aside`. |
| `className` | `string` | `undefined` | Additional class on the inner container (also always gets `ds-card-select`). |
| `key` | `Key` | `undefined` | Standard React key (used by `CardSelectGroup` when rendering `items`). |
| `theme` | `{ [k: string]: string }` | — | **@deprecated** — injected by `withTheme`, do not pass manually. |

### `CardSelectGroup`

CSS grid container for multiple `CardSelect` items.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `(CardSelectProps & { key: Key })[]` | `undefined` | Preferred way to supply cards. Renders `<CardSelect>` elements internally. |
| `children` | `ReactNode` | `undefined` | **@deprecated** — pass `CardSelect` elements as children instead of `items`. |
| `columns` | `number \| null` | `2` | Number of grid columns. Pass `null` to put all items in a single row. |
| `size` | `'small' \| 'medium'` | `undefined` | Passed to each `CardSelect` and controls grid gap (16px for small, 24px for medium/large). |
| `width` | `'small' \| 'large'` | `'large'` | **@deprecated** — use `size` instead. Controls gap only. |
| `className` | `string` | `undefined` | Class on the grid wrapper. |

### Type exports

`CardSelectProps`, `CardSelectGroupProps`

## Usage patterns

```tsx
import CardSelect, { CardSelectGroup } from '@synerise/ds-card-select';

// Uncontrolled toggle
const [selected, setSelected] = useState(false);
<CardSelect
  title="Option A"
  description="Some details"
  value={selected}
  onChange={setSelected}
  tickVisible
/>

// Group from items array (preferred)
<CardSelectGroup
  columns={3}
  size="medium"
  items={[
    { key: '1', title: 'Type A', value: selected === 'A', onChange: () => setSelected('A') },
    { key: '2', title: 'Type B', value: selected === 'B', onChange: () => setSelected('B') },
  ]}
/>

// Tag ribbon + info tooltip
<CardSelect
  title="Premium"
  tagProps={{ name: 'NEW', color: '#54cb0b', textColor: '#fff' }}
  infoTooltipProps={{ title: 'This is the premium tier' }}
  value={false}
  onChange={setValue}
/>
```

## Styling

Styles are in `CardSelect.styles.ts` using `styled-is` for `is(prop)` / `isNot(prop)` conditional CSS blocks. Colours come from `var(--ds-*)` tokens, mostly the `--ds-card-select-*` module tokens — no hardcoded hex values except in comments. The `styled-is` library is an additional dependency not used elsewhere in the DS.

## Implementation notes

- **`onClick` suppresses `onChange`**: the click handler does `onClick ? onClick() : onChange && onChange(!value)`. If you need both, call `onChange` yourself inside `onClick`.
- **`isPressed` state**: a brief `isPressed=true` is set on click and cleared by `useOnClickOutside`. This controls the pressed box-shadow state but is visual-only.
- **`description` is silently dropped** when `size='small'` — the JSX is `{description && size !== 'small' && …}`.
- **Tag ribbon offset**: the `TagRibbonAnchor` padding is calculated from constants (`TAG_LEFT_OFFSET*`) to align the ribbon with or without a tick. Position (`left`/`right`) is mirrored based on `elementsPosition`.
- **`CardSelectGroup` columns fallback**: when `columns` is `null`, the grid uses `itemsCount` columns (i.e. all items in one row). When both `items` and `children` are provided, `items` takes precedence.
- **`width` prop is deprecated**: it maps to the same styled `size` prop on the wrapper and only affects gap, not card size. Use `size` for both.
- **`withTheme` wrapper**: `LegacyCardSelect` is exported as `withTheme(CardSelect)` so the component receives `theme` as a prop, but nothing reads it any more (no `useTheme()` call). The `theme` prop type is marked `@deprecated`.
