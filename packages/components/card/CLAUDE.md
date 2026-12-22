# Card (`@synerise/ds-card`)

> A content container with an optional header, collapsible body, and summary section; companion components handle badge icons and grouped layouts.

## Package structure

```
src/
  Card/
    Card.tsx          — design switch: LegacyCard, or NucleonCard under design="nucleon"
    LegacyCard.tsx    — the legacy card
    Card.types.ts     — CardProps, Backgrounds type
    Card.styles.ts    — styled-components for Card
  CardGroup/
    CardGroup.tsx     — CSS grid wrapper for multiple cards
    CardGroup.types.ts
    CardGroup.styles.ts
  CardBadge/
    CardBadge.tsx     — design switch: LegacyCardBadge, or NucleonCardBadge under design="nucleon"
    LegacyCardBadge.tsx — circular icon badge used in card header
    CardBadge.types.ts
    CardBadge.styles.tsx
  CardSummary/
    CardSummary.tsx        — bulleted summary list (used in staticContent)
    CardSummaryItem.tsx    — single summary row with optional collapsible objects
    CardSummary.types.ts
    CardSummary.styles.tsx
  NucleonCard/        — the Nucleon adapter: NucleonCard.tsx, NucleonCardBadge.tsx, NucleonCard.map.ts (MAPPING), __specs__/
  constants.ts        — ANIMATION_DURATION = 300 (ms)
  index.ts            — public exports
```

## Public exports

### `Card` (default export)

Props (`CardProps` = `WithHTMLAttributes<HTMLDivElement, …>`):

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | `undefined` | Main body content (animated, hidden when `hideContent=true`). |
| `background` | `'white' \| 'white-shadow' \| 'grey' \| 'grey-shadow' \| 'outline'` | `'white-shadow'` | Controls background colour and box-shadow. |
| `raised` | `boolean` | `undefined` | Forces active box-shadow regardless of hover. |
| `lively` | `boolean` | `undefined` | Adds hover box-shadow. |
| `disabled` | `boolean` | `undefined` | `pointer-events: none` + 40% opacity. |
| `withHeader` | `boolean` | `undefined` | Renders the header section (title, icon, description, side actions). |
| `title` | `ReactNode` | `undefined` | Card header title (`<Title level={4}>`). |
| `titleTag` | `ReactNode` | `undefined` | Element rendered inline next to the title (e.g. a status tag). |
| `description` | `ReactNode` | `undefined` | Subtitle text below (or beside, if `compactHeader`) the title. |
| `compactHeader` | `boolean` | `undefined` | Renders title + description side by side on one line. |
| `icon` | `ReactNode` | `undefined` | Icon shown in the header slot. Takes precedence over `avatar` and `renderBadge`. |
| `iconColor` | `string` | `undefined` | CSS colour passed to `<Icon color>`. |
| `avatar` | `ReactNode` | `undefined` | Avatar shown in the header slot when `icon` is absent. |
| `renderBadge` | `() => ReactNode` | `undefined` | Render-prop for a custom badge; used when neither `icon` nor `avatar` is set. |
| `headerSideChildren` | `ReactNode` | `undefined` | Actions area on the right side of the header. Wrapped in `VisibilitySensor`. |
| `onHeaderClick` | `(e: SyntheticEvent) => void` | `undefined` | Click handler on the header; adds `cursor: pointer` when set. |
| `headerBorderBottom` | `boolean` | `undefined` | Renders a 1px bottom border under the header. |
| `defaultHeaderBackgroundColor` | `boolean` | `undefined` | Forces white background on the header. |
| `withoutPadding` | `boolean` | `undefined` | Removes 24px padding from the content wrapper. |
| `hideContent` | `boolean` | `undefined` | Collapses the main `children` area (animated via `react-animate-height`). |
| `staticContent` | `ReactNode` | `undefined` | Content that animates in the *opposite* direction of `children` — visible when `hideContent=true`, hidden otherwise. |
| `showSideChildrenWhenHeaderHidden` | `boolean` | `undefined` | Re-renders `headerSideChildren` in a sticky footer when the header scrolls out of view (tracked via `VisibilitySensor`). |
| `className` | `string` | `undefined` | Additional class; `ds-card` is always added. |
| `style` | `CSSProperties` | `undefined` | Inline styles on the root container. |

