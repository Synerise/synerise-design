# Tooltip (`@synerise/ds-tooltip`)

> A floating tooltip built on `@synerise/ds-popover` that supports multiple display types, keyboard shortcuts, images, a footer button, and a fully custom render prop.

## Package structure

```
src/
 Tooltip.tsx — default export; useDesign() switch: LegacyTooltip, or NucleonTooltip under design="nucleon"
 LegacyTooltip.tsx — the legacy tooltip (forwardRef wrapper around ds-popover), unchanged
 NucleonTooltip/ — the Nucleon adapter: NucleonTooltip.tsx (switch + bubble), NucleonTooltipBody.tsx,
 NucleonTooltipTrigger.tsx (trigger props, anchor, ref merging), LegacyRenderFallback.tsx (render prop), useTooltipOpen.ts (open state), .map.ts (MAPPING, placement,
 triggers, shortcuts), .styles.ts (LEGACY_HOOKS, body layout), __specs__/
 Tooltip.types.ts — TooltipProps, TooltipContentProps, TooltipTypes
 Tooltip.const.ts — flip/shift/transition constants passed to ds-popover
 Tooltip.utils.ts — getOffsetConfig (mainAxis px per offset value), getTransitionConfig (opacity fade)
 Tooltip.styles.tsx — all styled-components (TooltipComponent, TooltipContent, TooltipTitle, etc.)
 TooltipContent.tsx — internal component that renders structured tooltip body
 index.ts — re-exports default + all types
 modules.d.ts — module declaration shim
 __specs__/
 Tooltip.spec.tsx — Vitest / Testing Library tests
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Tooltip` renders Nucleon's `Tooltip`, `TooltipTrigger` and `TooltipContent`
(`@synerise/nucleon/Tooltip`; `Kbd` and `ScrollArea` for keys and a long description; their styles are imported by
the modules). `LegacyTooltip.tsx` is the legacy component, unchanged. Every package that renders `Tooltip` (or passes
`tooltipProps` to one) gets the Nucleon bubble under `design="nucleon"`; inside an adapter's `LegacyDesignScope` it
stays legacy.

- **Bubble**: Nucleon's tooltip surface, 4 px off the trigger, max 320 px. Inside, legacy's order in a column:
  `status`, the title line (`icon` through `toNucleonIcon`, `title`, non-text `shortCuts` as `Kbd` caps), `image`,
  `description` (large types only, as before; `largeScrollable` scrolls it in a Nucleon `ScrollArea` capped at 96 px),
  `button` at the end. Text `shortCuts` go to Nucleon's `shortcut` caps. Clicks inside the bubble stop there, as legacy's
  did. `overlayStyle` lands on the bubble.
- **Placement**: the 14 legacy values map to `side` + `align` through ds-core's `toNucleonPosition` (`toSideAlign`); an
  unknown value opens on top with a `placement` warning. `offset` is Nucleon's single 4 px.
- **Stacking**: ds-core's `useLayerContainer({ layer: 'tooltip' })` gives the bubble its portal container: the popup
  container (`getPopupContainer(trigger)`, default the closest `[data-popup-container]` or body), and with `zIndex` a
  box-less `[data-ds-layer-host="tooltip"]` inside it that sets `--nc-tooltip-z-index`. Without `zIndex` the design
  bridge's `:root` value (`zindex-tooltip`) keeps it above legacy modals and dropdowns.
- **Open state** (`useTooltipOpen`): legacy's semantics. `open` is copied in when it changes, `onOpenChange` fires on
  every change, `popoverProps.open` wins when set. Base UI's open reasons are filtered by `trigger`: `hover` also
  opens on focus, `focus` opens on focus, `click` toggles on the trigger's click, `[]` only opens through `open`. A press
  does not close a hover tooltip (a "Copied!" title stays), but a press before the 100 ms hover delay cancels the
  open, as in Nucleon. `timeToHideAfterClick` closes a click tooltip after the delay. Nucleon shows one tooltip at a
  time: opening one closes another (with `onOpenChange(false)`).
