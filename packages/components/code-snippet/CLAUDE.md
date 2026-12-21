# CodeSnippet (`@synerise/ds-code-snippet`)

> Displays code in three variants — inline, single-line, and expandable multi-line — with optional syntax highlighting, copy-to-clipboard, and animated expand/collapse.

## Package structure

```
src/
  CodeSnippet.tsx           — design switch: LegacyCodeSnippet, or NucleonCodeSnippet under DSProvider design="nucleon"
  LegacyCodeSnippet.tsx     — the legacy snippet, switches between three variants
  NucleonCodeSnippet/       — the Nucleon adapter: NucleonCodeSnippet.tsx, .map.ts (mapCodeSnippet, MAPPING)
  CodeSnippet.types.ts      — CodeSnippetType enum, FontSize enum, CodeSnippetProps
  CodeSnippet.figma.tsx     — Figma Code Connect mappings
  index.ts                  — public exports
  style/
    index.less              — IBM Plex Mono font-face declarations
  CodeTypes/
    InlineCode/             — <code> element with pink background; no copy button
    SingleCode/             — single-line block with copy icon
    MultiCode/              — multi-line block with expand/collapse + syntax highlight
  Highlight/
    Highlight.tsx           — wraps children with highlight.js, async language loading
    Highlight.types.ts      — HighlightProps, LanguageHighlight (190+ language union)
    Highlight.styles.ts     — design token-mapped hljs colour classes
```

## Nucleon adapter

Under `DSProvider design="nucleon"`, `CodeSnippet` renders `NucleonCodeSnippet`: the legacy props in,
`@synerise/nucleon/InlineCode` or `@synerise/nucleon/Code` out. Its module imports both packages' styles.
`MAPPING` in `NucleonCodeSnippet.map.ts` lists every row; the decisions are on the batch-5 decision page.

- **type**: `INLINE` (and any unknown type) → `InlineCode` (a `<code>`), `SINGLE_LINE` → `Code variant="line"` (the
  code in a read-only `<input>`, always with copy), `MULTI_LINE` → `Code variant="block"` (`pre[data-slot=code-content]`
  with one span per line). The legacy inline type took only the code and `className`, so it warns about nothing.
- **Block**: `rows` → `rows` (a collapsed block shows `rows` lines, legacy `rows + 1`; Show more past `rows + 1`
  newline-counted lines), `expanded` → `isDefaultExpanded`, `wrap` → `isWrapped`, `hideCopyButton` → `hasCopy={false}`,
  `hideExpandButton` → `rows` = the line count (every line, no Show more: a Nucleon block never scrolls inside, so a
  block past `rows + 1` lines warns), `onExpand` → `onExpandedChange` (called with no argument).
