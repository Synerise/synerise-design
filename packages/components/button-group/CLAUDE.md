# ButtonGroup (`@synerise/ds-button-group`)

> Wraps a series of `ds-button` elements in a flex container, adding optional title/description labels, horizontal alignment, full-width stretch, split-mode borders, error state, and compact/spaced layout control.

## Package structure

```
src/
  ButtonGroup.tsx           — design switch: LegacyButtonGroup, or NucleonButtonGroup under DSProvider design="nucleon"
  LegacyButtonGroup.tsx     — the legacy group, unchanged
  ButtonGroup.types.ts      — ButtonGroupProps
  ButtonGroup.styles.ts     — Container, Title, Description styled components (legacy)
  NucleonButtonGroup/       — the Nucleon adapter: NucleonButtonGroup.tsx, .map.ts (MAPPING and helpers),
                              .styles.ts, __specs__/
  ButtonDivider/
    ButtonDivider.tsx        — design switch: LegacyButtonDivider, or a vertical Nucleon Separator
    LegacyButtonDivider.tsx  — zero-props vertical divider between buttons
    ButtonDivider.styles.tsx — styled ds-divider
  index.ts                  — public exports
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `ButtonGroup` renders Nucleon: a group made only of `ButtonToggle`s becomes a
`ToggleGroup`, any other group an `Actions` cluster. Decisions: the batch-8 decision page, rows `button-group-*`;
`MAPPING` in `NucleonButtonGroup.map.ts` is the full table.

- **Tree**: the wrapper `div.ds-button-group` (`className`, `style`; a flex column) holds the optional title (Nucleon
  `Text`, sm medium, as an `h4`), the row and the optional description (Nucleon `Description`). The row carries the
  legacy hooks `ds-button-group-inner`, `ant-btn-group` and `ds-button-group-{sm|lg}`.
- **ButtonToggles only** (fragments looked through) → `ToggleGroup`, `segment` when any toggle is solid, `ghost` when all
  are ghost. It is `isMultiple` and controlled: each toggle gets its index as `value`, the pressed values follow each
  toggle's `activated`, and a click still runs the toggle's own `onClick`, so the caller keeps the state as before.
  `buttonsPosition` places the group in the row (it keeps its own width), `fullWidth` stretches it and its cells.
- **Anything else** → `Actions`: Nucleon's 8 px gap (4 px with small buttons), `buttonsPosition` left → `start`, right →
  `end`, center (the default) is an adapter style; `fullWidth` stretches the row and its buttons.
- `size` is passed to every child, as legacy. `compact` (attached buttons) has no counterpart: the buttons sit apart
  with the Nucleon gap. `splitMode`, `error` and the CSS-only `disabled` warn once and are dropped.
- `ButtonDivider` → a vertical Nucleon `Separator` (`ds-button-divider`).

## Public exports

### `ButtonGroup` (default)

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | `undefined` | Button elements to render inside the group |
| `title` | `string` | `undefined` | Optional heading above the button row |
| `description` | `string` | `undefined` | Optional helper text below the button row |
| `size` | `'small' \| 'middle' \| 'large'` | `undefined` | Passed to every child button; also sets `ds-button-group-{sm\|lg}` on the inner group div |
| `buttonsPosition` | `'left' \| 'center' \| 'right'` | `'center'` | Horizontal alignment |
| `fullWidth` | `boolean` | `undefined` | Container `width: 100%`, buttons `flex: 1` |
| `compact` | `boolean` | `true` | `true` = zero gap, square middle corners, rounded outer corners; `false` = 8px gap, all corners rounded |
| `splitMode` | `boolean` | `undefined` | Adds a 1px divider before `single-icon` buttons, coloured like Button `mode="split"` |
| `error` | `boolean` | `undefined` | In `splitMode`, switches borders to `--ds-buttons-error-border` |
| `disabled` | `boolean` | `undefined` | CSS-only, suppresses hover effects in splitMode |
| `className` | `string` | `undefined` | Extra class (always includes `ds-button-group`) |

### `ButtonDivider`

Zero-props vertical divider. Renders a styled `ds-divider` with `type="vertical"`.

### Types

| Export | Description |
|--------|-------------|
| `ButtonGroupProps` | Full props interface |

## Styling

- **`compact={true}`** — `gap: 0`, inner buttons `border-radius: 0`, first child gets `3px 0 0 3px`, last child gets `0 3px 3px 0`.
- **`compact={false}`** — `gap: 8px`, each button `border-radius: 3px`.
- **`splitMode`** — the divider is `border-left: 1px solid var(--ds-button-split-separator)`, a property each ds-button sets from its type (and `color` for `custom-color`). Secondary keeps its own inset-shadow seam.
- **`fullWidth`** — outer `width: 100%`, inner buttons `flex: 1`.

## Key dependencies

- `@synerise/ds-button` — expected child component
- `@synerise/ds-divider` — base for the legacy `ButtonDivider`
- `@synerise/nucleon` — `ToggleGroup`, `Actions`, `Text`, `Description`, `Separator` for the Nucleon adapter
- `@synerise/ds-core` (peer) — `useDesign`, `designCompatWarning`

## Implementation notes

- **No antd dependency** — `Button.Group` replaced with a plain inner `ds-button-group-inner` div inside the `ds-button-group` container. Class hooks: `ds-button-group` (container), `ds-button-group-inner` (the div holding the buttons), `ds-button-group-{sm|lg}` (inner div, with `size`). The legacy `ant-*` classes are still rendered next to these, but only as an interim bridge for consumers that have not migrated yet. They are deprecated and will be removed: never target them in new code.
- **`compact` corner rounding** — handled by CSS `:first-child` / `:last-child` selectors on the group container. Individual `groupVariant` props on buttons are no longer required for basic groups.
- **`splitMode` divider colour comes from the button** — a new button type only needs an entry in ds-button's `splitSeparatorTokens`. The hover/focus and `error` rules select the button's `ds-button-{type}` class.
- **Group layout rules reach every ds-button root** — the width/flex/compact-corner rules target `.ds-button`, `.ds-button-creator` and `.ds-expander` (`BUTTON_CLASSES`), because Creator and Expander render no `ds-button` class. They are written one selector per class (`eachButton`), not as an `:is()` subject, which `rulesFor` cannot read. Inside `:has()` they are a relative selector list (`relativeToEachButton`), never an `:is()`: jsdom's nwsapi throws on `:is()` inside `:has()` for every element it matches, which fails the specs of any package rendering a ButtonGroup (a spec guards this).
- **`disabled` is CSS-only** — not forwarded to child buttons. Disable buttons individually.
