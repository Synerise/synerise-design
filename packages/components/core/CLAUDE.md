# Core (`@synerise/ds-core`)

> Foundation package for the Synerise Design System — provides the root `DSProvider` (locale + theme + data format + toaster), the styled-components theme object, media query helpers, data formatting hooks/components, a toast notification system, and shared dropdown context.

## Package structure

```
src/js/
 index.ts — public exports
 DSProvider/
 DSProvider.tsx — composite root provider
 LocaleProvider/ — react-intl IntlProvider wrapper
 LocaleProvider.tsx
 LocaleProvider.types.ts — LocaleProviderProps, IntlMessages, NestedMessages
 ThemeProvider/
 ThemeProvider.tsx — styled-components ThemeProvider wrapper
 GlobalTokenStyles.tsx — injects the light and dark token CSS
 GlobalResetStyles.tsx — global element reset (body typography, links, ::selection), all inside :where()
 theme.ts — theme object, useTheme, defaultColorsOrder, themeVariables
 breakpoints.ts — breakpoint definitions (xsmall → xxlarge)
 variables.ts — frozen values behind theme.palette and theme.variables (legacy; new code uses tokens)
 data-format/
 providers/DataFormatConfigProvider.tsx — context provider for notation config
 components/ — FormattedDate, FormattedDateTime, FormattedNumber, FormattedTime, FormattedRelativeDateTimeFrom/To
 hooks/
 useDataFormat.ts — main hook: formatValue, formatMultipleValues, getConstants, delimiters
 useDataFormatConfig.ts — reads DataFormatConfigContext
 useDataFormatIntls.ts — reads DataFormatIntlsContext
 useDataFormatUtils.ts — locale/notation utilities
 useRelativeDateTimeUpdate.ts — interval-based updater for relative timestamps
 useSingleIntl.ts — creates a standalone IntlShape from a locale string
 contexts/
 DataFormatConfigContext.tsx — holds DataFormatConfig
 DataFormatIntlsContext.ts — holds three IntlShape instances (number/date/time)
 hocs/withDataFormat.tsx — HOC for class components (injects UseDataFormatProps)
 types/ — DataFormatConfig, DataFormatNotationType, etc.
 constants/ — DEFAULT_DATA_FORMAT_CONFIG, DATE_CONSTANTS_TARGET_FORMATS
 toaster/
 Toaster.tsx — thin wrapper around react-hot-toast <Toaster>
 contexts/ToasterContext.ts — ToastContextType { options, setOptions }
 providers/ToasterProvider.tsx — manages ToasterProps state
 hooks/useToaster.ts — reads ToasterContext
 constants.ts — TOASTER_DEFAULTS
 DropdownContext/
 DropdownContext.tsx — DropdownContextProps { isOpen, activeIndex, setIsOpen, hideOnItemClick }
 DropdownContextProvider.tsx — thin Provider wrapper
 useDropdown.ts — reads DropdownContext
 overlays/
 overlayRegistry.ts — force every open DS overlay closed through its own close path
 overlayZIndex.tsx — OverlayZIndexContext: nested overlays stack above their parent
 mediaQuery/
 mediaQuery.ts — MEDIA_FROM, MEDIA_TO, MEDIA_ONLY tagged-template helpers
 testing/
 declarationsFor/declarationsFor.ts — injected CSS declarations targeting one element (spec helper)
 renderWithProvider/renderWithProvider.tsx — RTL render() wrapped in DSProvider
 sleep.ts — Promise-based sleep utility
src/i18n/
 en.json, es.json, pl.json, pt.json — bundled translation strings
```

## Public exports

### `DSProvider` (default export)

