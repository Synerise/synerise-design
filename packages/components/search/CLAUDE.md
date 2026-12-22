# Search (`@synerise/ds-search`)

> Expandable search input with a virtualized dropdown that supports recent items, filterable parameters (facets), and contextual suggestions.

## Package structure

```
src/
 Search.tsx — design switch: LegacySearch, or LegacySearch in a legacy scope under nucleon
 LegacySearch.tsx — the legacy Search (generic over T, U, S), unchanged
 NucleonSearch/ — the Nucleon adapter: NucleonSearchInput.tsx (Nucleon Search), NucleonSearchHeader.tsx
                  (GroupLabel), NucleonSearchButton.tsx, NucleonLegacySearch.tsx and
                  NucleonLegacySearchInput.tsx (the legacy fallbacks), .map.ts (MAPPING, toClearName,
                  splitInputProps, rootStyle), .styles.ts, __specs__/
 Search.types.tsx — SearchProps, SearchLookupConfig, DataSetProps, AnyObject, SelectResultDataKeys
 Search.styles.tsx — styled-components for wrapper, dropdown, input, filter label, clear button
 const.ts — numeric constants (offsets, animation durations)
 index.ts — public exports
 modules.d.ts — testing-library/jest-dom ambient import
 Elements/
 index.ts — re-exports sub-components
 SearchInput/
 SearchInput.tsx — design switch: LegacySearchInput or NucleonSearchInput
 LegacySearchInput.tsx — collapsible input with filter label, clear button, search button
 SearchInput.types.tsx — SearchInputProps
 SearchButton/
 SearchButton.tsx — design switch: LegacySearchButton or NucleonSearchButton
 LegacySearchButton.tsx — ghost icon button (SearchM icon) that toggles the input
 SearchButton.types.ts — SearchButtonProps
 SearchHeader/
 SearchHeader.tsx — design switch: LegacySearchHeader or NucleonSearchHeader
 LegacySearchHeader.tsx — section header row with optional info-icon tooltip
 SearchHeader.types.ts — SearchHeaderProps
 SearchItems/
 SearchItems.tsx — react-window FixedSizeList renderer, exported as SearchItems / SearchItemList
 SearchItems.types.ts — SearchItemListProps
 SearchRenderer/
 SearchRenderer.tsx — composes SearchHeader + SearchItems; internal to Search, not re-exported
 SearchRenderer.types.ts — SearchRendererProps
 utils/
 searchUtils.tsx — getAllElementsFiltered, hasSomeElementFiltered, hasSomeElement, getParametersScrollTop
 __specs__/
 Search.spec.tsx
 SearchInput.spec.tsx
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `SearchInput` renders Nucleon `Search`. Decisions: the batch-7
decision page, rows `search-01` to `search-17`.

- **SearchInput** → Nucleon Search, `size` md. `alwaysExpanded` → `variant="field"`, otherwise
  `collapsed` with the open state held by the adapter. It fills the call site's box
  (`--nc-search-width: 100%`, a field also `width: 100%`) and, folded, sits at the end of it, as
  legacy did. The root is a `div.ds-search-input-root` (a flex row) around Nucleon's
  `[data-slot=search]`.
- `value` → `value`; typing (also to an empty box) → `onChange`. The clear button and Escape with a
  query call `onClear`, not `onChange('')`. `clearTooltip` names the clear button (a string as
  `clearLabel`, a node through `aria-labelledby` to a visually hidden copy) and is still its
  tooltip: Nucleon's button cannot be wrapped, so while it is hovered or focused a ds-tooltip opens
  on a pointer-transparent anchor laid over it.
  `placeholder` passes through (unset: Nucleon's "Search").
- **Folding**: without `closeOnClickOutside` a blur leaves the box open and Escape folds it; with
  it an empty box folds on blur, at the end of the click that caused the blur (mouseup / touchend),
  so a neighbour's click is not lost to the morph. A query keeps the box open.
- `disabled` → `isDisabled`. `disableInput` disables the button too, and `alwaysHighlight` is
  dropped; both warn once. `onToggle`, `onButtonClick`, `onClick` (a click in the box, not on its
  buttons), `onKeyDown`, `focusTrigger`, `toggleTrigger` and `moveCursorToEnd` keep their meaning.
  `searchTooltipProps` with a `title` wraps the search in ds-tooltip.
- `inputProps`: `autoFocus` (on by default, as legacy), `onPressEnter`, `onKeyDown` (wins over
  `onKeyDown`), `className` (added to the input), `id` / `aria-labelledby` / `aria-describedby` and
  the size keys of `style` (a field takes `width` / `minWidth` / `maxWidth` on its root, a collapsed
  search only `width`, as its open width). Any other attribute is dropped and warns once.
- **DOM hooks**: Nucleon takes no props for its input or buttons, so a layout effect adds
  `ds-search-input` to the input, `btn-search` + `data-testid="btn"` to the folded button and
  `data-testid="clear"` to the clear button (now a `button`, not a `div`).
- **Legacy fallbacks** (in `LegacyDesignScope`): a `SearchInput` with a `filterLabel` (Nucleon has
  no slot for the label), and the full `Search` (its recent / parameters / suggestions dropdown has
  no Nucleon counterpart). The label icon, tooltips, `divider` and every `itemRender` row go back to
  the outer design through `withOuterDesign`; a row keeps its style, click and `ds-search-item`.
- `SearchHeader` → Nucleon `GroupLabel` (`inset="menu"`, no rule, class `ds-search-header`), the
  info icon and tooltip in its trailing slot. `SearchButton` → the ghost single-icon ds-button with
  its `btn-search` / `btn-search-open` class and `data-testid="btn"`, without the legacy wrapper's
  padding and icon colours (`inputFocused` has no effect); `hidden` renders nothing. `SearchItems` /
  `renderSearchList` are the same in both designs: the rows are the caller's.

## Public exports

```ts
// default
export { default } from './Search'; // Search<T, U, S>

