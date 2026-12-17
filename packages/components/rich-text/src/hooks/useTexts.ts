import { useMemo } from 'react';
import { useIntl } from 'react-intl';

import type { RichTextTexts } from '../RichText.types';

export const useTexts = (texts?: Partial<RichTextTexts>): RichTextTexts => {
  const intl = useIntl();

  return useMemo(
    () => ({
      paragraph: intl.formatMessage({
        id: 'DS.RICH-TEXT.PARAGRAPH',
        defaultMessage: 'Paragraph',
      }),
      bold: intl.formatMessage({
        id: 'DS.RICH-TEXT.BOLD',
        defaultMessage: 'Bold',
      }),
      italic: intl.formatMessage({
        id: 'DS.RICH-TEXT.ITALIC',
        defaultMessage: 'Italic',
      }),
      underline: intl.formatMessage({
        id: 'DS.RICH-TEXT.UNDERLINE',
        defaultMessage: 'Underline',
      }),
      strikethrough: intl.formatMessage({
        id: 'DS.RICH-TEXT.STRIKETHROUGH',
        defaultMessage: 'Strikethrough',
      }),
      heading: intl.formatMessage({
        id: 'DS.RICH-TEXT.HEADING',
        defaultMessage: 'Heading',
      }),
      bulletList: intl.formatMessage({
        id: 'DS.RICH-TEXT.BULLET-LIST',
        defaultMessage: 'Bullet list',
      }),
      orderedList: intl.formatMessage({
        id: 'DS.RICH-TEXT.ORDERED-LIST',
        defaultMessage: 'Ordered list',
      }),
      link: intl.formatMessage({
        id: 'DS.RICH-TEXT.LINK',
        defaultMessage: 'Link',
      }),
      align: intl.formatMessage({
        id: 'DS.RICH-TEXT.ALIGN',
        defaultMessage: 'Align',
      }),
      alignLeft: intl.formatMessage({
        id: 'DS.RICH-TEXT.ALIGN-LEFT',
        defaultMessage: 'Align left',
      }),
      alignCenter: intl.formatMessage({
        id: 'DS.RICH-TEXT.ALIGN-CENTER',
        defaultMessage: 'Align center',
      }),
      alignRight: intl.formatMessage({
        id: 'DS.RICH-TEXT.ALIGN-RIGHT',
        defaultMessage: 'Align right',
      }),
      codeBlock: intl.formatMessage({
        id: 'DS.RICH-TEXT.CODE-BLOCK',
        defaultMessage: 'Code block',
      }),
      codeSnippet: intl.formatMessage({
        id: 'DS.RICH-TEXT.CODE-SNIPPET',
        defaultMessage: 'Code snippet',
      }),
      copySnippet: intl.formatMessage({
        id: 'DS.RICH-TEXT.COPY-SNIPPET',
        defaultMessage: 'Copy',
      }),
      copiedSnippet: intl.formatMessage({
        id: 'DS.RICH-TEXT.COPIED-SNIPPET',
        defaultMessage: 'Copied',
      }),
      editWithAI: intl.formatMessage({
        id: 'DS.RICH-TEXT.EDIT-WITH-AI',
        defaultMessage: 'Edit with AI',
      }),
      more: intl.formatMessage({
        id: 'DS.RICH-TEXT.MORE',
        defaultMessage: 'More',
      }),
      table: intl.formatMessage({
        id: 'DS.RICH-TEXT.TABLE',
        defaultMessage: 'Table',
      }),
      insertTable: intl.formatMessage({
        id: 'DS.RICH-TEXT.INSERT-TABLE',
        defaultMessage: 'Insert table',
      }),
      addRowBefore: intl.formatMessage({
        id: 'DS.RICH-TEXT.ADD-ROW-BEFORE',
        defaultMessage: 'Add row above',
      }),
      addRowAfter: intl.formatMessage({
        id: 'DS.RICH-TEXT.ADD-ROW-AFTER',
        defaultMessage: 'Add row below',
      }),
      addColumnBefore: intl.formatMessage({
        id: 'DS.RICH-TEXT.ADD-COLUMN-BEFORE',
        defaultMessage: 'Add column left',
      }),
      addColumnAfter: intl.formatMessage({
        id: 'DS.RICH-TEXT.ADD-COLUMN-AFTER',
        defaultMessage: 'Add column right',
      }),
      deleteRow: intl.formatMessage({
        id: 'DS.RICH-TEXT.DELETE-ROW',
        defaultMessage: 'Delete row',
      }),
      deleteColumn: intl.formatMessage({
        id: 'DS.RICH-TEXT.DELETE-COLUMN',
        defaultMessage: 'Delete column',
      }),
      deleteTable: intl.formatMessage({
        id: 'DS.RICH-TEXT.DELETE-TABLE',
        defaultMessage: 'Delete table',
      }),
      linkPlaceholder: intl.formatMessage({
        id: 'DS.RICH-TEXT.LINK-PLACEHOLDER',
        defaultMessage: 'Enter URL...',
      }),
      linkConfirm: intl.formatMessage({
        id: 'DS.RICH-TEXT.LINK-CONFIRM',
        defaultMessage: 'Apply',
      }),
      linkRemove: intl.formatMessage({
        id: 'DS.RICH-TEXT.LINK-REMOVE',
        defaultMessage: 'Remove link',
      }),
      image: intl.formatMessage({
        id: 'DS.RICH-TEXT.IMAGE',
        defaultMessage: 'Image',
      }),
      imagePlaceholder: intl.formatMessage({
        id: 'DS.RICH-TEXT.IMAGE-PLACEHOLDER',
        defaultMessage: 'Enter image URL...',
      }),
      imageConfirm: intl.formatMessage({
        id: 'DS.RICH-TEXT.IMAGE-CONFIRM',
        defaultMessage: 'Insert',
      }),
      imageUpload: intl.formatMessage({
        id: 'DS.RICH-TEXT.IMAGE-UPLOAD',
        defaultMessage: 'Upload file',
      }),
      markdown: intl.formatMessage({
        id: 'DS.RICH-TEXT.MARKDOWN',
        defaultMessage: 'Markdown',
      }),
      preview: intl.formatMessage({
        id: 'DS.RICH-TEXT.PREVIEW',
        defaultMessage: 'Preview',
      }),
      markdownSource: intl.formatMessage({
        id: 'DS.RICH-TEXT.MARKDOWN-SOURCE',
        defaultMessage: 'Markdown source',
      }),
      fullscreen: intl.formatMessage({
        id: 'DS.RICH-TEXT.FULLSCREEN',
        defaultMessage: 'Fullscreen',
      }),
      fullscreenTitle: intl.formatMessage({
        id: 'DS.RICH-TEXT.FULLSCREEN-TITLE',
        defaultMessage: 'Rich text',
      }),
      closeFullscreen: intl.formatMessage({
        id: 'DS.RICH-TEXT.CLOSE-FULLSCREEN',
        defaultMessage: 'Close fullscreen',
      }),
      ...texts,
    }),
    [intl, texts],
  );
};
