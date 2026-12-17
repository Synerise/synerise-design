---
id: rich-text
title: RichText
---

RichText UI Component — a WYSIWYG editor for the Synerise Design System, built on TipTap (ProseMirror).

## Installation

```
npm i @synerise/ds-rich-text
or
yarn add @synerise/ds-rich-text
```

## Usage

### HTML mode (default)

```tsx
import RichText from '@synerise/ds-rich-text';

<RichText
  label="Description"
  placeholder="Start typing..."
  value={html}
  onChange={(html) => setHtml(html)}
/>
```

### Document mode (Portable Block Model)

```tsx
import RichText from '@synerise/ds-rich-text';
import type { RichTextDocument } from '@synerise/ds-rich-text';

const [doc, setDoc] = useState<RichTextDocument>();

<RichText
  format="document"
  label="Article body"
  value={doc}
  onChange={(doc) => setDoc(doc)}
/>
```

### Markdown mode

```tsx
<RichText
  format="markdown"
  value={markdown}
  onChange={(markdown) => setMarkdown(markdown)}
/>
```

- **Load:** `value` is read as markdown. Inline HTML the editor writes (`<u>`, `<br>`) is supported.
- **Paste:** pasted plain text is parsed as markdown, and every pasted line stays a line. HTML tags in it stay text. Rich content copied from documents or another editor is pasted as is.
- **Save:** line breaks are saved as `<br>`, and `\`, `<` and `&` in text are escaped (`List\<String>`).
- Only the formats in `toolbarFeatures` are kept. The text of any other block stays as plain paragraphs.

### Markdown source and fullscreen

```tsx
<RichText
  format="markdown"
  allowMarkdownSource
  allowFullscreen
  value={markdown}
  onChange={(markdown) => setMarkdown(markdown)}
/>
```

- `allowMarkdownSource` adds a Markdown / Preview toggle under the editor: Markdown swaps the visual editor for a plain-text editor of the raw markdown, and every keystroke there calls `onChange` with that string. Only with `format="markdown"`; hidden when `readOnly` or `disabled`. The formatting toolbar is disabled while the source is shown. Text alignment has no markdown form and is dropped.
- `allowFullscreen` adds a Fullscreen button that opens the same editor in a `ds-modal` (`size="fullScreen"`), keeping its content, undo history and mode. It closes with the close button or `Escape`.

### With image upload

```tsx
<RichText
  value={content}
  onChange={setContent}
  onImageUpload={async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/media/upload', { method: 'POST', body: formData });
    const { url } = await res.json();
    return url;
  }}
/>
```

### Limited toolbar

```tsx
<RichText
  toolbarFeatures={['bold', 'italic', 'link']}
  value={content}
  onChange={setContent}
