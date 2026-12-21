# Switch (`@synerise/ds-switch`)

> A DS-native toggle switch (label, description, error state, tooltip). **antd-free** — `RawSwitch` is
> a DS `<button role="switch">` (formerly a re-export of antd's Switch).

## Package structure

```
src/
 Switch.tsx          — design switch: LegacySwitch or NucleonSwitch (+ re-exports RawSwitch)
 RawSwitch.tsx       — design switch: LegacyRawSwitch or NucleonRawSwitch
 LegacySwitch.tsx    — the legacy wrapper; label/description/error/tooltip
 LegacyRawSwitch.tsx — the legacy bare toggle (<button role="switch">), controlled/uncontrolled
 NucleonSwitch/      — the Nucleon adapter: NucleonSwitch.tsx, NucleonRawSwitch.tsx,
                       .map.ts (isShown, labelTooltip, MAPPING), .styles.ts, __specs__/
 RawSwitch.styles.ts — styled track (Toggle) + Handle + loading Spinner
 Switch.types.ts     — RawSwitchProps, Props (SwitchProps), SwitchSize
 Switch.styles.ts    — wrapper/label/texts + switch↔label state styling
 Switch.figma.tsx    — Figma Code Connect mappings
 index.ts            — public exports
```

> No `style/` LESS — the antd switch LESS base + mixin were reimplemented in `RawSwitch.styles.ts`.

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Switch` renders `NucleonSwitch` and `RawSwitch` renders
`NucleonRawSwitch`. `LegacySwitch.tsx` / `LegacyRawSwitch.tsx` are the legacy components, unchanged.
There is no legacy fallback: every prop has a Nucleon form. Decisions: the batch-3 decision page, rows
`switch-01` to `switch-17`.

- **Toggle**: the Nucleon `Switch` rendered as a native `<button type="button" role="switch">`
  (`isNativeButton`), so `button[role=switch][aria-checked]` still matches. It keeps the
  `ant-switch ds-switch-toggle` classes and `-checked` / `-disabled` / `-loading`, plus the caller's
  `className`. The adapter keeps the checked state (controlled when `checked !== undefined`, as before)
  and calls `onChange` / `onClick` with the next value and the button's click event, so
  `event.stopPropagation()` still works. Native attributes, `data-*` and `style` reach the button; a
  spread `type` does not. `name` and `value` are set on the button itself, so the hidden input stays
  unnamed and a form never submits it. Base UI renders a hidden checkbox input next to the button.
- **Row**: `Switch` renders a Nucleon `Choice` (control at the start) inside the `div.ds-switch` root:
  `label` → the title (`span.switch-label`), `description` → the description
  (`span.switch-description`), `errorText` → the destructive error line (`aria-invalid` on the switch;
  no red track; the `error` class stays on the toggle). The label wraps instead of ellipsing; a click on
  it toggles the switch. With no label, description, error or tooltip the root holds the bare switch,
  named by the caller's `aria-label`. `.switch-texts` and the styled parts of `Switch.styles.ts` do not
  exist under Nucleon.
- **Kept DOM contract** (`checkDesignContract` runs on `RawSwitch`, both designs): `className` and the
  ref on the `div.ds-switch` root; `style`, `data-testid`, `aria-*` and `id` on the toggle (a caller's
  `id` now reaches it). `withFormElementMargin` keeps its 16 px bottom margin.
- **loading**: a Nucleon `Spinner` sm after the switch, both in `span.ds-switch-busy`; the switch is
  disabled and `aria-busy`, the spinner `aria-hidden`. Disabled or loading fades the label and the
  description (Choice `isDisabled`).
- **tooltip / tooltipConfig**: Choice's `labelTrailing` holds the info glyph (ds-icon `InfoFillS` through
  `toNucleonIcon`) as a Nucleon `TooltipTrigger` (`data-testid="label-tooltip-trigger"`). The words are
  `tooltipConfig.title ?? tooltip`, plus `tooltipConfig.description`; other `tooltipConfig` keys warn once.
  `tooltip={null}` hides it; `tooltipIcon` stays ignored.
- Dropped: the 300 ms blur after a change (focus stays, as in Nucleon). `size` is ignored in both designs.
- Specs click through Base UI, which dispatches a `PointerEvent`: the spec stubs it, as jsdom has none.

## Public exports

```ts
export { default, RawSwitch } from './Switch';
export type { Props as SwitchProps, RawSwitchProps } from './Switch.types';
```

- `Switch` — default export, `forwardRef<HTMLDivElement, Props>`, the full wrapped component.
- `RawSwitch` — DS-native bare toggle (`forwardRef<HTMLButtonElement, RawSwitchProps>`); use when you
  need just the toggle without the DS label/description markup. Back-compatible with the antd-Switch
  surface that was actually used.
- `SwitchProps`, `RawSwitchProps` — type exports.

### `Switch`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `ReactNode` | — | **Required.** Label next to the toggle; the accessible label (via `id` linkage). |
| `description` | `ReactNode` | — | Secondary text below the label. |
| `errorText` | `ReactNode` | — | Error message; adds the `"error"` class to the toggle (turns it red). |
| `tooltip` / `tooltipIcon` / `tooltipConfig` | — | — | Tooltip via `FormFieldLabel`; `tooltip={null}` suppresses the trigger. |
| `withFormElementMargin` | `boolean` | `false` | Adds `margin: 0 0 16px` to the wrapper. |
| `className` | `string` | — | Appended to the outer wrapper (always gets `"ds-switch"`). |
| _(all `RawSwitchProps`)_ | — | — | Forwarded to the toggle; `size` is forced to `"small"`. |

### `RawSwitch` (`RawSwitchProps`)

DS-native `<button role="switch">`. Keyboard (space/enter) toggling works natively.

| Prop | Type | Description |
|------|------|-------------|
| `checked` | `boolean` | Controlled checked state. |
| `defaultChecked` | `boolean` | Initial state when uncontrolled. |
| `disabled` | `boolean` | Disables interaction. |
| `loading` | `boolean` | Shows a spinner in the handle and blocks interaction. |
| `size` | `'small' \| 'default'` | Accepted for compatibility; the DS toggle is a single fixed size (28×16). |
| `onChange` / `onClick` | `(checked: boolean, event) => void` | Fired with the **next** checked value. |
| _(native `<button>` attrs)_ | — | `id`, `name`, `onBlur`, `onFocus`, `style`, `title`, `tabIndex`, `data-*`, … are forwarded (so React-Final-Form `{...input}` spreads keep working). |

> Dropped from the antd surface (zero usage across puib/portal-next/universal-list): `checkedChildren`,
> `unCheckedChildren`, `autoFocus`.

## Styling

- Toggle: 28×16 track, 8px radius, 12×12 `var(--ds-form-switch-handle-bg)` handle. Track uses
  `--ds-form-switch-bg-default` (hover `-bg-hover`), checked `-bg-selected` (hover `-bg-selectedhover`), error
  `-bg-error`; focus-visible border `var(--ds-color-focus-base-default)`, disabled
  `opacity: var(--ds-opacity-disabled)`.
  Driven by transient `$checked` / `$error` / `$loading` props (no class selectors).
- Class hooks kept on the toggle for the interim: `ant-switch` / `ant-switch-checked` / `ant-switch-disabled`
  / `ant-switch-loading` **and** `ds-switch-toggle` / `ds-switch-checked` / … (the `ant-*` ones removed later).
- Label (`S.Label`, `FormFieldLabel` + `macro.heading`) is `var(--ds-form-label-text-color)`, faded
  when disabled (sibling selector on the styled `Toggle`). Error and description text are
  `var(--ds-form-error-text-color)` / `var(--ds-form-description-text-color)`; the description fades to
  `var(--ds-opacity-disabled)` when disabled or loading.

## Key dependencies

- `@synerise/ds-form-field` (`FormFieldLabel`), `@synerise/ds-typography` (`macro.heading`),
  `@synerise/ds-utils` (`DataAttributes`), `@synerise/ds-tooltip` (`TooltipProps`, imported by the published types), `classnames`.
- Nucleon: `@synerise/nucleon` (`Switch`, `Choice`, `Spinner`, `Tooltip`), `@synerise/ds-icon` (`InfoFillS`).

## Implementation notes

- **No antd.** `RawSwitch` is a DS `<button role="switch" aria-checked>`; controlled when `checked` is
  passed, otherwise internal state seeded by `defaultChecked`.
- `size="small"` is always passed by `Switch`; `size` does not change the toggle dimensions (fixed 28×16).
- Error: `Switch` adds the `error` class; `RawSwitch` derives its red `$error` styling from that class.
- After `onChange`, the legacy `Switch` blurs the toggle after a 300ms `setTimeout` (not under Nucleon).
- `Switch`'s `forwardRef` points at the outer wrapper `<div>`; the internal toggle ref is an
  `HTMLButtonElement`.
- Tests: Vitest (`src/__specs__/Switch.spec.tsx`, `src/NucleonSwitch/__specs__/NucleonSwitch.spec.tsx`).
