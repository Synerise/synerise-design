# Loader (`@synerise/ds-loader`)

> A spinning circular progress indicator with optional label, header text, and percent display.

## Package structure

```
src/
 Loader.tsx — design switch (forwardRef): LegacyLoader, or NucleonLoader under DSProvider design="nucleon"
 LegacyLoader.tsx — the legacy loader
 NucleonLoader/ — the Nucleon adapter: NucleonLoader.tsx, .map.ts (mapLoaderLook, MAPPING), .styles.ts
 Loader.types.ts — LoaderProps type, LoaderSize enum, FontSize enum
 Loader.styles.ts — styled-components: LoaderWrapper, Wrapper, Loader, TextWrapper, HeaderWrapper, PercentWrapper
 index.ts — re-exports default from Loader.tsx
 modules.d.ts — module declaration shim
 __specs__/
 Loader.spec.tsx — minimal render tests (Vitest)
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Loader` renders `NucleonLoader`: a Nucleon `Spinner` with Nucleon `Text` for the words, as in Nucleon's ItemPicker status line. Its module imports `@synerise/nucleon/Spinner/styles` and `/Text/styles`. `LegacyLoader.tsx` is the legacy component, unchanged.

- **Kept DOM contract** (`checkDesignContract` in the spec, Nucleon design only: the legacy loader takes no ref or rest props): root `div.ds-loader` with the caller's `className`; `style`, `data-testid` and rest props on the root (`LoaderProps` now accepts `<div>` attributes); `ref` → the root (`Loader` is now a `forwardRef`). Inner classes: `ds-loader-spinner-wrapper` > `ds-loader-spinner` (the Spinner), `ds-loader-header`, `ds-loader-label` (only with a label), `ds-loader-percent`.
- **Mapping** (`MAPPING` in `NucleonLoader.map.ts`):
  - `size` S / M / L → Spinner `sm` / `md` / `lg` (16 / 24 / 32 px).
  - `label` → `<Text size="sm" tone="muted" aria-hidden>`; the Spinner's accessible name is `DS.LOADER.LOADING` (default "Loading"). `labelPosition="right"` → a row, `"bottom"` → a centred column, `--nucleon-space-2` apart.
  - `text` → `<Text weight="medium">` above, `fontSize` small → `base`, medium → `lg`. `percentFormatter(percent)` → a second muted `Text`.
  - `mode="absolute"` → absolute at 50 % / 50 %, centred with `translate(-50%, -50%)`.
- **Dropped** with a `[nucleon-compat]` warning: `color` other than the grey default (the spinner takes `currentColor`).
- Needs `react-intl` (peer) for the accessible name.

## Public exports

### `Loader` (default export)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `size` | `'S' \| 'M' \| 'L'` | `'M'` | Spinner diameter: S=12px, M=20px, L=40px |
| `color` | `'grey' \| 'blue' \| 'red' \| 'green' \| 'yellow' \| 'pink' \| 'mars' \| 'orange' \| 'fern' \| 'cyan' \| 'purple' \| 'violet' \| string` | `'grey'` | Spinner border color — resolved via `resolveCustomColor` to `--ds-color-custom-<color>-600` (a `'<color>-<shade>'` key picks that shade) |
| `label` | `ReactNode` | — | Text rendered below/right of the spinner |
| `labelPosition` | `'right' \| 'bottom'` | `'right'` | Controls flex-direction: `right` → row, `bottom` → column |
| `text` | `ReactNode` | — | Bold header rendered between spinner and label (only shown when truthy) |
| `fontSize` | `'small' \| 'medium'` | — | Font size of `text`: small=14px, medium=18px; also changes padding |
| `percent` | `ReactNode` | — | Value passed to `percentFormatter`; not rendered directly |
| `percentFormatter` | `(percent?: ReactNode) => ReactNode` | — | When provided, its return value is rendered beside `label` inside `PercentWrapper` |
| `mode` | `'absolute'` | — | Positions the loader absolutely at 50%/50% of its containing block |
| `className` | `string` | — | Appended to the root element alongside the fixed `ds-loader` class |

### Enums (not re-exported from index, but available via named import of types file)

- `LoaderSize` — `{ S: 12, M: 20, L: 40 }` (numeric enum mapping keys to pixel values)
- `FontSize` — `{ small: 14, medium: 18 }` (numeric enum)

## Usage patterns

```tsx
import Loader from '@synerise/ds-loader';

// Minimal
<Loader />

// With label and size
<Loader size="L" label="Loading.." labelPosition="bottom" color="blue" />

// With header text and label
<Loader
 size="L"
 text="You will be redirected to Synerise"
 label="Please wait a second to proceed."
 fontSize="small"
 labelPosition="bottom"
 color="grey"
/>

// With percent formatter
<Loader
 size="L"
 label="Loading.."
 percent={42}
 percentFormatter={(p) => <span>{p}%</span>}
/>

// Centered overlay (requires positioned parent)
<Loader size="M" mode="absolute" />
```

## Styling

- Spinner is a CSS `border-radius: 50%` div with a `rotate(0deg → 720deg)` keyframe animation (2s linear infinite).
- Color resolves through ds-utils `resolveCustomColor(color, 'var(--ds-color-icon-neutral-default)', { defaultShade: '600' })` to the `--ds-color-custom-<color>-<shade>` token. It is called without `passthroughResolved`, so any value that is not a custom-colour name — including a hex, `rgb()` or `var()` string — falls back to `var(--ds-color-icon-neutral-default)` (an unknown name that is also not a CSS colour additionally logs a one-time `console.warn`).
- `size="L"` adds 12px margin around the spinner; S/M use 8px (`Wrapper`).
- `TextWrapper` font size: S size → 11px, M/L → 13px.
- `mode="absolute"` sets `position: absolute; top: 50%; left: 50%` — **no `transform: translate(-50%, -50%)`**, so the loader is not truly centered unless a transform is added by the consumer.
- `LoaderWrapper` always has `display: flex; align-items: center; justify-content: center`.

### Class names

Target these from consumer styles instead of importing the styled components from `dist/Loader.styles`:

| Class | Element |
|-------|---------|
| `ds-loader` | Root (`LoaderWrapper`), plus any `className` passed in |
| `ds-loader-spinner-wrapper` | Margin box around the spinner (`Wrapper`) |
| `ds-loader-spinner` | The spinning circle (`Loader`) |
| `ds-loader-header` | Header rendered from `text` (`HeaderWrapper`, only when `text` is set) |
| `ds-loader-label` | Label container (`TextWrapper`), always rendered |
| `ds-loader-percent` | Percent value inside the label (`PercentWrapper`, only when `percentFormatter` is set) |

## Key dependencies

- `styled-components` ^5 (peer)
- `@synerise/ds-core` (peer) — `renderWithProvider` from its `/testing` subpath in tests (no runtime import)
- `@synerise/ds-utils` — `resolveCustomColor` for the spinner `color`
- No Ant Design dependency

## Implementation notes

- `percentFormatter` is the only way to display percent; `percent` alone does nothing visible.
- `LoaderSize` and `FontSize` enums are defined in `Loader.types.ts` but not re-exported from `index.ts`. Consumers needing the enum values must import directly from the types file (not recommended for public API).
- Tests use Vitest; they cover rendering, the label, colour-token resolution and the class names.