Root provider. Must wrap the entire application. Composes `LocaleProvider` → `ThemeProvider` → `DataFormatConfigProvider` → `ToasterProvider`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `locale` | `string` | — | BCP 47 locale tag (e.g. `'en-US'`, `'pl-PL'`) |
| `defaultLocale` | `string` | — | Fallback locale when `messages` key is missing |
| `messages` | `NestedMessages` | — | i18n message map (supports nested objects) |
| `defaultMessages` | `NestedMessages` | — | Fallback message map |
| `timeZone` | `string` | — | IANA timezone string (e.g. `'Europe/Warsaw'`) |
| `onErrorIntl` | `(error: OnErrorFn[0]) => void` | — | react-intl error handler; suppress or log missing translation keys |
| `theme` | `ThemePropsVars` | `dsTheme` | Override the styled-components theme; merged with defaults |
| `mode` | `'light' \| 'dark' \| 'system'` | — | Colour scheme. Sets `data-ds-theme` on `<html>` and selects the `theme.tokens` map. `'system'` follows `prefers-color-scheme`. Omit to let the app own the attribute. |
| `dataFormatConfig` | `DataFormatConfig` | EU notation | Date/number format notation config |
| `toasterProps` | `false \| Partial<ToasterProps>` | `false` | Pass `TOASTER_DEFAULTS` or a custom config to enable the toast container; `false` disables the `<Toaster>` element |
| `children` | `ReactNode` | — | App content |

> `toasterProps !== false` is required for `<Toaster>` to render. The `ToasterProvider` is always mounted; only the `<Toaster>` output element is conditional.

### `theme`

The default `ThemePropsVars` object. Passed automatically via `DSProvider`; also importable for use outside styled-components (e.g. inline styles, tests).

```ts
theme.palette['blue-600'] // '#0b68ff' — @deprecated, from variables.ts; use a --ds-* token
theme.variables['zindex-tooltip'] // '991060' — legacy, from variables.ts, key WITHOUT the leading @
theme.tokens['--ds-color-text-base-default'] // '#384350' — fully-resolved design token
theme.space // [0, 8, 12, 16, 24, 32, 48, 64]
theme.breakpoints // ['768px', '960px', '1280px']
theme.colorsOrder // 21 resolved hex values in display order (design-tokens `ordered` set)
theme.variable('@border-radius-base') // Less-name lookup; strips a leading @
```

> `theme.palette` is `@deprecated`: its values are frozen and ignore dark mode, so colours come from
> `var(--ds-color-*)` (styles), `theme.tokens[...]` (JS) or `theme.colorsOrder` (charts). `theme.variables` /
> `theme.variable()` carry a JSDoc note to do the same for any key that resolves to a colour, shadow or
> opacity; sizes, fonts and z-indexes have no tokens yet and stay there.
>
> `theme.variables` / `theme.variable()` are **Less-name** lookups, not CSS-var lookups — the keys are
> the old Less variable names without the `@`, now plain values in `variables.ts`. `theme.variable('--ds-x')`
> returns `undefined`. For design tokens use `theme.tokens[...]` or a `var(--ds-...)` string in CSS.
> Tokenisation removed 217 unused keys and turned 15 (e.g. `text-color`, `border-color-base`,
> `box-shadow-1/2`) into `var()` references — see `docs/migration-design-tokens.md`.

`theme.tokens` is the fully-resolved design-token map from `@synerise/ds-tokens` (keyed by full CSS var
name → concrete value). Use it — via `useTheme().tokens[...]` — for non-CSS consumers (canvas, charting,
Monaco theming) that can't resolve `var()`. It is the resolved map of the active mode (see
`mode` below). For ordinary styling still prefer passing `var(--ds-…)` strings.

### `useTheme`

`() => ThemePropsVars` — styled-components `useTheme` typed to `ThemePropsVars`. Use inside any component rendered within `DSProvider`.

### `themeVariables`

`Record<string, string>` — the same legacy map as `theme.variables` (Less names without the `@`); not design tokens.

### `defaultColorsOrder`

`readonly string[]` — 21 palette keys in the canonical display order (`'blue-600'`, `'green-600'`, …).

### `DefaultColor`

Type alias for the union of all 21 values in `defaultColorsOrder`.

### `ThemeProps` / `ThemePropsVars` / `WithTheme`

TypeScript helper types for styled-components. Use `ThemeProps` or `WithTheme` in styled-component interpolations:

```ts
const Box = styled.div<ThemeProps>`
 padding: ${({ theme }) => theme.space[2]}px;
`;
```

### `mediaQuery`

Object with three groups of tagged-template helpers for responsive styled-components:

| Property | Behaviour |
|----------|-----------|
| `mediaQuery.from.<breakpoint>` | `min-width` media query |
| `mediaQuery.to.<breakpoint>` | `max-width` media query |
| `mediaQuery.only.<breakpoint>` | `min-width AND max-width` range |

