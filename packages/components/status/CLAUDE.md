# Status (`@synerise/ds-status`)

> A pill-shaped status badge component that wraps `@synerise/ds-tag` with a `STATUS_NEUTRAL` shape, supporting predefined semantic types and a `custom` type with arbitrary colour.

## Package structure

```
src/
 Status.tsx — `useDesign()` switch → LegacyStatus or NucleonStatus (forwardRef)
 LegacyStatus.tsx — the legacy component; forwardRef wrapper around Tag
 NucleonStatus/ — the Nucleon adapter: NucleonStatus.tsx, .map.ts (mapStatusLook, mapStatusTone, MAPPING), __specs__/
 Status.types.ts — StatusProps, StatusType
 Status.styles.ts — StatusTag styled Tag with type-to-colour mapping
 index.ts — public exports
 __specs__/
 Status.spec.tsx — Vitest tests
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Status` renders `NucleonStatus`: a Nucleon `Tag` with `size="sm"` and
`variant="outline"`, Nucleon's recipe for an object's status (`@synerise/nucleon/Tag/styles` is imported by the
module; it renders Nucleon's Tag directly, not through `@synerise/ds-tag`). `LegacyStatus.tsx` is the legacy
component, unchanged.

- **Kept DOM contract** (`checkDesignContract` in the spec, both designs): root `ds-tag ds-status` classes plus the
  caller's `className`, and `data-testid="tag"` unless the caller passes its own (both came from `@synerise/ds-tag` in
  the legacy root, and selectors and E2E suites rely on them); `style`, HTML attributes and `ref` on the root, which
  is now a `<span>` (a `<button type="button">` when `onClick` is set).
- **Mapping** (`MAPPING` in `NucleonStatus.map.ts`): `label` → the tag's label; `type` → `tone`: primary / info →
  info, success → success, warning → warning, danger → destructive, default / disabled → neutral (an unknown type is
  neutral, as before; `disabled` is a state, so no 50 % opacity). `onClick` renders the tag as a button.
- `dashed` is dropped with a one-time `[nucleon-compat]` warning (no dashed border in Nucleon).
- **Legacy fallback**: `type="custom"` (a free `color`) renders the legacy status, with a warning, inside ds-core's `LegacyDesignScope`, so its ds-tag `Tag` renders legacy too.

## Public exports

### `Status` (default export)

`forwardRef<HTMLDivElement, StatusProps>` — ref targets the root `<div>`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `StatusType` | `'primary'` | Semantic type; controls border/text colour. An unknown value renders as `neutral` |
| `label` | `string` | — | **Required.** Text inside the badge |
| `color` | `string` | — | Custom colour (only effective when `type='custom'`) |
| `dashed` | `boolean` | — | Renders a dashed border instead of solid |
| `onClick` | `() => void` | — | Click handler |

`StatusProps` extends `WithHTMLAttributes<HTMLDivElement, ..>` — all standard HTML div attributes are forwarded to the root element.

### `StatusType`

```ts
type StatusType =
 | 'primary' // info variant
 | 'success' // success variant
 | 'warning' // warning variant
 | 'danger' // error variant
 | 'info' // info variant (same as primary)
 | 'disabled' // neutral variant
 | 'default' // neutral variant
 | 'custom'; // uses color prop
```

### `StatusProps`

Full props type, re-exported as a named type.

## Usage patterns

```tsx
import Status from '@synerise/ds-status';

<Status type="success" label="Active" />
<Status type="danger" label="Failed" onClick={handleClick} />
<Status type="custom" color="#FF5733" label="Custom" dashed />
```

## Styling

`StatusTag` in `Status.styles.ts` extends `@synerise/ds-tag`. `TYPE_TO_TOKEN_VARIANT` maps `type` to a status-pill variant (`primary`/`info` → `info`, `danger` → `error`, `default`/`disabled` → `neutral`, …), and the text and border use `--ds-status-pill-variant-<variant>-text` / `-border-solid|dashed`. An unknown `type` falls back to `neutral`. For `type='custom'` no colour style is applied — the `color` prop is passed directly to `Tag`. Root element always receives `ds-status` class plus any passed `className`. `type` stops at `StatusTag` (`shouldForwardProp`) and never reaches the DOM.

## Key dependencies

- `@synerise/ds-tag` — base `Tag` component rendered with `shape={TagShape.STATUS_NEUTRAL}` and `asPill`
- `@synerise/ds-utils` — `WithHTMLAttributes` type helper

## Implementation notes

- **`info` and `primary` both map to the `info` status-pill variant** — they are functionally identical in the current colour mapping.
- **`disabled` and `default` both map to the `neutral` status-pill variant** — functionally identical.
- **`custom` type**: pass `color` prop for the badge colour; without it the badge renders unstyled (no colour CSS applied).
- **Uses Vitest** for testing.
