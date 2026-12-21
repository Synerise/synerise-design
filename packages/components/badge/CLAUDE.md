# Badge (`@synerise/ds-badge`)

> DS-native badge (status dot, flag/pulsing dot, count badge). **antd-free** — exposes `ds-badge*`
> DOM/class hooks so downstream styled-overrides (e.g. ds-avatar) keep working. The legacy
> `ant-badge*` hooks have been dropped (so a parent app on the old antd-based badge can't leak its
> global `.ant-badge*` styles onto this one). Colour is driven by `status` (or `customColor`); there
> is no antd dependency.

## Package structure

```
src/
  Badge.tsx                — public entry: `useDesign()` switch → LegacyBadge or NucleonBadge (forwardRef)
  LegacyBadge.tsx          — the legacy entry: `text` → BadgeWithLabel, otherwise BadgeCore
  BadgeCore.tsx            — dot/count renderer (derives dot/count mode, renders the styled-components tree)
  Badge.styles.tsx         — styled-components (Wrapper, CountSup, ScrollNumberOnly, Current, DotSup, CustomCountSup) + colour helpers
  Badge.types.ts           — BadgeProps, Color, ColorHue, Status
  BadgeWithLabel.tsx       — `useDesign()` switch → LegacyBadgeWithLabel or NucleonBadgeWithLabel (forwardRef)
  LegacyBadgeWithLabel.tsx — status dot aligned next to a text label (powers the `text` prop); BadgeWithLabelProps
  BadgeWithLabel.styles.ts — inline-flex alignment for dot↔label
  NucleonBadge/            — the Nucleon adapter: NucleonBadge.tsx (text switch), NucleonBadgeCore.tsx (dot/count),
                             NucleonBadgeWithLabel.tsx, .map.ts (mapBadgeLook, mapBadgeTone, MAPPING), .styles.ts,
                             useCompatNotes.ts, __specs__/
  Badge.figma.tsx          — Code Connect mappings (status-driven)
  index.ts                 — public exports
```