Breakpoints: `xsmall` (≤320px), `small` (321–768px), `medium` (769–960px), `large` (961–1280px), `xlarge` (1281–1600px), `xxlarge` (≥1600px).

```ts
const Sidebar = styled.div`
 width: 300px;
 ${mediaQuery.to.medium`width: 100%;`}
`;
```

---

## Data formatting

### `useDataFormat`

Primary hook for locale-aware formatting. Requires `DSProvider` (or `DataFormatConfigProvider` + `IntlProvider`) as ancestor.

Returns `UseDataFormatProps`:

| Field | Type | Description |
|-------|------|-------------|
| `formatValue` | overloaded fn | Format a number, Date, Moment, or dayjs value |
| `formatMultipleValues` | overloaded fn | Map over an array with `formatValue` |
| `getConstants` | overloaded fn | Get locale-ordered arrays of month/weekday names |
| `firstDayOfWeek` | `number` | 0 = Sunday, 1 = Monday |
| `isSundayFirstWeekDay` | `boolean` | Derived from `firstDayOfWeek` |
| `is12HoursClock` | `boolean` | Based on `timeFormatNotation` |
| `thousandDelimiter` | `Delimiter` | `','` (US) or `' '` (EU) |
| `decimalDelimiter` | `Delimiter` | `'.'` (US) or `','` (EU) |

`formatValue` dispatch: `moment` instance → `getFormattedDateFromMoment`; `dayjs` → `getFormattedDateFromDayjs`; `Date` → `getFormattedDate`; `number` → `getFormattedNumber`; `string` → passthrough.

### `DataFormatConfig`

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `startWeekDayNotation` | `'US' \| 'EU'` | `'EU'` | Sunday-first (US) or Monday-first (EU) |
| `dateFormatNotation` | `'US' \| 'EU'` | `'EU'` | MM/DD/YYYY (US) vs DD.MM.YYYY (EU) |
| `timeFormatNotation` | `'US' \| 'EU'` | `'EU'` | 12h (US) vs 24h (EU) |
| `numberFormatNotation` | `'US' \| 'EU'` | `'EU'` | Comma thousands (US) vs space thousands (EU) |
| `applyTimeZoneOffset` | `boolean` | — | Apply timezone offset to date formatting |

### Formatting components

All accept `value` (the value to format) and `options` (format options). They render a plain `<span>`.

| Component | Value type | Options type |
|-----------|-----------|-------------|
| `FormattedNumber` | `number` | `NumberToFormatOptions` |
| `FormattedDate` | `Date \| Moment \| Dayjs` | `DateToFormatOptions` |
| `FormattedTime` | `Date \| Moment \| Dayjs` | `DateToFormatOptions` |
| `FormattedDateTime` | `Date \| Moment \| Dayjs` | `{ dateOptions, timeOptions }` |
| `FormattedRelativeDateTimeFrom` | `Date \| Moment \| Dayjs` | relative options |
| `FormattedRelativeDateTimeTo` | `Date \| Moment \| Dayjs` | relative options |

Their props types are exported too: `FormattedNumberProps`, `FormattedDateProps`, `FormattedTimeProps`,
`FormattedDateTimeProps` and `FormattedRelativeDateTimeProps` (shared by both relative components), plus
`MomentLike` (`{ toDate(): Date }`, the Moment shape the date components accept).

### `withDataFormat`

HOC for class components. Injects `UseDataFormatProps` as props. Usage: `export default withDataFormat(MyClass)`.

---

## Toaster

### `useToaster`

`() => ToastContextType` — returns `{ options: Partial<ToasterProps>, setOptions }`. Use `setOptions` to dynamically change toast position/style after mount.

### `ToasterProvider`

Lower-level provider. Used internally by `DSProvider`. Can be used standalone if `DSProvider` is not available.

### `TOASTER_DEFAULTS`

Default `ToasterProps`: `position: 'bottom-left'`, `reverseOrder: false`, `gutter: 8`, `containerStyle: { padding: '24px' }`, `toastOptions: { removeDelay: 200 }`.

---

## DropdownContext

