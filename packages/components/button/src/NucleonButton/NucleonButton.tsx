import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Separator/styles';

import React, { forwardRef, useEffect } from 'react';

import {
  designCompatWarning,
  LegacyDesignScope,
  toNucleonIcon,
  tooltipTitle,
  withOuterDesign,
} from '@synerise/ds-core';
import { type TagProps, TagShape } from '@synerise/ds-tag';

import { getButtonClassHooks, useDelayedLoading } from '../BaseButton.utils';
import * as LegacyStyles from '../Button.styles';
import { ButtonMode, type ButtonProps } from '../Button.types';
import {
  toNucleonContent,
  withSplit,
  wrapLabelRuns,
} from './NucleonButton.content';
import { mapButtonLook } from './NucleonButton.map';
import * as S from './NucleonButton.styles';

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
    const content = withSplit(toNucleonContent(children), mode);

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
