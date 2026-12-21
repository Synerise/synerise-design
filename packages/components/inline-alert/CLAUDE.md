# InlineAlert (`@synerise/ds-inline-alert`)

> A compact inline status indicator — an icon (colour-coded by type) followed by an optional message, emphasis text, or link.

## Package structure

```
src/
 InlineAlert.tsx — design switch (forwardRef): LegacyInlineAlert, or NucleonInlineAlert under DSProvider design="nucleon"
 LegacyInlineAlert.tsx — the legacy component
 NucleonInlineAlert/ — the Nucleon adapter: NucleonInlineAlert.tsx, .map.ts (mapInlineAlertTone, MAPPING), .styles.ts, useMarkerGlyph.tsx
 InlineAlert.types.ts — InlineAlertProps, InlineAlertType
 InlineAlert.styles.tsx — styled wrapper + message/emphasis/link subcomponents
 InlineAlert.const.tsx — ICONS map (type → icon element)
 index.ts — public exports (default + all types)
 __specs__/
 InlineAlert.spec.tsx — Vitest tests (message render, withLink render)
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `InlineAlert` renders `NucleonInlineAlert`: a Nucleon `Message size="sm"` (a toned strip with a 24 px marker) inside the legacy root. Its module imports `@synerise/nucleon/Message/styles`, `/Icon/styles` and `/Text/styles`. `LegacyInlineAlert.tsx` is the legacy component, unchanged.

- **Kept DOM contract** (`checkDesignContract` in the spec, Nucleon design only: the legacy alert takes no ref): root `span.ds-inline-alert` (`display: flex`) with the caller's `className`, `style`, `data-testid` and rest props; `ref` → the root (`InlineAlert` is now a `forwardRef`). The Message fills the root. A `role` from the caller goes to the Message, so live regions do not nest. The Message is keyed on its tone: a `type` change mounts a new Message (the root stays), so the new role is announced, as Nucleon's `tone` docs ask.
- **Mapping** (`MAPPING` in `NucleonInlineAlert.map.ts`):
  - `type` success / alert / warning / info → `tone` success / destructive / warning / info (warning and destructive are `role="alert"`; info turns from grey to the info tone).
  - The icon per type and `customIcon` → Message's `icon` glyph through `toNucleonGlyph` (ds-core). A `customIcon` that is not a glyph still shows, as it is; an `Icon`'s `color` / `size` are dropped. Both with a one-time `[nucleon-compat]` warning.
  - `message` → the text. No message (an icon on its own) → a Nucleon `Icon` in the tone, with no box.
  - `withLink` → `actions`, at the end of the line. `withEmphasis` → Nucleon `Text weight="medium"` after the message, still ignored when `withLink` is set.
  - `hoverButton` → `cursor: pointer` on the root; the hover recolour is dropped with a warning (Message has no hover state).
  - `disabled` → `aria-disabled`, `--nucleon-opacity-disabled`, no pointer events.
  - `iconAlert` (deprecated) is ignored and kept off the DOM.
- Inner styled parts and the `.ds-icon` class do not exist under Nucleon; selectors that reach into the alert match nothing there.

## Public exports

`index.ts` does `export * from './InlineAlert.types'` — all types are public.

### `InlineAlert` (default export)

`InlineAlertProps = WithHTMLAttributes<HTMLDivElement, { … }>`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `InlineAlertType` | `'warning'` | Visual style variant; drives icon and colour |
| `message` | `ReactNode` | — | Main message text; nothing renders if absent |
| `withLink` | `ReactNode` | — | Appended to the message with underline + pointer cursor |
| `withEmphasis` | `ReactNode` | — | Appended to the message in bold; **ignored when `withLink` is also set** |
| `hoverButton` | `boolean` | — | Adds `cursor: pointer` and darker hover colour |
| `disabled` | `boolean` | — | Sets `pointer-events: none; opacity: 0.4` |
| `customIcon` | `ReactNode` | — | Replaces the default type icon entirely |
| `iconAlert` | `boolean` | — | **`@deprecated`** — no effect in current implementation |
| `className` | `string` | — | Appended after `ds-inline-alert` |

`forwardRef` to the root `span` (the legacy design ignores the ref).

### `InlineAlertType`

`'success' | 'alert' | 'warning' | 'info'`

### `InlineAlertProps`

Full props type re-export.

## Usage patterns

```tsx
import InlineAlert from '@synerise/ds-inline-alert';

// Basic
<InlineAlert type="success" message="Changes saved." />

// With a link appended
<InlineAlert type="warning" message="Session expiring." withLink={<a href="#">Renew</a>} />

// With bold emphasis (ignored if withLink is also set)
<InlineAlert type="alert" message="Failed." withEmphasis="Please retry." />

// Custom icon
<InlineAlert type="info" message="Note" customIcon={<MyIcon />} />

// Disabled
<InlineAlert type="info" message="Loading.." disabled />
```

## Styling

All styles in `InlineAlert.styles.tsx`. Key colour mapping (`--ds-inline-alert-*` module tokens):

| Type | Normal | Hover (`hoverButton`) |
|------|--------|-----------------------|
| `success` | `--ds-inline-alert-icon-success-default` | `--ds-inline-alert-icon-success-hover` |
| `warning` | `--ds-inline-alert-icon-warning-default` | `--ds-inline-alert-icon-warning-hover` |
| `alert` | `--ds-inline-alert-icon-error-default` | `--ds-inline-alert-icon-error-hover` |
| `info` | `--ds-inline-alert-icon-informative-default` | `--ds-inline-alert-icon-informative-hover` |

The **icon** inherits the type colour; the **message text** is always `--ds-message-text-description` (the shared `message` module) regardless of type.

`withLink` content is underlined and inherits the icon colour. `withEmphasis` content is `font-weight: 500` and also inherits the icon colour.

The root element is a `<span>` (`display: flex`), not a `<div>`, so it can be used inline.

## Key dependencies

- `@synerise/ds-icon` — renders the type icon (`Check3M`, `WarningFillM`, `InfoFillM`)
- `@synerise/ds-utils` — `WithHTMLAttributes` utility type

## Implementation notes

- **`withLink` takes priority over `withEmphasis`** — they are rendered in a mutually exclusive `if/else` branch; passing both will silently suppress `withEmphasis`.
- **`alert` and `warning` use the same icon** (`WarningFillM`) — only the colour differs.
- **`iconAlert` is deprecated** and does nothing in the current code; the prop is accepted (no TS error) but never read in the render path.
- **Uses Vitest**.
