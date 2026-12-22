# SearchBar (`@synerise/ds-search-bar`)

> Controlled search input with optional left icon, value prefix, and clear button.

## Package structure

```
src/
 SearchBar.tsx — the design switch (useDesign): LegacySearchBar, or NucleonSearchBar under design="nucleon"
 LegacySearchBar.tsx — the legacy component (forwardRef to HTMLDivElement)
 NucleonSearchBar/ — the Nucleon adapter: NucleonSearchBar.tsx, .map.ts (MAPPING, hasClearButton),
 .styles.ts (the root's classes, the node placeholder), __specs__/
 SearchBar.types.ts — SearchBarProps, StyledSearchBar types
 SearchBar.styles.tsx — all styled-components (SearchBarWrapper, SearchBar, etc.)
 SearchBar.constants.ts — pixel layout constants
 ValuePrefix.tsx — internal sub-component for the prefix label
 index.ts — public exports
 modules.d.ts — @testing-library/jest-dom ambient import
 __specs__/
 SearchBar.spec.tsx — Vitest tests
```

## Nucleon adapter

Under `DSProvider design="nucleon"` `SearchBar` renders Nucleon's `Field` parts (`@synerise/nucleon/Field`, size
`md`), the parts Nucleon's `Search` is made of: `Search` itself has a fixed glyph, no prefix and a clear that only
empties the value, so it cannot take this API. The public API is unchanged and `LegacySearchBar.tsx` is the legacy
component, unchanged. The full table is `MAPPING` in `NucleonSearchBar/NucleonSearchBar.map.ts`; the decisions are
rows `search-bar-NN` of the batch-7 decision page.

- **Box**: a 32 px bordered, rounded field that fills its container, in place of the 52 px strip with a bottom
  border. A caller's height or className still reaches the root. `borderRadius` is dropped with a warning.
- **Leading addon**: `iconLeft` (a ds-icon becomes a Nucleon Icon; its `color` / `size` warn and are dropped), then
  `valuePrefix` as text. Without either there is no addon.
- **Placeholder**: a string is the input's own placeholder and its name. Any other node lies over the empty input
  in the placeholder colour, at the text's place (measured), and names the input through `aria-labelledby`.
- **Clear**: with `onClearInput` and a value or a prefix, a ghost icon button with a plain ✕ in a
  `div[data-testid=clear-btn]`, inside `ds-tooltip` (`clearTooltip`, `clearTooltipProps`). The `clearTooltip` words
  name it (a node through a hidden span; unset, `DS.SEARCH-BAR.CLEAR-TOOLTIP`). A click calls `onClearInput` and keeps
  the focus in the input.
- **Input**: `handleInputRef` gets a ref to the input, once per callback; `autofocus` / `autofocusDelay`,
  `disabled` (`isDisabled`) and `is-focused` behave as before. Escape and Enter stay the caller's.
- **Kept DOM contract**: the root carries `ds-search-bar`, `data-testid="input-wrapper"` (overridable), className,
  style, the ref, the HTML attributes, and `SearchBarWrapper`'s static class (without its CSS); a node placeholder
  carries `PlaceholderWrapper`'s, so selectors on the deep-imported styles still reach them. The legacy root never
  had `ds-search-bar`.

## Public exports

```ts
export default SearchBar; // default export
export type { SearchBarProps, StyledSearchBar }; // named type exports
```

### `SearchBar`

`forwardRef<HTMLDivElement, SearchBarProps>` — spreads remaining HTML attributes onto the outer wrapper div.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `string` | — | **Required.** Controlled input value. |
| `onSearchChange` | `(value: string) => void` | — | **Required.** Called on every keystroke with the current input string. |
| `placeholder` | `ReactNode` | — | **Required.** Rendered via a custom overlay div (native input placeholder is kept transparent). String value is also forwarded to the native `<input>` as a fallback for a11y. |
| `onClearInput` | `() => void` | — | When provided, a clear button appears whenever `value` is non-empty **or** `valuePrefix` is set. |
| `clearTooltip` | `ReactNode` | `<FormattedMessage id="DS.SEARCH-BAR.CLEAR-TOOLTIP" defaultMessage="Clear" />` | Tooltip content for the clear icon. |
| `clearTooltipProps` | `Partial<TooltipProps>` | — | Extra props forwarded to the `<Tooltip>` wrapping the clear icon. |
| `iconLeft` | `ReactNode` | — | Element rendered in the absolute left slot (24 px reserved, 12 px gap). |
| `valuePrefix` | `ReactNode` | — | Label rendered between the left icon and the input. Its width is measured via `ResizeObserver` and the input padding adjusts dynamically. |
| `autofocus` | `boolean` | — | If `true`, focuses the `<input>` on mount (uses `preventScroll`). |
| `autofocusDelay` | `number` | — | Milliseconds to wait before focusing when `autofocus` is `true`. |
| `disabled` | `boolean` | — | Disables pointer-events and user-select on the wrapper; propagates `disabled` to the inner `<Input>`. |
| `borderRadius` | `boolean` | — | Adds `border-radius: 3px` to the wrapper (off by default — wrapper has no radius). |
| `handleInputRef` | `(ref: MutableRefObject<HTMLInputElement \| null>) => void` | — | Callback to access the inner `<input>` element. Inherited from `InputProps`. |
| `className` | `string` | — | Merged with `is-focused` class when the input has focus. |

