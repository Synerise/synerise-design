# Toast (`@synerise/ds-toast`)
> A notification toast component built on `react-hot-toast` that displays status messages with optional description, close button, expandable content, and action buttons.

## Package structure
```
src/
 Toast.tsx — design switch: the Toast component (LegacyToast, or NucleonToast under design="nucleon"),
 showToast (routed to the mounted toaster's design) and the static methods
 LegacyToast.tsx — the legacy card (LegacyToast) and showLegacyToast (react-hot-toast)
 NucleonToast/ — the Nucleon adapter: NucleonToast.tsx (NucleonToast card, showNucleonToast),
 NucleonToast.map.tsx (mapShowToast, toToastIcon, toNucleonTone, MAPPING)
 Toast.types.ts — ToastType, ToastProps, ShowToastProps, ToastCustomisationOptions
 Toast.styles.ts — All styled-components (Container, AnimationContainer, AlertMessage, etc.)
 constants.tsx — ICONS map: ToastType → ds-icon ReactNode
 index.ts — Public re-exports
 utils/
 dismissToast.ts — closes a toast in the mounted stack (react-hot-toast's dismiss, or Nucleon's close)
 removeToast.ts — the same with react-hot-toast's remove (instant); Nucleon's close animates
 index.ts — Re-exports both utils
 __specs__/
 Toast.spec.tsx — Vitest tests (renderWithProvider from ds-core/testing + TOASTER_DEFAULTS from ds-core)
```

## Nucleon adapter

`@synerise/ds-core` mounts Nucleon's toast stack in place of react-hot-toast's under `DSProvider design="nucleon"`
(with `toasterProps` set) and reports it through `getToasterDesign()`. The decisions are rows `toast-01` … `toast-18`
on the batch-6 decision page; `MAPPING` in `NucleonToast.map.tsx` lists the props.

- **Routing.** `showToast`, the `Toast.success / error / info / warning` statics, `dismissToast` and `removeToast` read
  `getToasterDesign()` on every call: `'nucleon'` sends the toast to `@synerise/nucleon/Toast`'s `toast` API, anything
  else (the legacy toaster, or none mounted) to react-hot-toast, as before. ds-core and ds-toast must resolve one copy
  of `@synerise/nucleon`.
- **Live toast** (`mapShowToast`): `type` → `tone` (success, negative → destructive, warning, informative → info; an
  unknown type → info), `message` → `title`, `description` → `description`, `withClose` → `isDismissable`,
  `onDismiss` → `onClose` (every close), `toastId` → `id` (else `toast-<uuid>`, returned as before; `options.id` stays
  ignored, as legacy overwrote it), `options.duration` → `timeout` (`Infinity` → 0; without it Nucleon's provider
  timeout). `expandedContent` shows under the description while `expanded` is true, and `button` under that: a live
  Nucleon toast has no slot for a node (its `action` takes `{ label, onClick }`). Nucleon renders the description as
  a `<p>`, so block content there (a list) logs React's nesting warning in development.
- **`customIcon`** → `icon` through `toNucleonGlyph`: a ds-icon or a bare component, a ds-loader included (it keeps
  spinning in the 24 px slot). Another node shows the tone's glyph. Both a dropped node and an `Icon`'s `color` /
  `size` warn once.
- **`<Toast>` in place** (`NucleonToast`): Nucleon's `ToastCard`, the look without the stack. Same mapping, plus
  `button` → `action`, `withClose` → the close button (named by `DS.TOAST.CLOSE`), which calls `onCloseClick` and
  closes `toastId` in the mounted stack; `onDismiss` still runs on unmount. The root carries `ds-toast`,
  `data-toasttype`, `className`, `style` and the HTML attributes, and takes the ref (the legacy card takes none:
  `checkDesignContract` runs under Nucleon only). `show={false}` renders nothing.
- **Dropped** with a `[nucleon-compat]` warning: `expander` / `onExpand` (no chevron), a live toast's `onCloseClick`
  (Nucleon tells no close-button click apart) and HTML attributes, `options.position` other than `bottom-left`,
  `options.className` / `style` / `removeDelay`.
- **Stack**: bottom left, at most 4 (a fifth closes the oldest), Escape and a swipe close any toast, and the stack is
  lifted above legacy modals (ds-core). E2E selectors on the legacy container class and `data-toasttype` match
  nothing for a live toast: Base UI's root carries `data-type` (the Nucleon tone) inside
  `[data-slot='toast-viewport']`, and keeps the root `aria-hidden` while it announces the toast through its own live
  region.
- The legacy files stay where they are, so the deep `dist/Toast.styles` imports apps use for content still resolve.
- Needs `react-intl` (peer) for the close button's name.

## Public exports
All of the following are exported from the package root (`index.ts`):

- `Toast` (default export + named) — the React component
- `showToast` — imperative function to show a toast via react-hot-toast's Toaster
- `dismissToast` — alias for `toast.dismiss` (animated exit, optional toastId)
- `removeToast` — alias for `toast.remove` (instant removal, optional toastId)
- `ICONS` — `Record<ToastType, ReactNode>` mapping types to ds-icon components
- `ToastProps` (type)

