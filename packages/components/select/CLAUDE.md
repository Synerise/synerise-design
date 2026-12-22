# Select (`@synerise/ds-select`)

> A DS-native select dropdown (no Ant Design): a selector trigger + floating options dropdown built
> on `@synerise/ds-dropdown` (floating-ui) and `@synerise/ds-list-item`, wrapped in `FormField`.
> Supports single-select, `multiple` (chips), `tags` (free-text) and in-selector search, with full
> keyboard navigation, combobox/listbox ARIA, prefix/suffix addons, `readOnly`, and a `raw` variant.

## Package structure

```
src/
 Select.tsx — design switch (compound with .Option): LegacySelect, or the Nucleon adapter under DSProvider design="nucleon"
 LegacySelect.tsx — the legacy select (forwardRef); composes the sub-components below
 NucleonSelect/ — the Nucleon adapter: NucleonSelect.tsx, NucleonSelectTags.tsx, NucleonLegacySelect.tsx (the
  dropdownRender fallback), NucleonSelect.map.ts (MAPPING, usesCombobox, compatNotes), NucleonSelect.styles.ts, __specs__/
 Select.types.ts — SelectProps, SelectValue, SelectOption, SelectMode, SelectHandler, RawValueType, FilterOptionFn
 Select.styles.ts — styled-components (Selector = the .ds-select box, SelectWrapper, chips, dropdown, …)
 Option.tsx — declarative <Select.Option> marker (renders null) + OptionProps
 index.ts — default export + types + SelectStyles namespace + getOptionsFromChildren/findOption
 Select.figma.tsx — Figma Code Connect mapping
 modules.d.ts — imports @testing-library/jest-dom
 hooks/
  useSelectOptions.ts — resolve options (prop → children), client filtering, tags create-row
  useResponsiveTagCount.ts — maxTagCount="responsive": fit-to-width chip count (ResizeObserver)
 components/
  OptionList.tsx — dropdown overlay: loading / empty / windowed (react-window) listbox of options
  SelectorContent.tsx — selector inner content: chips / selected label / placeholder + search input
 utils/
  getOptionsFromChildren.ts — read <Select.Option> children into SelectOption[]; findOption()
  areOptionChildrenEqual.ts — structural compare of <Select.Option> children (memo guard)
  helpers.ts — cx(), toArray(), defaultFilter(), DEFAULT_LIST_HEIGHT, DEFAULT_LIST_ITEM_HEIGHT, OVERSCAN_COUNT, MAX_MEASURED_ROWS
 __specs__/
  Select.spec.tsx — Vitest + React Testing Library tests
```

