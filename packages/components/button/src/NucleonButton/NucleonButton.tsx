import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Separator/styles';

import React, {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  type ReactNode,
  useEffect,
} from 'react';

import {
  designCompatWarning,
  isLegacyIcon,
  LegacyDesignScope,
  toNucleonIcon,
  tooltipTitle,
  withOuterDesign,
} from '@synerise/ds-core';
import { type TagProps, TagShape } from '@synerise/ds-tag';
import { Icon } from '@synerise/nucleon/Icon';
import { Separator } from '@synerise/nucleon/Separator';

import { getButtonClassHooks, useDelayedLoading } from '../BaseButton.utils';
import * as LegacyStyles from '../Button.styles';
import { ButtonMode, type ButtonProps } from '../Button.types';
import { mapButtonLook } from './NucleonButton.map';
import * as S from './NucleonButton.styles';

const flattenFragments = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenFragments(child.props.children)
      : [child],
  );

/** The tag stays legacy; the nodes the caller put in it keep the outer design. */
const withOuterDesignContent = (tagProps: TagProps): TagProps => {
  const { prefixel, suffixel, tooltipProps } = tagProps;
  return {
    ...tagProps,
    ...(prefixel !== undefined && { prefixel: withOuterDesign(prefixel) }),
    ...(suffixel !== undefined && { suffixel: withOuterDesign(suffixel) }),
    ...(tooltipProps && {
      tooltipProps: {
        ...tooltipProps,
        title: withOuterDesign(tooltipProps.title),
      },
    }),
  } as TagProps;
};

const isBlank = (node: ReactNode): boolean =>
  typeof node === 'string' && node.trim() === '';

// toNucleonIcon gives a Nucleon Icon, or a box that already carries data-slot="icon".
const isSlotted = (node: ReactNode): boolean =>
  isValidElement<{ 'data-slot'?: string }>(node) &&
  (node.type === Icon ||
    node.type === Separator ||
    node.props['data-slot'] === 'icon');

/**
 * Wraps each run of text and other non-icon nodes in a `button-label` span, as Nucleon's own Button
 * does. A bare text node is no element, so without it an icon next to text would match both
 * `:first-child` and `:last-child` and get the icon-side padding on both sides.
 */
const wrapLabelRuns = (nodes: ReactNode[]): ReactNode[] => {
  const wrapped: ReactNode[] = [];
  let run: ReactNode[] = [];
  const closeRun = () => {
    if (run.length > 0) {
      wrapped.push(
        <span key={`label-${wrapped.length}`} data-slot="button-label">
          {run}
        </span>,
      );
      run = [];
    }
  };
  for (const node of nodes) {
    if (node === null || node === undefined || typeof node === 'boolean') {
      continue;
    }
    if (isSlotted(node)) {
      closeRun();
      wrapped.push(node);
    } else {
      run.push(node);
    }
  }
  closeRun();
  return wrapped;
};

const NucleonButton = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      type = 'secondary',
      mode,
      size,
      groupVariant,
      loading = false,
      block,
      disabled,
      readOnly,
      color,
      iconColor,
      error,
      icon,
      tagProps,
      tooltipProps,
      fluidMinWidth,
      htmlType = 'button',
      href,
      target,
      download,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const isLoading = useDelayedLoading(loading);
    const look = mapButtonLook({
      type,
      mode,
      size,
      color,
      iconColor,
      error,
      tooltipProps,
    });
    const droppedNotes = look.notes.filter((note) => note.change === 'dropped');
    const droppedKey = droppedNotes.map((note) => note.prop).join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
    useEffect(() => {
      for (const note of droppedNotes) {
        designCompatWarning('ds-button', note.prop, note.message);
      }
    }, [droppedKey]);

    const iconNode = toNucleonIcon(icon, 'ds-button');
    const content = flattenFragments(children)
      .filter((node) => !isBlank(node))
      .map((node) =>
        isLegacyIcon(node) ? toNucleonIcon(node, 'ds-button') : node,
      );
    if (mode === 'split' && content.length > 1) {
      content.splice(
        content.length - 1,
        0,
        <Separator key="split" orientation="vertical" />,
      );
    }

    const rootClassName = [
      ...getButtonClassHooks({ type, size, block, isLoading }),
      'ds-button',
      mode,
      className,
      readOnly && 'read-only',
    ]
      .filter(Boolean)
      .join(' ');

    const hasTag = Boolean(tagProps) && mode !== ButtonMode.SINGLE_ICON;
    const hasTrail = hasTag || isLoading;
    const label = (
      <S.Label className="ds-button-label" data-testid="ds-button-label">
        {wrapLabelRuns([
          mode !== ButtonMode.LABEL_ICON && iconNode,
          ...content,
          mode === ButtonMode.LABEL_ICON && iconNode,
        ])}
        {hasTrail && (
          <S.Label data-slot="button-trail">
            {hasTag && (
              <LegacyDesignScope>
                <LegacyStyles.Tag
                  {...withOuterDesignContent(tagProps as TagProps)}
                  shape={TagShape.MEDIUM_ROUND}
                  asPill
                />
              </LegacyDesignScope>
            )}
            {/* The legacy spinner's test id, which the E2E suites wait on. */}
            {isLoading && <S.Label data-testid="button-spinner" />}
          </S.Label>
        )}
      </S.Label>
    );

    const shared = {
      ...rest,
      ref,
      className: rootClassName,
      variant: look.variant,
      size: look.size,
      isDisabled: disabled,
      isLoading,
      tooltip: tooltipTitle(tooltipProps).title,
      $fluidMinWidth: fluidMinWidth,
      'data-group-variant': groupVariant,
    };

    if (href) {
      return (
        <S.Button
          {...shared}
          isCustomElement
          render={
            <a
              href={disabled ? undefined : href}
              target={target}
              download={download}
            />
          }
        >
          {label}
        </S.Button>
      );
    }
    return (
      <S.Button {...shared} type={htmlType}>
        {label}
      </S.Button>
    );
  },
);

NucleonButton.displayName = 'NucleonButton';

export default NucleonButton;
