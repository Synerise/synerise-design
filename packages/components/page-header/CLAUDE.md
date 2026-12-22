# PageHeader (`@synerise/ds-page-header`)
> A full-width page-level header component providing title, navigation (back/close), inline editing, tooltip, avatar, tabs, and right-side action slots.

## Package structure
```
src/
 PageHeader.tsx — the design switch (useDesign): LegacyPageHeader, or NucleonPageHeader under design="nucleon"
 LegacyPageHeader.tsx — the legacy component, composes all sub-components
 NucleonPageHeader/ — the Nucleon adapter: NucleonPageHeader.tsx, .map.ts (MAPPING, titleText, hasHelpButton),
 .styles.ts (the legacy class hooks, the root line, the tabs and bar bands), __specs__/
 PageHeader.types.ts — PageHeaderProps type definition
 PageHeader.styles.ts — MainContainer, PageHeaderContainer, and other styled primitives; re-exports sub-component styles for backwards compatibility
 PageHeaderBack/
 PageHeaderBack.tsx — ghost button with ArrowLeftM icon (or custom goBackIcon)
 PageHeaderBack.styles.ts
 index.ts
 PageHeaderClamp/
 PageHeaderClamp.tsx — title area with ellipsis clamping and optional Tooltip + icon
 PageHeaderClamp.styles.ts
 index.ts
 PageHeaderInlineEdit/
 PageHeaderInlineEdit.tsx — wraps @synerise/ds-inline-edit with the inlineEdit config object
 PageHeaderInlineEdit.styles.ts
 index.ts
 PageHeaderRightSide/
 PageHeaderRightSide.tsx — flex right slot for rightSide content + optional close (CloseM) button
 PageHeaderRightSide.styles.ts
 index.ts
 __specs__/
 PageHeader.spec.tsx — Vitest / React Testing Library unit tests
 modules.d.ts — module declaration shim
 index.ts — public exports
```

## Nucleon adapter

Under `DSProvider design="nucleon"` `PageHeader` renders Nucleon's `Header` (`@synerise/nucleon/Header`,
`level="page"`, `isBar`) inside a root `div`. The public API is unchanged and `LegacyPageHeader.tsx` is the legacy
component, unchanged. The full table is `MAPPING` in `NucleonPageHeader/NucleonPageHeader.map.ts`; the decisions are
rows `page-header-NN` of the batch-8 decision page.

- **Box**: Nucleon's page bar (16 px above and below, 24 px at the sides) with one bottom line under the row, the
  tabs and the bar, in place of the 80 px row with its background and shadow. `isolated` changes nothing.
- **Title**: `children` over `title`, one truncated line. With `inlineEdit` the ds-inline-edit field is the title.
- **Leading**: the back button (a ghost icon button named `DS.PAGE-HEADER.BACK`, `goBackIcon` or the arrow inside),
  then `avatar` as given: an ObjectAvatar stays. No separator line.
