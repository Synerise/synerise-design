# Popconfirm (`@synerise/ds-popconfirm`)

> A floating confirmation dialog that wraps a trigger element and requires the user to confirm or cancel an action, with optional image carousel, close icon, and description.

## Package structure

```
src/
 Popconfirm.tsx — the design switch (useDesign): LegacyPopconfirm, or NucleonPopconfirm under design="nucleon"; attaches .ConfirmMessage
 LegacyPopconfirm.tsx — the legacy component (forwardRef, wraps @synerise/ds-popover)
 NucleonPopconfirm/
 NucleonPopconfirm.tsx — the Nucleon adapter (Nucleon Popover)
 NucleonPopconfirm.map.ts — MAPPING (legacy API → Nucleon) and the adapter's pure helpers
 NucleonPopconfirm.styles.ts — the trigger span and the carousel image
 __specs__/ — mapping helpers, DOM contract parity, open/close paths, trigger, fallback
 Popconfirm.types.ts — PopconfirmProps, PopconfirmType, PopconfirmTexts
 Popconfirm.styles.tsx — all styled-components for Popconfirm
 Popconfirm.const.ts — POPOVER_OFFSET_CONFIG (mainAxis: 16)
 ConfirmMessage/
 ConfirmMessage.tsx — standalone tooltip-based confirm message component
 ConfirmMessage.types.ts — ConfirmMessageProps
 ConfirmMessage.style.ts — styled-components for ConfirmMessage
 utils/
 getTransitionConfig.ts — scaleY transition config for @floating-ui/react
 index.ts — public exports
 modules.d.ts — *.less module declaration
```

## Public exports

```ts
import Popconfirm, { ConfirmMessage } from '@synerise/ds-popconfirm';
// types
import type { PopconfirmProps, PopconfirmTexts, ConfirmMessageProps } from '@synerise/ds-popconfirm';
```

- `default` — `Popconfirm` component (also has `.ConfirmMessage` attached — deprecated access pattern)
- `ConfirmMessage` — named export (preferred)
- `PopconfirmProps` — type
- `PopconfirmTexts` — type (picks `okText | description | title | cancelText` from `PopconfirmProps`)
- `ConfirmMessageProps` — type

### `Popconfirm`

`forwardRef<HTMLElement, PopconfirmProps>` — delegates positioning/open state to `@synerise/ds-popover`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `ReactNode` | — | Header text/node |
| `description` | `ReactNode` | — | Body text/node below title |
| `icon` | `ReactNode` | — | Icon displayed left of the title |
| `closeIcon` | `ReactNode` | — | Icon rendered as a close button (top-right); clicking it closes the popconfirm |
| `titlePadding` | `boolean` | — | Adjusts close icon margin and description top spacing |
| `images` | `string[]` | — | URLs rendered in a `@synerise/ds-carousel` (fade effect) |
| `imagesAutoplay` | `boolean` | — | Enables carousel autoplay |
| `imagesAutoplaySpeed` | `number` | `5000` | Autoplay interval in ms |
| `withLink` | `ReactNode` | — | Inline link node rendered below description |
| `cancelText` | `ReactNode` | — | Label for the cancel button |
| `cancelButtonProps` | `ButtonProps` | — | Extra props merged onto the cancel `@synerise/ds-button` |
| `okText` | `ReactNode` | — | Label for the confirm button |
| `okButtonProps` | `ButtonProps` | — | Extra props merged onto the confirm `@synerise/ds-button` |
| `okType` | `ButtonProps['type']` | `'primary'` | Type variant of the confirm button |
| `hideButtons` | `ReactNode` | — | Truthy value hides the button row entirely (type is `ReactNode`, not `boolean`) |
| `buttonsAlign` | `'left' \| 'right'` | — | Flex alignment of the button wrapper (`flex-start` for both; `right` omitted maps to `flex-end`) |
| `disabled` | `boolean` | — | When true, renders only `{children}` with no popover |
| `staticVisible` | `boolean` | — | Prevents dismiss on outside click (`dismissConfig.enabled = false`) |
| `placement` | `LegacyPopconfirmPlacement` | `'top'` | Popover placement (maps to `@floating-ui` placement via `getPlacement`) |
| `trigger` | `PopoverOptions['trigger']` | `'click'` | Open trigger (`'click'`, `'hover'`, or array) |
| `open` | `boolean` | — | Controlled open state (one-way: only syncs `false → true`) |
| `onOpenChange` | `(open: boolean) => void` | — | Callback when open state changes |
| `overlayClassName` | `string` | — | Class applied to the popconfirm container div |
| `overlayStyle` | `CSSProperties` | — | Inline styles applied to the popconfirm container div |
| `zIndex` | `number` | `theme.variables['zindex-popconfirm']` | Z-index override |
| `asChild` | `boolean` | `true` | Passed to `PopoverTrigger`; merges props onto the single child element |
| `children` | `ReactNode` | — | The trigger element |
| `getPopupContainer` | `PopoverOptions['getPopupContainer']` | — | Portal mount node override |
| `offsetConfig` | `PopoverOptions['offsetConfig']` | — | Override default 16px offset |
| `flipConfig` | `PopoverOptions['flipConfig']` | — | Flip middleware config |
| `shiftConfig` | `PopoverOptions['shiftConfig']` | — | Shift middleware config |

