# Modal (`@synerise/ds-modal`)

> A native React modal dialog with portal-based rendering, predefined sizes, a structured header (title, tabs, actions), a slot-based footer, async handler support, and optional scrollable height capping. No Ant Design dependency.

## Package structure

```
src/
  Modal.tsx               — the design switch (useDesign): LegacyModal, or NucleonModal under design="nucleon"
  LegacyModal.tsx         — the legacy component: state, portal, forwardRef
  ModalFooter.tsx         — the exported ModalFooter's design switch
  NucleonModal/
    NucleonModal.tsx      — the Nucleon adapter (Nucleon Dialog)
    NucleonModalFooter.tsx — the footer buttons, and the exported ModalFooter under nucleon
    NucleonModal.map.ts   — MAPPING (legacy API → Nucleon) and the adapter's pure helpers
    NucleonModal.styles.ts — a blank modal's corner ×
    __specs__/            — mapping helpers, DOM contract parity, close paths, stacking, footer
  Modal.types.ts          — ModalProps, ModalContentProps, ModalTitleProps, ModalFooterProps, ModalRef, ModalHandle
  Modal.const.ts          — SIZE_MAP (size name → pixel width)
  ShowModal.tsx            — imperative showModal() API via ds-core's setPortalContent
  ShowModal.spec.tsx       — tests for showModal
  Modal.spec.tsx           — tests for Modal
  index.ts                 — public exports
  Elements/
    ModalContent/
      ModalContent.tsx     — visual structure: root, mask, scroll wrap, container, body
      ModalContent.styles.ts — ModalRoot, ModalMask, ModalScrollWrap, ModalContainer, ModalBody, Scrollbar
    ModalTitle/
      ModalTitle.tsx       — header region: title, description (deprecated), tabs, actions, close button
      ModalTitle.styles.ts
      ModalTitle.spec.tsx
      index.ts
    ModalFooter/
      ModalFooter.tsx      — footer region: prefix / cancel / infix / ok / suffix slots
      ModalFooter.styles.ts
      ModalFooter.spec.tsx
      index.ts
```

## Public exports

### `Modal` (default export)

`forwardRef` component. In the legacy design it renders `ModalContent` via `createPortal` into `getContainer() || document.body`.

**Props (ModalProps):**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | `boolean` | `false` | Whether the modal is visible, and the only thing that hides it. Cancel gestures call `onCancel` and leave this prop alone |
| `destroyOnClose` | `boolean` | `false` | When true, unmounts children on close. When false, keeps mounted but hidden |
| `title` | `ReactNode` | — | Modal header title |
| `size` | `ModalSize` | — | Predefined width: `small` (520px), `medium` (792px), `large` (1044px), `extraLarge` (1280px), `fullSize` (100%), `fullScreen` (fixed, 24px gutter on every side) |
| `bodyBackground` | `'white' \| 'grey'` | `'white'` | Background colour of the modal body |
| `blank` | `boolean` | — | Strips header/footer chrome; shows only a close button if `onCancel` is provided |
| `closable` | `boolean` | `true` | Whether the close button is shown (gated in ModalContent before reaching ModalTitle) |
| `maskClosable` | `boolean` | `true` | Whether clicking the backdrop requests a close |
| `centered` | `boolean` | `false` | Vertically centres the modal |
| `maxViewportHeight` | `true \| number` | — | Caps height. `true` → 80vh; number → Nvh. Wraps children in scrollbar. Anchors modal to bottom of viewport |
| `disableScrollbar` | `boolean` | — | Disables scrollbar wrapping from `maxViewportHeight` |
| `bodyScrollRef` | `MutableRefObject<HTMLDivElement \| null>` | — | Ref to the body's scroll element. With the custom scrollbar active (`maxViewportHeight`, no `disableScrollbar`) it resolves to that scrollbar's scroll node; with `disableScrollbar` it resolves to `ModalBody`. Pass the same ref to a child `VirtualTable`'s `scrollElementRef` so the modal's scroll drives virtualization. When the custom scrollbar is active, the node binds one tick after mount |
| `headerActions` | `ReactNode` | — | Extra buttons/icons in header action row |
| `headerBottomBar` | `ReactNode` | — | Full-width bar below the header |
| `headerTabProps` | `TabsProps` | — | Renders a `Tabs` component in the header |
| `titleContainerStyle` | `CSSProperties` | — | Inline styles for the title container |
| `description` | `ReactNode` | — | **Deprecated.** Sub-title with dashed separator |
| `onOk` | `(e) => void \| Promise` | — | OK button handler; async supported — modal stays open until resolved |
| `onCancel` | `(e) => void \| Promise` | — | Cancel/close handler; async supported. It is a close request: the modal hides only when `open` is lowered. With no `onCancel` the modal closes itself |
| `afterClose` | `() => void` | — | Called after each close (every `open: true → false` transition). Matches antd Modal semantics. Does not fire on initial mount or on hard unmount of an open modal. |
| `footer` | `ReactNode \| null` | auto-generated | `null` suppresses footer; custom ReactNode overrides it |
| `texts` | `{ okButton?; cancelButton? }` | `{ okButton: 'Apply', cancelButton: 'Cancel' }` | Default button labels |
| `prefix` | `ReactNode` | — | Slot before cancel button |
| `infix` | `ReactNode` | — | Slot between cancel and OK |
| `suffix` | `ReactNode` | — | Slot after OK button |
| `okButton` / `cancelButton` | `ReactNode` | — | Replaces the auto-generated button entirely |
| `CustomFooterButton` | `ComponentType<ButtonProps>` | `Button` | Custom button component for ok/cancel |
| `okText` / `cancelText` | `ReactNode` | — | Button labels (override `texts`) |
| `okType` | `ButtonType` | `'primary'` | Button type for OK |
| `okButtonProps` / `cancelButtonProps` | `ButtonProps` | — | Extra props for buttons |
| `bodyStyle` | `CSSProperties` | — | Inline styles for body |
| `bodyFullWidth` | `boolean` | — | Removes body padding |
| `ariaLabel` | `string` | — | Accessible name for the dialog; fallback when `title` is absent or non-text |
| `closeButtonAriaLabel` | `string` | `DS.MODAL.CLOSE` (`'Close'`) | Accessible name for the close button; defaults to the localised translation |
| `initialFocusRef` | `RefObject<HTMLElement \| null>` | dialog container | Element focused on open. Defaults to the dialog container (announced by its accessible name). Pass a ref only when focusing a specific control is genuinely useful (search/rename dialogs) |
| `getContainer` | `() => HTMLElement` | `document.body` | Portal mount target |
| `zIndex` | `number` | derived, see below | z-index of the modal root. Omit it and the modal stacks `OVERLAY_Z_INDEX_STEP` (2) above the nearest enclosing modal/drawer, falling back to the `zindex-modal` token when nothing encloses it. Set it to opt out of the stack entirely |

