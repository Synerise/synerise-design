# List (`@synerise/ds-list`)
> A generic **DS-native** list component (no antd), supporting nested/sectioned data sources, optional radio group wrapping, and styled sub-components for text items, item wrappers, and dividers. Class hooks: `ds-list` (root), `ds-list-header`, `ds-list-items` (the `<ul>`) and `ds-list-loading` (the loader). The legacy `ant-*` classes are still rendered next to these, but only as an interim bridge for consumers that have not migrated yet. They are deprecated and will be removed: never target them in new code.

## Package structure
```
src/
 List.tsx — the design switch (useDesign): LegacyList, or NucleonList under design="nucleon"; attaches the statics
 LegacyList.tsx — the legacy component, renders flat or nested (sectioned) DS-native list; exports isNestedArray
 List.styles.ts — styled-components for the root/header/items(ul)/loading
 List.types.ts — ListPropsType<T> type definition (hand-written, no antd)
 index.ts — public entry point
 modules.d.ts — CSS/Less module declarations
 NucleonList/ — the Nucleon adapter: NucleonList.tsx, NucleonListItem.tsx, NucleonItemWrapper.tsx,
 NucleonListDivider.tsx, .map.ts (MAPPING, resolveRowKey, isRowSelectKey), .styles.ts (the legacy class
 hooks, the column, the panel, the insets), __specs__/
 Elements/
 index.ts — re-exports TextItem, ItemWrapper, ListDivider
 Text/
 Text.tsx — the design switch for List.Item (re-exports TextProps)
 LegacyText.tsx — List.Item styled <li> with icon, actions, size, disabled, danger support
 Text.styles.ts — styled-components for Text; defines ListItemType union
 ItemWrapper/
 ItemWrapper.tsx — the design switch for List.ItemWrapper
 LegacyItemWrapper.tsx — generic padded wrapper div for arbitrary list row content
 ItemWrapper.styles.ts — styled-components for ItemWrapper
 Divider/
 Divider.tsx — the design switch for List.Divider
 LegacyDivider.tsx — thin wrapper around @synerise/ds-divider with horizontal padding
 Divider.styles.ts — styled-components for Divider
 __spec__/
 List.spec.tsx — Vitest tests
```
## Nucleon adapter

Under `DSProvider design="nucleon"` `List` and its statics render Nucleon parts. Nucleon's `List` takes rows as data
(`items`), while ds-list's rows are whatever `renderItem` returns, so the adapter composes List's parts (GroupLabel,
Item, Surface) in place of rendering it. The public API is unchanged and the `Legacy*.tsx` files are the legacy
components, unchanged. The full table is `MAPPING` in `NucleonList/NucleonList.map.ts`; the decisions are rows
`list-NN` of the batch-9 decision page.

- **Root**: Nucleon List's plain column (sans font, 14 px). `bordered` puts it in a `Surface kind="panel"`, inset 8 px.
- **Header**: a `GroupLabel inset="menu"` with its dotted rule, above the first group only.
- **Rows**: `renderItem`'s nodes in the `ul.ds-list-items`, keyed as before; `children` when there are none; no
  built-in empty state. `loading` shows ds-loader (Nucleon Spinner) in place of the rows. A nested `dataSource`
  renders one section per group with `List.Divider` between them; `radio` wraps it all in ds-radio's group.
- **`List.Item`**: a Nucleon `Item` rendered as the `<li>` (one 32 px row): `icon` in `ItemLeading`, the children in
  a truncated `ItemLabel`, `actions` in `ItemTrailing`. `size` has no effect. `danger` turns the label destructive,
  the icon stays muted. Without `onSelect` the row is static (no hover, no tab stop); with it the row is a tab stop
  and click, Space and Enter on the row itself call it. A `disabled` row has no tab stop, is `aria-disabled`
  and never calls `onSelect`.
- **`List.ItemWrapper`** and **`List.Divider`**: on Item's 4 / 8 px inset; the divider is ds-divider (Nucleon
  Separator), always solid: a `dashed` the caller sets (on `List` or `List.Divider`) warns once.
- **Kept DOM contract**: `ds-list`, `ds-list-header`, `ds-list-items`, `ds-list-loading` and their `ant-*` twins, the
  root's className, style and attributes (so `styled(List)` works), and the legacy styled parts' static classes
  (`ListRoot`, `ListHeader`, `ListItems`, `ListLoading`, Text's `Wrapper`, `IconWrapper`, `ContentWrapper`,
  `ActionWraper`, ItemWrapper's and Divider's `Wrapper`) without their CSS. The item's content is a `div` and its
  leading and trailing are `span`s, so `.ds-list-items > li > div` reaches the content only.

## Public exports

```ts
export { default } from './List'; // List functional component (default)
export type { ListPropsType } from './List.types';
export type { TextProps } from './Elements/Text/Text';
```

### Static sub-components on `List`
| Name | Component | Description |
|------|-----------|-------------|
| `List.Item` | `TextItem` | Styled `<li>` for text-based rows |
| `List.ItemWrapper` | `ItemWrapper` | Padded `<div>` wrapper for arbitrary row content (e.g. checkboxes, switches) |
| `List.Divider` | `ListDivider` | Horizontal rule between sections |

---

### `List<T>` (default export)

