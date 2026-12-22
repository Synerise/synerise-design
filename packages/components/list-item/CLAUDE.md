# ListItem (`@synerise/ds-list-item`)
> A polymorphic list row component that renders one of five visual variants (default text, danger, select, divider, header) and supports prefixes, suffixes, submenus, copy-to-clipboard, hover tooltips, and keyboard navigation via `@floating-ui/react`.

## Package structure
```
src/
 ListItem.tsx — main component; type-switch dispatcher
 ListItem.types.ts — all public types, itemTypes/itemSizes consts
 ListItem.const.ts — LIST_ITEM_SIZE_MAPPING (default=32px, large=50px, auto=32px floor)
 ListItem.styles.ts — (empty placeholder)
 components/
 Danger/Danger.tsx — design switch: LegacyDanger (DangerItem styled variant), or a Nucleon row with a destructive label
 Divider/Divider.tsx — design switch: LegacyDivider (ds-divider with side margin + dashed), or Nucleon Separator
 Header/Header.tsx — design switch: LegacyHeader (section header row with optional tooltip icon), or Nucleon GroupLabel
 Select/Select.tsx — design switch: LegacySelect (select-style row), or a Nucleon row whose suffix shows on hover
 Text/Text.tsx — default variant; all interactive logic lives here
 Text/ItemLabel.tsx — design switch for the row Text renders: LegacyItemLabel (<div role="menuitem"> with prefix/suffix/check slots) or NucleonItemLabel
 Text/DynamicLabel.tsx — swaps normal label for copiedLabel via CSS transition
 Text/utils.ts — renderAddon, removeHandlerProps, getCopyConfig
 Text/ItemLabel.const.ts — INDENT_WIDTH = 20 (px per indentLevel)
 HoverTooltip/HoverTooltip.tsx — wraps item in @synerise/ds-popover on hover and keyboard focus
 HoverTooltip/HoverTooltip.const.ts — offset 8px, open 100ms / close 400ms delays; focus opens after 100ms
 GroupItem/GroupItem.tsx — renders a title + array of ListItems or children
 SubMenu/SubMenu.tsx — collapsible inline sub-list, indented by level
 ListContext/ListContext.tsx — React context + useListContext hook
 ListContext/ListContextProvider.tsx — provider wrapping FloatingDelayGroup
 ListWrapper/ListWrapper.tsx — styled container that installs ListContextProvider
 NucleonListItem/ — the Nucleon adapter: NucleonItemLabel, NucleonHeader, NucleonDivider, NucleonListItem.map.ts (MAPPING), __specs__/
 hooks/
 useTemporaryLabel.ts — shows copiedLabel for a configurable duration
 modules.d.ts — declares *.less module
```

## Public exports

### Default export: `ListItem`