### `SearchBarProps`

Full prop type — `WithHTMLAttributes<HTMLDivElement, …>` so all standard div attributes are accepted and forwarded.

### `StyledSearchBar`

Utility type for extending `SearchBar` with additional styled-component props:
```ts
type StyledSearchBar<CustomProps extends object = object> = StyledComponent<
 ForwardRefExoticComponent<SearchBarProps & RefAttributes<HTMLDivElement>>,
 object,
 CustomProps,
 never
>;
```

## Usage patterns

```tsx
import SearchBar from '@synerise/ds-search-bar';
import { SearchM } from '@synerise/ds-icon';

// Minimal controlled usage
const [query, setQuery] = React.useState('');

<SearchBar
 value={query}
 placeholder="Search"
 onSearchChange={setQuery}
/>

// With left icon, clear button, and prefix
<SearchBar
 value={query}
 placeholder="Search"
 onSearchChange={setQuery}
 onClearInput={() => setQuery('')}
 iconLeft={<SearchM />}
 valuePrefix="Name:"
 autofocus
/>
```

## Styling

- Fixed height of **52 px** for the inner `<input>` element and placeholder overlay.
- Bottom border: `1px solid var(--ds-search-bar-border-default)`. No border-radius unless `borderRadius` prop is set.
- Input padding is computed dynamically from constants in `SearchBar.constants.ts` based on whether `iconLeft` and `valuePrefix` are present.
- Placeholder is a custom absolutely-positioned `<div>` — native placeholder is hidden via transparent color across all vendor prefixes. This is intentional to allow `ReactNode` placeholders.
- On hover and when focused (`.is-focused`), `IconLeftWrapper` SVG turns `var(--ds-search-bar-icon-active)` and `ValuePrefixTitle` `var(--ds-color-text-brand-default)`. `ClearInputWrapper` is `var(--ds-form-clear-icon)` at rest, on hover and when focused.
- `disabled` state: SVGs fill `var(--ds-search-bar-icon-disabled)`; `pointer-events: none`.
- Minimum wrapper width: `150px`.

## Key dependencies

- `@synerise/ds-input` — inner `<Input>` component; `StyledInput` type used for the `SearchBar` styled component
- `@synerise/ds-icon` — renders the clear (`Close3M`) and left icons
- `@synerise/ds-tooltip` — wraps the clear icon
- `@synerise/ds-typography` — `Title` (level 6) used to render `valuePrefix`
- `@synerise/ds-utils` — `useResizeObserver` (measures `valuePrefix` width), `WithHTMLAttributes` type
- `@synerise/ds-core` — `renderWithProvider` in tests, from its `/testing` subpath
- `classnames` — merges `className` with `is-focused` state class
- `@synerise/nucleon` — `Field`, `Button` for the Nucleon adapter
- `react-intl` — default `clearTooltip` message (`DS.SEARCH-BAR.CLEAR-TOOLTIP`)

## Implementation notes

- The component is a **controlled input** — there is no internal value state; `value` must be managed by the parent.
- The clear button only appears when `onClearInput` is provided **and** either `value` or `valuePrefix` is non-empty. Callers must reset `valuePrefix` themselves if needed.
- `ValuePrefix` is an internal-only component (not exported). It uses `useResizeObserver` to track its rendered width and notifies the parent via `setValuePrefixWidth`; on unmount it resets the width to `0`.
- `autofocusDelay` only takes effect when `autofocus` is also `true`; the timeout is cleaned up on unmount/dependency change.
- The `forwardedRef` is attached to the outer `SearchBarWrapper` div, not the `<input>`. Use `handleInputRef` to get the inner `<input>` element.
- `VALUE_PREFIX_WRAPPER_LEFT_VALUE` is fixed at `16 + 24 + 12 = 52 px` — this always reserves space for a left icon, even when no `iconLeft` is provided. This means the prefix will appear offset from the left edge even without an icon.
- Uses Vitest.
