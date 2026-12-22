# Estimation (`@synerise/ds-estimation`)

> A card-style component for displaying a numeric estimation/metric value with optional progress bar, granular skeleton loading states, a calculated-date footer, and inline error alerts.

## Package structure

```
src/
 Estimation.tsx — main component (forwardRef): useDesign() switch, LegacyEstimation or NucleonEstimation
 LegacyEstimation.tsx — the legacy estimation, unchanged
 NucleonEstimation/ — the Nucleon adapter: NucleonEstimation.tsx, .map.ts (MAPPING, toSegments, toLoading,
 toneFromColor), .styles.ts (legacy class hooks, the actions host), __specs__/
 Estimation.types.ts — EstimationProps and supporting types
 Estimation.styles.ts — styled-components (shared with sub-components)
 Estimation.spec.tsx — Vitest tests
 index.ts — public exports
 components/
 EstimationCalculated.tsx — renders label + relative/custom date
 EstimationProgressBar.tsx — Multivalue bar with colour-dot legend
 EstimationProgressBar.styles.ts — styles for progress bar and legend
 EstimationProgressBarSkeleton.tsx — skeleton placeholder for progress bar
 hooks/
 useDefaultTexts.tsx — merges i18n defaults with user overrides
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Estimation` renders Nucleon's `Estimation` (`@synerise/nucleon/Estimation`,
styles imported by the module): a label (with the info glyph and tooltip), a panel card with the figure, the total and
the split bar, and a footer with the status text and the actions. `LegacyEstimation.tsx` is the legacy component,
unchanged.

- **Root**: Nucleon's root, with `ds-estimation` and the legacy `EstimationWrapper` / `EstimationInner`
  styled-components classes (no CSS), so `styled(Estimation)` overrides and locators on those classes still match.
  `className`, `style`, `data-testid` and other attributes land on it. `Estimation` is a `forwardRef`: the ref reaches
  the root under nucleon only (the legacy estimation exposes none).
- **value** shows as given, in a span with the legacy `EstimationTitle` class. **label**, **tooltip** and **total** map
  1:1. `tooltipConfig` is dropped with a `[nucleon-compat]` warning.
- **isLoading**: `true` → Nucleon's loading (figure and bar skeletons; a known total stays). The object form's
  `total: true` also shows the total as a skeleton (`isTotalLoading`).
- **progressBarValues** → `progress`: a status colour (success / warning / danger / info token, or a DS custom colour
  such as `yellow-600`) becomes that tone, any other colour primary with a warning. Neutral segments at the end (the
  track token or a DS grey) are the empty remainder and are left out; a neutral one mid-bar stays, primary. An empty
  list draws no bar. Each labelled segment gets a legend dot in its tone. Segment `onClick` / `tooltip` /
  `tooltipProps` are dropped with a warning.