Shared open-state context for `@synerise/ds-dropdown` and custom dropdowns.

### `DropdownContextProvider`

| Prop | Type | Description |
|------|------|-------------|
| `isOpen` | `boolean` | Current open state |
| `activeIndex` | `number \| null` | Currently highlighted item index |
| `setIsOpen` | `(newOpen: boolean) => void` | Open/close handler |
| `hideOnItemClick` | `string \| boolean` | Whether clicking an item closes the dropdown |

### `useDropdown`

`() => DropdownContextProps | undefined` — returns `undefined` if no `DropdownContextProvider` is in the tree.

---

## Overlay registry

Lets an app force every open DS overlay closed in reaction to an app-level event — e.g. the active workspace changed in another tab, so any modal or dropdown is now holding state bound to the previous workspace.

Overlays close through their own close paths, so consumer handlers fire, exit transitions run and focus is restored. Nothing is removed from the DOM behind React's back.

### `closeAllOverlays(options?): Promise<void>`

| Option | Type | Description |
|--------|------|-------------|
| `kinds` | `OverlayKind[]` | Restrict the sweep to these kinds. Omit to close every registered overlay. |

`OverlayKind` is `'modal' | 'drawer' | 'popover' | 'dropdown' | 'tooltip' | 'popconfirm'`.

```ts
import { closeAllOverlays } from '@synerise/ds-core';

await closeAllOverlays();                                  // everything
await closeAllOverlays({ kinds: ['modal', 'drawer'] });     // leave tooltips alone
```

Registered by `@synerise/ds-modal`, `@synerise/ds-drawer` and `@synerise/ds-popover`. Popover-level registration also covers `@synerise/ds-dropdown`, `@synerise/ds-tooltip`, `@synerise/ds-popconfirm`, and everything built on them (`ds-select`, `ds-table-new`, …).

Per kind, closing runs:

| Kind | Close path |
|------|-----------|
| `modal` | `onCancel` (awaited when it returns a promise), then the modal's internal close + `afterClose` |
| `drawer` | `onClose` |
| popover kinds | `context.onOpenChange(false, undefined, 'escape-key')` — the same funnel as pressing Escape, so `onDismiss` fires too |

### `registerOverlay(entry): () => void`

For components that render their own overlays and want to join the sweep. Call while open, use the returned function as the effect cleanup:

```ts
useEffect(() => {
  if (!isOpen) return undefined;
  return registerOverlay({ kind: 'modal', close: () => onClose() });
}, [isOpen]);
```

### `createOverlayCloseEvent<T>(target)`

Builds the stand-in event handed to `onCancel` / `onClose`, since a programmatic close has no real event. `target` and `currentTarget` are the overlay root; `preventDefault` and `stopPropagation` are no-ops.

### Behaviour worth knowing

- **Closing order is newest-registered first**, so a dropdown opened inside a modal closes before the modal.
- **Controlled overlays follow their owner.** The sweep fires `onCancel` / `onOpenChange` / `onClose`; if the owner ignores it and keeps `open` at `true`, that overlay stays open. Forcing it shut would desync the owner's state.
- **Each registration closes at most once**, so repeated calls cannot fire the same `onCancel` twice — even before React has flushed the first close. An overlay re-registers when it re-opens.
- **Tooltips are included by default** (they are popovers). Pass `kinds` to leave them alone.
- **A throwing or rejecting handler is contained** and does not stop the remaining overlays from closing.
- **`ds-select` skips its `clearQuery()`.** Escape clears a Select's search query; a registry close only closes the dropdown.
- **The registry is a module-scoped singleton**, so it relies on there being one copy of `@synerise/ds-core` at runtime. That is what the universal `peerDependencies: { "@synerise/ds-core": "*" }` guarantees — do not convert it to a hard dependency.

---

## Overlay z-index

Stacks nested overlays automatically. Before this existed, every `ds-modal` / `ds-drawer`
took the flat `zindex-modal` token (991000) and relied on DOM order — which breaks the
moment an ancestor raises itself with an explicit `zIndex`, and breaks anyway for nested
modals because React commits the **innermost** portal first, putting a child *before* its
parent in the document.

