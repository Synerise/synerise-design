# Radio (`@synerise/ds-radio`)

> DS-native, antd-free radio: a `label` prop (renders via `FormFieldLabel`), a `description` below the radio, a context-based `Radio.Group`, a segmented `Radio.Button`, and group-level `fullWidth`/`big` layout variants.

## Package structure

```
src/
 Radio.tsx — assembles Radio + .Group + .Button as useDesign() switches (legacy or Nucleon)
 RadioButtonSwitch.tsx — the Radio.Button switch (a Toggle inside a Nucleon button group, legacy elsewhere)
 Radio.types.ts — RadioProps, RadioGroupProps, RadioButtonProps, RadioChangeEvent, RadioValueType
 Radio.styles.tsx — legacy styled-components (RadioLabel = radio-dot visual; RadioGroupWrapper = layout + segmented buttons)
 LegacyRadioGroup.tsx — the legacy DS-native Radio.Group (single-select context provider)
 RadioContext.ts — group context (value + onChange), shared by both designs
 components/
   LegacyRadioBase.tsx — the legacy radio input (exports RadioBase: DOM + group consumption + event synthesis)
   RadioButton.tsx — segmented button-style radio
 NucleonRadio/ — the Nucleon adapter (see "Nucleon adapter" below)
   NucleonRadio.tsx — a Radio as Nucleon Choice + Radio
   NucleonRadioGroup.tsx — Radio.Group as Nucleon RadioGroup, a button group, or the legacy group for a mixed one
   NucleonRadioButtonGroup.tsx — a group of buttons as a Nucleon segment ToggleGroup
   NucleonRadioToggle.tsx — Radio.Button inside it, as a Nucleon Toggle
   NucleonRadioButton.tsx — Radio.Button elsewhere: the legacy button in LegacyDesignScope
   NucleonRadioContext.ts — the radios' registry inside a Nucleon group; the button-group flag
   NucleonRadio.map.ts — MAPPING, value keys, button detection, group layout, button-group size
   NucleonRadio.styles.ts — the fullWidth row, the ds-radio-box hook wrapper, the info glyph size, the ToggleGroup
 index.ts — public exports
 __specs__/ — Vitest tests (NucleonRadio/__specs__ for the adapter)
```
No LESS, no antd — antd's base + `radio.mixin.less` were inlined into `Radio.styles.tsx`.

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Radio`, `Radio.Group` and a group of `Radio.Button`s render Nucleon. The legacy files are unchanged (`LegacyRadioGroup.tsx`, `components/LegacyRadioBase.tsx`,
`components/RadioButton.tsx`, `Radio.styles.tsx`, which stays so a deep `dist/Radio.styles` import still resolves).
Nucleon's Choice, Radio, Toggle, Icon and Tooltip styles are imported by the module.

- **Radio** → Nucleon `Choice` (a `<label>` row) around a Nucleon `Radio`. `label` (or the deprecated `children`) is
  the Choice title (one line, truncated), `description` its description, `disabled` (or the group's) its
  `isDisabled`. `tooltip` / `tooltipConfig` → an info glyph in `labelTrailing` with a Nucleon `Tooltip`
  (`tooltipConfig.title` wins; its other props are dropped with a `[nucleon-compat]` warning); the trigger is a
  `span[data-testid="label-tooltip-trigger"]`, since a button inside the row's `<label>` would take its clicks.
- **Radio.Group** → Nucleon `RadioGroup` (the atom), not `ChoiceGroup`: ChoiceGroup takes `options` only, inside a
  fieldset with a legend and a panel, while DS groups take children. `options` render the same rows. `fullWidth`
  lays the options out in one full-width row, equal widths, 16 px apart; `big` is dropped with a warning; `size`
  and `buttonStyle` only ever styled buttons.
- **Values** are keyed as `String(value)` for Nucleon (the hidden input's `value` stays `String(value)`), but
  `onChange`'s `target.value` is the radio's own value, booleans and numbers included. Two values with the same
  string in one group (`1` and `'1'`) would clash.
- **onChange**: the event is synthesised as before from Nucleon's change (click, row click, arrow keys). Inside a
  group each radio registers how it selects itself (`NucleonRadioContext`), so its own `onChange` still fires
  before the group's.
- **Stand-alone radios** (`checked` / `defaultChecked`, no group) get a Nucleon `RadioGroup` of one, rendered as a
  span in the row's control slot: a Base UI radio is only checkable inside a group.
- **Button groups** — a `Radio.Group` with `optionType="button"` and `options`, or whose children are all
  `Radio.Button`s (looked for through fragments, not inside other components), renders Nucleon's segment
  `ToggleGroup`, single choice: each button is a `Toggle` (a `<button>` with `aria-pressed`, no radio input),
  pressed when it holds the group's value. A click on an unpressed one fires its own `onChange`, then the group's,
  with the same `RadioChangeEvent` as before; a click on the pressed one does nothing. `size` small / middle / large
  → `sm` / `md` / `lg`; `big` with `fullWidth` → `lg` and a warning; `fullWidth` stretches the group and its cells;
  `buttonStyle` (solid / outline) has no Nucleon counterpart and only names the class hooks; `name` warns, as there
  is no input to carry it. Kept hooks: the group's `ds-radio-group`, `ant-radio-group` and the style classes, each
  button's `ds-radio-button`, `ant-radio-button-wrapper` and their checked / disabled classes; a button's `data-*`
  land on the `<button>`.
- **Legacy fallback** — a lone `Radio.Button` renders the legacy button inside `LegacyDesignScope`, its children in
  the outer design (`withOuterDesign`). A `Radio.Group` mixing `Radio.Button`s with other children (or
  `optionType="button"` with non-button children) renders `LegacyRadioGroup` in `LegacyDesignScope`, with its
  children back in the outer design, so a `<Radio>` among them still renders Nucleon.
- **Kept DOM contract** (no `checkDesignContract`: Radio has no ref, and its `data-*` / `aria-*` / `id` went to the
  input, not the root, so the spec checks this instead): the row root carries `ds-radio-field ds-radio
  ant-radio-wrapper` plus `ds-radio-checked` / `ds-radio-disabled`, the caller's `className`, `style`, `onClick`
  and `styled()` overrides; a `display: contents` `span.ds-radio-box.ant-radio` (with its state classes) wraps the
  circle (`ds-radio-inner ant-radio-inner`) and Base UI's hidden `<input type="radio">`; `data-*`, `aria-*` and
  `tabIndex` go to the Nucleon radio, `id` to the hidden input (Base UI's choice; the legacy input had it too), and
  `autoFocus` focuses the radio on mount. Unset `id` / `tabIndex` are not passed at all: an explicit `undefined`
  overrides Base UI's roving tab stop and leaves the group with none. The group root keeps `ds-radio-group`
  (`ant-radio-group`, `ds-radio-group-{outline|solid}`) and forwards `id`, `style`, focus / blur / mouse handlers
  and `data-*` / `aria-*` / `role` only.
- `MAPPING` in `NucleonRadio.map.ts` lists every row; the decisions are on the batch-3 decision page.

## Public exports

### `Radio` (default export)

Compound component: `Radio` + `Radio.Group` + `Radio.Button`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `ReactNode` | `undefined` | Renders label text via `FormFieldLabel`. Takes precedence over `children` |
| `tooltip` | `ReactNode` | `undefined` | Info-icon tooltip next to `label` (via `FormFieldLabel`). Use it instead of nesting a `FormFieldLabel` in `children`: that renders a second `<label>`, and clicks on its text no longer select the radio |
| `tooltipConfig` | `TooltipProps` | `undefined` | Tooltip config for `tooltip`, as on `FormFieldLabel` |
| `description` | `ReactNode` | `undefined` | Additional text rendered below the radio in small grey text |
| `children` | `ReactNode` | `undefined` | **@deprecated** — use `label` instead. Only rendered when `label` is not provided |
| `checked` | `boolean` | `undefined` | Controlled checked state |
| `defaultChecked` | `boolean` | `undefined` | Initial uncontrolled checked state |
| `disabled` | `boolean` | `undefined` | Disables the radio; also dims `label` and `description` to 40% opacity |
| `value` | `any` | `undefined` | Value used by `Radio.Group` for comparison |
| `autoFocus` | `boolean` | `undefined` | Focuses the input on mount |
| `value`, `name`, `id`, `autoFocus`, `tabIndex`, `onChange` | — | — | DS-native props (no antd inheritance). `onChange` receives a `RadioChangeEvent` (`target.value`, `target.checked`). |

### `Radio.Group`

DS-native single-select context provider:

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `fullWidth` | `boolean` | `undefined` | Makes the group `display: flex; width: 100%` — each radio button gets `flex: 1` |
| `big` | `boolean` | `undefined` | When combined with `fullWidth`, sets button height to `48px` instead of `32px` |
| `size` | `'small' \| 'middle' \| 'large'` | `'middle'` | Segmented `Radio.Button` height: `small` 24px · `middle` 32px · `large` 40px |
| `id`, `role`, `onFocus`, `onBlur`, `onMouseEnter`, `onMouseLeave` | — | — | Forwarded to the group wrapper. `onBlur` matters to form libraries — it is what marks the field touched |
| `data-*` / `aria-*` | — | — | Forwarded to the wrapper. Other unknown props are **not** — spreading a form field bag passes `type`/`checked`, which would warn on a `div` |
| + DS `RadioGroupProps` | — | — | `value`, `defaultValue`, `onChange`, `options`, `optionType`, `buttonStyle`, `disabled`, `name` (DS-native, no antd inheritance) |

### `Radio.Button`

DS-native segmented button-style radio (replaces the former `AntdRadio.Button` re-export). Reads the `Radio.Group` context; styled by the group as a connected segment. Use for segmented/toggle-button radio groups (`optionType="button"` or explicit `<Radio.Button>` children).

### Types exported

| Type | Description |
|------|-------------|
| `RadioProps` | Props for `Radio` |
| `RadioGroupProps` | Props for `Radio.Group` |
| `Props` | **@deprecated** alias for `RadioProps` |

## Usage patterns

```tsx
import Radio from '@synerise/ds-radio';

