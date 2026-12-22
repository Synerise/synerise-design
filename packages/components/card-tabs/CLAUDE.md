# CardTabs (`@synerise/ds-card-tabs`)

> Horizontally scrolling row of fixed-size tab cards with colour coding, drag-to-reorder, inline rename, and an "add tab" button — each card rendered as a generic `CardTab<IdType>`.

## Package structure

```
src/
  CardTabs.tsx              — main component (forwardRef, generic): useDesign() switch, LegacyCardTabs or NucleonCardTabs
  LegacyCardTabs.tsx        — the legacy row (cloneElement / Sortable), unchanged
  CardTabs.types.ts         — CardTabsProps, CardTabsPropsBase, CardTabsItem (deprecated)
  CardTabs.styles.ts        — CardTabsContainer, CardTabsAddButton
  NucleonCardTabs/          — the Nucleon adapter: NucleonCardTabs.tsx (the row, legacy fallback), NucleonCardTabsRow.tsx
                              (CardTab props → Nucleon CardTabs, DOM hooks), NucleonCardTab.tsx (a loose card),
                              .map.ts (MAPPING, toCardTabItem, mixedActions, toLabels…), .styles.ts (class hooks), __specs__/
  CardTab/
    CardTab.tsx             — design switch: LegacyCardTab or NucleonCardTab
    LegacyCardTab.tsx       — individual tab card (generic IdType), unchanged
    CardTab.types.ts        — CardTabProps, prefixType enum, PrefixProps union, CardTabTexts
    CardTab.styles.ts       — all styled components for the card
    CardTabActions/         — inline CRUD icon buttons (edit/duplicate/remove/preview)
    CardTabDropdown/        — 3-dot dropdown menu for the same actions
    CardTabPrefix/          — left-side prefix (tag, dot, icon, or drag handle)
  utils.ts                  — getColor, customColorOr, orderedBaseOr/orderedHoverOr helpers
  index.ts                  — public exports
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `CardTabs` renders Nucleon's `CardTabs` (`@synerise/nucleon/CardTabs`, styles
imported by the module). `LegacyCardTabs.tsx` and `CardTab/LegacyCardTab.tsx` are the legacy components, unchanged.

- **Children → items**: the adapter reads the `CardTab` children's props. `id` → `value` (`String(id)`; an index
  suffix when two cards share an id) and every callback gets the original id back; `name` → `label`.
- **Root**: Nucleon's root (`data-slot=card-tabs`) carries `ds-card-tabs`, the legacy `CardTabsContainer` class (no
  CSS), `data-testid="card-tabs-container"` (overridable), `className`, `style` and the HTML attributes. `CardTabs` is
  a generic `forwardRef`: the ref reaches the root under nucleon only (the legacy row exposes none).
- **Hooks on the cards**: Nucleon takes no props for a card's own elements, so the adapter sets them on the DOM after
  each render and again when Nucleon redraws a card (a `MutationObserver` on the root): `card-tab-container`, the
  `CardTabContainer` class and `data-id` on each card, `card-tab-name` and the `CardTabName` class on its name,
  `ds-card-tabs-contextmenu` on its ⋯ and `card-tabs-add-button` on the add slot. `card-tab-suffix` and the other
  legacy test ids have no element left.
- **prefix**: `TAG` → `tag`; `ICON` → `icon` (a ds-icon or bare glyph, via `toNucleonGlyph`); `DOT` → `dot` in the
  chart series of the card's slot (`orderIndex`, else its index, modulo Nucleon's five); `HANDLE` → nothing extra
  (the handle shows whenever reordering is on). A non-glyph `prefixIcon` or a custom `colorDot` is dropped with a
  `[nucleon-compat]` warning.
- **Colour**: the active card takes Nucleon's edge; an explicit `color` warns.
- **active / onSelectTab**: the first active card is the controlled `value` (none → `null`); a pick (click, or an
  arrow key: the selection follows the focus) calls that card's `onSelectTab(id)`. The active card is not picked again.
- **Actions**: `onChangeName` / `onDuplicateTab` / `onPreviewTab` / `onRemoveTab` → `onRename` / `onDuplicate` /
  `onPreview` / `onRemove`, entries of the ⋯ menu on every enabled card (inline icons included;
  `actionsAsDropdown` has nothing left to choose). Rename by the menu, a double click or F2; `onChangeName` fires
  once, with the committed name (not for an empty or unchanged one). Duplicate turns off at `maxTabsCount`.
- **Actions that differ between cards**: when an action is on some enabled cards and not on others, the row renders
  the legacy `CardTabs` inside `LegacyDesignScope` (a `[nucleon-compat]` warning); the caller's icon nodes keep the
  outer design. Nucleon's menu is the same on every card.
- **texts** → `labels`: from the first card that has `texts`, the menu item text first, then the tooltip; a non-text
  node keeps the default (warning). The defaults are `DS.CARD-TAB.*` strings (`RENAME`, `DUPLICATE`, `REMOVE`,
  `PREVIEW`, `ADD`, `ACTIONS`, `INVALID`).
- **onAddTab / addTabLabel / maxTabsCount** → `onAdd` / `addLabel` (none → a square named by the ADD string) /
  `maxCount`.
- **onChangeOrder** (more than one card) → `onReorder`: drag by the handle, or ← → on a focused handle; called with
  the cards' props in the new order (`orderIndex` by former position, `draggable: true`), as legacy. `draggable`
  alone shows no handle.
- **disabled** → `isDisabled`, never on the active card (as legacy); **invalid / invalidName** → `isInvalid`.
- `greyBackground`, `suffixIcon` and `renderSuffix` are dropped with a warning.
- **A `CardTab` outside `CardTabs`** renders a one-card Nucleon `CardTabs` with the same mapping and hooks.
- Layout: one row of 32 px cards that shrink and truncate; no wrapping.

## Public exports

### `CardTabs` (default)

Container component. Generic: `CardTabs<IdType extends string | number>`, a `forwardRef` (the ref reaches the root under `design="nucleon"` only). Accepts all `HTMLDivElement` attributes in addition to its own props.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `Array<ReactElement<CardTabProps<IdType>>>` | `[]` | Array of `CardTab` elements. |
| `onChangeOrder` | `(newOrder: CardTabProps<IdType>[]) => void` | `undefined` | Enables drag-to-reorder when provided (and >1 child). Called with the new props array. |
| `onAddTab` | `() => void` | `undefined` | When provided, renders a `Creator` button after the tabs. |
| `addTabLabel` | `string` | `undefined` | Label text shown inside the add-tab Creator button (hidden at narrow widths via CSS). |
| `maxTabsCount` | `number` | `undefined` | Disables the add-tab button when `children.length >= maxTabsCount`. |
| `className` | `string` | `undefined` | Extra class on the container div (always includes `ds-card-tabs`). |

### `CardTab`

Individual tab card. Generic: `CardTab<IdType extends string | number>`. Not usually used standalone — rendered as children of `CardTabs`.

#### Required props

| Prop | Type | Description |
|------|------|-------------|
| `id` | `IdType` | Unique identifier passed back in all callbacks. |
| `name` | `string` | Tab label displayed with ellipsis overflow. |
| `prefix` | `prefixType` | Discriminated union key. Determines which prefix variant is rendered. |

#### Optional props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `color` | `DefaultColor \| string` | `'yellow'` | Explicit categorical colour of the active state — a `$hue-$shade` key (`'blue-600'`) or a bare hue (`'grey'`, defaults to shade 600). Resolved to the reversible `--ds-color-custom-<hue>-<shade>` token. When omitted, `CardTabs` assigns an `orderIndex` instead and the colour comes from the `ordered` token slot. |
| `orderIndex` | `number` | `undefined` | Slot in the `ordered` categorical-colour queue, injected by `CardTabs` for tabs without an explicit `color`. When set, the tab's colour comes from `orderedBase`/`orderedHover` (`@synerise/ds-tokens/names`) rather than the `color`-derived custom token. |
| `active` | `boolean` | `undefined` | Shows the card in its active/selected state (coloured background). |
| `draggable` | `boolean` | `undefined` | Shows a drag handle. Also auto-set by `CardTabs` when >1 children and `onChangeOrder` is provided. |
| `disabled` | `boolean` | `undefined` | Sets `pointer-events: none` and reduces opacity. Does NOT disable child actions individually. |
| `invalid` | `boolean` | `undefined` | Red border (`--ds-card-tabs-variant-grey-border-validate`). Combined with `active`, the background becomes `--ds-card-tabs-variant-grey-bg-validateactive`. |
| `invalidName` | `boolean` | `undefined` | Same visual effect as `invalid` (both flags are OR'd). |
| `greyBackground` | `boolean` | `undefined` | White card with drop shadow (`--ds-card-tabs-variant-white-*` tokens) instead of the default bordered `--ds-card-tabs-variant-grey-*` card. |
| `suffixIcon` | `ReactNode` | `undefined` | Renders a static icon on the right. **Suppresses** `CardTabActions`/`CardTabDropdown` entirely. |
| `renderSuffix` | `(props: CardTabSuffixProps) => ReactNode` | `undefined` | Custom suffix renderer. Takes precedence over action icons. |
| `actionsAsDropdown` | `boolean` | `undefined` | Renders action callbacks in a 3-dot `CardTabDropdown` instead of inline `CardTabActions` icons. |
| `texts` | `CardTabTexts` | `undefined` | Override i18n strings for tooltips and dropdown menu labels. |
| `itemData` | `unknown` | `undefined` | Arbitrary data forwarded to `CardTabContainer` styled component (available to `Sortable`). |
| `dragHandleProps` | `DragHandlePropType` | `undefined` | Drag handle props injected by `@synerise/ds-sortable` when draggable. |
| `onSelectTab` | `(id: IdType) => void` | `undefined` | Called on click (only when not in edit mode). |
| `onChangeName` | `(id: IdType, name: string) => void` | `undefined` | Called on inline edit blur. Also enables the rename action in CRUD/dropdown. |
| `onDuplicateTab` | `(id: IdType) => void` | `undefined` | Called when the duplicate action is triggered. |
| `onRemoveTab` | `(id: IdType) => void` | `undefined` | Called when the remove action is triggered. |
| `onPreviewTab` | `(id: IdType) => void` | `undefined` | Called when the preview action is triggered. |
| `keyId` | `string` | `undefined` | **Deprecated.** Used as React `key` when set. |
| `intl` | `IntlShape` | `undefined` | **Deprecated.** Previously used to override internal i18n. Now unused. |

#### `PrefixProps` discriminated union

`prefix` selects which additional props are available:

| `prefix` value | Additional props | Renders |
|----------------|------------------|---------|
| `prefixType.TAG` | `tag: string` | Coloured square badge with a text label |
| `prefixType.DOT` | `colorDot?: ReactNode` | Small coloured circle; defaults to `CardDot` |
| `prefixType.ICON` | `prefixIcon: ReactNode` | An icon element |
| `prefixType.HANDLE` | _(none)_ | Persistent drag handle (always visible, not only on hover) |

### `prefixType` (enum)

```ts
enum prefixType { TAG, ICON, DOT, HANDLE }
```

### `CardDot`

Exported styled component (`div`, 8×8px, 50% border-radius). Use as the `colorDot` value when you want to render the DS dot style at a custom colour.

### `CardTabsStyles`

Object of styled-component exports for styled-extension use:
```ts
{ CardTabs: MainCardTabsStyles, CardTab: CardTabStyles }
```

### Types

| Export | Description |
|--------|-------------|
| `CardTabProps<IdType>` | Full props interface for `CardTab` |
| `CardTabsProps<IdType>` | Full props interface for `CardTabs` (includes HTMLDiv attributes) |
| `CardTabsPropsBase<IdType>` | Props without HTMLDiv attributes |
| `CardTabsItem` | **Deprecated.** `Partial<CardTabProps>` alias |

## Usage patterns

```tsx
import CardTabs, { CardTab, prefixType } from '@synerise/ds-card-tabs';

