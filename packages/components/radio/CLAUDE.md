# Radio (`@synerise/ds-radio`)

> DS-native, antd-free radio: a `label` prop (renders via `FormFieldLabel`), a `description` below the radio, a context-based `Radio.Group`, a segmented `Radio.Button`, and group-level `fullWidth`/`big` layout variants.

## Package structure

```
src/
 Radio.tsx — assembles Radio (= RadioBase) + .Group + .Button
 Radio.types.ts — RadioProps, RadioGroupProps, RadioButtonProps, RadioChangeEvent, RadioValueType
 Radio.styles.tsx — styled-components (RadioLabel = radio-dot visual; RadioGroupWrapper = layout + segmented buttons)
 RadioGroup.tsx — DS-native Radio.Group (single-select context provider)
 RadioContext.ts — group context (value + onChange)
 components/
   RadioBase.tsx — the radio input (DOM + group consumption + event synthesis)
   RadioButton.tsx — segmented button-style radio
 index.ts — public exports
 __specs__/Radio.spec.tsx — Vitest tests
```

No LESS, no antd — antd's base + `radio.mixin.less` were inlined into `Radio.styles.tsx`.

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
- **Uses Vitest** for testing.
