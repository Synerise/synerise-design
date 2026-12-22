# Confirmation (`@synerise/ds-confirmation`)

> A modal-based confirmation dialog with icon, type-coloured actions, and optional batch/decision/related-objects views.

## Package structure

```
src/
  Confirmation.tsx        — the design switch (useDesign): LegacyConfirmation, or NucleonConfirmation under design="nucleon"
  LegacyConfirmation.tsx  — the legacy component (generic over ListItemProps)
  NucleonConfirmation/    — the Nucleon adapter: NucleonConfirmation.tsx, NucleonPrompt.tsx, .map.ts (MAPPING,
                            ICON_TONE), .styles.ts (the centred question), __specs__/
  Confirmation.types.ts   — all prop interfaces and shared types
  Confirmation.styles.ts  — styled-components (layout only — no colours)
  Confirmation.const.ts   — BUTTON_TYPE_MAPPING, ICON_COLOR_MAPPING, ITEM_SIZE, MAX_ITEMS
  Confirmation.utils.ts   — getIconColor(type) helper (looks up ICON_COLOR_MAPPING)
  index.ts                — public exports
  components/
    Prompt.tsx            — the design switch: LegacyPrompt, or NucleonPrompt
    LegacyPrompt.tsx      — simpler modal variant with free-form content
    BatchItemsList.tsx    — scrollable list of affected items (batch actions)
    DecisionSection.tsx   — radio group for action choice
  hooks/
    useDefaultTexts.tsx   — merges caller-supplied texts with react-intl defaults
  __specs__/
    Confirmation.spec.tsx
    Prompt.spec.tsx
    testData.ts
```

## Nucleon adapter