### `showModal(props: ModalProps): ModalHandle`

Imperative API. Uses `setPortalContent` from `@synerise/ds-core` to render a modal via the DSProvider's `PortalRenderer`. Returns `{ destroy }` to unmount.

### `ModalTitle`

Header sub-component. Exported for advanced composition. Props: `Pick<ModalContentProps, 'headerActions' | 'headerTabProps' | 'onCancel' | 'titleContainerStyle' | 'blank' | 'description' | 'title' | 'headerBottomBar'>`.

### `TitleContainer`

Exported styled-component — the flex row holding title text and action buttons.

### `ModalFooter`

Footer sub-component. Props: `Pick<ModalContentProps, 'footer' | 'prefix' | 'infix' | 'suffix' | 'okButton' | 'cancelButton' | 'CustomFooterButton' | 'texts' | 'onOk' | 'onCancel' | 'cancelText' | 'okText' | 'cancelButtonProps' | 'okType' | 'okButtonProps'>`.

### Exported types

`ModalProps`, `ModalSize`, `ModalContentProps`, `ModalTitleProps`, `ModalFooterProps`, `ModalRef`, `ModalHandle`

## Nucleon adapter

Under `DSProvider design="nucleon"` `Modal` renders Nucleon's `Dialog` (`@synerise/nucleon/Dialog`):
`DialogContent` with `DialogHeader` (`title`, `description`, `headerActions` and the ×), a `SurfaceSection` each for
`headerTabProps` (ds-tabs) and `headerBottomBar`, `DialogBody` (`children`) and `DialogFooter` (the same
ds-buttons in the same order). The full table is `MAPPING` in `NucleonModal/NucleonModal.map.ts`; the decisions
are rows `modal-NN` of the batch-10 decision page.

- **Behaviour is the legacy one.** Visibility follows `open`; ×, Escape (with `closable` and `onCancel`), a scrim
  press (with `maskClosable`) and `closeAllOverlays` run the legacy cancel path: `onCancel`, awaited, or a
  self-close when there is none. `afterClose` fires on every true → false. Registered with the overlay registry
  (kind `modal`) while open.