> No `style/` dir and no `antd` peerDep — the component is styled purely with styled-components. The
> old antd-era LESS (`select.mixin.less`, `.ant-select-*` overrides) was relocated to `ds-table`,
> its only remaining consumer, and was deleted along with that package when it was retired.

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Select` renders Nucleon's `Select` or `Combobox` (`@synerise/nucleon/Select`,
`/Combobox`, `/Tag`, `/Spinner`; their styles are imported by the module). `LegacySelect.tsx` is the legacy select,
unchanged. ds-list-item, ds-dropdown and ds-scrollbar are not used under nucleon.

- **Which root**: a plain single list is Nucleon `Select`. `mode`, `showSearch`, `allowClear`, `loading` or
  `onPopupScroll` (set at all, even `false`) make it Nucleon `Combobox`. The choice is made once, at mount, so a flag
  that flips never remounts the control. Filtering stays the adapter's (`useSelectOptions`: `filterOption`,
  `optionFilterProp`, the remote `filterOption={false}` path), with Base UI's filter off.
- **Kept DOM contract**: `div.ds-select-container` (the `ref`, `className`, the 16 px margin rule; the `ref` moves to
  the row with `raw`); the ds-form-field frame (adapted, so Nucleon); `div.ds-select-wrapper` (`style`, `data-*` /
  `aria-*`, `onClick`, `onKeyDown`, `onFocus` / `onBlur`); the trigger `div.ds-select` with the `Selector` static
  class and `ds-select-multiple` / `-open` / `-disabled` / `error`; `span.ds-select-selection-item` (single value) or
  `span.ds-select-selection-placeholder`; tags `ds-select-selection-list` > `ds-select-selection-item` >
  `ds-select-selection-item-label`, their ✕ `ds-select-selection-item-remove`, the `+N` tag
  `ds-select-selection-overflow` (`data-testid="select-tag-overflow"`); the popup `ds-select-dropdown` (plus
  `dropdownClassName` / `popupClassName`) with the `[role=listbox]` inside; rows `ds-select-item-option`
  (`-selected`), `data-testid="select-option"`, the option's `title`, `style`, `data-*` / `aria-*`; the clear button
  `ds-select-clear` / `select-clear`; the search input `ds-select-search`. `ds-select-item-option-active` is gone (Base
  UI marks the highlighted row `data-highlighted`). `Select.styles.ts` is unchanged, so `SelectStyles` and deep
  imports keep resolving. No `checkDesignContract`: legacy puts `style` and `data-testid` on the wrapper row, not on
  the root the `ref` reaches; the spec checks the contract by hand.
- **Mapping** (`MAPPING` in `NucleonSelect.map.ts` is the full table): `value` / `defaultValue` / `onChange(value,
  option(s))` / `onSelect` / `onDeselect` as before; the row shows `children ?? label ?? value`, the trigger the
  `optionLabelProp` field, else `label`. `showSearch` / `searchValue` / `onSearch` → the search row at the top of the
  popup (`query` / `onQueryChange`); `mode="multiple"` / `"tags"` → `isMultiple` with tags the adapter renders as
  Nucleon `Tag` (first `maxTagCount`, a `+N` tag or `maxTagPlaceholder`, labels cut to `maxTagTextLength`); `tags`
  offers the query as a create row, and a `tokenSeparators` character in the query adds the parts. `allowClear` →
  `hasClearButton`, `clearTooltip` → `clearLabel` (its name and tooltip); clearing calls `onChange(undefined | [])`
  then `onClear`. `loading` → a Spinner in `ComboboxStatus` instead of the rows; `notFoundContent` (default "No data")
  → `ComboboxEmpty`, or for a plain Select an empty row styled as Combobox's. `onPopupScroll` → the list's `onScroll`.
  `disabled` / `readOnly` / `error` (`errorText`) → `isDisabled` / `isReadOnly` (shows the value, does not open) /
  `isInvalid`. `open` / `defaultOpen` / `onDropdownVisibleChange` → `isOpen` / `isDefaultOpen` / `onOpenChange`.
  `placement` → side / align and `getPopupContainer` / `dropdownStyle.zIndex` → the portal container, through ds-core's
  `toNucleonPosition` and `useLayerContainer`; the rest of `dropdownStyle` on the popup; a numeric
  `dropdownMatchSelectWidth` fixes its width (otherwise it is at least the trigger wide); `listHeight` caps the list.
  `prefixel` → the trigger's leading addon; `suffixel` and `suffixIcon` render after the trigger in the row. `id`,
  `tabIndex`, `selectorStyle` → the trigger; `autoFocus` focuses it. Focus and key events from the portalled popup
  bubble to the row through React, so moving between the trigger and the popup is not a blur; `onInputKeyDown` fires
  for the search input.
- **Dropped** with a `[nucleon-compat]` warning: `grey`, `showArrow={false}`, `clearIcon`, `size="large"` (renders md),
  `maxTagCount="responsive"` (every tag shows), `maxLength`, `listItemHeight` (the list is not windowed), `suffixIcon`
  replacing the chevron, a `placement` Nucleon cannot place.
- **Legacy fallback**: a Select with `dropdownRender` renders the legacy select in ds-core's `LegacyDesignScope`
  (Nucleon lists take only their own rows). What the caller renders around the list, and its label, tooltip,
  description, errorText, prefixel, suffixel, placeholder, notFoundContent, icons and maxTagPlaceholder go back to the
  outer design through `withOuterDesign`; the list it wraps stays legacy. Option labels are passed as they are, so the
  option objects the callbacks get are the caller's own.

## Public exports

```ts
export { default } from './Select';                 // compound: Select + .Option
export { Option, type OptionProps } from './Option';
export type {
  Props, SelectProps, SelectValue, SelectOption, SelectMode,
  SelectHandler, RawValueType, FilterOptionFn,
} from './Select.types';
export * as SelectStyles from './Select.styles';
export { getOptionsFromChildren, findOption } from './utils/getOptionsFromChildren';
```

### `Select` (default)

`forwardRef<HTMLDivElement, SelectProps>`, augmented into a compound component with a single
sub-component: **`Select.Option`** (the DS `Option` marker). `Select.OptGroup` is intentionally
**not** reimplemented (zero real usage).

`SelectValue = string | number | (string | number)[] | undefined` — antd-free (no `LabeledValue`).

#### DS-specific props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` / `description` / `tooltip` / `tooltipConfig` | `ReactNode` / `TooltipProps` | `undefined` | `FormField` chrome (from `FormFieldCommonProps`). |
| `errorText` | `ReactNode` | `undefined` | Error message below the field; also activates the error visual state. |
| `error` | `boolean` | `undefined` | Error visual state without a message. |
| `clearTooltip` | `string` | `undefined` | Tooltip on hover of the clear (×) control. |
| `prefixel` / `suffixel` | `ReactNode` | `undefined` | Addon nodes attached left/right of the selector (shared border). |
| `grey` | `boolean` | `undefined` | `var(--ds-color-background-base-subtle)` selector background when not in error state. |
| `asFormElement` | `boolean` | `undefined` | Forces a 16 px bottom margin even without `errorText`/`description`. |
| `raw` | `boolean` | `undefined` | Skips the `FormField` wrapper — renders only the selector; `ref` attaches to `SelectWrapper`. |
| `readOnly` | `boolean` | `undefined` | Non-interactive with readable styling (`var(--ds-form-field-bg-default)` bg, `default` cursor, `var(--ds-form-field-text-value)` text). |
| `disabled` | `boolean` | `undefined` | Standard disabled state; ORed with `readOnly` to block interaction. |
| `selectorStyle` | `CSSObject` | `undefined` | Inline style object applied to the `Selector` box. |
| `listHeight` | `number \| string` | `256` | Max dropdown list height (px); also the windowed viewport height. |
| `listItemHeight` | `number` | `32` | Height per option row the window is sized from; taller rows are measured. |
| `style` | `CSSProperties` | `undefined` | Applied to `SelectWrapper` (the flex row: selector + addons). |
| `className` | `string` | `undefined` | Added to the outer `SelectContainer`. |
| `getPopupContainer` | `(node) => HTMLElement \| ParentNode \| null` | `defaultGetPopupContainer` (`@synerise/ds-utils`) | Container the dropdown mounts into. |
| `size` | `'default' \| 'middle' \| 'large'` | `'default'` | Selector height (`middle` maps to `default`). |