- **Copy**: `tooltipTitleHover` / `tooltipTitleClick` → `labels.copy` / `labels.copied` (also the button's name), the
  label props → `labels.showMore` / `labels.showLess`, all with the legacy defaults (`Copy`, `Copied!`, `Show more`,
  `Show less`); `onCopy` is called with no argument. Nucleon copies with `navigator.clipboard`, which a plain-http page
  does not have.
- **colorSyntax** → `syntax` = the first of `languages` (`javascript` by default; several warn). Nucleon colours it with
  Monaco's colorizer, loaded lazily through `@monaco-editor/react`'s `loader`, which the app configures once
  (`loader.config({ monaco })`; unconfigured it fetches Monaco from a public CDN). Without Monaco the block stays plain.
- **Monaco at bundle time**: `@synerise/nucleon/Code` lazily imports a module that imports `@monaco-editor/react`
  (Nucleon's optional peer), so a bundler must resolve it even for a line or an uncoloured block, in either design.
  pnpm workspaces that have it anywhere resolve it through the hoisted `node_modules/.pnpm/node_modules`.
- **Dropped** with a `[nucleon-compat]` warning: `fontSize` other than `SMALL` (13/20 px everywhere),
  `customTriggerComponent` (Nucleon's copy button stays), `overscrollBehavior` `contain` / `none` (`auto` is Nucleon's own).
- **Root**: `className`, `style` (legacy ignored it), `styled()` overrides and `data-*` / `aria-*` go to the Nucleon root,
  which carries `ds-code-snippet` and `ds-code-snippet-{inline|single-line|multi-line}`; only the adapter takes a ref.
  The legacy files stay where they are, so a deep `dist/CodeTypes/...` import still resolves (its parts never render
  under Nucleon).
- Stories: the coloured block stories stay legacy-only (Storybook configures no Monaco); the matrix shows the others
  in both designs.

## Public exports

### `CodeSnippet` (default export)

Routes to `InlineCode`, `SingleCode`, or `MultiCode` based on `type`. A `forwardRef`, but only the Nucleon adapter attaches the ref (to its root).

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `type` | `CodeSnippetType` | `CodeSnippetType.INLINE` | Which variant to render. |
| `children` | `string` | `''` | The code content. Must be a string, not JSX. |
| `className` | `string` | `undefined` | Applied to the root wrapper. |
| `style` | `React.CSSProperties` | `undefined` | Inline styles on the root. _(only forwarded to SingleCode — not all variants)_ |
| `fontSize` | `FontSize` | `FontSize.SMALL` (12) | `FontSize.SMALL = 12` or `FontSize.MEDIUM = 14`. |
| `colorSyntax` | `boolean` | `false` | Enables highlight.js syntax colouring. Multi-line only. |
| `languages` | `LanguageHighlight[]` | `['javascript', 'typescript', 'json']` | Languages to register with highlight.js. |
| `rows` | `number` | `6` | Visible line count before expand button appears. Multi-line only. |
| `expanded` | `boolean` | `false` | Initial expanded state. Multi-line only. |
| `wrap` | `boolean` | `false` | Enables `white-space: pre-wrap`. Multi-line only. |
| `overscrollBehavior` | `OverscrollBehavior` | `'contain'` | `'contain' \| 'auto' \| 'none'`, re-exported from `@synerise/ds-scrollbar`. Forwarded to the scroll container; controls scroll chaining to the parent. Multi-line only. |
| `tooltipTitleHover` | `string` | `'Copy'` | Tooltip text before copy. Single-line and multi-line. |
| `tooltipTitleClick` | `string` | `'Copied!'` | Tooltip text after copy. |
| `labelBeforeExpanded` | `string` | `'Show more'` | Expand button label. |
| `labelAfterExpanded` | `string` | `'Show less'` | Collapse button label. |
| `hideExpandButton` | `boolean` | `false` | Hides the expand/collapse button. Multi-line only. |
| `hideCopyButton` | `boolean` | `false` | Hides the copy icon. Multi-line only. |
| `customTriggerComponent` | `ReactNode` | `undefined` | Replaces the default `DuplicateS` copy icon. Single-line and multi-line. |
| `onExpand` | `() => void` | `undefined` | Extra callback on expand/collapse click. |
| `onCopy` | `() => void` | `undefined` | Extra callback on copy. |

### `CodeSnippetType` (enum)

```ts
enum CodeSnippetType {
  INLINE = 'inline',
  SINGLE_LINE = 'single-line',
  MULTI_LINE = 'multi-line',
}
```

### `FontSize` (enum)

```ts
enum FontSize {
  SMALL = 12,
  MEDIUM = 14,
}
```

### `CodeSnippetProps` (type)

Re-exported props interface.

## Usage patterns

```tsx
import CodeSnippet, { CodeSnippetType } from '@synerise/ds-code-snippet';
import { FontSize } from '@synerise/ds-code-snippet';

// Inline (default)
<CodeSnippet>some_variable</CodeSnippet>

// Single-line with copy
<CodeSnippet type={CodeSnippetType.SINGLE_LINE} fontSize={FontSize.SMALL}>
  npm install @synerise/ds-button
</CodeSnippet>

// Multi-line with syntax highlighting and expand
<CodeSnippet
  type={CodeSnippetType.MULTI_LINE}
  colorSyntax
  languages={['javascript']}
  rows={4}
  labelBeforeExpanded="Show more"
  labelAfterExpanded="Show less"
>
  {codeString}
</CodeSnippet>
```

## Styling

- Styles split across `InlineCode.styles.ts`, `SingleCode.styles.ts`, `MultiCode.styles.ts`, `Highlight.styles.ts`.
- Colours come from the `--ds-code-snippet-*` module tokens (e.g. `var(--ds-code-snippet-surface-bg)`, `--ds-code-snippet-syntax-*` for highlighting).
- Font loaded via `src/style/index.less` — imports IBM Plex Mono WOFF files. The Less file is compiled separately (`build:css` script) and must be imported as a side effect: `import './style/index.less'` (already done in `LegacyCodeSnippet.tsx`).
- Inline variant code text uses `--ds-code-snippet-inlinecode-text` on `--ds-code-snippet-inlinecode-bg`.

## Key dependencies

- `highlight.js` — syntax colouring; languages are loaded **asynchronously** via dynamic `import()` in `Highlight.tsx`
- `react-animate-height` — smooth expand/collapse animation in `MultiCode` (300ms duration)
- `@synerise/ds-copy-icon` — copy-to-clipboard button with tooltip state management
- `@synerise/ds-scrollbar` — custom scrollbar for multi-line code content

## Implementation notes

- **`children` must be a plain string**, not JSX. All three code type components type `children` as `string`.
- **Syntax highlighting is async** — `Highlight` dynamically imports each language module on mount/update. There may be a brief flash of unstyled code before highlighting applies.
- **`rows` controls both the expand threshold and the initial height** — the expand button only appears when the actual line count exceeds `rows + 1`. Height is calculated as `(rows + 1) * 17px` (LINE_HEIGHT_DEFAULT).
- **`expanded` prop** sets the initial state but the component controls its own expand/collapse state after mount (`useState(expanded)`). It is not a fully controlled prop.
- **`style` prop** is declared in `CodeSnippetProps` but only forwarded to the `SingleCode` path — not `InlineCode` or `MultiCode`.
- **`colorSyntax` and `languages`** are only meaningful for `CodeSnippetType.MULTI_LINE`; they are silently ignored for other types.
- **`hideExpandButton` and `hideCopyButton`** are only forwarded to `MultiCode`; they have no effect on `INLINE` or `SINGLE_LINE`.
- **Font-face declarations** are in a `.less` file compiled as a CSS side effect. If the Less build step is skipped, IBM Plex Mono will not load.
- **`tooltipHint` prop** appears in the README but does **not exist** in `CodeSnippetProps` — it was removed. The correct props are `tooltipTitleHover` and `tooltipTitleClick`.