### `CardGroup`

CSS grid wrapper for laying out multiple `Card`s side by side.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `columns` | `number` | — | **Required.** Number of equal-width columns (`1fr` each, 24px gap). |
| `children` | `ReactNode` | — | **Required.** `Card` elements. |

### `CardBadge`

Circular 24×24 icon badge for use as `renderBadge` content or standalone.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icon` | `ReactNode` | — | **Required.** Icon element rendered inside the badge. |
| `status` | `'success' \| 'checked' \| 'warning' \| 'error' \| 'default'` | `'default'` | Controls background and icon colour via `--ds-card-header-badge-<status>-bg` / `-icon`. |

### `CardSummary`

Bulleted summary list intended for use in `Card`'s `staticContent` prop.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `items` | `CardSummaryItemProps[]` | — | **Required.** List of summary rows. |
| `title` | `ReactNode` | `undefined` | Optional heading above the list. |

Each item in `items` (`CardSummaryItemProps`):

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `key` | `Key` | — | **Required.** React key. |
| `value` | `ReactNode` | — | **Required.** Primary value displayed. |
| `label` | `ReactNode` | `undefined` | Optional label shown before `value` with a colon. |
| `valueButton` | `ReactNode` | `undefined` | Action button placed to the right of the value. |
| `summaryObjects` | `ReactElement[]` | `undefined` | Collapsible list of child elements (toggled with an angle icon). |
| `summaryObjectsDirection` | `'row' \| 'column'` | `'row'` | Flex direction of the `summaryObjects` container. |

### `CardStyles`

Named export containing all styled-component maps (`CardStyles.Card`, `CardStyles.CardGroup`, `CardStyles.CardBadge`) for targeted overrides in consuming apps.

### Type exports

`CardProps`, `Backgrounds`, `CardGroupProps`, `CardBadgeProps`, `BadgeStatus`, `CardSummaryProps`

## Usage patterns

```tsx
import Card, { CardGroup, CardBadge, CardSummary } from '@synerise/ds-card';

// Basic card with header
<Card withHeader title="Title" description="Subtitle" icon={<MyIcon />} iconColor="#54cb0b" lively>
  Content goes here
</Card>

// Collapsible card — body hidden, static content shown
<Card
  withHeader
  title="Summary"
  hideContent
  staticContent={
    <CardSummary
      items={[
        { key: '1', label: 'Status', value: 'Active' },
        { key: '2', value: 'Details', summaryObjects: [<span>Item</span>] },
      ]}
    />
  }
/>

// Grid of cards
<CardGroup columns={3}>
  <Card>A</Card>
  <Card>B</Card>
  <Card>C</Card>
</CardGroup>

