# Button (`@synerise/ds-button`)

> Standalone button component with a DS type/mode/colour system, ripple animation, loading spinner, and specialised sub-variants (Toggle, Creator, Expander, Checkbox, Star).

## Package structure

```
src/
  BaseButton.tsx          — lightweight forwardRef button, generates the ds-button-* modifier classes
  BaseButton.types.ts     — BaseButtonProps (extends ButtonHTMLAttributes)
  BaseButton.styles.ts    — styled.button with base layout styles, shouldForwardProp filter
  Button.tsx              — design switch: LegacyButton, or NucleonButton under DSProvider design="nucleon"
  LegacyButton.tsx        — the DS button (forwardRef), adds ripple, spinner, focus ring
  BaseButton.utils.ts     — class hooks (ds-button-*, ant-btn-*) and delayed loading, shared by both designs
  NucleonButton/          — the Nucleon adapter: NucleonButton.tsx, .map.ts (mapButtonLook, MAPPING), .styles.ts,
                            .content.tsx (shared children → Nucleon content), NucleonCreator.tsx,
                            NucleonButtonToggle.tsx, NucleonParts.map.ts (CREATOR_MAPPING, BUTTON_TOGGLE_MAPPING)
  Button.types.tsx        — ButtonProps, ButtonMode, ButtonType, StyledButton
  Button.styles.tsx       — StyledButton styled wrapper + variant colours + DS overrides
  Button.variants.ts      — 15 colour variant definitions (primary, ghost, danger, etc.)
  index.tsx               — public exports; attaches deprecated static sub-components
  ButtonToggle/           — two-state toggle button: ButtonToggle.tsx (design switch), LegacyButtonToggle.tsx
  Checkbox/               — checkbox-style icon button (controlled + uncontrolled)
  Creator/                — "add item" dashed button: Creator.tsx (design switch), LegacyCreator.tsx (uses BaseButton)
  Expander/               — chevron expand/collapse icon button (uses BaseButton)
  Star/                   — star favourite toggle icon button
```

## Architecture

Three-layer styled-components chain:

1. **`BaseButton.styles.ts`** (`styled.button`) — base layout: height, font, border-radius, cursor, disabled, size classes. Single `&` specificity. Uses `shouldForwardProp` to filter DS-specific props from the native `<button>`.
2. **`BaseButton.tsx`** — renders `<S.Button>`, generates the modifier class names (`ds-button-{type}` etc., see below), handles loading delay, wraps text children in `<span>`.
3. **`Button.styles.tsx`** (`styled(BaseButton)`) — applies variant colours via `getVariantStyles()`, DS overrides (modes, error, custom-color, readOnly, ripple). Double `&&` specificity.

Sub-components that don't need ripple/spinner (Expander, Creator) use `BaseButton` directly. Sub-components that need the full DS button (Star, Checkbox) use `Button`.

### CSS class names

Target these classes to select a button or one of its states:

| Element / state | Class |
|-----------------|-------|
| `Button` root | `ds-button` |
| `type` | `ds-button-{type}` |
| `size="small"` / `"large"` | `ds-button-sm` / `ds-button-lg` |
| `block` | `ds-button-block` |
| loading (after any `loading.delay`) | `ds-button-loading` |
| label | `ds-button-label` |
| `Button.Creator` / `Button.Expander` root | `ds-button-creator` / `ds-expander` (no `ds-button`) |

The legacy `ant-*` classes are still rendered next to these, but only as an interim bridge for consumers that have not migrated yet. They are deprecated and will be removed: never target them in new code.

### Icon colour inheritance

Icons use `currentColor` for fill/stroke. Button styles only set `color` on the button element — no direct `svg { fill }` overrides. Icons inherit automatically.

### Focus ring

Uses `:focus-visible` (not `:focus`) so the focus ring only appears on keyboard navigation, not mouse clicks. The `ButtonFocus` div renders an inset `box-shadow` overlay.

## Nucleon adapter

Under `DSProvider design="nucleon"`, `Button` renders `NucleonButton`: the legacy props in, `@synerise/nucleon/Button` out. Its module imports `@synerise/nucleon/Button/styles` and `/Separator/styles`.