// sub-components
export { SearchInput } // from Elements
export { SearchHeader } // from Elements
export { SearchItems, SearchItemList, renderSearchList } // from Elements (SearchItems and SearchItemList are the same default export)
export { SearchButton } // from Elements

// types
export type { SearchProps, SearchLookupConfig } // from Search.types
export type { SearchInputProps } // from Elements/SearchInput/SearchInput.types
```

### `Search<T, U, S>`

Generic component. `T` = recent item shape, `U` = parameter item shape, `S` = suggestion item shape.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `clearTooltip` | `string` | — | Tooltip text on the clear (×) button |
| `divider` | `ReactNode` | — | Node rendered between recent and parameters sections |
| `dropdownMaxHeight` | `number` | — | Max height (px) of the dropdown content area |
| `filterLookupKey` | `string` | — | Key on a parameter item used as display label in the input; when set, clicking the parameter also populates the text input with that key's value and calls `onParameterValueChange` with the item's `filterLookupKey` value instead of the text key |
| `inputProps` | `Partial<InputProps>` (antd) | — | Extra props forwarded to the underlying antd `Input` |
| `onClear` | `() => void` | — | Called when clear button is clicked; caller must reset `value` and `parameterValue` |
| `onParameterValueChange` | `(parameterValue: string, parameter: U \| null) => void` | — | Called when a parameter item is selected or when Backspace clears the current parameter |
| `onValueChange` | `(value: string) => void` | — | Called on every input change and when an item is selected |
| `parameters` | `U[]` | — | Parameter (filter/facet) items for the dropdown |
| `parametersDisplayProps` | `DataSetProps` | — | Render config for the parameters section |
| `parameterValue` | `string` | — | Currently active parameter value; when non-empty, switches dropdown to suggestions mode |
| `placeholder` | `string` | — | Input placeholder text |
| `recent` | `T[]` | — | Recent-search items for the dropdown |
| `recentDisplayProps` | `DataSetProps` | — | Render config for the recent section |
| `searchWidth` | `number` | — | Width (px) of the expanded input; preferred over `width` |
| `dropdownWidth` | `number` | — | Width (px) of the dropdown; defaults to match input width |
| `width` | `number` | — | **Deprecated** — use `searchWidth` instead |
| `suggestions` | `S[] \| null` | `null` | Suggestion items shown after a parameter is chosen |
| `suggestionsDisplayProps` | `DataSetProps \| null` | — | Render config for the suggestions section; required for suggestions to display |
| `textLookupConfig` | `SearchLookupConfig<T,U,S>` | — | Maps each dataset to the key used for text matching and display |
| `value` | `string` | — | Controlled input value |
| `hideLabel` | `boolean` | — | When `true`, clears the active filter label from the input |
| `disableInput` | `boolean` | — | Disables the text input while keeping the button clickable |
| `alwaysExpanded` | `boolean` | — | Keeps the input expanded at all times; disables toggle behaviour |
| `searchTooltipProps` | `TooltipProps` | — | Props forwarded to the `@synerise/ds-tooltip` wrapping the input |
| `style` | `React.CSSProperties` | — | Inline style on the outermost wrapper |

#### `SearchLookupConfig<T, U, S>`

```ts
{
 parameters: keyof U;
 recent: keyof T;
 suggestions: keyof S;
}
```

#### `DataSetProps`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `itemRender` | `(item: any) => JSX.Element` | — | Renders a single row |
| `rowHeight` | `number` | — | Height of each row in px (used by react-window) |
| `title` | `string` | — | Section header text |
| `tooltip` | `string` | — | Tooltip on the info icon next to the title |
| `visibleRows` | `number` | — | Caps the visible rows; list scrolls beyond this |
| `listProps` | `Partial<ListProps>` (react-window) | — | Extra props passed to the `FixedSizeList` |

---

### `SearchInput`

Standalone collapsible search input. Can be used independently of the full `Search` component.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string` | — | Controlled value (required) |
| `onChange` | `(value: string) => void` | — | Called on input change (required) |
| `onClear` | `() => void` | — | Called when clear button is clicked (required) |
| `alwaysExpanded` | `boolean` | — | Keeps input permanently open |
| `alwaysHighlight` | `boolean` | — | Input always shown with blue border when open |
| `clearTooltip` | `ReactNode` | — | Tooltip text/node on the clear button |
| `closeOnClickOutside` | `boolean` | — | Collapses input when clicking outside |
| `disabled` | `boolean` | — | Disables the entire component including the button |
| `disableInput` | `boolean` | — | Disables only the text input; button remains active |
| `filterLabel` | `{ icon?: ReactNode; [key: string]: any } \| null` | — | Object whose key matches `textLookupKey`/`filterLookupKey`; rendered as a chip prefix inside the input |
| `filterLookupKey` | `string` | — | Key on `filterLabel` to display as chip text; falls back to `textLookupKey` |
| `focusTrigger` | `boolean` | — | Toggle this boolean to imperatively focus the input |
| `inputProps` | `Partial<InputProps>` | — | Extra props forwarded to antd `Input` |
| `moveCursorToEnd` | `boolean` | — | Moves caret to end of value when toggled |
| `onButtonClick` | `() => void` | — | Called when the search icon button is clicked |
| `onClick` | `() => void` | — | Called when the input area is clicked |
| `onKeyDown` | `(e: KeyboardEvent<HTMLInputElement>) => void` | — | Key-down handler on the input |
| `onToggle` | `(isOpen: boolean) => void` | — | Called when the expanded state changes |
| `placeholder` | `string` | — | Input placeholder |
| `searchTooltipProps` | `Partial<TooltipProps>` | `{}` | Tooltip wrapping the input |
| `textLookupKey` | `string` | — | Key on `filterLabel` used when `filterLookupKey` is absent |
| `toggleTrigger` | `boolean` | — | Toggle this boolean to imperatively expand/collapse the input |