`ds-modal` and `ds-drawer` publish their own resolved z-index to their subtree; an overlay
rendered inside them derives one step above it. Read through the **React** tree, not the DOM
tree — every overlay portals to `document.body`, so a nested modal is a DOM sibling of its
parent while still being a React descendant. That is what makes this work.

### `useResolvedOverlayZIndex(zIndex?): number`

Resolves the z-index an overlay should render at:

1. an explicit `zIndex` prop always wins — the escape hatch for consumers positioning
   themselves against something outside the DS stack;
2. otherwise `OVERLAY_Z_INDEX_STEP` above the enclosing overlay;
3. otherwise the `zindex-modal` token.

### `useOverlayZIndex(): number | undefined`

The enclosing overlay's z-index, or `undefined` at the top level.

### `OverlayZIndexProvider`

| Prop | Type | Description |
|------|------|-------------|
| `value` | `number` | The resolved z-index of the overlay owning this subtree |

### `OVERLAY_Z_INDEX_STEP`

`2`. Deliberately small, and derived values are **clamped at `zindex-dropdown - STEP`
(991048)**.

The reason is that the popover family uses **flat** tokens, entirely above the modal scale:
every `PopoverContent` (popover, dropdown, select, cascader, date picker) sits at
`zindex-dropdown` **991050**, `Popconfirm` at **991055**, `Tooltip` / `HoverTooltip` /
`Tray` / menu-item tooltips at **991060**. A modal that climbed past 991050 would paint over
its own dropdowns and selects. `zindex-popper` (991010) is declared in the theme but unused in
DS — 991050 is the real floor. The clamp allows 24 levels of nesting.

### Behaviour worth knowing

- **The popover family does not consume this context**, by design. Its flat tokens are
  already above the clamped modal ceiling, so an overlay opened inside a modal is always
  above it. What is *not* solved: an overlay left open in modal N floats above modal N+1.
  That predates this mechanism. Closing it means adopting antd v5's `useZIndex` model —
  raise the step to 100 and have the popover family derive `enclosingOverlayZ + itsOffset`
  from this same context (the tokens are already antd-shaped: `+0` modal, `+30` popover,
  `+50` dropdown, `+55` popconfirm, `+60` tooltip off a 991000 base). **Until then the step
  must stay small** — a step of 100 puts a two-deep modal above `zindex-dropdown`.
- **`showModal()` has no enclosing overlay.** It renders through `setPortalContent` into the
  `DSProvider`-level `PortalRenderer`, outside any modal's React subtree, so it always gets
  the flat token. Pass `zIndex` explicitly if such a modal must stack.
- **Hidden modals still provide context.** With `destroyOnClose: false` a closed modal stays
  mounted (`display: none`); nothing is counted, values are derived, so this is harmless.
- Reaching the ceiling logs one dev-only warning and ties with the parent, so deep overlays
  fall back to DOM order rather than silently inverting.

---

## Testing utilities

Exported from the **`@synerise/ds-core/testing`** subpath, not the package root:

```ts
import { declarationsFor, renderWithProvider, sleep } from '@synerise/ds-core/testing';
```

They are not on the root entry because `renderWithProvider` imports
`@testing-library/react` as a value, which would put a test-only dependency into every
consumer's production bundle — and fail their build outright when they have not installed
it. `@testing-library/react` is an **optional** peer dependency: install it to use this
subpath, ignore it otherwise.

The subpath is declared twice on purpose: in `exports` for Node and modern TypeScript, and
in `typesVersions` for consumers still on `moduleResolution: "node"` — classic resolution
predates `exports`, so without the second entry they get `TS2307: Cannot find module
'@synerise/ds-core/testing'` while the runtime import works fine. `typesVersions` is
types-only; bundlers and Vitest never read it. **Any new subpath export must be added to
both maps**, or it silently breaks those consumers. Drop `typesVersions` once every
consumer has moved to `bundler`/`node16` resolution.

### `renderWithProvider`

RTL `render()` wrapped in `DSProvider` with sensible test defaults. Use in component tests that need i18n or theme.

### `sleep`

`(ms: number) => Promise<void>` — Promise-based delay for async tests.

### `declarationsFor` / `rulesFor`

