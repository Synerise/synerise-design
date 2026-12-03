import { EditorContent, useEditor } from '@tiptap/react';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { FormFieldLabel } from '@synerise/ds-form-field';
import Icon, { EditS } from '@synerise/ds-icon';
import Modal from '@synerise/ds-modal';
import { useCombinedRefs, useOnClickOutside } from '@synerise/ds-utils';

import {
  documentToMarkdown,
  documentToTiptapJson,
  type RichTextDocument,
  tiptapJsonToDocument,
} from './blockModel';
import { BottomBar, Toolbar } from './components';
import * as S from './RichText.styles';
import {
  ALL_TOOLBAR_FEATURES,
  DEFAULT_HEADING_LEVELS,
  DEFAULT_TEXTS,
  type RichTextProps,
} from './RichText.types';
import { getExtensions, handleMarkdownPaste, markdownToHtml } from './utils';

// Clicks inside portaled popovers (toolbar menus, link/image forms) must not
// deactivate subtle mode — PopoverContent marks its floating element with this attribute.
const SUBTLE_IGNORE_SELECTORS = ['[data-popover-content]'];

const MARKDOWN_EDITOR_PROPS = { handlePaste: handleMarkdownPaste };
const DEFAULT_EDITOR_PROPS = {};

const FULLSCREEN_BODY_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
};

const isDocument = (val: unknown): val is RichTextDocument =>
  typeof val === 'object' &&
  val !== null &&
  (val as RichTextDocument).type === 'doc';

const toEditorContent = (
  val: string | RichTextDocument | undefined,
  format: RichTextProps['format'],
): string | Record<string, unknown> => {
  if (val === undefined) {
    return '';
  }
  if (typeof val === 'string') {
    // Markdown becomes HTML for the editor's own parser, the same route paste takes.
    return format === 'markdown' ? markdownToHtml(val) : val;
  }
  return documentToTiptapJson(val);
};

