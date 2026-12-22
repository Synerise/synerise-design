# EditableItemsList (`@synerise/ds-editable-items-list`)

> Generic list component where each row is caller-rendered, with a hover-revealed delete icon and an "Add" button at the bottom.

## Package structure

```
src/
  EditableItemsList.tsx        — design switch: LegacyEditableItemsList, or NucleonEditableItemsList under design="nucleon"
  LegacyEditableItemsList.tsx  — the legacy generic component
  EditableItemsList.types.ts   — EditableItemsListProps<T>
  EditableItemsList.style.ts   — RowWrapper + CrudWrapper styled-components
  index.ts                     — public exports
  NucleonEditableItemsList/    — the Nucleon adapter (see "Nucleon adapter" below)
    NucleonEditableItemsList.tsx — the props on Nucleon's FieldList
    NucleonEditableItemsList.map.ts — MAPPING, readAddButtonProps
  __specs__/
    EditableItemsList.spec.tsx — Vitest tests
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `EditableItemsList` renders Nucleon's `FieldList`, `variant="plain"` (bare rows
with Add under them, for forms) and `isJoined` off. The legacy files are unchanged; the style file stays, so a deep
`dist/EditableItemsList.style` import still resolves, but `RowWrapper` / `CrudWrapper` are not rendered under nucleon
and selectors built on them match nothing.

- **Rows**: `items` → `rows`; each row's `renderRowElement(index, item)` sits in one
  `div.ds-editable-items-list-item[data-testid="item-<id>"]`, so FieldList treats it as one full-width field and the
  call site's own row layout stays. The root is FieldList's `role="group"` div, with `ds-editable-items-list`
  (legacy rendered a Fragment).
- **Remove**: `onDelete` → `onRemove` (no ✕ without it); `minRowLength` (default 1) → `minRows`: the ✕ is shown on
  every row and disabled at the minimum, where legacy hid it on hover and dropped it at the minimum.
  `deleteTooltip` is the ✕'s name and tooltip, else `DS.EDITABLE-ITEMS-LIST.REMOVE-ROW` ("Remove row {number}").
  The `remove-button-<id>` test id is gone.
- **Add**: `onAdd` is still called with the click event (kept by a click capture on the root, since FieldList calls
  it with none). `addButtonLabel` is the text, else `DS.EDITABLE-ITEMS-LIST.ADD` ("Add"); `maxRowLength` → `maxRows`.
  `addButtonProps`: `style.visibility: 'hidden'` or `display: 'none'` → no Add; `disabled` → Add disabled; `type:
  'ghost-primary'`, `mode` and `style.transition` were legacy's own. Anything else, and `addButtonIcon`, warns once
  (`[nucleon-compat]`) and Nucleon's button stays.
- No `checkDesignContract`: the component takes no `className`, `style` or ref; the spec checks the hooks above.
- `MAPPING` in `NucleonEditableItemsList.map.ts` lists every prop; the decisions are on the batch-6 decision page.

## Public exports

### `EditableItemsList` (default export)

Generic component: `EditableItemsList<T extends { id: string }>`. Not a `forwardRef`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `renderRowElement` | `(index: number, data: T) => ReactElement \| null` | — | **Required.** Renders content for each row |
| `items` | `T[]` | `[]` | Items to display. Each must have a unique `id: string` |
| `addButtonLabel` | `string \| ReactNode` | — | **Required.** Label for the Add button |
| `addButtonIcon` | `ReactNode` | `undefined` | Custom icon for the Add button. Defaults to `<Add3M />`, coloured by the ghost-primary button |
| `addButtonProps` | `Partial<ButtonProps>` | `undefined` | Overrides for the Add button. Merged on top of `{ type: 'ghost-primary', mode, style: { transition: 'none' } }`, where `mode` is `'icon-label'` when `addButtonLabel` is set and `'single-icon'` otherwise |
| `onAdd` | `MouseEventHandler<HTMLElement>` | — | **Required.** Called when Add button is clicked |
| `minRowLength` | `number` | `1` | Delete button is hidden while `items.length <= minRowLength` |
| `maxRowLength` | `number` | `undefined` | Add button is disabled once `items.length >= maxRowLength` |
| `deleteTooltip` | `string` | `undefined` | Tooltip on the delete icon |
| `onDelete` | `(id: string, index: number) => void` | — | **Required.** Called with item `id` and `index` when delete is clicked |

### `EditableItemsListProps` (type export)

The props interface above, parameterised as `EditableItemsListProps<T extends { id: string }>`.

## Usage patterns

```tsx
import EditableItemsList from '@synerise/ds-editable-items-list';

type Rule = { id: string; value: string };

<EditableItemsList<Rule>
  items={rules}
  renderRowElement={(index, item) => (
    <input value={item.value} onChange={e => updateRule(index, e.target.value)} />
  )}
  addButtonLabel="Add rule"
  onAdd={() => addRule()}
  onDelete={(id, index) => removeRule(index)}
  minRowLength={1}
  maxRowLength={10}
  deleteTooltip="Remove rule"
/>
```

## Styling

Styles in `EditableItemsList.style.ts`. No design-system tokens — layout only:
- `RowWrapper`: flex row with `padding-bottom: 16px`; child delete button hidden by default, revealed on `:hover`
- `CrudWrapper`: `visibility: hidden` by default, `visibility: visible` on parent hover

## Key dependencies

- `@synerise/ds-cruds` — provides the delete icon button (`onRemove` + `removeTooltip`). Only the remove action is used; edit/other Cruds operations are not wired.
- `@synerise/ds-button` — Add button, defaulting to `type="ghost-primary"`

## Implementation notes

- **Delete visibility:** The delete (`CrudWrapper`) is rendered in the DOM at all times but hidden via `visibility: hidden`. It only becomes visible on hover — and only when `items.length > minRowLength`. At or below the minimum, the `CrudWrapper` is not rendered at all.
- **Add button defaults:** A `DEFAULT_ADD_BUTTON_PROPS` constant sets `type: 'ghost-primary'` and `style: { transition: 'none' }`. `mode` is derived from `addButtonLabel` — `'icon-label'` (8px/4px/12px icon spacing) with a label, `'single-icon'` (32px square) without — and `addButtonProps.mode` overrides it. `addButtonProps.style` is shallow-merged (not replaced), so individual style keys override but others persist.
- **Generic constraint:** `T` must extend `{ id: string }`. Item identity for `key` and for `onDelete` is taken from `item.id`.
- **Row key:** Rows are keyed by `item.id` — duplicate IDs will cause React reconciliation issues.
- **No state:** Fully controlled — `items` array managed by the caller; this component has no internal list state.
