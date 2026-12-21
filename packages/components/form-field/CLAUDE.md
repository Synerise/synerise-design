# FormField (`@synerise/ds-form-field`)

> A form field wrapper that composes a label/right-side header bar above any input element, plus optional description and error text below.

## Package structure

```
src/
 FormField.tsx — useDesign() switch: LegacyFormField, or NucleonFormField under design="nucleon"
 LegacyFormField.tsx — the legacy root; composes ContentAboveElement + children + ContentBelowElement
 FormField.types.ts — all types; exported from index
 FormField.styles.ts — legacy styled-components (note: .ts not .tsx)
 index.ts — default export + named component + type exports
 components/
 FormFieldLabel.tsx, ContentAboveElement.tsx, ContentBelowElement.tsx — useDesign() switches
 LegacyFormFieldLabel.tsx — <label> with optional tooltip icon (InfoFillS)
 LegacyContentAboveElement.tsx — label + rightSide row; renders nothing when both are absent
 LegacyContentBelowElement.tsx — errorText + description column; renders null when both absent
 index.ts — re-exports the three sub-components
 NucleonFormField/ — the Nucleon adapter: NucleonFormField.tsx, NucleonFormFieldLabel.tsx,
 NucleonContentAbove.tsx, NucleonContentBelow.tsx, useIsTruncated.ts, .map.ts (MAPPING,
 labelTooltip, hasFrame), .styles.ts (LEGACY_HOOKS, label row, error region), __specs__/
 __specs__/
 FormField.spec.tsx — render + interaction tests (Vitest)
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `FormField`, `FormFieldLabel`, `ContentAboveElement` and `ContentBelowElement`
render Nucleon parts (`@synerise/nucleon/FormField`, `Label`, `Description`, `Tooltip`, `Text`; their styles are
imported by the modules). The `Legacy*.tsx` files are the legacy components, unchanged. There is no legacy fallback.

- **Frame**: with a `label`, `rightSide`, `description` or `errorText`, the root is a Nucleon `FormField` (an 8 px
  column) holding the label row, a `div` around `children`, the description and the error. The adapter renders each
  part itself rather than through FormField's `label` / `description` / `error` props: legacy controls never register
  with Base UI's Field, so its label's `for` would point at an id nothing has, and its lines are `<p>`s.
- **Bare field**: with only `children` (how every input and select wraps its control), the root stays two plain
  `div`s, so the wrapped control's box does not change.
- **Kept DOM contract**: `className`, `style` and the other div attributes on the root (a `styled(FormField)` override
  still lands), root class `ds-form-field`. Neither design takes a `ref`, so the spec checks the contract by hand
  instead of `checkDesignContract`. Each Nucleon part also carries its legacy twin's **static styled-components
  class** (`LEGACY_HOOKS`: FormFieldWrapper, FormFieldComponent, ContentAbove, FormFieldLabelWrapper + typography
  Label, ErrorText + typography ErrorText, Description + typography Description, ContentBelow, RightSide,
  IconWrapper), in the same element types and order (label row `div`, then the control `div`; error and description
  `div`s). E2E selectors and app styles written against `${ErrorText}` and the like keep matching; the legacy CSS
  sits on the generated class and does not come with them. Stable classes: `ds-form-field-label-row`,
  `ds-form-field-label`, `ds-form-field-tooltip`, `ds-form-field-right-side`, `ds-form-field-control`,
  `ds-form-field-description`, `ds-form-field-error`, `ds-form-field-error-region`, `ds-form-field-below`.
- **Mapping** (`MAPPING` in `NucleonFormField.map.ts`): `label` → Nucleon `Label` with `htmlFor` = `id` (or `useId()`);
  a label that is cut off shows its whole text in a Nucleon `Tooltip` while it overflows (`useIsTruncated`);
  `tooltip` / `tooltipConfig` → `InfoFillS` (via `toNucleonIcon`) in the Label's `trailing` slot, as a `span` trigger
  with `data-testid="label-tooltip-trigger"`, opening a Nucleon `Tooltip` with `tooltipConfig.title ?? tooltip` and
  `tooltipConfig.description`; `rightSide` → muted `Text size="sm"` at the far end of the label row, outside the
  `<label>`; `description` → `Description` rendered as a `div`; `errorText` → `Description tone="destructive"` as a
  `div`, in an always-rendered `aria-live="polite"` region (4 px under the description, Nucleon's rule) and the root
  invalid. Nucleon order: the description first, then the error; both show.
- Other `tooltipConfig` props (placement, trigger, type…) are dropped with a one-time `[nucleon-compat]` warning.
- `FormFieldLabel` on its own: label wins over children, nothing without either; `className`, `style` and label
  attributes go on the `<label>` (event handlers run alongside the name tooltip's); `styled(FormFieldLabel)` overrides
  still land. `ContentAboveElement` / `ContentBelowElement` on their own keep their empty cases; the latter is a
  4 px column, description first.
- Packages that render `FormFieldLabel` or `FormField` and are not adapted yet show these Nucleon parts in their
  legacy layout under `design="nucleon"`; inside an adapter's `LegacyDesignScope` they stay legacy.

## Public exports

### `FormField` (default)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `ReactNode` | `undefined` | Label text/node above the field. |
| `tooltip` | `ReactNode` | `undefined` | Info tooltip content shown next to the label (renders `InfoFillS` icon trigger). |
| `tooltipConfig` | `TooltipProps` | `undefined` | Extra config merged into the Tooltip (overrides `title`, `placement`, `trigger`, etc.). |
| `id` | `string` | auto (`useId()`) | `htmlFor` of the label. Auto-generated via `useId()` when omitted. |
| `rightSide` | `ReactNode` | `undefined` | Content rendered at the far right of the label row (e.g. character counter, link). |
| `description` | `ReactNode` | `undefined` | Helper text below the field. |
| `errorText` | `ReactNode` | `undefined` | Error message below the field. Shown above `description` when both are present. |
| `children` | `ReactNode` | `undefined` | The actual form control (input, select, etc.). |

All standard `HTMLDivElement` attributes are accepted and spread onto the root wrapper via `WithHTMLAttributes<HTMLDivElement, ..>`.

### `FormFieldLabel`

Standalone `<label>` component with optional tooltip icon. Can be used independently when the full `FormField` wrapper isn't needed.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `ReactNode` | `undefined` | Label content. Takes priority over `children`. |
| `children` | `ReactNode` | `undefined` | Fallback label content when `label` is not provided. |
| `tooltip` | `ReactNode` | `undefined` | Tooltip content (triggers `InfoFillS` icon). |
| `tooltipConfig` | `TooltipProps` | `undefined` | Extra Tooltip props (merges with defaults: `placement="top"`, `trigger="hover"`). |
| `id` | `string` | `undefined` | Passed to `htmlFor` on the `<label>`. |

Accepts all `HTMLLabelElement` attributes via `WithHTMLAttributes<HTMLLabelElement, ..>`.

Renders nothing if neither `label` nor `children` is provided.

### `ContentAboveElement`

Renders the label + right-side row. Exported for cases where you need just the header bar without the full `FormField` wrapper.

Props: `ContentAboveProps` = `BaseLabelProps` + `{ rightSide?: ReactNode }`.

Renders an empty fragment when both `label` and `rightSide` are falsy.

### `ContentBelowElement`

Renders error text and/or description. Exported for standalone use.

Props: `ContentBelowProps` = `{ errorText?: ReactNode; description?: ReactNode }`.

Returns `null` when both props are absent.

### Exported types

| Type | Description |
|------|-------------|
| `FormFieldProps` | Full props for `FormField` (div attributes + all field props) |
| `FormFieldLabelProps` | Props for `FormFieldLabel` (label attributes + label/tooltip props) |
| `FormFieldCommonProps` | `label?`, `tooltip?`, `tooltipConfig?`, `description?`, `errorText?` — useful for composing other components that embed a FormField-style header+footer |
| `ContentAboveProps` | `BaseLabelProps` + `rightSide?` |
| `ContentBelowProps` | `errorText?` + `description?` |
| `BaseLabelProps` | `label?`, `tooltip?`, `tooltipConfig?`, `id?` |

## Usage patterns

```tsx
import FormField from '@synerise/ds-form-field';

