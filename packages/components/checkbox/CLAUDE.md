# Checkbox (`@synerise/ds-checkbox`)

> DS-native, antd-free checkbox with DS-specific extras (description, error text, error styling, padding control), a `Checkbox.Group`, and a three-state mode (unchecked → checked → indeterminate → unchecked) via the `tristate` prop.

## Package structure

```
src/
  Checkbox.tsx              — default export: a useDesign() switch between LegacyCheckbox and NucleonCheckbox; attaches .Group
  LegacyCheckbox.tsx        — the legacy router (CheckboxBase or CheckboxTristate), unchanged
  NucleonCheckbox/          — the Nucleon adapter: NucleonCheckbox.tsx, .map.ts (MAPPING + helpers), .styles.ts, __specs__
  Checkbox.types.ts         — CheckboxProps union, CheckboxGroupProps, event types, CheckboxValueType
  Checkbox.styles.ts        — CheckboxLabel (full visual), CheckboxWrapper, AdditionalData
  CheckboxGroup.tsx         — DS-native Checkbox.Group (context provider); Nucleon rows under design="nucleon"
  CheckboxContext.ts        — group context (value + toggle + register)
  index.ts                  — public exports
  components/
    CheckboxBase.tsx        — DS-native checkbox input (DOM + group consumption + event synthesis)
    CheckboxIndicator.tsx   — the visual box alone (CheckboxInner + CheckIcon); public
    CheckboxTristate.tsx    — three-state stateful layer on top of CheckboxBase
    useTristateState.ts     — the tristate cycle and change handler, shared by both designs
  utils/
    isTristateCheckbox.ts   — type guard: checks props.tristate === true
    nextCheckedValues.ts    — state machine: (checked, indeterminate) → [nextChecked, nextIndeterminate]
    checkedValue.ts         — maps (checked, indeterminate) → boolean | undefined for event payload
```

No LESS, no antd — the antd base + `checkbox.mixin.less` + styled overrides were inlined into `Checkbox.styles.ts`.

## Nucleon adapter

Under `DSProvider design="nucleon"`, the default `Checkbox` renders `NucleonCheckbox`: Nucleon `Checkbox` in a Nucleon `Choice` row, or bare inside a plain `<label>` when it has no words. Its module imports `@synerise/nucleon/Checkbox/styles` and `/Choice/styles`. `LegacyCheckbox.tsx` is the legacy router, unchanged; the tristate cycle lives in `components/useTristateState.ts`, which both designs use.

- **Kept DOM contract** (`checkDesignContract` in the spec, Nucleon design only: the legacy checkbox takes no ref): the root is a `<label>` with `ds-checkbox`, `ds-checkbox-wrapper`, `ant-checkbox-wrapper` (both are E2E selectors), `ds-checkbox-disabled` when disabled, and the caller's `className` and `style`; `ref` → that label (`Checkbox` is now a `forwardRef`; the legacy checkbox still ignores it). `data-*` / `aria-*` props go to the control, `span[role=checkbox]` (the legacy checkbox put them on its `<input>`; a selector that names the `input` tag needs it dropped), which also carries `ds-checkbox-box` and `ds-checkbox-box-checked` / `-indeterminate` / `-disabled`. Base UI's hidden `<input type="checkbox">` stays in sync (`checked`, `disabled`) and carries `id`, `name` and `value`, so an outside `<label htmlFor>` and `input[type=checkbox]` state checks keep working. `ds-checkbox-input`, `ds-checkbox-inner` and the other `ant-*` classes are gone.
- **Mapping** (`MAPPING` in `NucleonCheckbox.map.ts`):
  - `children`, `description`, `errorText` → `Choice` `label` (Nucleon `Label`: one line, ellipsis), `description`, `error`. The description comes first, the error under it. Only content reaches the error line (`false` / `''` do not).
  - No `children`, `description` or `errorText` → the bare `Checkbox` in a plain label; the 4 px solo padding is not rebuilt.
  - `withoutPadding` → nothing to do: Nucleon rows have no padding, so the legacy `4px 12px 8px 8px` is gone in every case. No warning.
  - `hasError` (and `errorText`) → `isInvalid` on the row and the checkbox (destructive border, `aria-invalid`).
  - `checked` / `defaultChecked` / `indeterminate` / `disabled` → `isChecked` / `isDefaultChecked` / `isIndeterminate` (dash, `aria-checked="mixed"`) / `isDisabled`. The adapter always controls the Nucleon checkbox; a `Checkbox.Group` decides checked and disabled, as before.
  - `onChange` → re-shaped from `onCheckedChange` into the legacy event `{ target: { type: 'checkbox', checked, value, name }, stopPropagation, preventDefault, nativeEvent }`.
  - `tristate` → the same cycle (`useTristateState`), unchecked → checked → indeterminate (`target.checked` `undefined`) → unchecked.
  - `value` → `String(value)` on the hidden input (the group and `onChange` keep the original value); `name`, `id` → the hidden input.
  - `autoFocus` → the control is focused on mount (React auto-focuses only form elements); `tabIndex` → the control.
