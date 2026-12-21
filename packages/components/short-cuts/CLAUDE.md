# ShortCuts (`@synerise/ds-short-cuts`)

> A keyboard shortcut badge component that renders a styled key cap containing either text or an icon, in two sizes and two color variants.

## Package structure

```
src/
 ShortCuts.tsx — design switch (forwardRef): LegacyShortCuts, or NucleonShortCuts under DSProvider design="nucleon"
 LegacyShortCuts.tsx — the legacy key cap
 NucleonShortCuts/ — the Nucleon adapter: NucleonShortCuts.tsx, .map.ts (mapKbdTone, MAPPING)
 ShortCuts.types.ts — ShortCutsProps (ExactlyOne<icon, children> + WithHTMLAttributes)
 ShortCuts.style.ts — Wrapper styled component with size/color/autoWidth logic
 index.ts — default export only
 __specs__/
 ShortCuts.spec.tsx — Vitest tests (2 cases: text render, icon render)
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `ShortCuts` renders `NucleonShortCuts`: a Nucleon `Kbd`. Its module imports `@synerise/nucleon/Kbd/styles`. `LegacyShortCuts.tsx` is the legacy component, unchanged.

- **Kept DOM contract** (`checkDesignContract` in the spec, Nucleon design only: the legacy cap has no ref and no root class): root `<kbd class="ds-short-cuts">` with the caller's `className`; `style`, `data-testid` and rest props on it; `ref` → the `<kbd>` (`ShortCuts` is now a `forwardRef`).
- **Mapping** (`MAPPING` in `NucleonShortCuts.map.ts`): `size` S / L → the one 20 px cap; `color` light → `tone="default"`, dark → `tone="inherit"`; `icon` → `toNucleonIcon` (ds-core) at 16 px through `--nc-icon-size`; `autoWidth` is always on (a cap grows from a 20 px square).

## Public exports

### `ShortCuts` (default export)

`ShortCutsProps = WithHTMLAttributes<HTMLDivElement, { … }> & ExactlyOne<{ icon? }, { children? }>`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `'S' \| 'L'` | `'L'` | `L` = 24px height, `S` = 18px height |
| `color` | `'light' \| 'dark'` | — | Selects the `--ds-shortcut-theme-light-*` or `--ds-shortcut-theme-dark-*` token set (bg, border, text, shadow) |
| `autoWidth` | `boolean` | — | When `false` (default), width equals height (square); when `true`, width is `auto` |
| `icon` | `ReactNode` | — | Icon to display (mutually exclusive with `children`) |
| `children` | `ReactNode` | — | Text label to display (mutually exclusive with `icon`) |

Accepts all standard `<div>` HTML attributes.

**`ExactlyOne` constraint** — TypeScript enforces that exactly one of `icon` or `children` is provided. Passing both or neither is a type error.

No type exports from `index.ts`.

## Usage patterns

```tsx
import ShortCuts from '@synerise/ds-short-cuts';
import { ArrowUpM } from '@synerise/ds-icon';

// Text shortcut
<ShortCuts size="L" color="dark">ESC</ShortCuts>

// Icon shortcut
<ShortCuts size="S" color="light" icon={<ArrowUpM />} />

// Auto-width for longer labels
<ShortCuts size="L" color="light" autoWidth>Ctrl</ShortCuts>
```

## Styling

`ShortCuts.style.ts`. The `Wrapper` is a flex `div` centered on both axes. Padding and width are computed via `getPadding()` and `getWidth()` helper functions based on `size` and `isIcon`. Background, border, text colour and box-shadow come from `--ds-shortcut-theme-{light|dark}-{bg,border,text,shadow}` tokens (the `theme` name is the Figma variant, not the colour mode). Font size is hardcoded `11px`.

## Key dependencies

- `@synerise/ds-icon` — renders the `icon` node with `size={12}` and appropriate color
- `@synerise/ds-typography` — `Text size="xsmall"` for text content

## Implementation notes

- **`icon` branch ignores `children`** — when `icon` is provided, `children` is never rendered even if passed (the `ExactlyOne` type prevents this in TypeScript but not at runtime).
- **`color` has no default value in props** — `color` is optional with no default; when omitted, the styled component's conditional `props.color === 'dark'` evaluates to `false`, rendering the light variant appearance.
- **`ShortCutsProps` not exported** — `index.ts` only exports the default component; the type is not publicly accessible without a deep import.
- **Uses Vitest**.