> No `style/` LESS folder — the antd badge LESS base was inlined into `Badge.styles.tsx`. Styling uses
> first-class styled-components with transient `$`-props; the elements carry `ds-badge-*` class names
> (for DS consumers / ui-tests / external CSS) but they are not used as styling selectors.

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Badge` and `BadgeWithLabel` render the adapter in `NucleonBadge/`: a Nucleon
`Badge` (`@synerise/nucleon/Badge/styles` is imported by the module). `LegacyBadge.tsx` and `LegacyBadgeWithLabel.tsx`
are the legacy components, unchanged.

- **Kept DOM contract** (`checkDesignContract` in the spec, Nucleon design only: the legacy badge has no ref): the
  `span.ds-badge` wrapper (`ds-badge-not-a-wrapper` when it wraps nothing) takes `className`, `data-*` / `aria-*` and
  the `ref` (`Badge` is now a `forwardRef`). As in the legacy badge, `style` goes to the dot or count element (call
  sites hide or recolour it that way), and to the label row in `text` mode. The dot keeps `ds-badge-dot` and, with a
  status, `ds-badge-status-dot ds-badge-status-<status>`; a count keeps `ds-badge-scroll-number ds-badge-count`. The
  dot stays the children's next sibling, so ds-avatar's `& ~ .ds-badge-dot` still reaches it. The legacy inner
  `ds-badge-scroll-number-only` / `.current` spans have no Nucleon part.
- **Mapping** (`MAPPING` in `NucleonBadge.map.ts`):
  - `status` → `tone`: active → success, inactive → neutral, blocked → destructive, processing → info, warning →
    warning; cast values `'success'` / `'error'` / `'info'` are read the same way, other unknown values are neutral.
    No status keeps the legacy red default as `tone="destructive"`.
  - dot / count as in the legacy badge (a present count wins over the status dot, `dot` wins over both, 0 hides it):
    `kind="dot"` or `kind="count"` with `count` and `max` (= `overflowCount`), always `size="md"`.
  - With children the wrapper is the positioned parent and the badge gets `isOverlay` (Nucleon's corner and ring);
    `offset` becomes `translate(x, y)` on the badge, only around children.
  - A count is read inline (`aria-hidden="false"`, `title` with the number), not as a live region; dots stay
    decorative.
  - `text` / `BadgeWithLabel` → the Nucleon dot and Nucleon `Text size="sm"` in an inline-flex row (`--nucleon-space-2`
    gap).
  - Dropped with a one-time `[nucleon-compat]` warning: `flag` (no halo rings), `pulsing` (a still dot until Nucleon has
    a live state), `variant="outline"` (renders solid). `solid`, `solid-ring` and `outlined` map to the one count.
  - **Legacy fallback** (the legacy badge renders, with a warning): `customColor` (Nucleon has tones, not free
    colours), and a `count` that is not a number or a string of digits (an element, a word). It renders inside ds-core's
    `LegacyDesignScope`; what the caller passed in (the children, a node `count`, the `BadgeWithLabel` label) goes
    back to the outer design through ds-core's `withOuterDesign`. The legacy badge takes
    no ref, so **the ref stays null** when it renders (also for `BadgeWithLabel` with a `customColor`); wrapping it
    would add a second `span.ds-badge`, which selectors count.

## Public exports

### `Badge` (default)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `status` | `BadgeStatus` | `undefined` | DS status — drives the dot/count colour via `--ds-badge-variant-<v>-bg`: `active`→`success`, `inactive`→`neutral`, `blocked`→`error`, `processing`→`info`, `warning`→`warning`. Auto-enables dot mode. |
| `flag` | `boolean` | `undefined` | Renders the dot with `::before`/`::after` halos. Requires dot/status. |
| `pulsing` | `boolean` | `undefined` | Pulse animation on the halos. Only visible when `flag` or `status` is set. |
| `variant` | `BadgeVariant` | `'solid'` | Count badge look. `solid`: fill `--ds-badge-variant-<v>-bg`, text `--ds-badge-text-onsolid`. `solid-ring`: `solid` plus a 1px `--ds-badge-ring-color` `box-shadow` ring (Figma *Full Color+Outline*). `outline`: no fill, text `--ds-badge-variant-<v>-text`, 1px inset `box-shadow` border `--ds-badge-variant-<v>-border` (Figma *Outline*). A `customColor` colours the fill, or the border and text. No effect on dots or custom-node counts. |
| `outlined` | `boolean` | `undefined` | **Deprecated** — use `variant="solid-ring"`. Ignored when `variant` is set. |
| `customColor` | `LiteralStringUnion<BadgeColor \| DefaultColor>` | `undefined` | Overrides the badge colour. Custom-colour name → resolved via `resolveCustomColor` to `--ds-color-custom-*` (`'blue'` → shade 600, or full key `'blue-600'`); any other value (including `var()`) is used as a **raw CSS colour** (`'#FF0000'`, `'rgb(…)'`, …), so colours outside the palette work. |
| `count` | `ReactNode` | `undefined` | Number/node in the count badge. Hidden when `0`. |
| `dot` | `boolean` | `undefined` | Forces dot mode (auto-enabled by `status`). |
| `overflowCount` | `number` | `99` | Max number before `N+`. |
| `offset` | `[number\|string, number\|string]` | `undefined` | `[x, y]` offset of the badge relative to its children. |
| `children` | `ReactNode` | `undefined` | When omitted, the badge renders inline (standalone). |
| `text` | `ReactNode` | `undefined` | When set, renders a status/dot badge next to this label (delegates to `BadgeWithLabel`) — the legacy antd `status` + `text` API. Takes precedence over `count`/`children`; only `status`/`customColor`/`flag`/`pulsing`/`dot`/`className`/`style` apply in this mode. |
| `className`, `style` | — | — | Applied to the outer wrapper. |
| `data-*`, `aria-*` | — | — | Forwarded to the outermost wrapper (`PassthroughAttributes` from `@synerise/ds-utils`). |

### `BadgeWithLabel` (named export)

A status/dot `Badge` aligned next to a text label. Owns the dot↔label alignment (inline-flex, 8px
gap) so consumers don't carry that CSS. It powers the `Badge` `text` prop and is also exported for
direct use.

| Prop | Type | Description |
|------|------|-------------|
| `status` / `customColor` / `flag` / `pulsing` / `dot` | — | Forwarded to the inner `Badge`. |
| `children` | `ReactNode` | The label rendered next to the dot. |
| `className`, `style` | — | Applied to the wrapper. |

```tsx
import { BadgeWithLabel } from '@synerise/ds-badge';
<BadgeWithLabel status="warning">Needs review</BadgeWithLabel>
```

### Types

| Export | Description |
|--------|-------------|
| `BadgeProps` | Full props type (`BadgeOwnProps & PassthroughAttributes`) |
| `BadgeWithLabelProps` | Props for `BadgeWithLabel` |
| `BadgeStatus` | `'active' \| 'inactive' \| 'blocked' \| 'processing' \| 'warning' \| undefined` |
| `BadgeColor` | `'red' \| 'green' \| 'grey' \| 'yellow' \| 'blue' \| 'pink' \| 'mars' \| 'orange' \| 'fern' \| 'cyan' \| 'purple' \| 'violet' \| 'white' \| 'transparent'` |
| `BadgeColorHue` | `'900' \| '800' \| '700' \| '600' \| '500' \| '400' \| '300' \| '200' \| '100' \| '050'` |
| `BadgeVariant` | `'solid' \| 'solid-ring' \| 'outline'` |

## Usage patterns

```tsx
import Badge from '@synerise/ds-badge';