- **`Checkbox.Group`** keeps its DS context (any value type, children, child order, `onChange(values[])`). Under Nucleon it renders `div.ds-checkbox-group.ant-checkbox-group` as a column spaced like ChoiceGroup's plain variant (`--nucleon-space-3`), and `options` render the same Nucleon rows. ChoiceGroup itself is not used: it takes only string `options` inside a fieldset with a legend.
- **`CheckboxIndicator`** stays the legacy box in both designs: its only DS owner, ds-button's `Checkbox`, stays legacy. It renders no DS packages. A Nucleon owner uses `CheckboxMark` from `@synerise/nucleon/Checkbox`.
- Decisions: the batch-3 decision page, rows `checkbox-01` to `checkbox-15`.

## Public exports

### `Checkbox` (default)

Smart router component. If `tristate={true}`, renders `CheckboxTristate`; otherwise renders `CheckboxBase` (under `design="nucleon"`, the Nucleon adapter above). Attaches `Checkbox.Group` as a static property. Takes a `ref` to the Nucleon root label; the legacy checkbox ignores it.

#### DS-specific props (from `BaseCheckboxProps`)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `description` | `ReactNode` | `undefined` | Helper text rendered below the checkbox with `ds-typography` `Description`. Respects `disabled` state (greyed out). |
| `errorText` | `ReactNode` | `undefined` | Error message rendered below. Also triggers the error visual on the checkbox box. |
| `hasError` | `boolean` | `undefined` | Error visual (red border) without an error text message. |
| `withoutPadding` | `boolean` | `undefined` | Removes the default `4px 12px 8px 8px` padding from the wrapper div. |

#### Mode-selector prop

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `tristate` | `true` | `undefined` | Switches to tristate mode. Changes the `onChange` event signature (see below). Cannot be `false` — omit the prop entirely for standard mode. |

Standard checkbox props are supported: `checked`, `defaultChecked`, `disabled`, `indeterminate`, `autoFocus`, `onChange`, `children`, `value`, `name`, `id`, `tabIndex`. (DS-native types — no antd inheritance.)

#### `onChange` event in tristate mode

When `tristate={true}`, `onChange` receives a `CheckboxTristateChangeEvent` instead of the standard Ant Design `CheckboxChangeEvent`. The key difference: `event.target.checked` is `boolean | undefined` — `undefined` means the indeterminate state.

#### `Checkbox.Group`

DS-native group (`CheckboxGroup`) — a context provider that child `Checkbox`es read for their checked state and toggle through. Supports `value`/`defaultValue` (controlled/uncontrolled), `onChange(checkedValues)` (ordered by child mount order, or `options` order), `options`, `disabled`, `name`. Replaces the former antd `Checkbox.Group` re-export.

### `CheckboxIndicator`

