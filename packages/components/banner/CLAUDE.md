# Banner (`@synerise/ds-banner`)

> One announcement per banner: a compact bar (icon, coloured label, title) or full content (image or icon, label, title, description, actions). The bar can expand into the content (cross-fade) or link on. Outlined or elevated, with an optional consumer-supplied background.

## Package structure

```
src/
  Banner.tsx                    — state (expanded, controlled/uncontrolled), layout choice, composes the parts
  Banner.types.ts               — all public and internal types (types only)
  Banner.styles.ts              — styled-components for every part, fade keyframes, variant styles
  Banner.const.ts               — DEFAULT_VARIANT, DEFAULT_LABEL_COLOR, FADE_OUT_MS/FADE_IN_MS, fallback slack, REDUCED_MOTION_QUERY
  Banner.figma.tsx              — Code Connect (old DS-library sets; see .claude/figma-code-connect-gaps.md)
  index.ts                      — default Banner + `export type *` from Banner.types
  components/
    BannerHeading/              — label + title; title size follows the layout (bar 14px, content 18px)
    BannerBar/                  — icon + heading
    BannerContent/              — image (or icon) + heading, description, actions
    BannerControls/             — expand toggle | read-more link/button, then close (never remounted)
  hooks/
    useCrossFade.ts             — fade-out → swap → fade-in state machine with timer fallback and reduced-motion bypass
    useTexts.ts                 — react-intl defaults merged with `texts`
  utils/
    splitBarActionProps.ts      — separates the `barAction` union's props from the common ones
    resolveBackground.ts        — picks `collapsed`/`expanded` background for the displayed layout
```

## Public exports

### `Banner` (default export)

`BannerProps` = `WithHTMLAttributes<HTMLDivElement, BannerCommonProps & (static | expandable | readMore)>`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `ReactNode` | — | **Required.** Bar title; also the content title unless `expandedTitle` is set. |
| `variant` | `'outlined' \| 'elevated'` | `'outlined'` | Border (`--ds-color-border-base-strong`) or shadow (`--ds-shadows-shadow-1`). Same names as `PanelVariant` on `feature/panel-sections`. |
| `barAction` | `'none' \| 'expand' \| 'readMore'` | `'none'` | Discriminant of the union below. |
| `icon` | `ReactNode` | — | Left of the heading, rendered at 30×30 (a `ds-icon` or bare `svg` is resized); replaced by `image` in the content layout. |
| `label` | `ReactNode` | — | Uppercase 10px text above the title. |
| `labelColor` | `BannerLabelColorName \| CustomColorToken` | neutral | Resolved with `resolveCustomColor` (`'orange'` → `--ds-color-custom-orange-600`); default `--ds-color-text-neutral-default`. |
| `description` / `image` / `actions` | `ReactNode` | — | Content layout only. |
| `background` | `string \| { collapsed?: string; expanded?: string }` | — | CSS `background` value on an `aria-hidden` backdrop, set via inline `style`. |
| `onClose` | `() => void` | — | Renders a close button. |
| `texts` | `Partial<BannerTexts>` | — | `showMore`, `showLess`, `close`, `learnMore`, `opensInNewTab`. |

`barAction="expand"` adds `expanded?`, `defaultExpanded?` (false), `onExpandedChange?`, `expandedTitle?`.
`barAction="readMore"` adds `readMore: { href?, target?, onClick?, label? }` (required).

Type exports: `BannerProps`, `BannerVariant`, `BannerBarAction`, `BannerLayout`, `BannerBackground`, `BannerReadMore`, `BannerTexts`, `BannerLabelColorName`, `BannerCommonProps`, `BannerStaticProps`, `BannerExpandableProps`, `BannerReadMoreProps`, plus internal part props.

## Layout rules

- `expand`: bar when collapsed, content when expanded.
- `readMore`: always the bar; description, image and actions are ignored.
- `none`: content when description, image or actions is set; bar otherwise.
- The root carries `data-layout="bar" | "content"`; the bar paints `background.collapsed`, the content `background.expanded`.

## Usage patterns

```tsx
import Banner from '@synerise/ds-banner';

<Banner barAction="expand" icon={<Icon component={<NewsInformationM />} />} title="What is X?"
        expandedTitle="X" description="…" image={<img src={src} alt="" />} />

<Banner variant="elevated" barAction="readMore" readMore={{ href, target: '_blank' }}
        label="New feature" labelColor="orange" title="…" onClose={dismiss} />

<Banner title="Grouping feed attributes" description="…" image={<img width={96} … />} actions={…} />
```

## Implementation notes

- **DOM**: root grid `minmax(0,1fr) auto` → optional `Backdrop` (absolute, fades), `Surface` (`id` = `aria-controls` target, fades, `onAnimationEnd`), `Controls` (column 2, not faded, so the toggle keeps focus across the swap).
- **Cross-fade** (`useCrossFade`): toggling flips `aria-expanded` and the button label at once; the surface fades out (120ms), swaps to the latest target on `animationend` from the surface itself, fades in (160ms). A `setTimeout(duration + 50ms)` completes a phase if `animationend` never fires; each completion checks the phase it was started for, so timer and event can't double-advance. Changing the target mid-fade retargets. Reduced motion (`matchMedia`) swaps instantly; CSS also sets `animation: none`.
- **Accessibility**: toggle is a ds-button with `aria-expanded`/`aria-controls`; read-more with `href` is an `<a>` with `rel="noopener noreferrer"` and visually hidden "(opens in a new tab)" when `target="_blank"`; close has visually hidden text (works with ReactNode `texts.close`) and a tooltip. Title and label are styled `div`s, not headings.
- **Tokens**: semantic only — `--ds-color-background-base-default`, `--ds-color-border-base-strong`, `--ds-shadows-shadow-1`, `--ds-color-text-base-default`, `--ds-color-text-base-muted`, `--ds-color-text-neutral-default`, custom-colour tokens for labels. No module tokens exist yet. Radius 8px.
- **No carousel**: The rework (2.2) dropped `@synerise/ds-carousel` and `@synerise/ds-tag`. Several announcements are several stacked banners.
- **Styled components are not public**: consumers target the `ds-banner-*` class names.
