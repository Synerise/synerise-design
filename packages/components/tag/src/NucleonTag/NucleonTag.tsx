import '@synerise/nucleon/Tag/styles';
import '@synerise/nucleon/Tooltip/styles';

import React, {
  forwardRef,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import { useIntl } from 'react-intl';

import {
  designCompatWarning,
  isLegacyIcon,
  toNucleonIcon,
  tooltipTitle,
  useTheme,
} from '@synerise/ds-core';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@synerise/nucleon/Tooltip';

import { type TagProps, TagShape } from '../Tag.types';
import { mapTagLook, type Note } from './NucleonTag.map';
import * as S from './NucleonTag.styles';

const OWNER = 'ds-tag';
/** The E2E suites click the ✕ by the legacy remove button's test id. */
const REMOVE_TEST_ID = 'remove-btn';

const hasContent = (node: ReactNode) =>
  node !== undefined && node !== null && node !== false && node !== '';

/** A legacy icon becomes a Nucleon icon; text, images and other nodes show as they are. */
const toAddon = (node: ReactNode) =>
  isLegacyIcon(node) ? toNucleonIcon(node, OWNER) : node;

const NucleonTag = forwardRef<HTMLDivElement, TagProps>(
  (
    {
      id,
      name,
      className,
      disabled,
      removable,
      image,
      shape = TagShape.DEFAULT_SQUARE,
      color,
      textColor,
      onRemove,
      onClick,
      prefixel: prefixelProp,
      suffixel,
      texts,
      asPill: _asPill,
      dashed: _dashed,
      tooltipProps,
      ...rest
    },
    ref,
  ) => {
    const { tokens } = useTheme();
    const { formatMessage } = useIntl();
    const look = mapTagLook({ shape, color, textColor, removable }, tokens);
    const tooltip = tooltipTitle(tooltipProps);

    const deleteText = texts?.deleteTooltip;
    const removeLabel =
      typeof deleteText === 'string'
        ? deleteText
        : formatMessage({
            id: 'DS.TAG.DELETE-TOOLTIP',
            defaultMessage: 'Delete',
          });

    const notes: Note[] = [
      ...look.notes,
      ...tooltip.dropped.map((prop) => ({
        prop: `tooltipProps.${prop}`,
        change: 'dropped' as const,
        message: 'A Nucleon tooltip takes only its title.',
      })),
    ];
    if (
      look.canRemove &&
      hasContent(deleteText) &&
      typeof deleteText !== 'string'
    ) {
      notes.push({
        prop: 'texts.deleteTooltip',
        change: 'changed',
        message: 'Only a string can name the ✕; the default text is used.',
      });
    }
    const warnedKey = notes.map((note) => note.prop).join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of props
    useEffect(() => {
      for (const note of notes) {
        designCompatWarning(OWNER, note.prop, note.message);
      }
    }, [warnedKey]);

    const rootRef = useRef<HTMLElement | null>(null);
    const setRoot = useCallback(
      (node: HTMLElement | null) => {
        rootRef.current = node;
        // The public ref stays typed as the legacy div; Nucleon's root is a span.
        const root = node as HTMLDivElement | null;
        if (typeof ref === 'function') {
          ref(root);
        } else if (ref) {
          ref.current = root;
        }
      },
      [ref],
    );
    // Nucleon renders the ✕ itself, with no way to pass it attributes.
    useLayoutEffect(() => {
      rootRef.current
        ?.querySelector('[data-slot="tag-remove"]')
        ?.setAttribute('data-testid', REMOVE_TEST_ID);
    });

    const prefixel =
      prefixelProp ?? (image ? <img src={image} alt="" /> : undefined);
    const hasPrefixel = hasContent(prefixel);
    const hasSuffixel = hasContent(suffixel);
    const hasAddons = hasPrefixel || hasSuffixel;

    const handleRemove = () => {
      // As in the legacy tag: no id, no call.
      if (onRemove && id) {
        onRemove(id);
      }
    };
    const shapeProps = look.isSquare
      ? { isSquare: true as const }
      : look.canRemove
        ? { onRemove: handleRemove, removeLabel }
        : {};

    const tag = (
      <S.Tag
        // Before rest, as in the legacy tag: a caller's data-testid wins.
        data-testid={id !== undefined ? `tag-${id}` : 'tag'}
        {...rest}
        {...shapeProps}
        ref={setRoot}
        className={className ? `ds-tag ${className}` : 'ds-tag'}
        onClick={onClick}
        size={look.size}
        tone={look.tone}
        variant={look.variant}
        isDisabled={disabled}
        $hasAddons={hasAddons}
      >
        {hasAddons ? (
          <>
            {hasPrefixel && <S.Addon>{toAddon(prefixel)}</S.Addon>}
            <S.Name>{name}</S.Name>
            {hasSuffixel && <S.Addon>{toAddon(suffixel)}</S.Addon>}
          </>
        ) : (
          name
        )}
      </S.Tag>
    );

    if (tooltip.title === undefined) {
      return tag;
    }
    return (
      <Tooltip>
        <TooltipTrigger render={tag} />
        <TooltipContent>{tooltip.title}</TooltipContent>
      </Tooltip>
    );
  },
);

NucleonTag.displayName = 'NucleonTag';

export default NucleonTag;