The visible box with no input or label: `CheckboxInner` plus the `CheckIcon` tick, driven by props. `CheckboxBase` renders it, and so does `Checkbox` from `@synerise/ds-button` (the table selection checkbox), so both always look the same. It has no hover or focus rules of its own — those need the interactive ancestor, so each owner adds them (`CheckboxLabel` here, `IconWrapper` in ds-button).

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `checked` | `boolean` | `undefined` | Selected fill with the tick |
| `indeterminate` | `boolean` | `undefined` | Selected fill with the bar (wins over `checked`) |
| `disabled` | `boolean` | `undefined` | Fades to `--ds-opacity-disabled` |
| `hasError` | `boolean` | `undefined` | 2px `--ds-form-control-border-error` border |
| `className` | `string` | `undefined` | Added after `ds-checkbox-inner`, so `styled(CheckboxIndicator)` works |

### Utility functions (exported)

| Export | Signature | Description |
|--------|-----------|-------------|
| `isTristateCheckbox` | `(props) => props is CheckboxTristateProps` | Type guard: returns `true` when `props.tristate === true`. |
| `nextCheckedValues` | `(checked, indeterminate) => [boolean, boolean]` | Computes the next `[checked, indeterminate]` state in the tristate cycle. |
| `checkedValue` | `(checked, indeterminate) => boolean \| undefined` | Converts internal state to the external checked value (`undefined` = indeterminate). |

### Types (exported)

| Export | Description |
|--------|-------------|
| `CheckboxProps` | `CheckboxBaseProps \| CheckboxTristateProps` — main union |
| `CheckboxBaseProps` | Ant `CheckboxProps` + `BaseCheckboxProps`, with standard `onChange` |
| `CheckboxTristateProps` | Ant `CheckboxProps` + `BaseCheckboxProps`, with `tristate: true` and tristate `onChange` |
| `BaseCheckboxProps` | DS-only additions: `description`, `errorText`, `hasError`, `withoutPadding` |
| `CheckboxIndicatorProps` | Props of `CheckboxIndicator` |
| `CheckboxTristateChangeEvent` | Tristate event type: `target.checked` is `boolean \| undefined` |
| `CheckboxTristateChangeEventTarget` | The `target` shape inside `CheckboxTristateChangeEvent` |

## Usage patterns

```tsx
import Checkbox from '@synerise/ds-checkbox';

// Standard checkbox
<Checkbox onChange={handleChange}>Label</Checkbox>

// With error and description
<Checkbox
  hasError
  errorText="This field is required"
  description="Choose at least one option"
>
  Accept terms
</Checkbox>

// Tristate (uncontrolled — cycles false → true → indeterminate)
<Checkbox
  tristate
  onChange={(e) => {
    // e.target.checked: true | false | undefined (undefined = indeterminate)
    console.log(e.target.checked);
  }}
>
  Select all
</Checkbox>

// Tristate (controlled)
<Checkbox
  tristate
  checked={someState} // boolean | undefined
  onChange={(e) => setSomeState(e.target.checked)}
>
  Select all
</Checkbox>

// Group (Ant Design pass-through)
<Checkbox.Group options={['A', 'B', 'C']} onChange={handleGroupChange} />
```

## Styling

`Checkbox.styles.ts` is pure styled-components (the shared `--ds-form-control-*` checkbox/radio tokens plus `--ds-form-label-text-color` / `--ds-form-description-text-color` / `--ds-form-error-text-color`). **Each element is its own styled-component and owns its styles** — class names are kept on the elements purely as hooks for tests and consumers, never used as styling selectors. Class hooks:

| Element / state | Class |
|-----------------|-------|
| outer wrapper | `ds-checkbox` |
| `<label>` / disabled | `ds-checkbox-wrapper` / `ds-checkbox-disabled` |
| box / checked / indeterminate / disabled | `ds-checkbox-box` / `ds-checkbox-box-checked` / `ds-checkbox-box-indeterminate` / `ds-checkbox-box-disabled` |
| `<input>` | `ds-checkbox-input` |
| visible box (`CheckboxIndicator`) | `ds-checkbox-inner` |
| `Checkbox.Group` | `ds-checkbox-group` |