`declarationsFor(element: Element | null, filter?: RuleFilter) => string` — the declarations of every injected
styled-components rule whose **subject** (the selector's last compound) is the element, joined with `;` (whitespace as
stylis emits it, e.g. `opacity:var(--ds-x)`). `rulesFor(element, filter?) => CssRule[]` returns the same rules as
`{ selector, declarations, condition? }`, one per selector of a selector list (`:has(a, b)` arguments stay intact;
`condition` is the enclosing `@media`/`@supports`). Use them to assert a token on one element when `toHaveStyle`
cannot: jsdom drops `var()` on numeric properties such as `opacity` and on shorthands such as `border-top`. Never
search every `<style>` in the document instead — rules persist across tests, so that passes on a rule emitted for a
different element.

`RuleFilter`:

| Field | Default | Meaning |
|-------|---------|---------|
| `state` | `'rest'` | `'rest'` keeps rules whose subject has no state pseudo-class (`:hover`, `:disabled`, `:focus-within`, …) and no pseudo-element — structural ones (`:not()`, `:has()`, `:first-child`, …) still count as rest. `'any'` keeps every rule. Any other string keeps rules whose subject contains it, e.g. `':hover'`, `':hover:before'` |
| `within` | — | An ancestor whose class must appear before the subject. Narrows to rules that reach the element through it, and lets a bare type subject match — the `.ds-icon svg` rule an Icon's `color` prop emits is read with `declarationsFor(svg, { within: icon })`. A bare type subject counts only when the compound before it matches a real ancestor of the element at or below `within`, so `.alert > span` never matches the `.alert` span itself. Throws when passed `null` |

- A rule for a descendant or sibling (`.el .child`, `.el + .x`) is **not** the element's — query the descendant instead.
- A state on an ancestor (`.wrap:hover .el`) does not make the rule a state rule; the subject decides.
- A negative assertion meant as "nowhere" (`not.toContain`) needs `state: 'any'`, or a hover rule slips past it.
- Class names match whole: `.ds-x` never matches `.ds-x-long`.

---

## Key dependencies

- `react-intl` — i18n; `LocaleProvider` wraps `IntlProvider`
- `react-dom` (peer) — `createPortal` in `PortalRenderer`
- `styled-components` — theming via `ThemeProvider`
- `react-hot-toast` — toast notifications (`Toaster` is a thin wrapper)
- `dayjs`, `moment` — date value detection in `useDataFormat`
- `@date-fns/tz` — `TZDate` + `tzOffset` for the timezone utilities. Standalone: no `date-fns` dependency and no peers, so ds-core takes no position on the consumer's `date-fns` major

## Implementation notes