- **Geometry.** `small` (the default) / `medium` / `large` / `extraLarge` are a `normal` layer at 520 / 792 / 1044 /
  1280 px (Nucleon's `width`); `fullSize` and `fullScreen` are `full`. A small modal that is `blank` or `centered`
  is a `prompt` (Nucleon's centred placement); `centered` on a wider one warns. `maxViewportHeight` caps the
  dialog's `max-height`; Nucleon positions it (no bottom anchoring).
- **The ×** stays a ghost icon ds-button (`data-testid="modal-close"`, `.close-modal`, `closeButtonAriaLabel` or
  `DS.MODAL.CLOSE`): at the end of the header actions, or in the corner of a blank modal.
- **DOM.** The popup (`data-slot="dialog-content"`, `role="dialog"`) carries `ds-modal`, `ds-modal-dialog`
  (`ds-modal-fullscreen`), `data-testid="ds-modal"` (or the caller's), `className`, `style`, `data-visible` and the
  other passed props; `modal-title` is on the header, `modal-footer` on the default footer. There is no
  `.ds-modal-mask` or `.ds-modal-wrap` (Nucleon's scrim; the body scrolls inside the dialog).
- **Body.** `bodyStyle` and `bodyFullWidth` (padding 0) go on `DialogBody`; `bodyScrollRef` and the `ModalRef`
  scroll handle reach its scrolling viewport.
- **Focus.** `initialFocusRef`, else the dialog itself, as legacy.
- **Stacking.** An explicit `zIndex`, or an enclosing modal or drawer, puts the dialog in a `useLayerContainer`
  host (ds-core, layer `dialog`) carrying `--nc-dialog-z-index`; otherwise the design bridge's lift
  (`zindex-modal`) applies. The resolved z-index is republished (`OverlayZIndexProvider`), so a nested modal or
  drawer stacks above. `getContainer` is where the host, or the dialog, mounts. A nested modal is also a level of
  Nucleon's dialog stack (its peek geometry).
- **Dropped, warned once:** `bodyBackground="grey"` (one body fill), `disableScrollbar` (the body always scrolls in
  a ScrollArea), an explicit `destroyOnClose={false}` (the content unmounts when closed), `centered` on a modal
  wider than small.
- **`ModalFooter`** under nucleon renders only its buttons in a Nucleon `Actions` row (the dialog's footer is the
  frame); `footer={null}` renders nothing, a footer node renders as given.
- **`showModal()`** renders the same switch, so it follows the design.

## Usage patterns

```tsx
import Modal, { showModal } from '@synerise/ds-modal';

// Basic
<Modal open={isOpen} title="Edit record" onOk={handleOk} onCancel={handleClose}>
  <p>Content here</p>
</Modal>

// Sized, no auto-footer
<Modal open={isOpen} title="Large view" size="large" footer={null} onCancel={handleClose}>
  <CustomContent />
</Modal>

// Blank modal
<Modal open={isOpen} blank onCancel={handleClose} footer={myFooter} bodyStyle={{ padding: 0 }}>
  <MyContent />
</Modal>

// Height-capped scrollable
<Modal open={isOpen} title="Long list" maxViewportHeight={60} onCancel={handleClose}>
  <LongList />
</Modal>

// Imperative
const ref = showModal({ title: 'Confirm', onOk: () => ref.destroy() });

// Async handlers
<Modal onOk={async () => { await save(); }} onCancel={async () => { await cleanup(); }} />

// Scroll ref
const ref = useRef<ModalRef>(null);
<Modal ref={ref} open>{/* content */}</Modal>
ref.current?.scrollToTop();

// VirtualTable virtualizing against the modal's body scroll
const scrollRef = useRef<HTMLDivElement>(null);
<Modal open maxViewportHeight bodyScrollRef={scrollRef} onCancel={handleClose}>
  <VirtualTable stickyHeader scrollElementRef={scrollRef} columns={cols} data={data} />
</Modal>
```

## Higher-level modal components

Built on top of `Modal` in `@synerise/ds-confirmation`:

- **`Confirmation`** — typed dialog (negative/warning/success/informative) with icon, batch-items list, decision radio, related-objects view. Uses `size="small"`, `blank={true}`.
- **`Prompt`** — minimal variant with free-form content and typed button colour. Uses `size="small"`.

## Rendering architecture

`Modal` (`forwardRef`) manages `isOpen` / `hasBeenOpened` state and renders `ModalContent` via `createPortal`. When `hidden` (closed but not destroyed), `ModalContent` applies `display: none` on the same `ModalRoot` element — preserving the React tree structure so children are never unmounted/remounted.

DOM structure when visible:
```
document.body (portal target)
  └─ ModalRoot `.ds-modal` (+ `.ds-modal-fullscreen` for size="fullScreen"; position: absolute, z-index from theme)
       ├─ ModalMask `.ds-modal-mask` (position: fixed, full viewport, semi-transparent)
       └─ ModalScrollWrap `.ds-modal-wrap` (position: fixed, full viewport, overflow: auto, scrollbar-gutter: stable)
            └─ ModalContainer `.ds-modal-dialog` (absolute or fixed, sized, centered)
                 ├─ ModalTitle (header: title, tabs, actions, close button)
                 ├─ ModalBody (content, optional grey background)
                 └─ ModalFooter (prefix / cancel / infix / ok / suffix)
```

## Implementation notes

- **Close button:** Rendered by `ModalTitle` when `onCancel` is provided and `closable !== false`. `closable` is evaluated in `ModalContent` which gates `onCancel` before passing to `ModalTitle`.
- **Title render condition:** Header renders when at least one of `title`, `description`, `headerTabProps` is truthy. `headerBottomBar` renders independently.
- **Footer render logic:** `footer={null}` suppresses entirely. Explicit `footer` value overrides auto-generated `ModalFooter`. Omitted `footer` renders the default.
- **`fullScreen`** positions the modal `fixed`, inset 24px from every viewport edge so the mask shows around it; body scrolls via `overflow: scroll`.
- **Scrollbar gutter:** every modal has its own `ModalScrollWrap`, and `ModalContainer` centres on `left: 50%` of it. A classic scrollbar on a modal taller than the viewport would narrow only that wrap and move its box half a scrollbar left of a shorter modal stacked over it, so the wrap always reserves the gutter (`scrollbar-gutter: stable`). Story `AlignsStackedModalsOfDifferentHeights` covers it.
- **`maxViewportHeight`** anchors the modal to the bottom of the viewport (sheet-style), not the centre.
- **Async handlers:** Both `onOk` and `onCancel` can return `Promise`. `onCancel` awaits the promise then calls `closeModal()`. `onOk` resolves then calls `closeModal()` only if the handler was detected as promise-returning via `'then' in onOk`.
- **Nested-modal stacking:** `ModalContent` resolves its z-index through `useResolvedOverlayZIndex` from `@synerise/ds-core` and re-publishes the result to its whole subtree via `OverlayZIndexProvider`, so a modal opened from inside another modal renders above it without either side coordinating. This cannot be left to DOM order: every modal portals to `document.body` and React commits the **innermost** portal first, so a nested modal ends up *before* its parent in the document. The provider wraps `ModalRoot` rather than just `children`, so a modal passed through `prefix` / `footer` / `headerActions` stacks too. An explicit `zIndex` always wins and is not clamped; derived values are clamped just below `zindex-dropdown` so a modal can never cover a dropdown, select, popconfirm or tooltip opened inside it. `showModal()` renders at `DSProvider` level, outside any modal's React subtree, so it never derives — pass `zIndex` there if it must stack. See "Overlay z-index" in `@synerise/ds-core`'s CLAUDE.md.
- **Accessibility:** `ModalContainer` carries `role="dialog"` + `aria-modal`. `ModalContent` generates two ids with React's `useId()` — `titleId` and `descriptionId` — passed to `ModalTitle` which applies them to `S.Title` (the `<h3>`) and `S.Description`. The dialog references them via `aria-labelledby` (when `title` is set) and `aria-describedby` (when `description` is set); `aria-label` falls back to the `ariaLabel` prop when there is no title. Both close buttons (header and `blank`) get `aria-label` from `closeButtonAriaLabel`, falling back to the localised `DS.MODAL.CLOSE` message (`useIntl().formatMessage`, default `'Close'`); `react-intl` is a peer dependency. Focus trap/restore is handled by `useFocusTrap`; `Escape` closes via `handleKeyDown`. **Initial focus:** on open, focus moves to the `ModalContainer` (`role="dialog"`, `tabIndex={-1}`) itself — screen readers announce the dialog's accessible name + role and no cursor lands in a non-critical field. This satisfies the WAI-ARIA APG Dialog pattern (focus must move *into* the dialog, but not necessarily onto the first focusable element). Consumers can override the target with `initialFocusRef` (e.g. focus a search field); it is passed straight to `useFocusTrap`'s `initialFocus` option.

## Key dependencies

- `@synerise/ds-button` — close button in header, ok/cancel in footer
- `@synerise/ds-icon` — `CloseM` icon
- `@synerise/ds-tabs` — optional tab bar via `headerTabProps`
- `@synerise/ds-scrollbar` — wraps children when `maxViewportHeight` is set
- `@synerise/ds-typography` — `Typography.Title` for the modal title
- `@synerise/ds-core` (peer) — `setPortalContent` for `showModal`, `useDesign` and the overlay helpers; `renderWithProvider` for tests, from its `/testing` subpath
- `@synerise/nucleon` — `Dialog`, `Surface` and `Actions` for the Nucleon adapter
- `styled-components` (peer) — all styling
- `react` (peer) — `forwardRef`, `useImperativeHandle`
- `react-dom` (peer) — `createPortal`