`forwardRef<HTMLDivElement, ListItemProps>` — dispatches to sub-component based on `type`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'default' \| 'danger' \| 'divider' \| 'select' \| 'header'` | `'default'` | Visual/behavioural variant |
| `text` | `ReactNode` | — | Label alternative to `children` (`text` wins if both provided) |
| `children` | `ReactNode` | — | Label content |
| `size` | `'default' \| 'large' \| 'auto'` | `'default'` | Row height: 32px, 50px, or content height with a 32px floor |
| `checked` | `boolean` | — | Shows green check icon in suffix slot; adds `ds-list-item-selected` class |
| `selected` | `boolean` | — | Additional selected state (typed but not rendered by built-in variants) |
| `disabled` | `boolean` | — | Prevents click/key events; sets `tabIndex=-1` |
| `noHover` | `boolean` | — | Disables hover background |
| `featured` | `boolean` | — | Blue label + blue prefix/suffix icon tint |
| `ordered` | `boolean` | — | Renders ordinal counter before content |
| `parent` | `boolean` | — | Shows `AngleRightS` arrow in content area |
| `selectableParent` | `boolean` | — | Only affects items with a `subMenu`. When `true`, clicking the row fires `onClick` (e.g. to select it) and expand/collapse moves to the suffix arrow (`role="button"`, keyboard-accessible). When omitted, the whole row toggles the sub-menu and `onClick` is not called. |
| `prefixel` | `ReactNode \| AddonRenderer` | — | Left slot; `AddonRenderer = (hovered: boolean) => ReactNode` |
| `prefixVisibilityTrigger` | `'hover' \| 'default'` | — | When `'hover'`, prefix only visible while item is hovered |
| `suffixel` | `ReactNode \| AddonRenderer` | — | Right slot |
| `suffixVisibilityTrigger` | `'hover' \| 'default'` | — | When `'hover'`, suffix only visible while item is hovered |
| `description` | `ReactNode` | — | Second line; only rendered at `size="large"` (one ellipsized line) or `size="auto"` (wraps) |
| `highlight` | `string` | — | Substring to highlight in string children |
| `copyable` | `boolean \| Copyable` | — | Enables copy-to-clipboard on mousedown/Enter |
| `copyValue` | `string` | — | **Deprecated** — use `copyable: { copyValue }` |
| `copyHint` | `ReactNode` | — | **Deprecated** — no longer rendered |
| `copyTooltip` | `ReactNode` | — | **Deprecated** — no longer rendered |
| `timeToHideTooltip` | `number` | — | **Deprecated** — no longer rendered |
| `tooltipProps` | `TooltipProps` | — | **Deprecated** — no longer rendered |
| `subMenu` | `ListItemProps[]` | — | Inline collapsible sub-list; toggled on row click/Enter by default, or via the suffix arrow when `selectableParent` is set |
| `defaultSubMenuOpen` | `boolean` | `false` | Initial open state of `subMenu` (uncontrolled, read once on mount). Ignored when `subMenuOpen` is provided |
| `subMenuOpen` | `boolean` | — | Controlled open state of `subMenu`; when set, the component stops managing it internally — pair with `onSubMenuToggle` |
| `onSubMenuToggle` | `(open: boolean) => void` | — | Fires with the next open state on every `subMenu` toggle (row click in default mode, or the suffix arrow when `selectableParent`) |
| `indentLevel` | `number` | — | Left indent = `indentLevel * 20px` |
| `renderHoverTooltip` | `() => JSX.Element` | — | Popover rendered on hover and on keyboard focus of the row via `HoverTooltip` (`trigger={['hover', 'focus']}`); wraps item in a `PropagationStopper` |
| `popoverProps` | `{ placement?, getPopupContainer?, offsetConfig?, flipConfig?, shiftConfig?, initialOpen? }` | — | Passed to `HoverTooltip`'s `Popover`; only used when `renderHoverTooltip` is set |
| `onClick` | `ListItemEventHandler<MouseEvent \| KeyboardEvent>` | — | Receives `{ key, item, domEvent }` |
| `onItemHover` | `ListItemEventHandler<MouseEvent>` | — | Fires on `mouseOver` |
| `key` | `Key` | — | React key |
| `itemKey` | `Key` | — | Stable key used in `ItemData`; falls back to a stable UUID |
| `level` | `number` | — | Passed to `Divider` only |
| `higher` | `boolean` | — | Passed to `Divider` only |
| `direction` | `'ltr' \| 'rtl'` | — | Typed; not visually implemented in default variant |

### `Copyable` type
```ts
type Copyable = {
 copyValue: string;
 copiedLabel?: ReactNode; // label shown after copy (replaces content temporarily)
 timeToReset?: number; // ms to show copiedLabel (default 1000)
 delayClickEvent?: number | false; // ms to delay onClick after copy (default 700); false to disable
};
```

### `ListWrapper`
Container `<div>` that installs `ListContextProvider` (shared `onClick`, `FloatingDelayGroup`). Accepts all `ListContextProps` + HTML div attributes + `children`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onClick` | `ListItemEventHandler` | — | Shared click handler for all descendant ListItems |
| `children` | `ReactNode` | — | ListItem nodes |

### `HoverTooltip` (named export)
Public re-export. Usually consumed indirectly through `renderHoverTooltip`; can be used standalone to wrap any content.