// CardBadge as renderBadge
<Card withHeader renderBadge={() => <CardBadge icon={<CheckS />} status="success" />} title="Done" />
```

## Key dependencies

- `react-animate-height` — animates `children` and `staticContent` show/hide (300ms). The `children` area fades in via a `.card-animation` CSS class that targets `.rah-static--height-auto`.
- `react-visibility-sensor` — wraps `headerSideChildren` to detect when the header leaves the viewport; powers `showSideChildrenWhenHeaderHidden`.

## Implementation notes

- **`icon` > `avatar` > `renderBadge`**: all three occupy the same header slot. Rendering order is `(icon && …) || avatar || (renderBadge && renderBadge())` — `icon` wins if set.
- **`staticContent` is inverted**: it uses `height={hideContent ? 'auto' : 0}` while `children` uses `height={hideContent ? 0 : 'auto'}`. Pass `staticContent` when you want content that stays visible when the main body is collapsed.
- **`headerSideChildren` click propagation**: the element is wrapped in a `div` with `onClick={(e) => e.stopPropagation()}` to prevent triggering `onHeaderClick`.
- **`background` default** is `'white-shadow'`, not `'white'` — the README incorrectly listed `'white'`.
- **`size` prop does not exist** in the current source — the README mentions it but it is not in `Card.types.ts` and is not used anywhere in the component.
- **`CardSummary` placement**: `PaddingWrapper` in `Card.styles.ts` applies `margin: 0 48px` specifically to `CardSummaryWrapper` children, so `CardSummary` inside `staticContent` gets extra horizontal margin automatically.
- **`compactHeader`**: when `true`, title and description appear side by side (flex row) with a vertical divider between them. Title height is fixed at 32px.
- **`titleTag`**: rendered in a flex row next to the title text, not below — useful for a status `<Tag>`.

## Nucleon adapter

Under `design="nucleon"` (`useDesign()` from `@synerise/ds-core`) `Card` renders Nucleon's `Card`
(`@synerise/nucleon/Card`, styles imported by the module) at size `lg`, composed from the legacy props, so no
caller changes. Like the legacy card it fills its container's width (a consumer `style` wins). `LegacyCard.tsx` and `LegacyCardBadge.tsx` are the legacy components, unchanged.
`NucleonCard.map.ts` (`MAPPING`) lists where every prop lands:

- `withHeader` → `CardHeader`: `title` and `titleTag` in its title, `description` under it, `icon` / `avatar` /
  `renderBadge` in its leading slot, `headerSideChildren` in its actions (their clicks still kept from
  `onHeaderClick`), `headerBorderBottom` → `hasBorder`, `onHeaderClick` on the header with a pointer cursor.
- `icon` follows the legacy rule: a `CardBadge` or a ds-icon element as it is, any other node wrapped in ds-icon
  with `iconColor`. ds-icon's own adapter renders Nucleon's Icon.
- `background`: white, white-shadow and outline → tone `default`; grey and grey-shadow → tone `subtle`. A
  Nucleon panel is flat, so the shadow is not carried.
- `disabled` → `isDisabled`, which also makes the card `inert`.
- The card is always collapsible: `isOpen` is `!hideContent`, and the body stays mounted while closed, so form
  state survives. `staticContent` renders in a body of its own, shown only while `hideContent`.
- `withoutPadding` keeps the content flush with the card's edges: the bodies pull out by the card's padding at
  the sides and bottom, and at the top when there is no header.
- `showSideChildrenWhenHeaderHidden` shows `headerSideChildren` in `CardFooter` while the header copy is out of
  view, as before.
- `raised`, `lively`, `compactHeader` and `defaultHeaderBackgroundColor` are dropped with a `[nucleon-compat]`
  warning: a Nucleon card has no elevation, no hover shadow, one header layout and no header fill.
- `CardBadge` → a Nucleon `Icon` of its glyph, toned by `status`: success, warning, destructive (`error`), muted
  (`default`, `checked`).
- `CardGroup` and `CardSummary` keep their markup in both designs; CardSummary's ds-typography and ds-icon parts
  render Nucleon themselves.

The legacy DOM hooks stay on the Nucleon parts. None of them carries CSS:

- The root keeps `data-testid="card-wrapper"` (a consumer test id wins), the class `ds-card` and `Container`'s
  static class.
- `CardHeader` gets `Header`'s static class; the title span gets `data-testid="card-title"` and the static
  classes of `TitleWrapper` and `HeaderContent`, the tag `TitleTag`'s, the description span
  `data-testid="card-description"` and `Description`'s, the leading span `IconContainer`'s and the actions
  wrapper `HeaderSideChildren`'s.
- The body gets `data-testid="card-content"`, the class `card-animation` and the static classes of
  `ChildrenContainer` and `PaddingWrapper`; the static body gets `data-testid="card-static-content"` and
  `static-content-card-animation`; the footer gets `card-animation-footer` and `FooterContainer`'s class.
- `CardBadge`'s span keeps `CardBadge`'s static class and carries `data-status`.

`Card` takes no ref in either design, so its spec checks the root contract by hand rather than with
`checkDesignContract`.