Native `data-*` / `aria-*` attributes are forwarded onto the select root (`.ds-select-wrapper`).

#### antd-parity props (additive back-compat)

Kept so antd-era consumers need no change: `searchValue`, `onClear`, `onClick`, `onInputKeyDown`,
`onKeyDown`, `suffixIcon`, `clearIcon`, `maxLength`, `maxTagCount`, `maxTagTextLength`,
`maxTagPlaceholder`, `onPopupScroll`, `popupClassName` (alias of `dropdownClassName`),
`dropdownMatchSelectWidth` (`boolean | number`), `dropdownRender`, `showArrow`,
`autoFocus`, `tabIndex`, `rowKey`, plus the standard
`mode`/`options`/`showSearch`/`filterOption`/`allowClear`/`open`/`onChange`/`onSearch`/… surface.
`SelectHandler` type and the `SelectStyles.Selector` styled export are re-exported for parity.

`maxTagCount` (`number | 'responsive'` — collapse extra chips into a `+N` overflow chip, or fit them
to the selector width on one line), `maxTagTextLength`, `onPopupScroll` and `listItemHeight` (the row
height the windowed list is sized from) are fully implemented. `dropdownAlign` and
`defaultActiveFirstOption` are accepted for compatibility but have **no runtime effect**.

## Usage patterns