---

### `SearchItems` / `SearchItemList`

Both names are the same default export from `SearchItems.tsx`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `data` | `T[] \| undefined` | — | Items to render |
| `itemRender` | `(item: T) => JSX.Element` | — | Row renderer |
| `rowHeight` | `number` | — | Row height in px |
| `width` | `number \| string` | — | List width |
| `height` | `number` | — | Max height in px; list scrolls beyond this |
| `highlight` | `string` | — | Text to highlight in rendered rows |
| `onItemClick` | `(e: T) => void` | — | Item click callback |
| `listProps` | `Partial<ListProps> & { scrollTop?: number }` | — | Extra react-window props; `scrollTop` is synced via `listRef.scrollTo` |
| `visibleRows` | `number` | — | Caps height to `visibleRows * rowHeight` |

#### `renderSearchList`

```ts
function renderSearchList<V>(props: SearchItemListProps<V>, children?: ReactNode): ReactElement
```

Convenience wrapper that returns `<SearchItems {..props}>{children}</SearchItems>`.

---

### `SearchHeader`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `headerText` | `string` | — | Section label (required) |
| `tooltip` | `string` | — | Info-icon tooltip text |

---

### `SearchButton`

Internal button used by `SearchInput`. Exported for advanced composition.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `inputOpen` | `boolean` | — | Whether the input is currently expanded |
| `hidden` | `boolean` | — | Hides the button (value or filterLabel present) |
| `onClick` | `() => void` | — | Click handler |
| `clickable` | `boolean` | — | Enables pointer events |
| `disabled` | `boolean` | — | Renders the button as disabled |
| `inputFocused` | `boolean` | — | Changes icon fill to `var(--ds-color-icon-brand-default)` when focused (and open) |