// Basic radio with label and description
<Radio.Group value={selected} onChange={(e) => setSelected(e.target.value)}>
 <Radio value="a" label="Option A" description="Some extra context" />
 <Radio value="b" label="Option B" />
</Radio.Group>

// Full-width button group
<Radio.Group value={tab} onChange={(e) => setTab(e.target.value)} fullWidth big>
 <Radio.Button value="list">List</Radio.Button>
 <Radio.Button value="grid">Grid</Radio.Button>
</Radio.Group>

// Shorthand options
<Radio.Group options={['A', 'B', 'C']} value={val} onChange={handleChange} />
```

## Styling

Styles live in `Radio.styles.tsx`. **Each element is its own styled-component and owns its styles** — class names are kept on the elements purely as hooks for tests and consumers, never used as styling selectors; state is passed in as transient `$`-props. Class hooks:

| Element / state | Class |
|-----------------|-------|
| outer wrapper | `ds-radio-field` |
| `<label>` / checked / disabled | `ds-radio` / `ds-radio-checked` / `ds-radio-disabled` |
| dot / checked / disabled | `ds-radio-box` / `ds-radio-box-checked` / `ds-radio-box-disabled` |
| `<input>` / visible circle | `ds-radio-input` / `ds-radio-inner` |
| `Radio.Button` / checked / disabled | `ds-radio-button` / `ds-radio-button-checked` / `ds-radio-button-disabled` |
| `Radio.Button` inner span / checked / disabled | `ds-radio-button-inner` / `ds-radio-button-inner-checked` / `ds-radio-button-inner-disabled` |
| `Radio.Button` `<input>` | `ds-radio-button-input` |
| `Radio.Group` / `buttonStyle` | `ds-radio-group` / `ds-radio-group-{outline\|solid}` |

The legacy `ant-*` classes are still rendered next to these, but only as an interim bridge for consumers that have not migrated yet. They are deprecated and will be removed: never target them in new code.

The dot uses the `var(--ds-form-control-*)` tokens it shares with checkbox, the texts the shared `form-*` text tokens:
- `var(--ds-form-description-text-color)` — `Description` text colour; `RadioText` is `var(--ds-form-label-text-color)` in every state. `opacity: var(--ds-opacity-disabled)` is applied on `disabled` to `Description`/`RadioText`/`RadioInner`
- `Label` extends `FormFieldLabel` from `@synerise/ds-form-field`
- radio dot: `RadioBox` / `RadioInput` / `RadioInner` / `RadioText`. `RadioInner` is the 16px circle (`var(--ds-form-control-bg-default)` fill, `var(--ds-form-control-border-default)` border; on `$checked` a `var(--ds-form-control-bg-selected)` border and dot scaled in). `$disabled` has no colours of its own — the circle keeps its resting or selected look and fades. `RadioLabel` holds the cross-element hover + focus-ring rules (`var(--ds-form-control-border-hover)` on an enabled input's hover; `${RadioInput}:focus + ${RadioInner}`, `var(--ds-form-control-bg-default)` centre once `$checked`).
- segmented button: `RadioButtonLabel` (+ `RadioButtonInput`) owns the full segment visual including the connected-border `:first-child`/`:last-child` rules and the `$solid`/`$checked`/`$disabled` variants — driven by `$`-props read from the group context, not by group-level class selectors. It follows Button Toggle on the button tokens: unselected (incl. hover and focus) is `var(--ds-buttons-variant-secondary-*)`, selected solid is `var(--ds-buttons-variant-primary-*)`, selected outline is `var(--ds-color-background-brand-subtle)` + `var(--ds-color-text-brand-default)` with a `var(--ds-color-border-brand-default)` border.
- `RadioGroupWrapper` is `inline-block` (vertical stacking) and, with `fullWidth`, switches to flex and stretches `${RadioLabel}`/`${RadioButtonLabel}` (`big` → 48px height).
- `AdditionalData` is the margin wrapper for `Description`

All styling is in `Radio.styles.tsx` (no LESS).

## Key dependencies

- DS-native (no antd) — radio + `Radio.Group` (context) + `Radio.Button` reimplemented in `src/`
- `@synerise/ds-form-field` — `FormFieldLabel` used for the `label` prop rendering
- `@synerise/ds-typography` — `macro.small` applied to `Description` font size

## Implementation notes

- **`label` vs `children`**: `label` takes precedence — if `label` is set, `children` is ignored entirely. `children` is marked `@deprecated` in the type file.
- **`Radio.Button` is DS-native**: reads `RadioContext` for checked state; the segment visual (connected borders, checked, focus, `buttonStyle` solid/outline) is styled by `RadioGroupWrapper`.
- **`onChange` order (antd parity)**: a child's own `onChange` fires *before* the group's, for both `Radio` and `Radio.Button`. Consumers let both handlers write the same state and rely on the group's write landing last — reversing the order silently flips last-writer-wins. Covered by tests in `__specs__`.
- **`RadioChangeEvent`** is synthesised from the native input change. The child builds `target` from its own props (`value`, `checked`, `name`, `disabled`, `type: 'radio'`, `id`/`autoFocus`/`tabIndex` on `Radio`, plus any `data-*`/`aria-*` it was given) and hands it to the group, as antd's rc-checkbox did — so consumers can read more than the value. `target.value` is `RadioValueType` (consumers needing a narrower type cast it — antd typed it `any`).
- **`AdditionalData` styled-component** is marked `@deprecated` in its source comment but is still the live wrapper div for `Description` — the comment is misleading.
- **Uses Vitest** for testing. The adapter spec stubs `PointerEvent` (missing in jsdom), which Base UI's radio dispatches on click.
