# Stepper (`@synerise/ds-stepper`)

> A horizontal or vertical step indicator with collapsible step content, status states (active/done/warning/validated), and animated height transitions.

## Package structure

```
src/
 Stepper.tsx — the design switch (useDesign): LegacyStepper, or NucleonStepper under design="nucleon"; attaches .Step
 LegacyStepper.tsx — the legacy component; clones children to inject size/orientation; renders StepDividers between horizontal steps
 NucleonStepper/ — the Nucleon adapter: NucleonStepper.tsx, .map.ts (MAPPING, reading the steps, status / size helpers),
 .styles.ts (the root's classes), __specs__/
 Stepper.types.ts — StepperProps, StepperOrientation, StepperSize, ORIENTATIONS constant
 Stepper.styles.ts — StepperWrapper, StepDivider
 index.ts — public exports (Stepper default + StepperProps type)
 Step/
 Step.tsx — step item; handles active/done/warning/validated states, AnimateHeight, tooltip icon
 Step.types.ts — StepProps
 Step.styles.ts — Step, StepWrapper, StepPrefix, StepNumber, StepName, StepLabel, StepContent
```

## Nucleon adapter

Under `DSProvider design="nucleon"` `Stepper` renders Nucleon's `Stepper` (`@synerise/nucleon/Stepper`, its styles
imported by the module). The public API is unchanged: the adapter reads the `Stepper.Step` children (Fragments
flattened) into Nucleon `items`, each step's value being its place. `LegacyStepper.tsx` is the legacy component,
unchanged. The full table is `MAPPING` in `NucleonStepper/NucleonStepper.map.ts`; the decisions are rows `stepper-NN`
of the batch-6 decision page.

- **Layout**: `orientation="vertical"` → vertical, anything else → horizontal; `size="small"` → `sm` (in a row every
  label but the active one folds, and shows in a tooltip), anything else → `md`.
- **Steps**: the circle shows the step's place (a `stepNumber` that differs warns once); `validated` → `invalid`,
  else `warning` → `warning`, else `done` → `done` (only `done` shows a check, so a done + warning step shows its
  number in the warning colour); the first `active` step is the active one (another warns once); `tooltip` → `hint`
  on the active step; `children` show under the active step in the vertical stepper only, as before. The label is
  no longer repeated in a tooltip on the circle.
- **Clicks**: when any step has `onClick`, the steps are buttons and a click runs the clicked step's `onClick`; a
  step without one does nothing (Nucleon has no per-step clickability yet).
- **Wrapped step**: an element whose only child is a `Stepper.Step` (a click `Tooltip` around a step) wraps that
  step's label instead.
- **Legacy fallback**: a child that is neither a step nor a wrapped step renders the legacy stepper in
  `LegacyDesignScope`, with the caller's nodes in `OuterDesignScope`.
- **Kept DOM contract**: the root `ol` carries `ds-stepper`, `style`, and `StepperWrapper`'s static styled-components
  class (without its CSS), so a selector on the deep-imported `StepperWrapper` still reaches it; `Stepper.styles`
  stays as it is. `ds-step` and `ds-step-content` are not kept (Nucleon renders its own `li` and panel).
- **Screen readers**: Nucleon names the list and reads "Step N" and the status; the words come from `DS.STEPPER.*`
  through react-intl, with English defaults.

## Public exports

### `Stepper` (default export)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `orientation` | `'horizontal' \| 'vertical' \| string` | `'horizontal'` | Layout direction |
| `size` | `'small' \| 'default' \| string` | `'default'` | Passed to each Step via `cloneElement` |
| `style` | `CSSProperties` | — | Inline styles on the root wrapper |
| `children` | `ReactNode` | — | `Stepper.Step` children |

Has static property:
- `Stepper.Step` — the step sub-component (see below)

### `Stepper.Step`

Not separately exported from `index.ts`; access via `Stepper.Step`. `StepProps` is also not exported.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `string \| ReactNode` | — (required) | Step label text |
| `stepNumber` | `number` | — (required) | Displayed inside the step circle (unless `done && !validated`) |
| `active` | `boolean` | — | Current active step; expands content and changes circle style |
| `done` | `boolean` | — | Completed state; shows green checkmark |
| `warning` | `boolean` | — | Warning state; yellow circle + overrides `done` checkmark to yellow |
| `validated` | `boolean` | — | Error/invalid state; red circle (highest visual priority) |
| `tooltip` | `string \| ReactNode` | — | Warning icon with tooltip shown only when `active` |
| `onClick` | `() => void` | — | Makes step clickable; shows pointer cursor |
| `children` | `ReactNode` | — | Content shown when step is active (animated height) |
| `size` | `StepperSize` | `'default'` | Injected by parent via `cloneElement` — do not pass manually |
| `orientation` | `StepperOrientation` | `'horizontal'` | Injected by parent via `cloneElement` — do not pass manually |

### `StepperProps`

Type re-export.

## Usage patterns

```tsx
import Stepper from '@synerise/ds-stepper';

// Horizontal (default)
<Stepper>
 <Stepper.Step stepNumber={1} label="Details" done />
 <Stepper.Step stepNumber={2} label="Settings" active>
 <p>Step content here</p>
 </Stepper.Step>
 <Stepper.Step stepNumber={3} label="Review" />
</Stepper>

// Vertical with click handlers
<Stepper orientation="vertical">
 <Stepper.Step stepNumber={1} label="Step A" active={step === 0} done={step > 0} onClick={() => setStep(0)}>
 ..
 </Stepper.Step>
</Stepper>
```

## Styling

`Stepper.styles.ts` and `Step/Step.styles.ts`. All colours come from `var(--ds-stepper-step-*)` tokens. Status colours use the `circle-border-<state>` / `circle-content-<state>` / `label-<state>` tokens for `validated` (`-validation`), `warning`, `done` and `active`. Priority order (highest wins visually): `validated > warning > done > active`.

`size='small'` with `orientation='horizontal'`: step labels have `max-width: 0; opacity: 0` (hidden) except for the active step, which reveals to `max-width: 100px`. Useful for compact nav bars.

## Key dependencies

- `react-animate-height` — animates `height: 0 ↔ auto` for step content collapse/expand
- `@synerise/ds-icon` — `CheckS` (done state), `WarningFillS` (tooltip icon)
- `@synerise/ds-tooltip` — label tooltip (always present, triggers on hover) and warning tooltip
- `@synerise/nucleon` — `Stepper` for the Nucleon adapter
- `react-intl` (peer) — the adapter's screen-reader labels

## Implementation notes

- **`cloneElement` injects `size` and `orientation`** — the parent `Stepper` maps over `children` and calls `cloneElement(child, { size, orientation })`. Users should not pass these props to `Stepper.Step` directly.
- **`StepDivider` is horizontal-only** — dividers between steps are rendered only when `orientation === 'horizontal'`. There is a `@ts-expect-error` in `LegacyStepper.tsx` for accessing `children.length`.
- **`wasActive` state** — `Step` tracks whether it was recently active to control `transition-delay` direction (expand vs collapse).
- **Active step label uses `::before` pseudo-element** — the bold active label is implemented via `data-label` attribute + CSS `content: attr(data-label)` on `::before`, making the actual `<span>` invisible. This prevents layout shifts when the font-weight changes.
- **`StepProps` not exported** — `StepProps` is not in `index.ts`; consumers cannot type-check `Stepper.Step` props without a deep import.
- **Uses Vitest**.
