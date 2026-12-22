# Toolbar (`@synerise/ds-toolbar`)

> A horizontal container for grouping action buttons, labels, and dividers into visually separated groups — typically used as a floating or fixed canvas/editor toolbar.

## Package structure

```
src/
 Toolbar.tsx — root container (flex row, 8px gap), the same in both designs
 Toolbar.types.ts — all prop types for Toolbar, ToolbarGroup, ToolbarButton, ToolbarLabel, ToolbarDivider
 Toolbar.styles.ts — styled-components for the root and the legacy parts
 components/
 index.ts — re-exports all sub-components
 ToolbarButton/
 ToolbarButton.tsx — button with optional Badge and Tooltip wrapping
 ToolbarDivider/
 ToolbarDivider.tsx — design switch; LegacyToolbarDivider.tsx — vertical separator line
 ToolbarGroup/
 ToolbarGroup.tsx — design switch; LegacyToolbarGroup.tsx — card-like group with white background and shadow
 ToolbarLabel/
 ToolbarLabel.tsx — design switch; LegacyToolbarLabel.tsx — centred text label (e.g. zoom percentage)
 NucleonToolbar/ — the Nucleon adapters: NucleonToolbarGroup, NucleonToolbarLabel, NucleonToolbarDivider,
 NucleonToolbar.map.ts (MAPPING), __specs__/NucleonToolbar.spec.tsx
 __specs__/
 Toolbar.spec.tsx
 ToolbarButton.spec.tsx
 ToolbarGroup.spec.tsx
```

## Nucleon adapter

Under `DSProvider design="nucleon"` the parts that have a look of their own render Nucleon's floating bar
(`@synerise/nucleon/FloatingBar`); `MAPPING` in `NucleonToolbar/NucleonToolbar.map.ts` lists every row, and the
decisions are on the batch-8 decision page.

- **`Toolbar`** stays the legacy flex row (8 px gap) in both designs: it has no look, and Nucleon's `Toolbar` is a
  48 px full-width band, which would move every canvas toolbar.
- **`ToolbarGroup`** → `FloatingBar`: the popover-material bar with `role="toolbar"`, one Tab stop and the arrow
  keys, Home and End between its tools. The root carries `ds-toolbar-group` and takes `className`, `style`, HTML
  attributes (`aria-label` names the toolbar) and the ref, so a `styled(ToolbarGroup)` override still positions it.
  `isCompact` has no effect: the bar's 2 px gap is its only spacing.
- **`ToolbarLabel`** → `FloatingBarText` (a `span.ds-toolbar-label`), **`ToolbarDivider`** → `Separator`
  `orientation="vertical"` (`div.ds-toolbar-divider`); as a direct child of the group the bar draws it 16 px tall.
- **`ToolbarButton`** is unchanged: a ghost `ds-button`, with `ds-badge` and `ds-tooltip` around it, each following
  its own adapter.
- Only the Nucleon adapters take a ref; the legacy parts take none.

## Public exports

`index.ts` exports:

- `default` — `Toolbar` (default export)
- `ToolbarGroup`
- `ToolbarButton`
- `ToolbarLabel`
- `ToolbarDivider`
- `ToolbarProps` (type)

### `Toolbar`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| children | `ReactNode` | — | Content rendered inside the toolbar |
| ..htmlAttributes | `HTMLAttributes<HTMLDivElement>` | — | Spread onto the root `<div>` |

### `ToolbarGroup`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| children | `ReactNode` | — | Buttons, labels, and dividers inside this group |
| isCompact | `boolean` | `false` | Removes the 4px gap between children when `true` |
| ..htmlAttributes | `HTMLAttributes<HTMLDivElement>` | — | Spread onto the root `<div>` |

### `ToolbarButton`

Extends `ButtonProps` from `@synerise/ds-button` with `type` overridden.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| type | `'ghost-primary' \| 'ghost' \| 'custom-color-ghost'` | `'ghost'` | Button variant; defaults to `'ghost'` when not set |
| tooltipProps | `TooltipProps` | — | When provided, wraps the button in `@synerise/ds-tooltip` |
| badgeProps | `BadgeProps` | — | When provided, wraps the button in `@synerise/ds-badge` |
| mode | `ButtonProps['mode']` | — | Inherited from `ds-button` — use `'single-icon'` or `'icon-label'` |
| tagProps | `ButtonProps['tagProps']` | — | Inherited from `ds-button` — renders a coloured tag on the button |