- **`toasterProps` must be explicitly set** to enable the `<Toaster>` DOM element inside `DSProvider`; passing `false` (the default) skips rendering `<Toaster>` while still mounting `ToasterProvider`.
- **`ThemeProvider` merges with defaults**: `{ ..dsTheme, ..theme }` — partial overrides are safe; you cannot remove keys from the theme object.
- **The global reset has zero specificity.** `GlobalResetStyles` (injected with `GlobalTokenStyles`, outermost provider only) wraps every element selector in `:where()`, so a component's `a { color }` beats the reset's `a:hover` whatever order the stylesheets load in. A component that wants a hover colour on an `<a>` has to set it; it no longer inherits the reset's brand hover by accident of order. Colours are `var(--ds-*)` only; the spec rejects a hex or unwrapped element selector.
- **Both themes are always injected**: `GlobalTokenStyles` emits light on `:root` and dark on `[data-ds-theme="dark"]` (the same selector as the shipped `css/dark.css`). Theme switching is a single attribute flip on `<html>` — no CSS re-injection.
- **Only the outermost provider injects and owns the attribute.** A nested `DSProvider`/`ThemeProvider` renders no second copy of the token CSS, ignores its own `mode`, and gives its subtree the outer resolved mode, so `theme.tokens` always matches the CSS in effect. Separate React roots (micro-frontends) each have their own outermost provider.
- **`mode` sets `data-ds-theme` on `document.documentElement`** (not a wrapper) because DS overlays portal to `document.body` and must resolve the same tokens. `mode="system"` subscribes to a `prefers-color-scheme` media query. The provider removes the attribute it set when it unmounts or `mode` is dropped. When `mode` is omitted the provider leaves the attribute alone (app-owned) and `theme.tokens` follows it through a `MutationObserver`. Applied in a layout effect, so before the first client paint; the first render (and SSR) uses light for `'system'` and the app-owned case to keep server and client markup identical — apps that SSR should still set the attribute early (inline `<head>` script).
- **`theme.colorsOrder` follows the resolved mode** unless the `theme` prop carries its own array; the default array that `{ ...theme }` spreads along does not count as an override.
- **`theme.tokens` follows the resolved `mode`** — light or dark resolved map, keyed by CSS var name; for non-CSS consumers only (prefer `var(--ds-…)` for styling).
- **`breakpoints.xxlarge.max = 0`** — intentionally 0; `MEDIA_FROM.xxlarge` produces an unbounded min-width query.
- **Nested i18n messages** are flattened by `LocaleProvider.utils.ts` before passing to `IntlProvider`; keys use dot-notation after flattening.
- **`useDataFormat` uses `biome-ignore lint/suspicious/noExplicitAny`** in `formatValue` and `formatMultipleValues` to handle the overload dispatch pattern.
- **Data format contexts are split**: `DataFormatConfigContext` holds the raw config; `DataFormatIntlsContext` holds three `IntlShape` instances (number/date/time) derived from that config. Splitting them avoids re-creating all intl instances when only one notation changes.
- **`timeZone.utils.ts` — wall clock vs instant.** A "wall clock" is a `Date` whose *local* fields carry a reading in some other timezone; an "instant" is a real point in time. `toIsoString` encodes a wall clock into an offset-carrying ISO string, `getLocalDateInTimeZone` decodes such a string back into a wall clock, and the two are inverses. Mixing the two representations shifts a value by the browser-to-target timezone delta.
  - Both directions go through local wrappers — `getOffsetAtWallClock` and `getWallClockAtInstant`. Use them rather than reaching for `@date-fns/tz` directly, and see `utils/__specs__/timeZone.utils.spec.ts` for the transition-day coverage.
    - `asInstantInTimeZone` builds a `TZDate` from a wall clock's components, which `TZDate` reads as a reading *in* the zone — so it resolves which side of a DST transition the wall clock falls on by itself. This replaced the `asUtcFields` re-basing that `date-fns-tz@1` needed, whose `getTimezoneOffset(tz, date)` read `date`'s **UTC** fields as the wall clock to look up.
    - `tzOffset` returns **minutes** ahead of UTC, where `date-fns-tz@1`'s `getTimezoneOffset` returned **milliseconds**. Everything in the module is minutes now.
    - `tzOffset` cannot parse the `'Z'` designator and returns `NaN` for it, where `getTimezoneOffset` read it as zero. `extractTimeZoneOffset` reports a UTC-terminated string as `'Z'`, and `value.toISOString()` is the most common input to `getLocalDateInTimeZone` — so that case is normalised explicitly (`UTC_DESIGNATOR`) and pinned by a spec.
    - `dateToIsoWithOffset` delegates to `toIsoString`. It must keep the date's own fields and only stamp the zone's offset, which is what `date-fns-tz@1`'s `format({ timeZone })` did; wrapping the value in a `TZDate` instead re-reads it as an instant and shifts it by the browser-to-zone delta.
  - **A `TZDate` is not interchangeable with a wall-clock carrier.** Its getters report the same reading, but `toISOString()` emits an offset-carrying string rather than a `Z` one, and its instant is the real one rather than the re-based value callers observe today. `getLocalDateInTimeZone` therefore still returns a plain `Date`; switching that return type is a deliberate follow-up, not a drop-in.
  - `toIsoString(date, timeZone)` defaults `timeZone` to `'UTC'`, so passing `undefined` does **not** mean "leave this date alone" — it stamps `+00:00` onto the local fields. Callers that mean that must skip the call.
- **`applyTimeZoneOffset` is opt-in** (`DataFormatConfig`, default `false`) and gates the projection of an instant into the provider timezone inside `getFormattedDate`. A component that deliberately hands `formatValue` an instant should request the flag per call (`options.applyTimeZoneOffset`, which takes precedence over the config) rather than inheriting it — otherwise its output silently depends on how the consuming app is configured.
- **Uses Vitest** for testing.