- **Kept DOM contract** (`checkDesignContract` in the spec): root classes `ds-button`, `ds-button-{type|sm|lg|block|loading}` and their `ant-btn-*` twins, `mode`, `read-only` and the caller's `className`; `data-testid`, `style` and rest props on the root; `ref` → the `<button>` / `<a>`; `span.ds-button-label[data-testid=ds-button-label]` (`display: contents`); `data-testid="button-spinner"` while loading; `styled(Button)` overrides win.
- **Mapping** (`MAPPING` in `NucleonButton.map.ts` is the full table): `type` → `variant` (default stays secondary; tertiary/ghost-* → ghost, danger → destructive, success/warning/custom-color → primary); `size` small/middle/large → sm/md/lg, or icon-sm/icon/icon-lg with `mode="single-icon"`; `loading` (delay kept) → `isLoading`; `disabled` → `isDisabled`; `htmlType` → `type`; `href` → `render={<a />}`; `tooltipProps.title` → `tooltip`; `tagProps` keeps the legacy Tag (inside ds-core's `LegacyDesignScope`, since ds-tag's `Tag` now switches with the design; its `prefixel`, `suffixel` and tooltip title keep the outer design through `withOuterDesign`); legacy `<Icon component={<Glyph />} />` children (Fragments flattened) and the `icon` prop become Nucleon `<Icon glyph={Glyph} />` through ds-core's `toNucleonIcon`, and `tooltipProps` is read with `tooltipTitle`; `mode="split"` puts a vertical Separator before the last child; each run of text and other non-icon children is wrapped in `span[data-slot=button-label]` (`display: contents`), as Nucleon's Button does, so an icon gets the 8 px icon-side padding only on the edge it sits on (12 px on the text side); the Tag and the loading marker sit in a trailing `span[data-slot=button-trail]` and never move the icon off its edge; `block`, `groupVariant`, `readOnly`, `fluidMinWidth` are adapter styles.
- **jsdom**: the icon-side padding rules wrap their `:has()` in `:where()`, as Nucleon's own Button CSS does. nwsapi unescapes the element's id inside a bare `:has()`, so a Base UI id such as `base-ui-:r1:` (any tooltip or overlay trigger) made every jsdom style check (`toBeVisible`, `getComputedStyle`) throw; inside `:where()` it skips the rule instead.
- **Dropped** with a `[nucleon-compat]` warning: `error`, `iconColor`, `color` on custom-colour types, `tooltipProps` other than `title`, unknown `type` values. Also gone: the ripple and the `pressed` class.
- **Creator** → Nucleon `SlotButton size="lg"` (every legacy Creator was 48 px; the plus is SlotButton's). `label` → children in `span[data-testid=ds-add-button-label]`; `block` fills the row (`ds-button-creator-block`), whose words stay centred unless `labelAlign="left"` (Nucleon's start); `status` Error → `isInvalid` (red dashes, `aria-invalid`), Upload is dropped with a warning; `disabled` → `isDisabled`. The root keeps `ds-button-creator`, the ref and rest props, and shows no tooltip from its `aria-label` (legacy showed none). `CREATOR_MAPPING` in `NucleonParts.map.ts`.
- **ButtonToggle** → Nucleon `Toggle`, still controlled (`activated` → `isPressed`, the caller's `onClick` flips it; `aria-pressed` is new). `type="ghost"` → `variant="ghost"` (pressed: accent fill), `type="solid"` → `variant="segment"` (pressed: Nucleon's white card, not the blue primary). Content, sizes and icons as Button (`.content.tsx`, `span.ds-button-label`); root classes `ds-button`, `ds-button-{primary|secondary|ghost}` (the type legacy rendered), `mode`, the size and block hooks; `tooltipProps.title` → a ds-tooltip around it; `block`, `groupVariant`, `readOnly`, `fluidMinWidth` as Button. Under nucleon the switch forwards the ref (a Nucleon tooltip anchors to it). Dropped with a warning: `loading`, `tagProps`, `href`, `error`, `iconColor`; the 200 ms blur after a click is gone (the ring is `:focus-visible` only). `BUTTON_TOGGLE_MAPPING` in `NucleonParts.map.ts`.
- Expander, Star and Checkbox stay legacy in both designs (recoloured by the design bridge).

## Public exports

### `Button` (default)