- **Under the title**: `description` as Header's muted line, then `more`.
- **Actions**: the help button (`tooltipIcon` in a ghost icon button inside ds-tooltip with `tooltip`, named by the
  tooltip's title, `handleTooltipClick` on click; only with both `tooltip` and `tooltipIcon`), `rightSide`, then the
  close button (named `DS.PAGE-HEADER.CLOSE`; the whole button calls `onClose`).
- **Tabs and bar**: the caller's nodes under the row, `tabs` over the bottom line, `bar` in a band with a line above.
- **Kept DOM contract**: the root carries `ds-page-header`, className (so `styled(PageHeader)` works) and
  `MainContainer`'s static class; the parts carry the static classes of `PageHeaderContainer`, `PageHeaderBack`,
  `PageHeaderTitle`, `PageHeaderInlineEdit`, `PageHeaderDescription`, `PageHeaderMore`, `PageHeaderRightSide`,
  `PageHeaderTabsWrapper` and `PageHeaderBar` (without their CSS), and the icons keep `page-header__back` /
  `page-header__close`, so selectors on the deep-imported styles still reach them.

## Public exports
`index.ts` exports:
- `default` — `PageHeader` component (default export)
- `PageHeaderProps` — TypeScript type

### `PageHeader`
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | — | Additional CSS class on the root element |
| `title` | `ReactNode \| string` | — | Header title; rendered inside PageHeaderClamp with ellipsis overflow |
| `children` | `ReactNode` | — | Replaces `title` inside PageHeaderClamp when provided |
| `description` | `ReactNode \| string` | — | Secondary text rendered below the main row |
| `avatar` | `ReactNode` | — | Avatar slot rendered before the inline edit / clamp area |
| `more` | `ReactNode` | — | Slot rendered after the title clamp area (e.g. a dropdown trigger) |
| `rightSide` | `ReactNode` | — | Content rendered on the far right, before the optional close button |
| `tabs` | `ReactNode` | — | Rendered in a padded wrapper below the main row |
| `bar` | `ReactNode` | — | Rendered in a bordered section at the very bottom of the header |
| `onGoBack` | `() => void` | — | When provided, shows a back button (ArrowLeftM) at the left edge |
| `goBackIcon` | `ReactNode` | — | Custom icon component to replace the default ArrowLeftM in the back button |
| `onClose` | `() => void` | — | When provided, shows a close button (CloseM) at the right edge |
| `isolated` | `boolean` | — | Adds a `var(--ds-color-border-base-subtle)` bottom border overlay (visually separates content below) |
| `tooltip` | `TooltipProps` | — | Tooltip props spread onto `<Tooltip>` wrapping the `tooltipIcon` |
| `tooltipIcon` | `ReactNode` | — | Icon rendered inside the Tooltip; tooltip is only shown when **both** `tooltip` and `tooltipIcon` are provided |
| `handleTooltipClick` | `() => void` | — | Click handler wired to the tooltip icon |
| `inlineEdit` | `object` | — | When provided, renders an InlineEdit field; see sub-props below |

#### `inlineEdit` object shape
| Sub-prop | Type | Required | Description |
|----------|------|----------|-------------|
| `value` | `string \| number` | yes | Controlled input value |
| `size` | `'small' \| 'normal'` | yes | InlineEdit size |
| `handleOnChange` | `(event: ChangeEvent<HTMLInputElement>) => void` | yes | Change handler |
| `name` | `string` | no | Input name attribute |
| `maxLength` | `number` | no | Maximum character length |
| `handleOnBlur` | `FocusEventHandler<HTMLInputElement>` | no | Blur handler |
| `handleOnEnterPress` | `KeyboardEventHandler<HTMLInputElement>` | no | Enter key handler |
| `placeholder` | `string` | no | Placeholder text |
| `error` | `boolean` | no | Error state |
| `disabled` | `boolean` | no | Disabled state |
| `hideIcon` | `boolean` | no | Hide the edit icon |
| `customIcon` | `ReactNode` | no | Replace the default edit icon |
| `style` | `{ [key: string]: string \| number }` | no | Inline styles on the InlineEdit wrapper |

## Usage patterns
```tsx
import PageHeader from '@synerise/ds-page-header';

// Basic
<PageHeader title="My Page" />

// With back and close navigation
<PageHeader
 title="My Page"
 onGoBack={() => history.back()}
 onClose={() => setOpen(false)}
/>

// With inline editable title
<PageHeader
 avatar={<ObjectAvatar .. />}
 inlineEdit={{
 value: name,
 size: 'normal',
 handleOnChange: (e) => setName(e.target.value),
 placeholder: 'Enter name',
 }}
 rightSide={<Button type="primary">Save</Button>}
/>

// With tooltip on title
<PageHeader
 title="My Page"
 tooltip={{ trigger: 'hover', title: 'Help text' }}
 tooltipIcon={<HelpM />}
 handleTooltipClick={() => {}}
/>

// With tabs and bottom bar
<PageHeader
 title="My Page"
 tabs={<Tabs tabs={tabs} activeTab={0} handleTabClick={() => {}} />}
 bar={<Button type="tertiary">Action</Button>}
/>
```

## Styling
- Uses styled-components with `var(--ds-*)` custom properties
- `MainContainer` background is `var(--ds-page-header-container-bg)`
- Min height of the main row is `80px`; padding is `24px`
- `PageHeaderBack` renders a vertical divider via `::after` pseudo-element (`var(--ds-page-header-navigation-back-separator-color)`, 40px tall)
- `PageHeaderRightSide` is `flex: 1 auto; justify-content: flex-end` — it grows to fill remaining horizontal space
- `PageHeaderClamp` uses `ds-typography`'s `macro.h600` mixin and truncates title text with `text-overflow: ellipsis`
- `PageHeader.styles.ts` re-exports styled components from sub-packages under their legacy names for backwards compatibility

## Key dependencies
- `@synerise/ds-button` — back and close ghost buttons
- `@synerise/ds-icon` — ArrowLeftM (back), CloseM (close), and tooltip icon rendering
- `@synerise/ds-inline-edit` — inline editable title field
- `@synerise/ds-tooltip` — tooltip wrapping the tooltipIcon
- `@synerise/ds-typography` — `macro.h600` applied to the title clamp area
- `@synerise/nucleon` — `Header`, `Button` for the Nucleon adapter
- `react-intl` (peer) — the back and close button names in the Nucleon adapter
- `@synerise/ds-core` (peer) — `DSProvider` injects the `--ds-*` token custom properties used by the styles

## Implementation notes
- `children` takes precedence over `title` inside PageHeaderClamp — both target the same slot (`children || title`)
- `onGoBack` is rendered conditionally only when truthy; the back button is not shown at all otherwise
- The tooltip is **only rendered** when both `tooltip !== undefined` AND `tooltipIcon` is provided — passing only one has no visual effect
- `PageHeaderRightSide` picks `title`, `tooltipIcon`, and `handleTooltipClick` from `PageHeaderProps` in its type but does not actually use them in the render — they are vestigial in the type
- `isolated` affects a `::before` pseudo-element on `MainContainer`; it does not change the existing `border-bottom` or `box-shadow`
- Uses Vitest.