/>
```

## API

| Property | Description | Type | Default |
| --- | --- | --- | --- |
| format | Output format — `'html'` emits an HTML string, `'markdown'` a markdown string, `'document'` a `RichTextDocument` | `'html' \| 'markdown' \| 'document'` | `'html'` |
| value | Controlled value (accepts both HTML string and `RichTextDocument`) | `string \| RichTextDocument` | - |
| defaultValue | Initial value for uncontrolled mode | `string \| RichTextDocument` | - |
| onChange | Called when content changes | `(value: string \| RichTextDocument) => void` | - |
| onEditorReady | Called with the TipTap Editor instance after mount | `(editor: Editor) => void` | - |
| placeholder | Placeholder text when editor is empty | `string` | - |
| readOnly | Makes the editor non-editable | `boolean` | `false` |
| disabled | Disables the editor (greyed out) | `boolean` | `false` |
| label | Label above the editor | `ReactNode` | - |
| tooltip | Tooltip content next to label | `ReactNode` | - |
| tooltipConfig | Full tooltip configuration | `TooltipProps` | - |
| description | Description text below editor | `ReactNode` | - |
| errorText | Error message below editor (triggers error styling) | `ReactNode` | - |
| height | Height of the editor area | `string \| number` | - |
| maxHeight | Max height before scrolling | `string \| number` | - |
| toolbarFeatures | Which toolbar buttons to show | `ToolbarFeature[]` | all features |
| hideToolbar | Hide the toolbar entirely | `boolean` | `false` |
| headingLevels | Available heading levels | `(1 \| 2 \| 3 \| 4 \| 5 \| 6)[]` | `[1, 2, 3]` |
| texts | Override translated UI strings | `Partial<RichTextTexts>` | `DS.RICH-TEXT.*` translations |
| noBorder | Remove the border | `boolean` | `false` |
| autoFocus | Auto-focus the editor on mount | `boolean` | `false` |
| onImageUpload | Custom image upload handler; receives File, returns URL | `(file: File) => string \| Promise<string>` | - |
| allowMarkdownSource | Markdown / Preview toggle for editing the raw markdown (`format="markdown"` only) | `boolean` | `false` |
| allowFullscreen | Fullscreen button that opens the editor in a fullscreen modal | `boolean` | `false` |
| onFullscreenChange | Called with the new state when fullscreen opens or closes | `(isFullscreen: boolean) => void` | - |
| fullscreenLabel | Fullscreen modal title; falls back to `label`, then `texts.fullscreenTitle` | `ReactNode` | `label` |
| style | Inline styles on wrapper | `CSSProperties` | - |
| className | Class name on wrapper | `string` | - |

### ToolbarFeature

```ts
'bold' | 'italic' | 'underline' | 'strikethrough' | 'heading' |
'bulletList' | 'orderedList' | 'link' | 'textAlign' | 'codeBlock' | 'image'
```

### RichTextTexts

Every user-facing string. Each one is translated through `react-intl` from the `@synerise/ds-core` catalogue (`en`, `pl`, `es`, `pt`); a value passed in `texts` wins over the translation.

| Property | Translation key | Description | Default (`en`) |
| --- | --- | --- | --- |
| paragraph | `DS.RICH-TEXT.PARAGRAPH` | Block-type dropdown: paragraph option | `'Paragraph'` |
| bold | `DS.RICH-TEXT.BOLD` | Bold button tooltip | `'Bold'` |
| italic | `DS.RICH-TEXT.ITALIC` | Italic button tooltip | `'Italic'` |
| underline | `DS.RICH-TEXT.UNDERLINE` | Underline button tooltip | `'Underline'` |
| strikethrough | `DS.RICH-TEXT.STRIKETHROUGH` | Strikethrough button tooltip | `'Strikethrough'` |
| heading | `DS.RICH-TEXT.HEADING` | Heading option prefix, followed by the level | `'Heading'` |
| bulletList | `DS.RICH-TEXT.BULLET-LIST` | Bullet list button tooltip | `'Bullet list'` |
| orderedList | `DS.RICH-TEXT.ORDERED-LIST` | Ordered list button tooltip | `'Ordered list'` |
| link | `DS.RICH-TEXT.LINK` | Link button tooltip | `'Link'` |
| align | `DS.RICH-TEXT.ALIGN` | Align dropdown tooltip | `'Align'` |
| alignLeft | `DS.RICH-TEXT.ALIGN-LEFT` | Align left option | `'Align left'` |
| alignCenter | `DS.RICH-TEXT.ALIGN-CENTER` | Align center option | `'Align center'` |
| alignRight | `DS.RICH-TEXT.ALIGN-RIGHT` | Align right option | `'Align right'` |
| codeBlock | `DS.RICH-TEXT.CODE-BLOCK` | Code block button tooltip | `'Code block'` |
| codeSnippet | `DS.RICH-TEXT.CODE-SNIPPET` | Code snippet button tooltip | `'Code snippet'` |
| copySnippet | `DS.RICH-TEXT.COPY-SNIPPET` | Code snippet copy tooltip | `'Copy'` |
| copiedSnippet | `DS.RICH-TEXT.COPIED-SNIPPET` | Code snippet tooltip after copying | `'Copied'` |
| editWithAI | `DS.RICH-TEXT.EDIT-WITH-AI` | "Edit with AI" button label | `'Edit with AI'` |
| more | `DS.RICH-TEXT.MORE` | Overflow ("more") menu tooltip | `'More'` |
| table | `DS.RICH-TEXT.TABLE` | Table dropdown tooltip | `'Table'` |
| insertTable | `DS.RICH-TEXT.INSERT-TABLE` | Table menu: insert table | `'Insert table'` |
| addRowBefore | `DS.RICH-TEXT.ADD-ROW-BEFORE` | Table menu: add row above | `'Add row above'` |
| addRowAfter | `DS.RICH-TEXT.ADD-ROW-AFTER` | Table menu: add row below | `'Add row below'` |
| addColumnBefore | `DS.RICH-TEXT.ADD-COLUMN-BEFORE` | Table menu: add column left | `'Add column left'` |
| addColumnAfter | `DS.RICH-TEXT.ADD-COLUMN-AFTER` | Table menu: add column right | `'Add column right'` |
| deleteRow | `DS.RICH-TEXT.DELETE-ROW` | Table menu: delete row | `'Delete row'` |
| deleteColumn | `DS.RICH-TEXT.DELETE-COLUMN` | Table menu: delete column | `'Delete column'` |
| deleteTable | `DS.RICH-TEXT.DELETE-TABLE` | Table menu: delete table | `'Delete table'` |
| linkPlaceholder | `DS.RICH-TEXT.LINK-PLACEHOLDER` | Link URL input placeholder | `'Enter URL...'` |
| linkConfirm | `DS.RICH-TEXT.LINK-CONFIRM` | Link confirm button label | `'Apply'` |
| linkRemove | `DS.RICH-TEXT.LINK-REMOVE` | Link remove button label | `'Remove link'` |
| image | `DS.RICH-TEXT.IMAGE` | Image button tooltip | `'Image'` |
| imagePlaceholder | `DS.RICH-TEXT.IMAGE-PLACEHOLDER` | Image URL input placeholder | `'Enter image URL...'` |
| imageConfirm | `DS.RICH-TEXT.IMAGE-CONFIRM` | Image confirm button label | `'Insert'` |
| imageUpload | `DS.RICH-TEXT.IMAGE-UPLOAD` | Image upload button label | `'Upload file'` |
| markdown | `DS.RICH-TEXT.MARKDOWN` | Bottom-bar button that shows the markdown source | `'Markdown'` |
| preview | `DS.RICH-TEXT.PREVIEW` | Bottom-bar button that returns to the visual editor | `'Preview'` |
| markdownSource | `DS.RICH-TEXT.MARKDOWN-SOURCE` | Accessible name of the markdown source editor | `'Markdown source'` |
| fullscreen | `DS.RICH-TEXT.FULLSCREEN` | Bottom-bar button that opens fullscreen | `'Fullscreen'` |
| fullscreenTitle | `DS.RICH-TEXT.FULLSCREEN-TITLE` | Fullscreen modal title when there is no `fullscreenLabel` or `label` | `'Rich text'` |
| closeFullscreen | `DS.RICH-TEXT.CLOSE-FULLSCREEN` | Accessible name of the fullscreen close button | `'Close fullscreen'` |

## Block Model

The component can output a structured `RichTextDocument` instead of HTML when `format="document"` is set. This is an editor-agnostic JSON format suitable for database storage and independent rendering.

### Serializers

```ts
import {
  htmlToDocument,       // HTML string → RichTextDocument
  documentToHtml,       // RichTextDocument → HTML string
  tiptapJsonToDocument, // ProseMirror JSON → RichTextDocument
  documentToTiptapJson, // RichTextDocument → ProseMirror JSON
} from '@synerise/ds-rich-text';
```

### RichTextDocument structure

```json
{
  "type": "doc",
  "version": 1,
  "children": [
    {
      "type": "heading",
      "attrs": { "level": 2 },
      "children": [{ "type": "text", "text": "Title" }]
    },
    {
      "type": "paragraph",
      "children": [
        { "type": "text", "text": "Text with " },
        { "type": "text", "text": "bold", "marks": [{ "type": "bold" }] }
      ]
    }
  ]
}
```