**`LegacyPopconfirmPlacement`** values: `'topLeft' | 'top' | 'topCenter' | 'topRight' | 'bottomLeft' | 'bottom' | 'bottomCenter' | 'bottomRight' | 'right' | 'left' | 'leftTop' | 'leftBottom' | 'rightTop' | 'rightBottom'`

### `ConfirmMessage`

A lightweight confirmation feedback component: clicking the child triggers `onClick(showMessage)`, and the consumer calls `showMessage()` to display a timed tooltip overlay.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `title` | `string` | — | **Required.** Text shown inside the tooltip message |
| `onClick` | `(showMessage: () => void) => void` | — | **Required.** Consumer receives a callback to imperatively show the message |
| `children` | `ReactNode` | — | Trigger element |
| `icon` | `ReactNode` | — | Icon shown left of the title in the message |
| `displayDuration` | `number` | `5000` | How long (ms) the message stays visible |
| `placement` | `'top' \| 'left' \| 'right' \| 'bottom' \| 'topLeft' \| 'topRight' \| 'bottomLeft' \| 'bottomRight'` | `'topLeft'` | Tooltip placement |

## Nucleon adapter

Under `DSProvider design="nucleon"` `Popconfirm` renders a Nucleon `Popover` (`@synerise/nucleon/Popover`):
`PopoverTrigger` on the child, `PopoverContent` with `PopoverHeader` (`title`, `icon` in the muted 40 px box,
`closeIcon` as a labelled `PopoverClose`), `PopoverBody` (`description`, `withLink`, `images`) and
`PopoverFooter` (the same two ds-buttons, Cancel then OK, unless `hideButtons`). The full table is `MAPPING`
in `NucleonPopconfirm/NucleonPopconfirm.map.ts`; the decisions are rows `popconfirm-NN` of the batch-4
decision page.

- **Behaviour is the legacy one.** `open` still syncs false → true only; trigger press, outside press,
  Escape and focus out call `onOpenChange`, OK / Cancel / the close icon close without it; `staticVisible`
  ignores outside press and Escape; `disabled` renders the bare children; the popconfirm registers with
  `closeAllOverlays` (kind `popconfirm`) while open.
- **Trigger.** The child is the trigger (Base UI `render`), so its own props and ref stay and `ref` is the
  trigger element; `asChild={false}` or a non-element child gets the legacy flex span. Whether the element is
  a real `<button>` is checked after mount, so a `div` trigger gets `role="button"` and keyboard activation.
  `trigger={[]}` opens only from `open`; `hover` / `focus` open on press and warn.
- **Position.** `placement` (default `top`) and `offsetConfig` go through `toNucleonPosition`,
  `getPopupContainer` and `zIndex` through `useLayerContainer` (ds-core): with `zIndex` the layer portals into a
  host carrying `--nc-popup-z-index`; without, the design bridge stacks Nucleon popups above legacy modals. No arrow; unset, Nucleon's gap replaces the
  16 px offset. `flipConfig` / `shiftConfig` warn (Base UI keeps the layer in view).
