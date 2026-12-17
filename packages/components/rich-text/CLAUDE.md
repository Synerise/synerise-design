# RichText (`@synerise/ds-rich-text`)

> A Tiptap (ProseMirror) WYSIWYG editor with a configurable toolbar, HTML / markdown / portable-document value formats, subtle (inline-edit) mode, an "Edit with AI" hook, a markdown source view and a fullscreen mode.

## Package structure

```
src/
  RichText.tsx           — the component; owns the editor, value sync, subtle mode, markdown source view, fullscreen
  RichText.types.ts      — props, texts, toolbar features, defaults (ALL_TOOLBAR_FEATURES, DEFAULT_HEADING_LEVELS)
  hooks/useTexts.ts      — `DS.RICH-TEXT.*` react-intl translations merged with `texts`
  RichText.styles.ts     — all styled-components
  components/
    Toolbar.tsx          — formatting toolbar; overflow collapses into a "more" dropdown
    BottomBar.tsx        — Markdown / Preview toggle + Fullscreen button
    LinkPopover.tsx, ImagePopover.tsx
  extensions/CodeSnippet.tsx — single-line code snippet node (React node view with a copy button)
  blockModel/            — RichTextDocument types + serializers (html / markdown / tiptap ⇄ document)
  utils/                 — getExtensions, markdownToHtml, handleMarkdownPaste, URL helpers
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `format` | `'html' \| 'document' \| 'markdown'` | `'html'` | Type of `value` / `defaultValue` / `onChange` payloads. |
| `value` / `defaultValue` | `string \| RichTextDocument` | — | Controlled / initial content. |
| `onChange` | `(value: string \| RichTextDocument) => void` | — | Every edit, serialized in `format`. |
| `onEditorReady` | `(editor: Editor) => void` | — | The Tiptap editor instance. |
| `placeholder` | `string` | — | Shown when empty (also in the markdown source view). |
| `readOnly` / `disabled` | `boolean` | `false` | `readOnly` hides the toolbar; `disabled` greys out and blocks everything. |
| `label`, `tooltip`, `tooltipConfig`, `description`, `errorText` | — | — | Form-field chrome; `errorText` also forces subtle edit mode. |
| `height` / `maxHeight` | `string \| number` | — | Editor area size (ignored in fullscreen, which fills the modal). |
| `toolbarFeatures` | `ToolbarFeature[]` | `ALL_TOOLBAR_FEATURES` | Toolbar buttons; only these formats survive markdown load/paste. |
| `hideToolbar` | `boolean` | `false` | |
| `headingLevels` | `(1–6)[]` | `[1, 2, 3]` | |
| `subtle` / `animations` | `boolean` | `false` | SubtleForm-style inline edit; `animations` adds the hover/blur transitions. |
| `texts` | `Partial<RichTextTexts>` | `DS.RICH-TEXT.*` | Every UI string. Defaults are translated from the ds-core catalogue; a `texts` value wins. |
| `noBorder` | `boolean` | — | |
| `autoFocus` | `boolean` | `false` | |
| `onImageUpload` | `(file: File) => string \| Promise<string>` | — | Enables file upload in the image popover. |
| `onEditWithAI` / `editWithAIOptions` | — | — | Shows the AI button; options turn it into a dropdown. The DS makes no AI call. |
| `allowMarkdownSource` | `boolean` | `false` | Markdown / Preview toggle; `format="markdown"` only, hidden when `readOnly`/`disabled`. |
| `allowFullscreen` | `boolean` | `false` | Fullscreen button; hidden when `disabled`. |
| `onFullscreenChange` | `(isFullscreen: boolean) => void` | — | Receives the **new** state. |
| `fullscreenLabel` | `ReactNode` | `label` | Modal title; then `texts.fullscreenTitle`. |
| `style` / `className` | — | — | Outer wrapper. |

`ref` is forwarded to the outer wrapper `div`.

## Implementation notes

- **Markdown source view** — entering serializes the editor (`documentToMarkdown(tiptapJsonToDocument(...))`); typing in the textarea emits the raw string; leaving the view by any route (toggle, subtle blur, `readOnly`) parses it back with `setContent(markdownToHtml(src), false)`, which emits no `onChange`. The toolbar is disabled meanwhile. `textAlign` has no markdown form.
- **Fullscreen** uses `ds-modal` `size="fullScreen"` (focus trap, `aria-modal`, overlay registry). The editor box (toolbar, content, bottom bar) is always rendered with `createPortal` into one stable host `div`, which a layout effect moves between the inline slot and the modal body. Never render `EditorContent` in two places or remount it: tiptap then leaves React node views (the code snippet) empty. Keep the portal's root element type stable for the same reason.
- Because the box is a React child of `RichText`, not of the modal, the modal's own `Escape` handler never sees keys pressed inside it — `RichText` handles `Escape` itself.
- While fullscreen the inline slot keeps the box's last height so the form does not jump.
- Subtle mode's click-outside is suspended while fullscreen (the modal is outside the wrapper in the DOM).

## Key dependencies

- `react-intl` (peer) — the `DS.RICH-TEXT.*` translations in `useTexts`; the strings live in `@synerise/ds-core`'s `src/i18n/{en,pl,es,pt}.json`, so a new text needs an entry in all four

## Tests

`src/__specs__/` — Vitest + `renderWithProvider`. `fullscreen.spec.tsx` asserts `.ProseMirror` node identity across the round trip and that the code snippet node view still renders; `markdownSource.spec.tsx` covers the toggle, emitted values and the no-extra-`onChange` rule. `texts.spec.tsx` fails when a `DS.RICH-TEXT.*` key is missing from any ds-core locale (react-intl reports it through `onErrorIntl`).