## Usage patterns

```tsx
import Search from '@synerise/ds-search';
import { SearchInput, SearchItems, SearchHeader } from '@synerise/ds-search';
import type { SearchProps, SearchLookupConfig, SearchInputProps } from '@synerise/ds-search';
```

Minimal controlled example:

```tsx
const [value, setValue] = React.useState('');
const [parameterValue, setParameterValue] = React.useState('');
const [suggestions, setSuggestions] = React.useState([]);

<Search
 clearTooltip="Clear"
 placeholder="Search"
 dropdownMaxHeight={400}
 value={value}
 parameterValue={parameterValue}
 parameters={[{ text: 'City', icon: <CityIcon /> }]}
 recent={[{ text: 'Bangkok', filter: 'City' }]}
 suggestions={suggestions}
 textLookupConfig={{ parameters: 'text', recent: 'text', suggestions: 'text' }}
 onValueChange={setValue}
 onParameterValueChange={(val, param) => {
 setParameterValue(val);
 setSuggestions(fetchSuggestions(val));
 }}
 onClear={() => { setValue(''); setParameterValue(''); setSuggestions([]); }}
 recentDisplayProps={{ title: 'Recent', rowHeight: 32, itemRender: (item) => <ListItem>{item.text}</ListItem> }}
 parametersDisplayProps={{ title: 'Parameters', rowHeight: 32, itemRender: (item) => <ListItem>{item.text}</ListItem> }}
 suggestionsDisplayProps={{ title: 'Suggestions', rowHeight: 32, itemRender: (item) => <ListItem>{item.text}</ListItem> }}
/>
```

Standalone input only:

```tsx
import { SearchInput } from '@synerise/ds-search';

<SearchInput
 value={value}
 onChange={setValue}
 onClear={() => setValue('')}
 clearTooltip="Clear"
 placeholder="Search"
 closeOnClickOutside
/>
```

## Styling

- `Search.styles.tsx` contains all styled-components; no CSS Modules.
- `SearchWrapper` receives `$width` (px) and `inputOpen` to toggle `width: 32px` vs `$width`. Note it emits no width rule at all when `$width` is falsy, so without `width`/`searchWidth` the component never collapses.
- `SearchInputContent` transitions `width: 0 → 100%` over `ANIMATION_DURATION` (0.1s) using `direction: rtl` for right-to-left expansion animation.
- `SearchInner` applies the focus border (`var(--ds-form-field-border-focus)`) and focus background (`var(--ds-form-field-bg-focus)`) when `hasValue` or `alwaysHighlight`.
- `Filter` chip is capped at `MAX_FILTER_WIDTH = 120px` and uses `var(--ds-form-field-text-active)` color.
- `SearchDropdownWrapper` has `width: 0` by default; the child `.search-list-open` class makes it visible via `openDropdownAnimation` keyframe (fade in over 0.3s).
- Dropdown appears 40px below the input (`top: 40px` on `SearchDropdownContent`).
- `SCROLLBAR_HEIGHT_OFFSET = 28` is subtracted from `dropdownMaxHeight` before passing to `@synerise/ds-scrollbar`.

## Key dependencies