### `GroupItem` (named export)
Groups a title + items array.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `ReactNode` | **required** | Section label |
| `items` | `ListItemProps[]` | — | Rendered as `<ListItem>` array |
| `children` | `ReactNode` | — | Alternative/additional items |

### `ListContextProvider` (named export)
Provides `ListContext` + `FloatingDelayGroup`. Use when building custom list containers.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onClick` | `ListItemEventHandler` | — | Shared click handler |
| `popoverDelay` | `DelayConfig` | `{ open: 100, close: 400 }` | HoverTooltip delay for all items |
| `children` | `ReactNode` | — | |

### `useListContext` (named export)
`() => ListContextProps | undefined` — reads `ListContext`; returns `undefined` outside a provider.

### Const/type exports
- `itemTypes` — `{ DEFAULT, DANGER, DIVIDER, SELECT, HEADER }`
- `itemSizes` — `{ DEFAULT, LARGE, AUTO }`
- `LIST_ITEM_SIZE_MAPPING` — `Record<ItemSize, number>`
- `type ListItemProps`, `type BasicItemProps`, `type ItemSize`, `type ItemType`, `type ItemData`, `type StyledListItem`, `type ListItemEventHandler`, `type ListWrapperProps`
- `type AddonRenderer` (`prefixel`/`suffixel` render function), `type Copyable`, `type ListItemDividerProps` (`{ level?, higher? }`)

## Usage patterns

```tsx
import ListItem, { ListWrapper, ListContextProvider, useListContext } from '@synerise/ds-list-item';

// Basic
<ListItem>Label</ListItem>

// With shared click handler (preferred for lists)
<ListWrapper onClick={(itemData) => console.log(itemData)}>
 <ListItem itemKey="a">Option A</ListItem>
 <ListItem itemKey="b" type="danger">Delete</ListItem>
 <ListItem type="divider" />
 <ListItem type="header">Section</ListItem>
</ListWrapper>

// Copy-to-clipboard
<ListItem copyable={{ copyValue: 'value', copiedLabel: 'Copied!', timeToReset: 1500 }}>
 Copy me
</ListItem>

// Hover tooltip (renders a Popover card on hover)
<ListItem renderHoverTooltip={() => <div>Details</div>} popoverProps={{ placement: 'right' }}>
 Hover me
</ListItem>

// Sub-menu (inline, collapsible)
<ListItem subMenu={[{ children: 'Sub A', itemKey: 'sub-a' }]}>Parent</ListItem>

// Prefix/suffix with hover visibility
<ListItem
 prefixel={<Icon component={<StarM />} />}
 prefixVisibilityTrigger="hover"
 suffixel={(hovered) => hovered ? <Button>Delete</Button> : null}
>
 Row
</ListItem>

// Large size with description
<ListItem size="large" description="Secondary text">
 Primary label
</ListItem>

// Auto size: the row grows with its content and the description wraps
<ListItem size="auto" description="A description long enough to need more than one line">
 Primary label