`forwardRef<HTMLButtonElement, ButtonProps>`. Extends `BaseButtonProps` (which extends `ButtonHTMLAttributes<HTMLButtonElement>`).

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `LiteralStringUnion<ButtonType>` | `'secondary'` | Visual style variant |
| `mode` | `LiteralStringUnion<ButtonModes>` | `undefined` | Icon/label layout |
| `color` | `string` | `'red'` | Colour token for `custom-color` / `custom-color-ghost` types |
| `iconColor` | `string` | `undefined` | Icon colour on secondary/tertiary/ghost types: a custom-colour family maps to its 600 token, another CSS colour passes through, anything else is ignored (no red fallback) |
| `groupVariant` | `'left-rounded' \| 'squared' \| 'right-rounded'` | `undefined` | Corner rounding for button groups |
| `justifyContent` | `JustifyContentProperty` | `'center'` | CSS justify-content |
| `loading` | `boolean \| { delay?: number }` | `false` | Shows spinning overlay |
| `error` | `boolean` | `undefined` | Red error styling |
| `readOnly` | `boolean` | `undefined` | Disables ripple, freezes hover/focus styles |
| `size` | `'small' \| 'middle' \| 'large'` | `'middle'` | Height 28/32/48px; also drives width in `mode="single-icon"` |
| `block` | `boolean` | `false` | Full-width layout (applies in every `mode`) |
| `tagProps` | `TagProps` | `undefined` | Renders a pill tag after the label |
| `tooltipProps` | `TooltipProps` | `undefined` | Wraps label in a tooltip |
| `onClick` | `(event: MouseEvent<HTMLElement>) => void` | `undefined` | Click handler (also triggers ripple) |

#### `ButtonType` values
`'primary' | 'secondary' | 'tertiary' | 'tertiary-white' | 'ghost-primary' | 'ghost' | 'ghost-white' | 'custom-color' | 'custom-color-ghost'`

Additional variant types handled by `Button.variants.ts`: `'danger' | 'success' | 'warning' | 'gray' | 'dark' | 'flat' | 'primary-on-blue'`

#### `ButtonMode` values
| Value | Description |
|-------|-------------|
| `'single-icon'` | Square icon-only, no min-width. Width tracks `size`: 28px (`small`), 32px (default), 48px (`large`); `block` overrides it with `100%` |
| `'split'` | label + right icon with a divider |
| `'two-icons'` | left icon + label + right icon |
| `'label-icon'` | label then icon |
| `'icon-label'` | icon then label |

### `ButtonToggle`

Two-state button. Maps `activated` + `type` to underlying Button `type` internally.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `activated` | `boolean` | `undefined` | Active/selected state |
| `type` | `'solid' \| 'ghost'` | `'solid'` | Style variant |

### `Creator`

"Add item" button with dashed border and `+` icon. Uses `BaseButton` directly. `forwardRef<HTMLButtonElement, CreatorProps>`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `label` | `ReactNode` | `undefined` | Optional text label |
| `block` | `boolean` | `undefined` | Full-width layout |
| `labelAlign` | `'center' \| 'left'` | `'center'` | Label alignment |
| `status` | `CreatorStatus` | `undefined` | `Default`, `Error`, `Upload` |

### `Expander`

Chevron button for expand/collapse. Uses `BaseButton` directly.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `expanded` | `boolean` | `undefined` | Rotates chevron 180° |
| `size` | `'S' \| 'M'` | `'S'` | S=24px, M=32px |

### `Checkbox` (exported as `CheckboxButton`)

Checkbox icon-button (the `ds-table-new` row and header selection). Uses `Button` (needs ripple/focus ring) with `type="ghost-primary"` and `mode="single-icon"`, and draws the box with `CheckboxIndicator` from `@synerise/ds-checkbox`, so it looks exactly like `ds-checkbox` in every state and theme. `IconWrapper` centres it in a 24px slot and adds the hover rules `CheckboxLabel` has in ds-checkbox: unchecked → `--ds-form-control-border-hover` border (no tick preview), indeterminate → `--ds-color-background-brand-solidhover` fill. Those rules select on the button's `aria-checked`, not on wrapper props: the hover selector needs `&` after `.ds-button:hover`, and a non-leading `&` compiles to the static component id shared by every instance, so a props-conditional rule there would leak to all checkboxes. `disabled` is not passed to the indicator — the button's own disabled opacity fades it, and passing it too would fade it twice.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `checked` | `boolean` | `undefined` | Controlled state |
| `defaultChecked` | `boolean` | `false` | Uncontrolled initial state |
| `indeterminate` | `boolean` | `undefined` | Indeterminate state |
| `hasError` | `boolean` | `undefined` | Error border on the box (the fill stays brand when checked) |
| `onChange` | `(checked: boolean) => void` | `undefined` | Change callback |

### `Star` (exported as `StarButton`)

Star favourite toggle. Uses `Button`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `active` | `boolean` | `undefined` | Filled star |
| `hasError` | `boolean` | `undefined` | Error styling |

### Types & constants