```tsx
import Select from '@synerise/ds-select';

const { Option } = Select;

// Options as data (preferred)
<Select label="Platform" options={[{ value: 'insta', label: 'Instagram' }]} defaultValue="insta" />

// Declarative children (read only when `options` is absent)
<Select label="Platform"><Option value="insta">Instagram</Option></Select>

// Multiple (removable chips) / tags (free-text) / search
<Select mode="multiple" placeholder="Select tags" allowClear options={opts} />
<Select mode="tags" tokenSeparators={[',']} />
<Select showSearch filterOption optionFilterProp="label" options={opts} />

// Remote search: filter server-side, feed options from onSearch
<Select showSearch filterOption={false} onSearch={fetchOptions} options={opts} />

// readOnly / raw / prefix-suffix
<Select readOnly value="locked" />
<Select raw ref={myRef} placeholder="Compact" />
<Select prefixel={<span>$</span>} suffixel={<span>USD</span>} />
```

## Styling

**styled-components (`Select.styles.ts`) is the source of truth.** Key styled parts:
- `SelectContainer` — column flex; adds a 16 px bottom margin when `hasBottomMargin`.
- `SelectWrapper` (`.ds-select-wrapper`) — the flex row (selector + addons); carries the root
  `onFocus`/`onBlur`/`onClick` and `data-*`/`aria-*` passthrough.
- `Selector` (`.ds-select`) — the trigger box; `large` height, `withPrefixel`/`withSuffixel`
  border-radius removal, open/focus ring (`--ds-form-field-border-focus`/`--ds-form-field-bg-focus`), error
  (`--ds-form-field-border-validated`/`--ds-form-field-bg-validated`),
  `readOnly` vs `disabled` differentiation, and the `selectorStyle` interpolation.
- `PrefixWrapper` / `SuffixWrapper` — `var(--ds-form-field-affix-*)` addons with flush border join.
- Dropdown / options: `DropdownWrapper`, `ScrollList`, `Inner` (`role="listbox"`), `OptionItem`
  (styled `ds-list-item`), `NotFound`, `Loading`. Selector content: `SelectionItem`, `Placeholder`,
  `MultiValueArea`, `Chip`/`ChipLabel`/`ChipRemove`, `Arrow`, `ClearWrapper`, `SearchInputEl`.

Class hooks are `ds-select-*` (`.ds-select`, `.ds-select-selection-item`, `.ds-select-dropdown`,
`.ds-select-arrow`, `.ds-select-clear`, `.ds-select-search`, …).

## Key dependencies

- `@synerise/ds-dropdown` — floating-ui popover positioning + overlay (the `Selector` is the `asChild` trigger).
- `@synerise/ds-list-item` — the option row (`OptionItem`) and list wrapper (`ScrollList`).
- `@synerise/ds-scrollbar` / `@synerise/ds-loader` — dropdown scroll container / loading spinner.
- `@synerise/ds-form-field` — label / description / error layout (skipped when `raw`).
- `@synerise/ds-icon` — `AngleDownS` (arrow), `Close3M` (clear), `CloseS` (chip remove).
- `@synerise/ds-tooltip` — wraps the clear control for `clearTooltip`.
- `@synerise/ds-utils` — default `getPopupContainer`.
- `@synerise/nucleon` — `Select`, `Combobox`, `Tag`, `Spinner`, for the Nucleon adapter; `@synerise/ds-core` (peer) gives
  it `useDesign`, `LegacyDesignScope`, `withOuterDesign`, `designCompatWarning`, `toNucleonPosition` and `useLayerContainer`.
- `react-window` — `VariableSizeList`, the windowing engine behind `OptionList` (already a DS-wide
  dependency: `dropdown`, `context-selector`, `item-picker`, `table-new`, …).
- `@synerise/ds-core` — theme tokens (peerDep). **No `antd` peerDep** — the component imports zero
  antd; the LESS that pulled `~antd/lib/select/style` went with the retired `ds-table` (see below).

## Implementation notes

- **Option resolution** — `useSelectOptions` returns `resolvedOptions` (from `options` prop, else
  `getOptionsFromChildren(children)`) and `displayedOptions` (after client filtering and, in `tags`
  mode, a create-row prepended for the typed text). `filterOption={false}` disables local filtering.
  The children path is cached against `areOptionChildrenEqual` rather than `useMemo([children])`:
  JSX hands over a fresh array of fresh elements on every parent render, so a reference-keyed memo
  would rebuild the options — and invalidate every memo below them — on renders that changed nothing.