- **Layer.** `overlayClassName` / `overlayStyle` reach the Nucleon layer, which also carries `ds-popconfirm`,
  `data-testid="popover-popconfirm-content"` and `data-popover-content="true"`; `overlayStyle.width` in px
  becomes Popover's `width` (default 320 px). The trigger keeps `data-testid="popover-popconfirm-trigger"`
  (unless the child sets its own) and `data-popover-trigger`.
- **Dropped:** `buttonsAlign` (the footer keeps its buttons at the end; `left` warns), `titlePadding`
  (Popover owns its spacing), the legacy arrow.
- **Legacy fallback:** `images` render ds-carousel inside `LegacyDesignScope` (Nucleon has no slideshow).
- **`ConfirmMessage`** has no Nucleon branch: its bubble is ds-tooltip's and follows that adapter.

## Usage patterns

```tsx
import Popconfirm from '@synerise/ds-popconfirm';

// Basic
<Popconfirm
 title="Are you sure?"
 okText="Yes"
 cancelText="No"
 onConfirm={() => doSomething()}
 onCancel={() => {}}
>
 <button>Delete</button>
</Popconfirm>

// With description and image carousel
<Popconfirm
 title="Are you sure?"
 description="This action cannot be undone."
 images={['https://example.com/img.jpg']}
 imagesAutoplay
>
 <button>Delete</button>
</Popconfirm>

// ConfirmMessage (named import preferred)
import { ConfirmMessage } from '@synerise/ds-popconfirm';

<ConfirmMessage
 title="Copied!"
 icon={<Icon component={<WarningFillM />} />}
 onClick={(showMessage) => { copyToClipboard(); showMessage(); }}
>
 <button>Copy</button>
</ConfirmMessage>
```

## Styling

- Container: `max-width: 288px`, `padding: 16px`, `border-radius: 3px`, `background: var(--ds-popconfirm-container-bg)`, shadow `var(--ds-shadows-shadow-2)`
- Title: `14px`, `font-weight: 500`, `color: var(--ds-popconfirm-header-text)`
- Description: `13px`, `font-weight: 400`; `margin-top: 6px` only when `titlePadding` is falsy
- Buttons: `height: 32px`; cancel is always `type="secondary"`, confirm uses `okType`
- Arrow: custom SVG triangle, positioned via CSS classes (`ds-popover-arrow-*`) — rotated per placement
- Carousel dots: ds-carousel's `.ds-carousel-dots` restyled here to round dots; active dot (`.ds-carousel-dot-active`) uses a `var(--ds-color-background-success-solid)` border
- `ConfirmMessage` text uses `var(--ds-popconfirm-header-text)`

## Key dependencies

- `@synerise/ds-popover` — provides `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverArrow`, `getPlacement`
- `@synerise/ds-button` — cancel and confirm buttons
- `@synerise/ds-tooltip` — used by `ConfirmMessage` internally
- `@synerise/ds-core` — `useTheme` for the `zindex-popconfirm` default (`theme.variables`)
- `@synerise/ds-carousel` — image slideshow (fade + dots)
- `@floating-ui/react` — `UseTransitionStylesProps`, re-exported in the published types

## Implementation notes

- **Controlled `open` is one-way.** The effect only syncs `false → true` (sets `isOpen` when `open` becomes truthy but never back to `false`). Fully controlled close must be done by not passing `open=true`.
- **`disabled` short-circuits entirely** — renders `<>{children}</>` with no popover infrastructure mounted.
- **`staticVisible`** disables `@floating-ui` dismiss middleware; the popover will not close on outside click or blur.
- **`asChild=true` (default)** merges trigger props onto the direct child element using `PopoverTrigger`. Set `asChild={false}` to wrap the child in a span instead.
- **`hideButtons` type is `ReactNode`**, not `boolean`. Any truthy value hides buttons. This is a type inaccuracy in the source.
- **`Popconfirm.ConfirmMessage`** is a deprecated access pattern — use the named export `ConfirmMessage` instead (JSDoc `@deprecated` comment in `Popconfirm.tsx`).
- **`buttonsAlign`** default is effectively right-aligned (`flex-end`) when undefined, but the README says default is `'right'` — the prop simply being absent achieves the same visual result via a falsy branch.
- Tests use **Vitest**, configured only in the root `vite.config.base.ts`.