| Export | Description |
|--------|-------------|
| `ButtonProps` | Main button props interface |
| `BaseButtonProps` | Props shared by every button variant (extends `ButtonHTMLAttributes`) |
| `ButtonType` | Union of the `type` values |
| `ButtonMode` | Union of the `mode` values |
| `StyledButton<T>` | Utility type for styled extensions |
| `ButtonToggleProps` | Props for ButtonToggle |
| `CreatorProps` | Props for Creator |
| `CreatorStatus` | Enum: `Default`, `Error`, `Upload` |
| `StarButtonProps` | Props for Star |
| `CheckboxButtonProps` | Props for Checkbox |
| `ExpanderProps` | Props for Expander |
| `ExpanderSize` | Record: `{ S: 24, M: 32 }` |
| `ButtonStyles` | Object of all styled-component exports for extension |

## Key dependencies

- `@synerise/ds-checkbox` — `CheckboxIndicator`, the box `Checkbox` renders
- `@synerise/ds-icon` — `SpinnerM`, `AngleDownS`, `AddM`, `StarM`/`StarFillM`
- `@synerise/ds-tag` — optional status tag inside button label
- `@synerise/ds-tooltip` — optional tooltip wrapping button label
- `classnames` — className composition in Creator and Expander

## Implementation notes

- **No antd dependency** — standalone implementation. `BaseButton` still renders the interim `ant-btn-*` classes next to `ds-button-*` (see *CSS class names*), but no DS style or code selects them any more, so dropping them only affects consumers. Internal rules select `.ds-button` (every `Button`) or the `ds-button-{type|sm|lg|block|loading}` modifiers (every `BaseButton`, Creator and Expander included).
- **`LiteralStringUnion<T>`** — `type`, `mode`, `color`, `iconColor`, `groupVariant` use this utility from `ds-utils` (`T | (string & {})`), giving autocomplete while accepting arbitrary strings.
- **Ripple origin** — click handler computes `x/y` relative to the button element (found with `closest('.ds-button')`).
- **`readOnly` vs `disabled`** — `readOnly` keeps the button visually enabled but prevents interaction appearance changes. `disabled` is the standard HTML attribute.
- **`custom-color-ghost`** — has its own variant entry in `Button.variants.ts` (maps to ghost-primary base styles). Hover preserves the custom color instead of switching to blue.
- **`ButtonToggle` blurs after pointer-up** (legacy only) — `setTimeout(..., 200)` removes focus after mouse use.
- **`Checkbox` indeterminate click** — always transitions to `checked=true`.
- **Error state tokens** — `error` uses `--ds-buttons-error-*` (bg default/hover/pressed, border, text default/pressed). Hover is red-200 (was `palette['red-200']`).
- **Creator tokens** — hover/pressed backgrounds use `--ds-button-creator-bg-hover` / `-bg-pressed`; upload hover text uses `--ds-button-creator-upload-text-hover`.
- **Variant tokens** — `Button.variants.ts` has no hardcoded colours and no `theme.palette` dependency (`getVariantStyles(type)` takes no palette). Ripples use the variant's `*-bg-active` token (the colour the press builds toward), except tertiary / ghost-secondary / ghost-primary which have their own `--ds-buttons-variant-*-ripple` token. Disabled primary/danger/success use the solid `*-disabled` tokens plus `--ds-buttons-disabled-opacity`, like every other variant, so disabled text dims with the button.
- **Danger hover/pressed** — `--ds-buttons-variant-primary-danger-bg-hover` is red-500 and `-bg-active` red-700, the same lighter-on-hover / darker-on-press pattern as primary, success and warning (upstream fixed an earlier inverted pair on 2026-10-12).
- **Split divider** — `splitDividerColor()` uses each variant's own `--ds-buttons-variant-<variant>-separator` token (the one Figma uses). Secondary follows the button's border per state: separator at rest, `--ds-buttons-variant-secondary-border-hover` on hover, `--ds-color-border-brand-strong` pressed. `custom-color` takes the 500 shade of the chosen colour, because the static `custom-color-separator` token is blue and cannot follow the `color` prop. The resolved colour is published on the button as `--ds-button-split-separator`, which ButtonGroup `splitMode` reads for the seam before a `single-icon` button, so both split looks share one mapping.
- **Outer box-shadows are invisible on the button** — `StyledButton` sets `-webkit-mask-image` (Safari ripple fix), which clips to the border box, so only `inset` shadows render. The old danger-hover `0 2px 4px rgba(255,90,77,.2)` never showed and was removed; don't add outer shadows to the button itself.
- **Intended visual shift (Chromatic)** — Creator `status="upload"` hover text changes from blue-500 to blue-600 (`text.brand.default`). This is a design decision, not a regression.

## Deprecated

Static sub-components on the default export (`Button.Creator`, `Button.Expander`, `Button.Star`, `Button.Checkbox`) are deprecated. Use named imports instead.