### `Toast` component
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `'success' \| 'warning' \| 'negative' \| 'informative'` | — | Controls the icon and top-border accent color |
| `message` | `ReactNode` | — | Primary message text (bold, 14px) |
| `description` | `ReactNode` | — | Secondary text below message (13px) |
| `customIcon` | `ReactElement` | — | Overrides the default type icon |
| `expander` | `boolean` | — | Shows an `AngleDownS` chevron that toggles `expandedContent` |
| `expandedContent` | `ReactNode` | — | Content revealed when `expanded` is true; visibility is CSS-toggled |
| `expanded` | `boolean` | — | Controls whether `expandedContent` is visible |
| `onExpand` | `(isExpanded: boolean) => void` | — | Called when the expander chevron is clicked |
| `withClose` | `boolean` | — | Renders a `CloseM` icon that dismisses the toast |
| `onCloseClick` | `() => void` | — | Called when close icon is clicked (fires before `toast.dismiss`) |
| `onDismiss` | `() => void` | — | Called on component unmount (covers both manual and timeout dismissal) |
| `button` | `ReactNode` | — | Action element rendered below description/expandedContent |
| `toastId` | `string` | — | ID used when calling `toast.dismiss` from the close button |
| `show` | `boolean` | `true` | Drives enter/exit animation (`AnimationContainer`); set by react-hot-toast internally |

Extends `WithHTMLAttributes<HTMLDivElement, ..>` — all standard div props are passed to the inner `Container`.

### `showToast(type, props, options?)`
| Param | Type | Description |
|-------|------|-------------|
| `type` | `ToastType` | Toast variant |
| `props` | `ShowToastProps` | All `ToastProps` except `type` and `show` |
| `options` | `ToastCustomisationOptions` | Subset of react-hot-toast `ToastOptions`: `duration`, `position`, `id`, `removeDelay`, `className`, `style` |

Returns the `toastId` string. If `props.toastId` is not provided one is generated with `generateUuid()` from `@synerise/ds-utils`.

### Static shortcut methods on `Toast`
| Method | Maps to type |
|--------|-------------|
| `Toast.success(props, options?)` | `'success'` |
| `Toast.error(props, options?)` | `'negative'` |
| `Toast.info(props, options?)` | `'informative'` |
| `Toast.warning(props, options?)` | `'warning'` |

## Usage patterns

### Imperative (Toaster-based, recommended)
```tsx
import Toast from '@synerise/ds-toast';

// Static shortcut
Toast.success({ message: 'Campaign saved!' });
Toast.error({ message: 'Failed', description: 'No response from server' });

// With custom duration and explicit id (toastId; options.id is ignored)
Toast.warning({ message: 'Slow connection', toastId: 'my-toast' }, { duration: 5000 });
```

### Programmatic with full control
```tsx
import { showToast, dismissToast, removeToast } from '@synerise/ds-toast';

const id = showToast('informative', { message: 'Loading..', withClose: true });

// Later — animated dismiss or instant remove
dismissToast(id); // fade-out animation
removeToast(id); // instant removal
```

### Controlled expandable toast
```tsx
import Toast from '@synerise/ds-toast';

<Toast
 type="warning"
 message="3 records failed"
 expander
 expanded={isExpanded}
 onExpand={setIsExpanded}
 expandedContent={<ul>..</ul>}
/>
```

### Inline (no Toaster required)
The `Toast` component can be rendered directly in JSX without react-hot-toast's `Toaster`. The `show` prop is only needed when driving the animation externally.

```tsx
import Toast from '@synerise/ds-toast';

<Toast type="success" message="Saved!" withClose onCloseClick={handleClose} />
```

## Styling
- `Container` renders a card (`border-radius: 4px`, `box-shadow: var(--ds-toast-shadow)`, `max-width: 500px`) with the type's `-bg` background and a 2px top border in its `-border` colour.
- Background, border and icon colours come from `var(--ds-toast-variant-<variant>-{bg,border,icon})`; `type` maps to the variant (`negative` → `error`, others by name).
- `AlertMessage` and `AlertDescription` use the shared `message` module for every type: `var(--ds-message-text-title)` and `var(--ds-message-text-description)`.
- `AnimationContainer` plays `openingAnimation` (slide up + fade in from `translateY(60px)`) when `$show=true` and `closingAnimation` (fade out + slight scale-down + `translateY(-8px)`) when `$show=false`. Duration is `0.6s cubic-bezier(0.4,0,0.2,1)`.
- `AlertMessage` right-padding is computed dynamically: 24px (no icons), 48px (close or expander), 72px (both).
- `expandedContent` is shown/hidden via `visibility + height: auto/0` (not `display: none`), preserving layout flow.
- Depends on `@synerise/ds-unordered-list` styles (`UnorderedList` selector used inside `AlertContent`).

## Key dependencies
- `react-hot-toast ^2.6.0` — Toaster and imperative toast API (legacy design)
- `@synerise/nucleon` — `ToastCard` and the `toast` API under Nucleon
- `@synerise/ds-icon` — `Check3M`, `WarningFillM`, `InfoFillM`, `AngleDownS`, `CloseM`
- `@synerise/ds-unordered-list` — style import for list layout inside expanded content
- `@synerise/ds-core` (peer) — theme tokens; `DSProvider` embeds the Toaster via `TOASTER_DEFAULTS`
- `@synerise/ds-utils` — `WithHTMLAttributes` utility type

## Implementation notes
- `onDismiss` is fired from a `useEffect` cleanup (component unmount), not from the close click handler. It therefore fires for both manual dismissal and timeout expiry.
- `onCloseClick` fires first, then `toast.dismiss(toastId)` is called — both only if `toastId` is present.
- `Toast.error` maps to type `'negative'` (not `'error'`). There is no `'error'` type in `ToastType`.
- The Toaster must be mounted for imperative toasts to render. In tests this is done via `renderWithProvider(.., { toasterProps: TOASTER_DEFAULTS })` — `renderWithProvider` from `@synerise/ds-core/testing`, `TOASTER_DEFAULTS` from `@synerise/ds-core`.
- `options.id` has no effect: `showToast` always sets the id to `props.toastId` (or a generated one). Pass `toastId`.
- Tests use **Vitest**.
- `FirstButtonWrapper` and `Wrapper` styled-components are exported from `dist/Toast.styles` (not from the package root) and used in Storybook stories for layout.