- **Kept DOM contract**: the child element is the trigger, behind legacy's hidden anchor `span` (Base UI takes the
  trigger node from it, so a child that drops refs or forwards an imperative handle still anchors the bubble). The child
  keeps its own props (its `data-testid` and `data-slot` win; handlers run before the trigger's) and gets
  `data-testid="popover-tooltip-trigger"`, `data-popover-trigger`, `data-state`, and, while open, `aria-controls` and
  `aria-describedby` pointing at the bubble. Text or several nodes are wrapped in a `span` (`display: flex`), as before.
  The ref is the child's, as before. The bubble has `role="tooltip"`, an `id`,
  `data-testid="popover-tooltip-content"`, class `ds-tooltip` and, as **static class hooks** (`LEGACY_HOOKS`), the
  legacy parts' styled-components classes (`TooltipTitleWrapper` for the title and so on) without their CSS.
- **Legacy fallback**: `render` (a custom body such as `InformationCard asTooltip`) renders the legacy tooltip in
  `LegacyDesignScope` (ds-popover, ds-scrollbar stay legacy); the trigger and `render()`'s result get the outer design
  back (`OuterDesignScope`). `disabled`, or no `title` / `description` / `icon` / `render`, renders the children alone.
- **Dropped**: `popoverProps` keys other than `open`, with a one-time `[nucleon-compat]` warning.
- `TooltipContent.tsx` stays where it is (one app deep-imports it) and renders the legacy body.

## Public exports

```ts
export default Tooltip;
export type { TooltipProps, TooltipContentProps, TooltipTypes };
```

### `Tooltip`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'default' \| 'largeSimple' \| 'largeScrollable'` | `'default'` | Visual variant. `default` = compact single-line; `largeSimple` = multi-line with description; `largeScrollable` = same but description area is scrollable (max-height 90px). |
| `title` | `ReactNode` | — | Primary title text/node. In `default` type, rendered at font-weight 400; in large types at 500. |
| `description` | `ReactNode` | — | Secondary body text. **Only rendered when `type !== 'default'`**. |
| `icon` | `ReactNode` | — | Icon displayed inline before the title text. |
| `shortCuts` | `ReactNode \| ReactNode[]` | — | Keyboard hint(s) rendered as styled key badges beside the title. Accepts a single node or an array. |
| `status` | `ReactNode` | — | Content rendered above the title row (e.g. status badge). |
| `image` | `ReactNode` | — | Node rendered between title and description (e.g. `<img />`). |
| `button` | `ReactNode` | — | Content placed in the footer bar (right-aligned). |
| `render` | `() => ReactNode` | — | Fully custom render prop. When provided, all structured content props are ignored and the result is wrapped in `TooltipWrapper` (applies `box-shadow`). |
| `placement` | `LegacyTooltipPlacement` | `'top'` | One of: `top`, `topLeft`, `topCenter`, `topRight`, `bottom`, `bottomLeft`, `bottomCenter`, `bottomRight`, `left`, `leftTop`, `leftBottom`, `right`, `rightTop`, `rightBottom`. |
| `trigger` | `'click' \| 'hover' \| 'focus'` or an array of them | `'hover'` | Interaction that opens the tooltip. Array form activates multiple triggers; `[]` opens only through `open`. |
| `open` | `boolean` | — | Controlled open state. Synced via `useEffect`; overrides internal state. |
| `onOpenChange` | `(newOpen: boolean) => void` | — | Callback fired when open state changes. |
| `offset` | `'default' \| 'small'` | `'default'` | Space between trigger and tooltip: `default` = 8 px, `small` = 4 px. |
| `timeToHideAfterClick` | `number` | `0` | When `trigger` includes `'click'`, auto-hides the tooltip after this many milliseconds. `0` disables auto-hide. |
| `disabled` | `boolean` | — | When `true`, the component renders `children` directly without a tooltip wrapper. |
| `zIndex` | `number` | theme `zindex-tooltip` | CSS z-index for the floating layer. Defaults to the design-system theme token. |
| `overlayStyle` | `CSSProperties` | — | Inline style applied to the tooltip content wrapper. |
| `getPopupContainer` | `PopoverOptions['getPopupContainer']` | `ds-utils defaultGetPopupContainer` | Returns the DOM node that the tooltip portal renders into. |
| `popoverProps` | `Omit<PopoverOptions, 'zIndex' \| 'getPopupContainer'>` | — | Escape hatch to pass any additional props directly to the underlying `<Popover>`. |
| `children` | `ReactNode` | — | Trigger element. Rendered via `PopoverTrigger asChild`. |
| `ref` | `React.Ref<HTMLElement>` | — | Forwarded to `PopoverTrigger`. |

## Usage patterns

```tsx
import Tooltip from '@synerise/ds-tooltip';
import type { TooltipProps } from '@synerise/ds-tooltip';

// Simple tooltip
<Tooltip title="Save changes">
 <button>Save</button>
</Tooltip>

// Large type with description + footer button
<Tooltip
 type="largeSimple"
 title="Feature name"
 description="A longer explanation of what this feature does."
 button={<Button type="ghost-white">Learn more</Button>}
>
 <Icon component={<InfoM />} />
</Tooltip>

// Keyboard shortcut hint
<Tooltip title="Submit" shortCuts={[<KeyboardEnterM height={18} />, '⌘']}>
 <button>Submit</button>
</Tooltip>

// Scrollable description (long text)
<Tooltip type="largeScrollable" title="Details" description={longText}>
 <span>Hover me</span>
</Tooltip>

// Custom render — bypasses all structured props
<Tooltip render={() => <InformationCard asTooltip title="Title" />}>
 <span>Hover me</span>
</Tooltip>

// Click trigger with auto-hide after 2 s
<Tooltip title="Copied!" trigger="click" timeToHideAfterClick={2000}>
 <button>Copy</button>
</Tooltip>
```

## Styling

- Background: `var(--ds-tooltip-surface-bg)`.
- Text color: `var(--ds-tooltip-text)`.
- Border radius: `3px`.
- Max-width: `250px` for `default`/`largeSimple`; `400px` for `largeScrollable`.
- Content padding: `3px 8px` for `default`; `12px` for large types.
- Keyboard key badges (`TooltipKey`): `var(--ds-shortcut-theme-dark-bg)` background, `var(--ds-shortcut-theme-dark-border)` bottom border, `var(--ds-shortcut-theme-dark-shadow)` box-shadow.
- `TooltipWrapper` applies `var(--ds-tooltip-shadow)` (used by `render` prop path and as base for `TooltipComponent`).

## Key dependencies

- `@synerise/ds-popover` — provides `Popover`, `PopoverContent`, `PopoverTrigger`, `getPlacement`, placement/trigger types, flip/shift/offset config types.
- `@synerise/ds-scrollbar` — used inside `TooltipContent` for the `largeScrollable` description area.
- `@synerise/ds-core` — `useTheme` for reading the `zindex-tooltip` token.
- `@synerise/ds-icon` — `IconContainer` referenced in styled-components for icon alignment.
- `@synerise/ds-utils` — `getPopupContainer` default fallback.
- `@synerise/nucleon` — `Tooltip`, `Kbd`, `ScrollArea` for the Nucleon adapter.

## Implementation notes

- The tooltip is invisible (renders `children` directly) when **either** `disabled` is `true` **or** all of `description`, `title`, `icon`, and `render` are falsy. `shortCuts`, `image`, `button`, and `status` alone do not cause the tooltip to show.
- `description` is silently ignored in `type="default"` — it must be a large type to render.
- `trigger` takes `PopoverTriggerType`: `'click' | 'hover' | 'focus'`.
- When `trigger` includes `'click'`, `handleTriggerClick` toggles `isOpen` via an `onClick` on `PopoverTrigger` because `@synerise/ds-popover` click detection goes through the trigger's onClick.
- Transition is a simple opacity fade (0 → 1 in 150 ms); no transform animation.
- The `open` prop is one-way controlled: an incoming `open` change is applied via `useEffect`, not passed directly to `Popover.open`. This means there can be a one-render lag compared to fully controlled patterns.
- Tests use Vitest (`vitest run`).