// Count badge (red by default; colour with status/customColor, or override via `style`)
<Badge count={5}><Avatar /></Badge>
<Badge count={3} status="blocked" />
<Badge count={3} customColor="blue" />

// Outline count badge: coloured border and text, no fill
<Badge count={3} status="active" variant="outline" />

// Solid count with a ring separating it from the content underneath
<Badge count={5} variant="solid-ring"><Avatar /></Badge>

// Status dot (dot auto-enabled by status).
<Badge status="active" />

// Status dot + label — pass `text` (legacy API) or use BadgeWithLabel directly.
<Badge status="active" text="Online" />

// Flag dot with pulse
<Badge status="processing" flag pulsing><Avatar /></Badge>

// Custom dot colour (arbitrary, non-status colour)
<Badge status="active" customColor="purple-700" />

// data-* passthrough on the wrapper
<Badge status="active" data-testid="presence" />
```

## Styling

`Badge.styles.tsx` is `styled(BadgeBase)`. It **inlines the base badge CSS** that antd's LESS used to
provide (wrapper positioning, count pill, dot, `.ds-badge-not-a-wrapper` standalone layout) and adds
the DS overrides. DS-only styling props (`flag`, `pulsing`, `variant`, `outlined`, `customColor`) are stripped in
the wrapper before reaching `BadgeBase`'s DOM; they are still read by the CSS interpolations.

Colours come from `var(--ds-*)` tokens (`resolveColor`): `customColor` (via `resolveCustomColor`) → `status`
colour (`--ds-badge-variant-<v>-<role>`) → **red** `--ds-badge-variant-error-<role>` default, where the role is `bg` for
dots and solid counts and `border` / `text` for the `outline` count (solid count text is `--ds-badge-text-onsolid`).
`customColor` ignores the role: the one resolved colour fills a solid badge or draws the outline's border and text
(the `--ds-badge-variant-custom-color-*` tokens are a fixed slot, not per-instance, so they are not used).
The outline border is an inset `box-shadow` so the count keeps the solid pill's 16px box.
Consumers wanting a different look (e.g. a neutral count chip) override it with an inline `style`/`styled(Badge)` — and, matching antd, the consumer's
`style` is applied to the **indicator element** (count/dot), not the wrapper, so
`style={{ backgroundColor: 'transparent', color: ... }}` recolours the count (e.g. the Tabs counter).
A custom-node `count` (e.g. an icon) renders bare via `.ds-badge-scroll-number-custom-component` — no pill
background. Count badge is 16px tall; count text uses `macro.h200` from `@synerise/ds-typography`.

## Key dependencies

- `@synerise/ds-core` — `DefaultColor` type
- `@synerise/ds-typography` — `macro.h200` for count text
- `@synerise/ds-utils` — `PassthroughAttributes` (data-*/aria-* type), `resolveCustomColor`

## Implementation notes

- **No antd.** `BadgeBase` renders the DOM with `ds-badge` / `ds-badge-count` / `ds-badge-dot` /
  `ds-badge-status-dot` / `ds-badge-status-<status>` class hooks, which the DS consumers' selectors
  target (e.g. ds-avatar's `& ~ .ds-badge-dot`). The dot `sup` carries `ds-badge-dot` **and**
  `ds-badge-status-dot ds-badge-status-<status>` when `status` is set. The legacy `ant-badge-*` /
  `ant-scroll-number-*` hooks were removed so a parent app still on the old antd-based badge can't
  leak its global `.ant-badge*` styles onto the new one.
- **Colour is status-driven.** The old `backgroundColor` / `backgroundColorHue` / `textColor` /
  `textColorHue` props and the antd-passthrough `color` / `text` props were **removed**; `showZero` /
  `size` / `title` / `id` and the antd `Omit<AntBadgeProps>` inheritance are gone too. `customColor`
  is kept for arbitrary per-item colours (segment lists, status-label table cells).
- **`variant` replaces `outlined`.** No consumer used `outlined` (checked DS, portal-ui-bridge, portal-next,
  react-internal, universal-list on 2026-10-22); it stays as a deprecated alias for `variant="solid-ring"`.
- **`dot` is auto-derived from `status`** — set `status` and you get a dot without `dot={true}`.
- **Standalone vs wrapping** — with no `children` the wrapper gets `ds-badge-not-a-wrapper` and the
  badge renders inline (no absolute positioning / offset).
- **`text` restored** — when `text` is set, `Badge` delegates to `BadgeWithLabel` (status dot + label), so the legacy `status` + `text` API keeps working without switching components; `BadgeWithLabel` is still exported for direct use. To avoid a `Badge ↔ BadgeWithLabel` import cycle, the dot/count renderer lives in `BadgeCore.tsx` — both `Badge` (text mode) and `BadgeWithLabel` render `BadgeCore`.
- Tests: Vitest (`src/__specs__/Badge.spec.tsx`).