Hand-written props (`ListPropsType<T>`, no antd). Core props:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `dataSource` | `T[] \| T[][]` | — | Flat array OR nested array of arrays. A nested array renders multiple DS-native list sections separated by `ListDivider`. Only the first section renders the `header`. |
| `radio` | `boolean` | `undefined` | Wraps the entire rendered list in `Radio.Group` |
| `options` | `RadioGroupProps` | `undefined` | Props forwarded to the `Radio.Group` wrapper; only used when `radio` is `true` |
| `dashed` | `boolean` | `undefined` | Controls the dashed style of the auto-rendered `ListDivider` between sections. Note: `ListDivider` defaults `dashed` to `true` when not supplied |

Supported antd-`List`-parity props: `bordered`, `header`, `renderItem`, `loading` (DS `Loader`), `loadMore`, `rowKey`, `className`, `style`, `children`. `split`, `itemLayout` and `size` are `@deprecated` no-ops: they only set root modifier classes (`ant-list-split`, `-{itemLayout}`, `-sm`/`-lg`) that nothing read, and those classes are no longer rendered. **Dropped in the de-antd migration (0 real consumer usage):** `grid`, `pagination`, and `locale`/`emptyText` (the default "No data" empty state was removed — consumers render their own) — reintroduce natively if a need appears. `List.Item.Meta` is not implemented (unused).

---

### `List.Item` / `TextItem`

Exported type: `TextProps`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `disabled` | `boolean` | `undefined` | Reduces opacity to 0.4, sets `cursor: not-allowed`, removes tabIndex |
| `icon` | `JSX.Element` | `undefined` | Rendered in `IconWrapper` before content; adjusts `ContentWrapper` left padding |
| `danger` | `boolean` | `undefined` | Colors text and icon with `--ds-color-text-danger-default` / `--ds-color-icon-danger-default`; hover background becomes `--ds-color-background-danger-subtle` |
| `actions` | `ReactNode` | `undefined` | Rendered at the end of the row in a flex-1 container |
| `onSelect` | `(e?: MouseEvent \| KeyboardEvent) => void` | `undefined` | Called on click and on `Space` keyup |
| `size` | `'small' \| 'medium'` | `'small'` | `small`: padding `5px 12px 4px 7px`; `medium`: padding `12px` (left `12px` with icon, `16px` without) |
| `..htmlAttributes` | `HTMLLIElement attrs` | — | Spread onto the `<li>` element via `WithHTMLAttributes` |

---

### `List.Divider` / `ListDivider`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `dashed` | `boolean` | `true` | Passed to `@synerise/ds-divider`. The divider is always rendered with `marginTop={8}` and `marginBottom={8}`. |

---

### `List.ItemWrapper` / `ItemWrapper`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | `undefined` | Wrapped in a `div` with `padding: 8px 12px` |

---

## Usage patterns

```tsx
import List from '@synerise/ds-list';

// Flat single-section list
<List
 header="Folders"
 dataSource={[{ text: 'Item 1' }]}
 renderItem={(item) => (
 <List.Item size="medium" icon={<Icon component={<FileM />} />} onSelect={() => {}}>
 {item.text}
 </List.Item>
 )}
/>

// Nested (multi-section) list — sections are separated by a ListDivider
<List
 header="Sections"
 dataSource={[[{ text: 'A' }], [{ text: 'B' }]]}
 dashed={false}
 renderItem={(item) => <List.Item>{item.text}</List.Item>}
/>

// With radio group
<List
 dataSource={[[{ value: 'a', label: 'Option A' }]]}
 radio
 options={{ defaultValue: 'a' }}
 renderItem={(item) => (
 <List.ItemWrapper>
 <Radio value={item.value}>{item.label}</Radio>
 </List.ItemWrapper>
 )}
/>

// Standalone divider (e.g. between two separate List instances)
<List.Divider />
<List.Divider dashed={false} />
```

## Implementation notes

- `List` is a design switch with the statics attached through `Object.assign`; `LegacyList` is the legacy function component. Items are keyed by `rowKey` (or the item index) — no `uuid`.
- **Nested detection:** `isNestedArray` (a named export of `./LegacyList`, re-exported by `./List`) checks `Array.isArray(array[0])`. An array of arrays renders as multiple DS-native list sections separated by `ListDivider`; only the first section renders the `header`.
- **`renderItem` contract preserved:** it receives the flattened per-item value + index and may return any node (typically `List.Item`). When no `renderItem` is given, `children` render instead. There is no built-in empty state — when there are no items and no children, nothing is rendered (consumers supply their own).
- **`footer` is omitted** from `ListPropsType` — it cannot be passed to `List`.
- `List.Item` spreads all extra props onto the underlying `<li>` via `WithHTMLAttributes<HTMLLIElement, ..>`. Items sit directly under the `ds-list-items` `<ul>`, so `.ds-list-items > li` selects them.
- The `ListDivider` wrapping `div` has `padding: 0 20px` to inset the rule; the `ItemWrapper` `div` has `padding: 8px 12px`.
- Tests use **Vitest** (`pnpm --filter @synerise/ds-list test`).

## Key dependencies

| Package | Role |
|---------|------|
| `@synerise/ds-radio` | `Radio.Group` wrapping when `radio` is `true`; `RadioGroupProps` type |
| `@synerise/ds-divider` | Underlying divider in `ListDivider` |
| `@synerise/ds-loader` | Loading indicator for the `loading` prop |
| `@synerise/ds-utils` | `WithHTMLAttributes` utility type |
| `@synerise/nucleon` | `GroupLabel`, `Item`, `Surface` for the Nucleon adapter |