> Note: `type` is omitted from `ButtonProps` and re-declared with the three ghost variants only.

### `ToolbarLabel`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| children | `ReactNode` | — | Label text (e.g. `"100%"`) |
| ..htmlAttributes | `HTMLAttributes<HTMLDivElement>` | — | Spread onto the root (a `<span>` under Nucleon) |

### `ToolbarDivider`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| ..htmlAttributes | `HTMLAttributes<HTMLDivElement>` | — | Spread onto the root `<div>` |

> Renders a 1px vertical line that extends 4px above and below its container to fill the `ToolbarGroup` padding.

## Usage patterns

```tsx
import Toolbar, { ToolbarGroup, ToolbarButton, ToolbarLabel, ToolbarDivider } from '@synerise/ds-toolbar';
import Icon, { StepBackM, StepForwardM, AddM, RemoveM } from '@synerise/ds-icon';

// Basic toolbar with compact zoom group
<Toolbar>
 <ToolbarGroup>
 <ToolbarButton mode="single-icon">
 <Icon component={<StepBackM />} />
 </ToolbarButton>
 <ToolbarButton mode="single-icon">
 <Icon component={<StepForwardM />} />
 </ToolbarButton>
 </ToolbarGroup>

 <ToolbarGroup isCompact>
 <ToolbarButton mode="single-icon">
 <Icon component={<AddM />} />
 </ToolbarButton>
 <ToolbarLabel>100%</ToolbarLabel>
 <ToolbarButton mode="single-icon">
 <Icon component={<RemoveM />} />
 </ToolbarButton>
 </ToolbarGroup>
</Toolbar>

// Button with badge and tooltip
<ToolbarButton
 mode="icon-label"
 badgeProps={{ count: '5', outlined: true }}
 tooltipProps={{ title: 'Issues' }}
>
 <Icon component={<WarningM />} />
 Issues
</ToolbarButton>

// Divider inside a group (SchedulerToolbar pattern)
<ToolbarGroup>
 <ToolbarButton type="ghost" mode="icon-label">..</ToolbarButton>
 <ToolbarDivider />
 <ToolbarButton type="ghost" mode="single-icon">..</ToolbarButton>
</ToolbarGroup>
```

## Styling

- `Toolbar` — `display: flex; gap: 8px` — a flat flex row of groups.
- `ToolbarGroup` — `var(--ds-color-background-base-default)` background, `padding: 4px`, `border-radius: 3px`, `var(--ds-shadows-shadow-1)` drop-shadow. Default inner gap is `4px`; `isCompact` removes it.
- `ToolbarLabel` — centred flex container, `padding: 0 12px`, medium weight, `var(--ds-color-text-base-muted)` text colour.
- `ToolbarDivider` — 1px wide, `height: calc(100% + 8px)`, `margin: -4px 0` to bleed through the group's 4px padding; colour `var(--ds-color-border-base-default)`.
- All colour values are `var(--ds-*)` custom properties.

## Key dependencies

- `@synerise/ds-button` — `ToolbarButton` renders a `<Button>` with `type="ghost"` as the base.
- `@synerise/ds-badge` — conditionally wraps `ToolbarButton` when `badgeProps` is provided.
- `@synerise/ds-tooltip` — conditionally wraps `ToolbarButton` (or the Badge-wrapped button) when `tooltipProps` is provided.
- `@synerise/ds-utils` — provides `WithHTMLAttributes` helper type.
- `@synerise/nucleon` — `FloatingBar`, `FloatingBarText` and `Separator` under `design="nucleon"`.

## Implementation notes

- `ToolbarButton` passes `type="ghost"` to the underlying `<Button>` before spreading its props, so a `type` the caller sets (`ghost-primary`, `custom-color-ghost`) wins.
- Wrapping order when both `badgeProps` and `tooltipProps` are set: `Tooltip > Badge > Button`.
- Uses Vitest for testing.