- **Windowed option list** — `OptionList` renders `displayedOptions` through react-window's
  `VariableSizeList`, so only the visible rows plus `OVERSCAN_COUNT` are in the DOM. Following the
  DS idiom (`item-picker`, `context-selector`): the surrounding `Scrollbar` owns the scrolling
  (`overflow: unset` on the list, `onScroll` → `list.scrollTo`), which keeps `onPopupScroll` firing
  from the same element as before. `listItemHeight` (default 32) is the size estimate; each mounted
  row reports its real `offsetHeight` so rows with taller JSX (a flag + a wrapping label) lay out
  correctly. Keyboard navigation can target a row that is not mounted, so `OptionList` scrolls by
  computed offset instead of `scrollIntoView`, and a changed query resets the window to the top.
  Because only a slice of the options is ever in the DOM, each row states `aria-setsize` /
  `aria-posinset` — AT can no longer count the set for itself.
- **Row measurement invalidates through `resetAfterIndex`** — react-window memoises row offsets, so a
  measured height only takes effect once the list is told to drop that memo. Two consequences worth
  keeping in mind when touching `OptionList`: a row's own layout effect cannot reach `listRef` on the
  mount commit (rows are descendants of the list, so their effects run first), and a change to
  `listItemHeight` must invalidate *and* force a render — a passive `resetAfterIndex(index, false)`
  leaves the stale layout on screen until something else happens to re-render the list.
- **Row vs selector display (antd parity)** — the dropdown row renders `option.children ?? label ??
  value`, the selector renders the field named by `optionLabelProp` (`label`, `children`, `value`,
  `title`, …) and falls back to `label`. So `<Option label={compact}>{rich}</Option>` shows `rich` in
  the list and `compact` in the selector, while options-as-data (no children) uses `label` for both.
- **Filtering** — `defaultFilter` matches the field named by `optionFilterProp` (`title`, `children`,
  `value`, …), else `label` then `children`; non-string fields (JSX nodes) fall back to the value.
- **`Option.value` is optional** — falls back to the element's React `key` (antd parity); callbacks
  expose `option.key`.
- **Keyboard nav is hand-rolled (not ds-dropdown's)** — Select is a *combobox*: focus stays on the
  input/selector via `aria-activedescendant`, whereas ds-dropdown uses roving DOM focus. `activeIndex`
  + `moveActive` + three effects drive highlight; `handleKeyDown` handles Arrow/Home/End/Enter/Escape/
  Space and Backspace (drop last chip).
- **Focus / blur** — `onFocus`/`onBlur` fire on the root only when focus truly enters/leaves the
  select (relatedTarget guard ignores selector↔input moves). `autoFocus` focuses the `Selector` in
  select-only mode (no search input to receive it). The dropdown `onMouseDown` prevents focus loss so
  selecting an option / scrolling isn't treated as a blur (needed by `subtle-form`'s revert-on-blur).
- **`readOnly` is implemented via `disabled`** — both flags are ORed into `isDisabled`; the visual
  distinction comes from the `$readOnly` transient prop on `Selector`.
- **`maxTagCount="responsive"`** — `useResponsiveTagCount` measures an off-flow ghost row
  (`TagMeasureRow`, one hidden chip per value + a worst-case `+N` chip) rather than the visible
  chips: a hidden chip would measure 0, and the ghost's width never depends on the count derived
  from it, so the `ResizeObserver` (on the chip row *and* the ghosts, for font/label changes) can't
  feed itself. The row switches to `nowrap` and reserves 30 px of caret room unless disabled/readOnly.
  Unmeasurable layout (SSR, `display: none`, no `ResizeObserver` → `window.resize` fallback) degrades
  to showing every chip; a lone oversized chip ellipsis-clips instead of collapsing into `+ 1`.
- **Controlled/uncontrolled** — `value`/`open`/`searchValue` are controlled when defined, else backed
  by internal state; `onSearch` still fires when `searchValue` is controlled.
- **antd-free; no LESS** — styling is entirely styled-components. The old antd-era LESS
  (`style/index.less` + `select.mixin.less`, `.ant-select-*` overrides for antd selects) was
  **relocated to `ds-table`**, then deleted outright when that package was retired and `antd` left
  the repo. ds-select ships no `dist/style` and declares no `antd` peerDep.
- **Tests** — Vitest + React Testing Library (`src/__specs__/Select.spec.tsx`): render/parity,
  keyboard + ARIA, and focus/blur (autofocus, onBlur on leave / not on internal move, onFocus).
```