- **errorMessage** → Nucleon's error line in the footer (warning glyph, destructive text).
- **calculatedDate**: a `Date` is written by the DS relative date (`FormattedRelativeDateTimeTo`, the app's locale) in a
  `<time dateTime title>`; any other node as given; both in a span with the legacy `EstimationCalculatedDate` class.
- **texts** → `calculatedLabel` / `loadingLabel` (the DS translations by default). The info glyph's and the bar's
  accessible names are `DS.ESTIMATION.MORE-INFO` and `DS.ESTIMATION.SPLIT`.
- **footerButtons** → `actions`, in a `display: contents` host carrying the legacy `data-testid="estimation-footer"`.
  In a narrow card with several buttons Nucleon truncates the status text, where legacy wrapped it.
- The card, sections and spacing are Nucleon's: no dashed divider, pixel shifts expected.

## Public exports

### `Estimation` (default export)

All native `HTMLDivElement` attributes are accepted via `WithHTMLAttributes` from `@synerise/ds-utils`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `ReactNode` | — | Main estimation value displayed prominently |
| `label` | `ReactNode` | — | Label above the card (from `BaseLabelProps`) |
| `tooltip` | `ReactNode` | — | Tooltip content for the label (from `BaseLabelProps`) |
| `tooltipConfig` | `TooltipConfig` | — | Tooltip configuration object (from `BaseLabelProps`) |
| `total` | `ReactNode` | — | Top-right corner value (preformatted content) |
| `isLoading` | `boolean \| { total?: boolean; progressBar?: boolean }` | — | `true` = full skeleton; object = granular control (see notes) |
| `errorMessage` | `ReactNode` | — | Renders an `InlineAlert` in the footer |
| `footerButtons` | `ReactNode` | — | Buttons rendered on the right side of the footer |
| `texts` | `Partial<EstimationTexts>` | — | Overrides i18n strings for `calculated` and `loading` labels |
| `calculatedDate` | `Date \| ReactNode` | — | `Date` → rendered as relative time via `FormattedRelativeDateTimeTo`; any other `ReactNode` → rendered as-is |
| `progressBarValues` | `EstimationProgressValue[]` | — | Multivalue progress bar data; if any entry has `label`, a colour-dot legend is rendered below the bar |

A `forwardRef`: the ref reaches the root under `design="nucleon"` only; the legacy estimation exposes none.

### `EstimationProps`

TypeScript type re-exported for consumers.

## Usage patterns

```tsx
import Estimation from '@synerise/ds-estimation';

// Minimal
<Estimation value="1,234" />

// Full example
<Estimation
 label="Estimated reach"
 value="1,234"
 total={<>of <strong>5,000</strong></>}
 calculatedDate={new Date()}
 progressBarValues={[
 { percent: 30, color: '#f00', label: 'Active' },
 { percent: 70, color: '#00f', label: 'Inactive' },
 ]}
 footerButtons={<Button>Refresh</Button>}
/>

// Loading — skeleton for everything
<Estimation value="1,234" isLoading />

// Loading — skeleton only for total and progress bar
<Estimation
 value="1,234"
 total={5000}
 isLoading={{ total: true, progressBar: true }}
 progressBarValues={[..]}
/>

// Error state
<Estimation value="1,234" errorMessage="Failed to load data" />
```

## Styling

All styles are in `Estimation.styles.ts`. The card body uses `Panel` from `@synerise/ds-panel` as the container. The dashed divider between content and footer is `Divider` from `@synerise/ds-divider`. The styles set no colours of their own; the progress-bar skeleton track uses `var(--ds-progressbar-bar-bg-track)`. No hardcoded colour values.

## Custom hooks

### `useDefaultTexts`

Merges user-provided `texts` with react-intl defaults:
- `loading` → `<FormattedMessage id="DS.ESTIMATION.LOADING" defaultMessage="Loading.." />`
- `calculated` → `<FormattedMessage id="DS.ESTIMATION.CALCULATED" defaultMessage="Calculated:" />`

Returns a complete `EstimationTexts` object. Requires an `IntlProvider` in the tree.

## Key dependencies

- `@synerise/ds-form-field` — `FormFieldLabel` and `BaseLabelProps` for the label/tooltip
- `@synerise/ds-progress-bar` — `Multivalue` component and `ProgressValue` type
- `@synerise/ds-badge` — `BadgeWithLabel` renders each colour-dot legend entry (dot + label); the dot colour is the per-value `color` passed via `customColor`
- `@synerise/ds-panel` — card container
- `@synerise/ds-inline-alert` — error state display
- `@synerise/ds-skeleton` — loading placeholders
- `@synerise/ds-core` — `FormattedRelativeDateTimeTo` for relative date
- `react-intl` — i18n for default button labels

## Implementation notes

- **`isLoading` granular mode**: When `isLoading` is an object (e.g. `{ progressBar: true }`), only the flagged parts show skeletons. The main `value` is always skeletonized when `isLoading` is truthy in any form. The progress bar only renders at all when `isLoading` is falsy — `showProgressBarSkeleton` is only shown when `isLoading` is the object variant.
- **`total` hidden when `isLoading=true`**: When `isLoading` is a plain `true` boolean, `total` is not rendered (not skeletonized). The skeleton variant `{ total: true }` replaces it with a skeleton.
- **Footer is conditional**: The footer (divider + footer row) only renders when `footerButtons` is provided OR at least one of `isLoading`, `errorMessage`, or `calculatedDate` is truthy.
- **`calculatedDate` type discrimination**: `calculatedDate instanceof Date` check determines whether to wrap with `FormattedRelativeDateTimeTo`. Any non-Date `ReactNode` is rendered verbatim.
- **Legend dot reuses `ds-badge`** — each labelled `progressBarValues` entry renders a `<BadgeWithLabel dot customColor={value.color}>{label}</BadgeWithLabel>` (dot + label, 8px gap owned by the badge). This replaced the old bespoke `EstimationProgressBarLegendItem` `:before` dot. Note: the DS-standard badge dot is a 6px ring-less dot, so the legend dot is slightly smaller and loses the old 2px white ring (flagged for Chromatic/UX).
- **`EstimationProgressValue` and `EstimationTexts` types are not exported** from `index.ts` — consumers must import them from the deep path or declare locally.
- **Uses Vitest** for testing.
- **`react-intl` is a peer dependency** — component will throw at runtime without an `IntlProvider` ancestor.