const RichText = forwardRef<HTMLDivElement, RichTextProps>(
  (
    {
      format = 'html',
      value,
      defaultValue,
      onChange,
      onEditorReady,
      placeholder,
      readOnly = false,
      disabled = false,
      label,
      tooltip,
      tooltipConfig,
      description,
      errorText,
      height,
      maxHeight,
      toolbarFeatures = ALL_TOOLBAR_FEATURES,
      hideToolbar = false,
      subtle = false,
      animations = false,
      headingLevels = DEFAULT_HEADING_LEVELS,
      texts: textsProp,
      noBorder,
      style,
      className,
      autoFocus = false,
      onImageUpload,
      onEditWithAI,
      editWithAIOptions,
      allowMarkdownSource = false,
      allowFullscreen = false,
      onFullscreenChange,
      fullscreenLabel,
    },
    ref,
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [subtleActive, setSubtleActive] = useState(false);
    const [subtleBlurred, setSubtleBlurred] = useState(false);
    const [isMarkdownSourceOn, setIsMarkdownSourceOn] = useState(false);
    const [markdownSource, setMarkdownSource] = useState('');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [inlineHeight, setInlineHeight] = useState(0);
    // The editor box always renders into this node, which is moved between
    // the inline slot and the fullscreen modal: remounting EditorContent
    // elsewhere leaves tiptap's React node views (code snippets) empty.
    const [editorBoxHost] = useState(() => document.createElement('div'));
    const [fullscreenSlot, setFullscreenSlot] = useState<HTMLDivElement | null>(
      null,
    );
    const inlineSlotRef = useRef<HTMLDivElement>(null);
    const lastEmittedRef = useRef<string>('');
    const wrapperRef = useCombinedRefs<HTMLDivElement>(ref);
    const editorWrapperRef = useRef<HTMLDivElement>(null);
    const fullscreenButtonRef = useRef<HTMLButtonElement>(null);
    const markdownSourceRef = useRef<HTMLTextAreaElement>(null);
    const wasFullscreenRef = useRef(false);
    const wasShowingSourceRef = useRef(false);

    const hasError = !!errorText;
    const isSubtle = subtle && !readOnly && !disabled;
    // `errorText` forces edit mode, mirroring SubtleForm behavior.
    const isSubtlePreview = isSubtle && !subtleActive && !hasError;
    const isEditable = !readOnly && !disabled && !isSubtlePreview;
    const canEditMarkdownSource =
      allowMarkdownSource && format === 'markdown' && !readOnly && !disabled;
    const isShowingSource =
      canEditMarkdownSource && isMarkdownSourceOn && !isSubtlePreview;
    const canOpenFullscreen = allowFullscreen && !disabled;
    const hasBottomBar =
      (canEditMarkdownSource || canOpenFullscreen) && !isSubtlePreview;

    const texts = useMemo(
      () => ({ ...DEFAULT_TEXTS, ...textsProp }),
      [textsProp],
    );

    const extensions = useMemo(
      () =>
        getExtensions({
          features: toolbarFeatures,
          headingLevels,
          placeholder,
          copyText: texts.copySnippet,
          copiedText: texts.copiedSnippet,
          // Like SubtleForm fields, an empty subtle preview shows the placeholder.
          alwaysShowPlaceholder: isSubtle,
        }),
      [toolbarFeatures, headingLevels, placeholder, texts, isSubtle],
    );

    const handleUpdate = useCallback(
      ({
        editor: ed,
      }: {
        editor: {
          getHTML: () => string;
          getJSON: () => Record<string, unknown>;
        };
      }) => {
        if (!onChange) {
          return;
        }
        if (format === 'document') {
          lastEmittedRef.current = ed.getHTML();
          onChange(tiptapJsonToDocument(ed.getJSON() as never));
        } else if (format === 'markdown') {
          const md = documentToMarkdown(
            tiptapJsonToDocument(ed.getJSON() as never),
          );
          lastEmittedRef.current = md;
          onChange(md);
        } else {
          const html = ed.getHTML();
          lastEmittedRef.current = html;
          onChange(html);
        }
      },
      [format, onChange],
    );

    const editor = useEditor({
      extensions,
      content: toEditorContent(value ?? defaultValue, format),
      editable: isEditable,
      autofocus: autoFocus,
      editorProps:
        format === 'markdown' ? MARKDOWN_EDITOR_PROPS : DEFAULT_EDITOR_PROPS,
      onUpdate: handleUpdate,
      onFocus: () => setIsFocused(true),
      onBlur: () => setIsFocused(false),
    });

    useEffect(() => {
      if (editor && onEditorReady) {
        onEditorReady(editor);
      }
    }, [editor, onEditorReady]);

    useEffect(() => {
      if (editor) {
        editor.setEditable(isEditable);
      }
    }, [editor, isEditable]);

    // Focus after activation; must run after the setEditable effect above,
    // since focusing a non-editable editor is a no-op.
    useEffect(() => {
      if (isSubtle && subtleActive && editor && !editor.isDestroyed) {
        editor.commands.focus('end');
      }
    }, [isSubtle, subtleActive, editor]);

    const handleSubtleActivate = useCallback((event: React.MouseEvent) => {
      // A click on a link in preview follows the link (new tab via
      // target="_blank") instead of entering edit mode.
      if ((event.target as HTMLElement).closest('a')) {
        return;
      }
      setSubtleActive(true);
      setSubtleBlurred(false);
    }, []);

    const handleSubtleDeactivate = useCallback(() => {
      setSubtleActive(false);
      setSubtleBlurred(true);
    }, []);

    useOnClickOutside(
      wrapperRef,
      isSubtle && subtleActive && !isFullscreen ? handleSubtleDeactivate : null,
      undefined,
      SUBTLE_IGNORE_SELECTORS,
    );

    useEffect(() => {
      if (!editor || value === undefined) {
        return;
      }

      if (isDocument(value)) {
        const pmJson = documentToTiptapJson(value);
        const currentJson = JSON.stringify(editor.getJSON());
        const newJson = JSON.stringify(pmJson);
        if (currentJson !== newJson) {
          editor.commands.setContent(pmJson, false);
        }
      } else if (format === 'markdown') {
        // Skip the echo from our own onChange; otherwise parse markdown → document.
        if (lastEmittedRef.current !== value) {
          editor.commands.setContent(markdownToHtml(value), false);
          setMarkdownSource(value);
        }
      } else {
        const currentHTML = editor.getHTML();
        if (currentHTML !== value && lastEmittedRef.current !== value) {
          editor.commands.setContent(value, false);
        }
      }
    }, [editor, value, format]);

    // Leaving the source view by any route (toggle, subtle blur, readOnly)
    // hands the edited markdown back to the visual editor.
    useEffect(() => {
      if (wasShowingSourceRef.current && !isShowingSource && editor) {
        editor.commands.setContent(markdownToHtml(markdownSource), false);
      }
      wasShowingSourceRef.current = isShowingSource;
    }, [isShowingSource, editor, markdownSource]);

    const isSourceAutoHeight = isShowingSource && !height && !isFullscreen;
    useLayoutEffect(() => {
      const textarea = markdownSourceRef.current;
      if (!textarea) {
        return;
      }
      textarea.style.height = '';
      if (isSourceAutoHeight && markdownSource) {
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    }, [isSourceAutoHeight, markdownSource]);

    useLayoutEffect(() => {
      const slot = isFullscreen ? fullscreenSlot : inlineSlotRef.current;
      if (slot && editorBoxHost.parentNode !== slot) {
        slot.appendChild(editorBoxHost);
      }
    }, [isFullscreen, fullscreenSlot, editorBoxHost]);

    useEffect(() => {
      if (wasFullscreenRef.current && !isFullscreen) {
        // The Fullscreen button is hidden while fullscreen, so the modal's
        // focus restore has nothing to return to.
        fullscreenButtonRef.current?.focus();
      }
      wasFullscreenRef.current = isFullscreen;
    }, [isFullscreen]);

    const handleMarkdownSourceToggle = useCallback(() => {
      if (!isMarkdownSourceOn && editor) {
        setMarkdownSource(
          documentToMarkdown(tiptapJsonToDocument(editor.getJSON() as never)),
        );
      }
      setIsMarkdownSourceOn((prev) => !prev);
    }, [editor, isMarkdownSourceOn]);

    const handleMarkdownSourceChange = useCallback(
      (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        const md = event.target.value;
        setMarkdownSource(md);
        lastEmittedRef.current = md;
        onChange?.(md);
      },
      [onChange],
    );

    const handleFullscreenOpen = useCallback(() => {
      setInlineHeight(editorWrapperRef.current?.offsetHeight ?? 0);
      setIsFullscreen(true);
      onFullscreenChange?.(true);
    }, [onFullscreenChange]);

    const handleFullscreenClose = useCallback(() => {
      setIsFullscreen(false);
      onFullscreenChange?.(false);
    }, [onFullscreenChange]);

    // The editor box is a React child of RichText, not of the modal, so the
    // modal's own Escape handler never sees keys pressed inside it, and an
    // enclosing drawer or modal would see them instead.
    const handleFullscreenKeyDown = useCallback(
      (event: React.KeyboardEvent) => {
        if (
          event.key === 'Escape' &&
          editorBoxHost.contains(event.target as Node)
        ) {
          event.stopPropagation();
          handleFullscreenClose();
        }
      },
      [editorBoxHost, handleFullscreenClose],
    );

    const labelElement = useMemo(
      () =>
        label && (
          <FormFieldLabel
            label={label}
            tooltip={tooltip}
            tooltipConfig={
              tooltip || tooltipConfig
                ? {
                    ...tooltipConfig,
                    title: tooltip,
                  }
                : undefined
            }
          />
        ),
      [label, tooltip, tooltipConfig],
    );

    const editorBox = (
      <S.EditorWrapper
        ref={editorWrapperRef}
        $fullscreen={isFullscreen}
        $hasError={hasError}
        $noBorder={isFullscreen || noBorder}
        $isFocused={isFocused}
        $subtlePreview={isSubtlePreview}
        $subtleBlurred={subtleBlurred}
        $animations={animations}
        onClick={isSubtlePreview ? handleSubtleActivate : undefined}
        onKeyDown={isFullscreen ? handleFullscreenKeyDown : undefined}
        data-testid="rich-text-editor-wrapper"
      >
        {!hideToolbar && !readOnly && !isSubtlePreview && (
          <S.ToolbarArea>
            <Toolbar
              editor={editor}
              features={toolbarFeatures}
              headingLevels={headingLevels}
              texts={texts}
              disabled={disabled || isShowingSource}
              onImageUpload={onImageUpload}
              onEditWithAI={onEditWithAI}
              editWithAIOptions={editWithAIOptions}
            />
          </S.ToolbarArea>
        )}

        {isShowingSource && (
          <S.MarkdownSource
            ref={markdownSourceRef}
            aria-label={texts.markdownSource}
            value={markdownSource}
            onChange={handleMarkdownSourceChange}
            placeholder={placeholder}
            $height={height}
            $maxHeight={maxHeight}
            $fullscreen={isFullscreen}
            data-testid="rich-text-markdown-source"
          />
        )}

        <S.EditorArea
          $height={height}
          $maxHeight={maxHeight}
          $fullscreen={isFullscreen}
          $hidden={isShowingSource}
          $readOnly={readOnly}
          $subtlePreview={isSubtlePreview}
          data-testid="rich-text-editor"
        >
          <EditorContent editor={editor} />
        </S.EditorArea>

        {isSubtlePreview && (
          <S.SubtleSuffix data-testid="rich-text-subtle-edit-icon">
            <Icon component={<EditS />} />
          </S.SubtleSuffix>
        )}

        {hasBottomBar && (
          <BottomBar
            texts={texts}
            showMarkdownToggle={canEditMarkdownSource}
            isMarkdownSource={isShowingSource}
            onMarkdownSourceToggle={handleMarkdownSourceToggle}
            showFullscreenButton={canOpenFullscreen && !isFullscreen}
            onFullscreenOpen={handleFullscreenOpen}
            fullscreenButtonRef={fullscreenButtonRef}
          />
        )}
      </S.EditorWrapper>
    );

    return (
      <S.RichTextWrapper
        ref={wrapperRef}
        $disabled={disabled}
        style={style}
        className={className}
        data-testid="rich-text-wrapper"
      >
        {labelElement && (
          <S.ContentAbove data-testid="rich-text-label">
            {labelElement}
          </S.ContentAbove>
        )}

        <S.InlineSlot
          ref={inlineSlotRef}
          $placeholderHeight={isFullscreen ? inlineHeight : undefined}
        />
        {createPortal(editorBox, editorBoxHost)}

        {isFullscreen && (
          <Modal
            open
            size="fullScreen"
            title={fullscreenLabel ?? label ?? texts.fullscreenTitle}
            footer={null}
            onCancel={handleFullscreenClose}
            closeButtonAriaLabel={texts.closeFullscreen}
            bodyFullWidth
            bodyStyle={FULLSCREEN_BODY_STYLE}
          >
            <S.FullscreenSlot ref={setFullscreenSlot} />
          </Modal>
        )}

        {(errorText || description) && (
          <S.ContentBelow data-testid="rich-text-below">
            {errorText && (
              <S.ErrorText data-testid="rich-text-error">
                {errorText}
              </S.ErrorText>
            )}
            {description && (
              <S.Description data-testid="rich-text-description">
                {description}
              </S.Description>
            )}
          </S.ContentBelow>
        )}
      </S.RichTextWrapper>
    );
  },
);

RichText.displayName = 'RichText';

export default RichText;