// Minimal — just wraps a child input
<FormField label="Email">
 <Input />
</FormField>

// Full usage
<FormField
 label="Email"
 tooltip="We'll use this for account recovery"
 rightSide="Optional"
 description="Use your work email"
 errorText="Invalid email format"
>
 <Input status="error" />
</FormField>

// Custom id (links label to input)
<FormField label="Username" id="username-input">
 <input id="username-input" />
</FormField>

// Standalone label with tooltip
import { FormFieldLabel } from '@synerise/ds-form-field';
<FormFieldLabel label="Name" tooltip="Your full name" id="name" />

// Just the below-field section
import { ContentBelowElement } from '@synerise/ds-form-field';
<ContentBelowElement errorText="Required" description="Min 8 chars" />
```

## Styling

Styles live in `FormField.styles.ts` (note: `.ts`, not `.tsx`). Uses `@synerise/ds-typography` styled components:
- `FormFieldWrapper` only adds `display: flex; flex-direction: column; gap: 8px` when `hasContent` is `true` (`label || rightSide || description || errorText` is truthy). A field with only `children` has no extra wrapper styles.
- `FormFieldLabelWrapper` extends `Label` from ds-typography and applies `macro.heading` typography, coloured `var(--ds-form-label-text-color)`.
- `RightSide` is right-aligned, `font-weight: 500`, `color: var(--ds-form-field-text-counter)`.
- `ErrorText` extends `BaseErrorText` with `margin: 0` override, coloured `var(--ds-form-error-text-color)`.
- `Description` extends `BaseDescription`, coloured `var(--ds-form-description-text-color)`.
- These three `form-*` tokens are shared with checkbox, radio and switch, so a label/description/error change in the tokens reaches every form control.

## Key dependencies

- `@synerise/ds-tooltip` — wraps the info icon next to the label
- `@synerise/ds-typography` — `Label`, `Description`, `ErrorText`, `macro.heading` used in styles
- `@synerise/ds-icon` — `InfoFillS` icon in the tooltip trigger
- `@synerise/ds-utils` — `WithHTMLAttributes` utility type

## Implementation notes

- **Auto-generated `id`** — `useId()` creates a stable `id` when none is provided; this is passed to `FormFieldLabel` as `htmlFor` so the label always associates with its input. Pass an explicit `id` only when you need it to match an existing element's `id`.
- **`label` vs `children` in `FormFieldLabel`** — `label` takes priority: the component renders `{label || children}`. Both are provided as tooltip content via `ellipsis={{ tooltip: label || children }}`.
- **`ContentAboveElement` renders `<S.RightSide>` unconditionally** — when `rightSide` is `undefined` the `RightSide` div is still in the DOM (empty). This is harmless but adds an empty element.
- **`errorText` renders before `description`** — in `ContentBelowElement`, error always appears above the description.
- **`tooltipConfig` spread** — props are applied as `{title: tooltip, placement: "top", trigger: "hover", ..tooltipConfig}`, so `tooltipConfig` can override defaults including `title`.
- **Uses Vitest** (`vitest run`).