The legacy `ant-*` classes are still rendered next to these, but only as an interim bridge for consumers that have not migrated yet. They are deprecated and will be removed: never target them in new code.

State is passed in as transient `$`-props by `CheckboxBase`:
- `CheckboxWrapper` — flex column container; `withoutPadding` removes default spacing.
- `CheckboxBox` — the `ds-checkbox-box` span (positioning).
- `CheckboxInput` — the visually-hidden `<input>` overlaying the box.
- `CheckboxInner` — the visible box: `--ds-form-control-bg-default` fill and `--ds-form-control-border-default` border; when `$checked` it reveals the tick, an inline `<svg>` child (`CheckIcon`, rendered by `CheckboxIndicator`) coloured via `currentColor` from `--ds-form-control-icon-selected` on `--ds-form-control-bg-selected`; a 2px bar when `$indeterminate`, a 2px `--ds-form-control-border-error` border on `$error` — kept on a checked or indeterminate box too, over the selected fill (the tick is offset by 1px so the thicker border does not shrink it). `$disabled` has no colours of its own: the box keeps its resting or selected look and fades to `--ds-opacity-disabled`.
- `CheckboxText` — the label text, `--ds-form-label-text-color` in every state (no hover or selected colour); `$disabled` fades it to `--ds-opacity-disabled`.
- `CheckboxLabel` — the `<label>`; layout + the **cross-element** rules (hover border, indeterminate hover, focus ring, disabled cursor) that reference the child styled-components (`&:hover ${CheckboxInner}`, `${CheckboxInput}:focus + ${CheckboxInner}`). Hovering an unchecked, enabled box only changes its border to `--ds-form-control-border-hover` — there is no tick preview; the rule is only emitted when `!$checked && !$indeterminate && !$disabled`. The focus ring is `--ds-form-control-border-focus`.
- `AdditionalData` — left-aligns `errorText` and `description` below the checkbox box (28px left indent to align with label text).
- `ErrorText` / `Description` — the typography elements recoloured onto `--ds-form-error-text-color` / `--ds-form-description-text-color`.

## Implementation notes

- **Tristate state machine** — the cycle is: `false` (unchecked) → `true` (checked) → `indeterminate` (represented as `undefined` to consumers) → `false`. Implemented in `nextCheckedValues`:
  - `checked=false` → `[true, false]`
  - `checked=true, !indeterminate` → `[true, true]`
  - anything else → `[false, false]`
- **`tristate` as discriminated union discriminant** — `tristate?: never | false | undefined` in `OnChangeBaseProps` vs `tristate: true` in `OnChangeTristateProps`. This means TypeScript narrows `onChange` type correctly, but `tristate={false}` is technically forbidden by the type (use omission instead).
- **Controlled tristate** — the `useEffect` in `useTristateState` syncs external `checked` to internal state. If `checked === undefined` externally, sets `indeterminate=true` and internal `checked=false`. If `checked` is boolean, sets `indeterminate=false`.
- **`CheckboxBase` and `CheckboxTristate` are NOT re-exported** from the main `index.ts` — they are internal components. Import `Checkbox` and use the `tristate` prop instead.
- **`$solo` transient prop** — `CheckboxLabel` receives `$solo={!children && !errorText && !description}`. When true, adds `padding: 4px` to keep the bare checkbox box from being flush against its container.
- **`Checkbox.Group`** is a DS-native context provider (`CheckboxGroup`). Child `Checkbox`es read the group's `value`/`toggleOption` from `CheckboxContext`; `options`-mode renders `CheckboxBase` directly (avoids a `Checkbox` ↔ `CheckboxGroup` import cycle).
- **`onChange` event is synthesised** in `CheckboxBase` from the native input change: `{ target: { value, name, checked }, stopPropagation, preventDefault, nativeEvent }` — antd-compatible shape.