Under `DSProvider design="nucleon"` `Confirmation` and `Prompt` still render through `ds-modal`, whose own adapter
draws the Nucleon `Dialog` (a small `centered` modal is Nucleon's `prompt` placement) and owns its behaviour: the ×,
Escape, the scrim, `afterClose`, focus and stacking. The public API is unchanged; `LegacyConfirmation.tsx` and
`components/LegacyPrompt.tsx` are the legacy components, unchanged. The full table is `MAPPING` in
`NucleonConfirmation/NucleonConfirmation.map.ts`; the decisions are rows `confirmation-NN` of the batch-10 decision
page.

- **The question** is Nucleon's prompt anatomy inside the modal body (taken edge to edge with `bodyFullWidth`):
  centred, the icon at 72 px toned by `type` (negative → destructive, success, warning, informative → muted; a
  glyph through `toNucleonGlyph`, anything else through `toNucleonIcon`), then `title` in Nucleon's `DialogTitle`
  and `description` in `DialogDescription`, which name and describe the dialog.
- **Extras** sit under the text at full width: `additionalInfo` and `decisionOptions` (radios) each in a 16 px
  ds-panel (a Nucleon padding step, so ds-panel does not warn), `batchActionItems` as before.
- **Footer**: one row of buttons at the end of Nucleon's `DialogFooter`: the related-objects button and
  `customFooterComponent` first, then Cancel (`secondaryButtonProps`) and the main button (`mainButtonProps`,
  type from `type`), last.
- **Related objects**: the header shows a ghost icon button named `DS.CONFIRMATION.BACK` (translated in ds-core,
  `defaultMessage` "Back") and the related-objects title; the body shows `relatedObjects`. Closing returns to the
  question for the next opening, as legacy.
- **Prompt**: `content` in the body's own padding, the two buttons straight in the footer.
- **Kept DOM hook**: the question carries `ConfirmationModalContent`'s static class (without its CSS), so selectors
  on it still find the content. The dialog's own DOM is ds-modal's (see its CLAUDE.md).

## Public exports

### `Confirmation` (default export)

Generic component: `Confirmation<ItemType extends ListItemProps>`. No `forwardRef`.

**Inherited from `SharedProps` (via `ModalProps` pick):**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | `boolean` | — | Controls modal visibility |
| `title` | `ReactNode` | — | Modal title (overridden internally when `mode === 'related-objects'`) |
| `zIndex` | `number` | — | CSS z-index of the modal |
| `onCancel` | `(e) => void` | — | Cancel / close handler |
| `onOk` | `(e) => void` | — | Confirm handler |
| `type` | `ConfirmationType` | — | **Required.** Controls button and icon colour |
| `texts` | `Partial<ConfirmationTexts>` | — | Override any default label strings |
| `mainButtonProps` | `ConfirmationButtonProps` | — | Extra props for the confirm button |
| `secondaryButtonProps` | `ConfirmationButtonProps` | — | Extra props for the cancel button |

**Own props:**

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `icon` | `ReactNode` | — | **Required.** Icon rendered at size 96 above the title |
| `description` | `ReactNode` | — | Paragraph below the title |
| `relatedObjects` | `ReactNode` | — | If provided, adds a "Show related objects" footer button that switches the modal to a full-content view |
| `batchActionItems` | `ItemType[]` | — | Renders `BatchItemsList` — a scrollable panel of affected items |
| `decisionOptions` | `RadioProps[]` | — | Renders `DecisionSection` — a radio group for choosing an action |
| `additionalInfo` | `ReactNode` | — | Extra content in a rounded `Panel` frame, shown below description |
| `customFooterComponent` | `ReactNode` | — | Additional footer content placed in the left slot |

### `Prompt`

Simpler variant — a small modal with free-form `content` and the same typed buttons. Uses the same `SharedProps` base.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `open` | `boolean` | — | Controls modal visibility |
| `title` | `ReactNode` | — | Modal title |
| `zIndex` | `number` | — | CSS z-index |
| `onCancel` | `(e) => void` | — | Cancel handler |
| `onOk` | `(e) => void` | — | Confirm handler |
| `type` | `ConfirmationType` | — | **Required.** Controls button colour |
| `texts` | `Partial<ConfirmationTexts>` | — | Override default labels |
| `mainButtonProps` | `ConfirmationButtonProps` | — | Extra props for the confirm button |
| `secondaryButtonProps` | `ConfirmationButtonProps` | — | Extra props for the cancel button |
| `content` | `ReactNode` | — | Modal body content |

### `ConfirmationTexts` (type)

| Key | Default (react-intl) |
|-----|----------------------|
| `mainButtonLabel` | `"Ok"` |
| `secondaryButtonLabel` | `"Cancel"` |
| `relatedObjectsButtonLabel` | `"Show related objects"` |
| `relatedObjectsTitle` | `"Related objects"` |
| `batchActionItemsTitle` | `"Objects to delete"` |
| `decisionTitle` | `"What do you want to do?"` |

### `ConfirmationType` (type)

`'success' | 'warning' | 'negative' | 'informative'`

### `ConfirmationProps`, `PromptProps` (types)

Also exported for consumer typing.

## Usage patterns

```tsx
import Confirmation, { Prompt } from '@synerise/ds-confirmation';
import { TrashM } from '@synerise/ds-icon';

// Basic confirmation
<Confirmation
  open={isOpen}
  type="negative"
  icon={<TrashM />}
  title="Delete item?"
  description="This action cannot be undone."
  onOk={handleDelete}
  onCancel={() => setOpen(false)}
/>

// With batch items and custom labels
<Confirmation
  open={isOpen}
  type="warning"
  icon={<TrashM />}
  title="Delete 3 items?"
  batchActionItems={selectedItems}
  texts={{ mainButtonLabel: 'Delete all' }}
  onOk={handleDelete}
  onCancel={handleClose}
/>

// Prompt variant
<Prompt
  open={isOpen}
  type="informative"
  title="Rename segment"
  content={<Input value={name} onChange={setName} />}
  onOk={handleSave}
  onCancel={handleClose}
/>
```

## Internal display modes

`Confirmation` tracks a `DisplayMode` state (`'default' | 'related-objects'`). When `relatedObjects` is provided:
- The footer renders a "Show related objects" ghost button (left slot).
- Clicking it switches to `'related-objects'` mode, replacing the modal body with the `relatedObjects` ReactNode and the modal title with a back-arrow + `relatedObjectsTitle`.
- The footer is hidden in `'related-objects'` mode.

The title prop is **ignored** in `'related-objects'` mode — the internal back-navigation title is used instead.

## Styling

Styles live in `Confirmation.styles.ts`. They set no colours; the type icon colour comes from `getIconColor(type)`, which returns the semantic `var(--ds-color-icon-*)` token from `ICON_COLOR_MAPPING` (`negative`→`danger-default`, `success`→`success-default`, `warning`→`warning-default`, `informative`→`base-default`). The modal always renders at `size="small"` with `blank={true}` (no default modal padding) in default mode.

`BatchItemsList` is capped at `MAX_ITEMS × ITEM_SIZE` (6 × 32 = 192px) height via `@synerise/ds-scrollbar`.

`DecisionSection` overrides internal Radio styles directly by targeting `RadioWrapper` and `AdditionalData` from `@synerise/ds-radio/dist/Radio.styles` — this is a private import and may break on radio package updates.

## Custom hooks

### `useDefaultTexts`

Merges `Partial<ConfirmationTexts>` supplied by the caller with `react-intl` `<FormattedMessage>` defaults. All six text keys always resolve to a value. Requires `react-intl`'s `IntlProvider` to be present in the tree for i18n to work; falls back to the `defaultMessage` strings otherwise.

## Key dependencies

- `@synerise/ds-modal` — wraps `Modal` as the base dialog (the Nucleon Dialog under design="nucleon")
- `@synerise/nucleon` — `DialogTitle`, `DialogDescription` and `Icon` for the Nucleon adapter
- `@synerise/ds-button` — confirm and cancel actions
- `@synerise/ds-radio` — `DecisionSection` radio group (also imports private `.styles` path)
- `@synerise/ds-list-item` — `BatchItemsList` items; generic `ItemType extends ListItemProps`
- `@synerise/ds-scrollbar` — caps `BatchItemsList` height
- `@synerise/ds-panel` — `AdditionalInfo` and `DecisionSection` frames
- `@synerise/ds-core` — `setPortalContent` (used by `ShowConfirmation`)
- `react-intl` — default label strings (peer dependency, `^6.8.7`)

## Implementation notes

- The component is **generic** (`Confirmation<ItemType extends ListItemProps>`). TypeScript inference works without an explicit type parameter when `batchActionItems` is passed.
- All modal content and footer are wrapped in `useMemo` — dependencies must be kept in sync to avoid stale renders.
- `bodyStyle={{ padding: 0 }}` is hardcoded — content components own their own padding via styled-components.
- `onOk` and `onCancel` are **optional**; the footer renders conditionally only when at least one is provided (or `relatedObjects` is set).
- `ConfirmationButtonProps` is a limited subset of `ButtonProps` (`mode`, `loading`, `readOnly`, `disabled`, `tagProps`) plus `DataAttributes` — arbitrary button props cannot be passed through.
- **Confirm button uses a semantic ds-button `type`** — `BUTTON_TYPE_MAPPING` maps each `ConfirmationType` to a ds-button `type` (`negative`→`danger`, `success`→`success`, `warning`→`warning`, `informative`→`primary`), replacing the previous `type="custom-color"` + `color` keyword approach. The type-driven icon still comes from `ICON_COLOR_MAPPING` (semantic icon tokens).