</ListItem>
```

## Styling / Key dependencies / Implementation notes

- **`ds-list-item-inner`** is the class hook on the inner row (`S.Inner`), which paints the hover, focused and selected backgrounds. ds-select targets it to give its keyboard-highlighted option the `--ds-list-item-role-normal-bg-hover` background.

- **`react-intl` (peer)** — `ListWrapper` calls `useIntl()`, so an `IntlProvider` must be present.
- **`@floating-ui/react` `useListItem`** — `Text` registers each item with floating-ui's list context via `useListItem()`. The merged ref (`useMergeRefs`) handles both the forwarded ref and the floating-ui ref. This is required for keyboard navigation in dropdowns.
- **`useDropdown` integration** — if an item is rendered inside `@synerise/ds-core`'s `DropdownProvider`, clicking an item calls `setIsOpen(false)` when `hideOnItemClick === true`.
- **`description` renders at `size="large"` and `size="auto"`** — setting `description` on a default-size item silently does nothing. At `large` it is one ellipsized line; at `auto` it wraps. The allow-list is `rendersDescription` in `components/Text/ItemLabel.const.ts`, deliberately not `size !== 'default'`, so a future size has to opt in explicitly.
- **`size="auto"` CSS contract** — every auto-only declaration lives in the single `autoSizeStyles` block in `Text.styles.tsx`, gated on `props.size === itemSizes.AUTO`, so `default`/`large` emit byte-identical CSS. It flips `Content` to `white-space: normal` + `overflow-wrap: break-word`, drops `PrefixWrapper`'s -7px vertical bleed, and gives prefix/suffix/arrow `align-self: flex-start` so addons sit beside the first line rather than the middle of a wrapped block. `min-height` needs no rule of its own — `baseStyles` reads `LIST_ITEM_SIZE_MAPPING`, whose `auto` entry *is* the 32px floor. **The 6px vertical padding is load-bearing:** `2 * pad + 18.07px line <= 32` gives `pad <= 6.96`, so 8px would make a single-line auto row 34px and break its pixel-identity with a default row.
- **`size="auto"` in a virtualized list** — `LIST_ITEM_SIZE_MAPPING.auto` is a *floor*, not the row's height, so a `VariableSizeList` sized from the map alone would overlap auto rows. `ds-dropdown`, `ds-item-picker`, `ds-context-selector` and `ds-select` all measure their rows via `useMeasuredRowHeights` / `useMeasuredRow` from `@synerise/ds-utils`, using the map only as the starting estimate. A hand-rolled virtualized list must do the same — put react-window's offset on a wrapper with `height: auto; min-height: <the offset height>`, or its inline height pins tall rows back.
- **`size="auto"` + `renderHoverTooltip`** — `S.Wrapper` gets `height: 100%` in a tooltip, so an auto row overflows a *fixed-height* parent rather than growing it. Give it a parent that can grow.
- **`size="auto"` + `copyable`** — `DynamicLabel` swaps only the label, not the description, so a wrapped title briefly collapses to the one-line "Copied!" and the row shrinks and regrows.
- **`checked` in `Text` type** — renders a `CheckS` icon in the suffix slot. In `select` type, the styled component handles its own checked appearance independently via `S.SelectItem`.
- **`copyable` boolean legacy** — when `copyable` is a plain `boolean`, it requires `copyValue` (deprecated string prop) to be set separately. Use the object form `copyable: { copyValue: '..' }` instead.
- **`useTemporaryLabel` missing cleanup** — the `useEffect` in `useTemporaryLabel` runs on every render (no dependency array), creating a new `setTimeout` on each render. This is a bug: it resets the timer unnecessarily when other state changes.
- **`GroupItem` uses `items?.map(ListItem)`** — passes `ListItemProps` objects directly as React elements via `.map(Component)`. This relies on all `ListItemProps` being valid props AND each item object having a `key` property (which is typed as optional). Missing `key` will produce React warnings.
- **`indentLevel`** — each sub-menu level adds 20px indent (`INDENT_WIDTH`). The `SubMenu` component automatically increments `indentLevel` by 1.
- **`selectableParent`** — by default a `subMenu` parent owns its whole row for expand/collapse and swallows `onClick`. Setting `selectableParent` flips this: `Text.tsx` routes the row click/Enter to `onClick` (the `if (subMenu && !selectableParent)` guard), and `ItemLabel` renders the suffix arrow as a focusable `S.SubMenuToggle` (`role="button"`, Enter/Space) whose handler calls `stopPropagation()` so toggling never selects.
- **Sub-menu open state** — uncontrolled by default (internal `useState`, starts closed). Seed the initial state with `defaultSubMenuOpen`, or fully control it with `subMenuOpen` + `onSubMenuToggle` (mirrors `Dropdown`'s `open`/`onOpenChange`). When `subMenuOpen` is provided, `Text.tsx` derives the open state from the prop and `onSubMenuToggle` fires the next state on each toggle without mutating internal state. Omitting all three preserves the legacy behaviour.
- **Sub-menu nesting** — `subMenu` is fully recursive (each `SubMenu` renders items via `ItemComponent`, so a nested item with its own `subMenu` nests again); there is **no hard depth limit** and no height cap either. Indent grows 20px per level without bound.
- **Sub-menu expand/collapse animation** — items stay mounted at all times (`SubMenu.tsx` renders `dataSource` unconditionally), so the transition is pure CSS. `SubMenuContainer` is a grid whose single track goes `0fr → 1fr` (`SubMenu.styles.ts`), which animates to the sub-menu's *own* height — CSS cannot transition `height: 0 → auto`. Two invariants keep it working: `overflow: hidden` on the **container** (clips the collapsing track so nothing peeks at `0fr`), and `min-height: 0` on `SubMenuList`, the **grid item** (without it the item's automatic minimum size holds the track open at content height and the sub-menu never fully collapses). `SubMenuList` must stay the container's only child and carry no padding/border of its own. This replaced a `max-height: 999px` cap that clipped any level past ~31 default-size rows, and — since a nested container counts toward its ancestor's height — clipped much shallower trees than that. Mirrors the same pattern in `@synerise/ds-sidebar`'s `Collapse.styles.ts`.
- **`popoverDelay` is not forwarded** through `ListWrapper` — `ListWrapper` only forwards `onClick`; callers needing custom delay must use `ListContextProvider` directly.
- **Uses Vitest**, like every package in the repo.

## Nucleon adapter

Under `design="nucleon"` (`useDesign()` from `@synerise/ds-core`) a row renders Nucleon's `Item`
(`@synerise/nucleon/Item`). Only the presentational parts switch: `ListItem.tsx` and `Text.tsx` (the
`onClick` payload, `ListContext`, the dropdown close, `copyable`, `subMenu`, `renderHoverTooltip`,
`highlight`, the floating-ui list ref) are shared by both designs. `NucleonListItem.map.ts` (`MAPPING`)
lists where every prop lands:

- The row is `Item` with `ItemLeading` (prefix), `ItemContent` (`ItemLabel`, `ItemDescription`) and
  `ItemTrailing` (check, sub-menu chevron or toggle, suffix; and the `parent` chevron).
- `selected` → `isActive`; `noHover` → `isStatic`; `disabled` → `isDisabled`, `tabIndex` -1.
- `checked` → a check glyph in the trailing slot, class `ds-list-item-selected`. The row stays
  `role="menuitem"`, so no `aria-selected`.
- `size` → Nucleon's single height. `description` renders where it did: `large` and `auto` only.
  `auto` no longer wraps.
- `type="danger"` → the same row, its label in Nucleon's destructive tone.
- `type="select"` → the same row, `suffixVisibilityTrigger` defaulting to `"hover"`.
- `type="header"` and the `GroupItem` title → `GroupLabel inset="menu"`; `type="divider"` →
  `Separator` with Nucleon's menu spacing (`level` / `higher` dropped).
- Hover-revealed addons stay mounted, at opacity 0 and without pointer events, until hover or focus.
- `indentLevel` → `padding-inline-start`, one `--nucleon-space-5` per level.
- `highlight` keeps its match spans; Nucleon has no match look yet.
- `ordered` and `featured` are dropped with a `[nucleon-compat]` warning.
- The `selectableParent` toggle is a Nucleon ghost icon button with the same test id, label and
  `aria-expanded`; Enter and Space on it never select the row.

The legacy DOM hooks stay on the Nucleon parts. None of them carries CSS:

- The root keeps `role="menuitem"`, `data-testid="ds-list-item"` (a consumer test id wins),
  `tabIndex`, the classes `ds-list-item` and `ds-list-item-inner`, and the static classes of
  `Wrapper` and `Inner`.
- `ItemLeading` gets `list-item-prefix` and `PrefixWrapper`'s class.
- `ItemContent` gets `ds-list-item-content` and `Content`'s class.
- The suffix `ItemTrailing` gets `list-item-suffix` and `SuffixWrapper`'s class; the `parent`
  chevron gets `ArrowRight`'s class.
- The header `GroupLabel` gets `MenuHeader`'s class.

`ListWrapper`, `HoverableSuffix`, `SubMenu` and `HoverTooltip` (ds-popover, legacy engine in both
designs) are unchanged around the Nucleon rows. A `styled(ListItem)` wrapper's CSS still reaches the
row root.
