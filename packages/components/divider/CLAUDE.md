# Divider (`@synerise/ds-divider`)

> A visual separator that renders an SVG-based horizontal or vertical line, with optional uppercase text labels above and/or below it.

## Package structure

```
src/
  Divider.tsx           — design switch: LegacyDivider, or NucleonDivider under DSProvider design="nucleon"
  LegacyDivider.tsx     — the legacy divider (renders labels + Line)
  NucleonDivider/       — the Nucleon adapter: NucleonDivider.tsx, .map.ts (mapDividerLook, MAPPING)
  Divider.types.ts      — DividerProps interface, DividerType union
  Divider.styles.ts     — Label styled component (Title from ds-typography)
  index.ts              — public exports
  components/
    Line.tsx            — SVG line element with accessibility role
    Line.styles.tsx     — styled wrapper with margin/orientation logic
    Line.const.ts       — SVG attribute presets for horizontal/vertical types
  __specs__/
    Divider.spec.tsx    — render, label, and margin tests
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Divider` renders `NucleonDivider`: a Nucleon `Separator` for a line, a Nucleon `GroupLabel` for a label. Its module imports `@synerise/nucleon/Separator/styles` and `/GroupLabel/styles`. `LegacyDivider.tsx` is the legacy component, unchanged; `src/Divider.tsx` stays the default export (deep `dist/Divider` imports keep working).

- **Kept DOM contract** (`checkDesignContract` in the spec, Nucleon design only: the legacy divider has no ref and no root class): root classes `ds-divider`, `ds-divider-line`, `ds-divider-{horizontal|vertical}`, `ds-divider-{solid|dashed}` and the caller's `className`; `style`, `data-testid` and rest props on the root; `ref` → the root (`Divider` is now a `forwardRef`; the ref is the `<h6>` of a labelled divider).
- **Mapping** (`MAPPING` in `NucleonDivider.map.ts`):
  - no label → `<Separator orientation={type} tone="default">`; `withSideMargin` → `inset="sm"` (8 px) on a horizontal line; `marginTop` / `marginBottom` → style margins on the root.
  - `labelAbove` / `labelBelow` → `<GroupLabel inset="section" render={<h6 />}>`: the label and Nucleon's dotted rule share one row, so a labelled dashed divider keeps a dotted look. Both labels → a second `GroupLabel` without a rule. A blank string is no label.
  - `hiddenLine` with a label → `GroupLabel hasRule={false}`, root classes `ds-divider ds-divider-label`; without a label → nothing, as before.
  - `type="vertical"` → a vertical Separator that stretches to its flex row, with no side margins (put it in a row with a gap).
- **Dropped** with a `[nucleon-compat]` warning: `dashed` on a line without a label (drawn solid), `color`. Recolouring overrides on `.ds-divider-line` (`color:`) stop working: the line is a background.

## Public exports

### `Divider` (default export)

Primary component. Accepts all native `HTMLDivElement` attributes via `WithHTMLAttributes` from `@synerise/ds-utils`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'horizontal' \| 'vertical'` | `'horizontal'` | Orientation of the divider line |
| `dashed` | `boolean` | `false` | Renders line as dashed (`strokeDasharray="1 2"`) instead of solid |
| `hiddenLine` | `boolean` | `false` | Hides the SVG line; only labels are rendered |
| `labelAbove` | `ReactNode` | — | Text/node rendered above the line, styled as uppercase grey `Title` level 7 |
| `labelBelow` | `ReactNode` | — | Text/node rendered below the line, styled as uppercase grey `Title` level 7 |
| `marginTop` | `number` | `0` | Top margin of the line in px |
| `marginBottom` | `number` | `0` | Bottom margin of the line in px |
| `withSideMargin` | `boolean` | — | Adds `12px` left/right margin to horizontal dividers |
| `className` | `string` | — | Forwarded to the inner `Line` wrapper element |
| `style` | `React.CSSProperties` | — | Forwarded to the inner `Line` wrapper element |

A `forwardRef`: the ref reaches the root under `design="nucleon"` only; the legacy divider exposes none.

### `DividerProps`

TypeScript interface re-exported for consumers that need to type props.

## Usage patterns

```tsx
import Divider from '@synerise/ds-divider';

// Horizontal solid line
<Divider marginTop={16} marginBottom={16} />

// Dashed with side margin
<Divider dashed withSideMargin />

// With labels
<Divider labelAbove="Section title" labelBelow="More info" withSideMargin />

// Vertical (inline)
<span>Left</span>
<Divider type="vertical" />
<span>Right</span>

// Line hidden — labels only
<Divider hiddenLine labelAbove="Category" />
```

## Styling

Styles are split between two files:
- `Divider.styles.ts` — `Label`: extends `Title` from `@synerise/ds-typography` with uppercase transform, `--ds-divider-header-text-color` colour, fixed height/margin.
- `Line.styles.tsx` — `Line` wrapper div: controls `display`, margins, width/height, and line colour (`--ds-divider-line-color-solid` / `--ds-divider-line-color-dashed`).

Vertical dividers switch to `display: inline-block` with `height: 0.9em` (relative to surrounding font size) and a fixed `8px` horizontal margin — these are not configurable via props.

## Key dependencies

- `@synerise/ds-typography` — `Title` used for label rendering
- `@synerise/ds-utils` — `WithHTMLAttributes` utility type
- `@synerise/ds-core` — not imported; its `DSProvider` injects the `--ds-divider-*` custom properties the styles read

## Implementation notes

- The line is rendered as an **SVG** (not `<hr>`). `vectorEffect="non-scaling-stroke"` keeps the stroke at exactly 2px regardless of SVG viewport scaling.
- CSS class names are added automatically to the line wrapper: `ds-divider-line`, `ds-divider-horizontal`/`ds-divider-vertical`, `ds-divider-solid`/`ds-divider-dashed`. These can be targeted in integration tests or for external overrides.
- `role="separator"` is applied to the `Line` wrapper for accessibility.
- `className` and `style` props are forwarded to the inner `Line` element, **not** to the outer React Fragment wrapper — `labelAbove`/`labelBelow` sit outside the classed element.
- Vertical divider height (`0.9em`) is hardcoded and inherits from the parent font size; there is no `height` prop.