- `react-window` — `FixedSizeList` for virtualized dropdown rows
- `@synerise/ds-scrollbar` — custom scrollbar wrapping the dropdown
- `@synerise/ds-utils` (`focusWithArrowKeys`, `useOnClickOutside`, `usePrevious`) — keyboard navigation and outside-click handling
- `@synerise/ds-tooltip` — wraps the search input and provides section header tooltips
- `@synerise/ds-list-item` (`ListContextProvider`) — wraps the rendered item list
- `@synerise/nucleon` — `Search` and `GroupLabel`, for the Nucleon adapter
- `@synerise/ds-core` (peer) — `useDesign`, `LegacyDesignScope`, `OuterDesignScope`,
  `withOuterDesign` and `designCompatWarning` for the adapter
No antd — `SearchInput` renders a DS-native styled `input` (`S.SearchNativeInput`), which owns its own border/radius/background/focus chrome.

## Implementation notes

- The component is **fully controlled** — `value` and `parameterValue` must be managed by the caller. Selecting an item calls `onValueChange`/`onParameterValueChange`; the component does not update its own displayed value.
- **Parameter vs suggestions mode**: when `parameterValue` is non-empty, the dropdown switches to showing only `suggestions`. Recent items and parameters are hidden.
- **`filterLookupKey` special behaviour**: when a parameter item has a truthy value at `filterLookupKey`, clicking it immediately sets `isResultChosen = true`, populates the text input with the parameter text key value, and calls `onParameterValueChange` with the `filterLookupKey` value — effectively treating the parameter as a direct result rather than a filter.
- **Arrow-key navigation**: `focusWithArrowKeys` from `ds-utils` moves focus across `.ds-search-item` elements; pressing Up when at the top returns focus to the input via `setFocusInputTrigger`.
- **`toggleTrigger` / `focusTrigger`** on `SearchInput` are boolean flip-flops — the component reacts to a change in value (via `usePrevious`), not to the value itself.
- **`width` prop is deprecated** — `searchWidth` is the current prop; both set the same `mergedWidth` internal variable.
- **Two components own the expanded width, and their formulas must match.** `SearchWrapper` (in `Search`) sets the outer width from `isExpanded = isOpen || !!value || !!label || !!alwaysExpanded`; `SearchInputContent` (in `SearchInput`) sets the inner width from `renderInputOpened = isInputOpen || !!value || !!filterLabel`. When the two disagree the 32px wrapper clips a `width: 100%` input — which is exactly what happened while `Search` initialised `isOpen` to a bare `false`: mounting with a value (or `alwaysExpanded`, or a value arriving after mount) painted a 32px stub until the first click. Keep both as derived expressions; do not reintroduce a second piece of state for "is it open". Note also that `handleClearValue` in `Search` must `setIsOpen(true)` because the clear button is a *sibling* of the input content, so clearing never reaches `handleInputClick`, while `SearchInput.handleClearValue` deliberately stays open and refocuses.
- **Gesture-aware outside-click collapse**: both `SearchInput` and `Search` keep the default `useOnClickOutside` events (`mousedown`/`touchstart`) so the "should I close?" decision still happens at gesture start — but the state change that triggers the CSS width animation is deferred to the matching `mouseup`/`touchend` via a document-level one-shot listener tracked in `pendingCloseCleanupRef` (cleaned up on unmount or on a repeat mousedown). Rationale: firing the collapse on `mousedown` would shift adjacent layout between mousedown and mouseup, causing the browser to miss the `click` on the neighbouring element. A `['click']`-only variant was tried and rejected because some host apps cancel/stop-propagation on click events before they reach `document`, which breaks the close entirely.
- **`getParametersScrollTop` takes `hasRecentTitle`**: callers must pass `hasRecentTitle: !!recentDisplayProps.title` so the function only subtracts `LIST_HEADER_HEIGHT` when the recent section actually renders a header. Without this, the parameters list scrolls 42 px out of sync when the recent section has no title.
- `AnyObject = Record<string, any>` is used throughout for item shapes; TypeScript generics at the `Search` level provide partial type safety but `itemRender` and internal utilities rely on `any`.
- Tests use **Vitest** — `package.json` `test` script runs `vitest run`; no `jest.config.js`. Specs use `vi.fn()`.
- The Storybook overview page lives at `packages/storybook/stories/components/Search/Search.mdx` (`<Meta title="Components/Search" />`) and covers both `Search` and `SearchInput`. Story files: `Search.stories.tsx`, `SearchInput.stories.tsx`. Each story has a `parameters.docs.source.code` snippet for the Code panel.