// Basic usage
<CardTabs onAddTab={handleAdd} addTabLabel="Add tab" maxTabsCount={6}>
  <CardTab id={1} name="Variant A" prefix={prefixType.TAG} tag="A" active />
  <CardTab id={2} name="Variant B" prefix={prefixType.TAG} tag="B" onSelectTab={handleSelect} />
</CardTabs>

// With reorder and CRUD actions
<CardTabs onChangeOrder={handleReorder}>
  <CardTab
    id={1}
    name="Tab 1"
    prefix={prefixType.DOT}
    onSelectTab={handleSelect}
    onChangeName={handleRename}
    onDuplicateTab={handleDuplicate}
    onRemoveTab={handleRemove}
  />
</CardTabs>

// Actions in dropdown menu
<CardTab
  id={1}
  name="Tab 1"
  prefix={prefixType.ICON}
  prefixIcon={<FileM />}
  actionsAsDropdown
  onChangeName={handleRename}
  onRemoveTab={handleRemove}
/>
```

## Styling

- `CardTabs.styles.ts` — container is full-width flex row with `gap: 16px 12px`, wraps at 588px breakpoint; at ≤588px, the Creator add button collapses to icon-only (label hidden via CSS).
- `CardTab.styles.ts` — `CardTabContainer` is a styled div 168×48px, 3px border-radius. Its fixed chrome (bg/border/text/icon/tag/dot-ring/handler/shadow/disabled-opacity) reads the `--ds-card-tabs-variant-*` **module tokens**; only **background** threads the variant (`greyBackground` → `white-*`, else `grey-*`, since their bg/shadow/border differ), while text/icon/tag/etc. use the `grey-*` tokens (identical across variants). `grey-100` pressed (inactive) has no module token → semantic `--ds-color-background-base-muted`.
- The per-tab **categorical** colour is separate: auto-assigned tabs (`orderIndex` set) take the `ordered` token slot via `orderedBaseOr`/`orderedHoverOr` (`utils.ts` → `orderedBase`/`orderedHover` from `@synerise/ds-tokens/names`); tabs with an explicit `color` prop resolve through `customColorOr` to the reversible `--ds-color-custom-<hue>-<shade>` token (shade −100 for hover). The `ordered` hover is an explicit token (base − 100 baked in), so hover/`:active` read `orderedHover[slot]` rather than computing a shade by name. A string that is not a custom colour yields `undefined` from `customColorOr` and the declaration is dropped (no `theme.palette` fallback any more).
- The InlineEdit fake-caret gradients are tokenised: the accent caret → `--ds-color-text-brand-default`; the active/inactive caret tracks the input's own text token (`--ds-card-tabs-variant-grey-text-active`/`-hover`) so it flips with the theme. The per-tab explicit-`color` fallback (used when no `orderIndex`) resolves through `customColorOr` (`utils.ts`) to the reversible `--ds-color-custom-<hue>-<shade>` token, so explicit-colour tabs flip with the theme too — a bare hue (`'grey'`) defaults to shade 600, `$hue-$shade` (`'blue-600'`) is used as-is, hover picks shade −100; an out-of-set string yields `undefined` and the declaration is dropped (no `theme.palette` fallback any more). The invalid hover/pressed background adopts `bg-validateactivehover` — a ⚑ shift (darker than the former `red-500`). `svg { fill }` rules point at the icon token directly (a `currentColor` cleanup is a deferred follow-up).

## Key dependencies

- `@synerise/ds-sortable` — drag-to-reorder when `onChangeOrder` is provided (uses `Sortable` with `CardTab` as `ItemComponent` and injects `dragHandleProps`)
- `@synerise/ds-inline-edit` — inline name editing triggered by double-click or rename action
- `@synerise/ds-cruds` — inline CRUD icon buttons in `CardTabActions`
- `@synerise/ds-dropdown` `DropdownMenu` — 3-dot contextual menu in `CardTabDropdown`
- `react-intl` `useIntl` — default tooltip/label strings (requires `IntlProvider` in the tree)
- `@synerise/ds-tokens` `orderedBase`/`orderedHover` (`/names` manifest) — the `ordered` categorical-colour queue auto-assigned to tabs by index

## Implementation notes

- **`useIntl()` is called unconditionally** in `LegacyCardTab.tsx` (and in the Nucleon row). An `IntlProvider` must be present in the React tree or the component will throw. The `texts` prop can override individual strings but does not remove this requirement.
- **Colour auto-assignment** — `CardTabs` injects `orderIndex = i % orderedBase.length` (via `cloneElement`, or in the `Sortable` item data) for any tab without an explicit `color` prop; the tab then resolves its colour from that `ordered` token slot. Tabs with an explicit `color` resolve it (via `customColorOr`) to the reversible `--ds-color-custom-*` token.
- **Sortable mode is activated automatically** — when `onChangeOrder` is provided AND `childrenCount > 1`, `CardTabs` switches from `renderChildren` (cloneElement loop) to a `<Sortable>` component that manages drag state. Individual tab's `draggable` prop is also OR'd with parent's `onChangeOrder` presence.
- **Suffix rendering priority** — `actionsAsDropdown` > `renderSuffix` > `suffixIcon` (suppresses actions) > `CardTabActions` (if any action callback present).
- **Double-click to rename** — `CardTabLabel` has an `onDoubleClick` handler that triggers `handleEditName` (same as clicking the rename action). While `edited=true`, the prefix is hidden and the suffix is replaced by `InlineEdit`.
- **`disabled` is visual only** — applies `pointer-events: none` on the container div, but does not disable action icons individually; individual buttons inside the card are not disabled.
- **`invalid` + `active` combination** — when both are true, the background uses the `--ds-card-tabs-variant-*-bg-validateactive` token and hover/pressed use `--ds-card-tabs-variant-grey-bg-validateactivehover` (a darker red than the former `red-500`; see the ⚑ note above).
- **`index` prop does not exist** — the README incorrectly documents an `index` prop; no such prop is in `CardTabProps`.
