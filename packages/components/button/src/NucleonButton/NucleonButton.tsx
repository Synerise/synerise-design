import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Separator/styles';

import React, {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
} from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { TagShape } from '@synerise/ds-tag';
import { Icon, type IconGlyph } from '@synerise/nucleon/Icon';
import { Separator } from '@synerise/nucleon/Separator';

import { getButtonClassHooks, useDelayedLoading } from '../BaseButton.utils';
import * as LegacyStyles from '../Button.styles';
import { ButtonMode, type ButtonProps } from '../Button.types';
import { mapButtonLook } from './NucleonButton.map';
import * as S from './NucleonButton.styles';

type LegacyIconElement = ReactElement<{ component: ReactElement }>;

// The legacy Icon is `<Icon component={<AddM />} />`; Nucleon's is `<Icon glyph={AddM} />`.
const isLegacyIcon = (node: ReactNode): node is LegacyIconElement =>
  isValidElement<{ component?: unknown }>(node) &&
  isValidElement(node.props.component) &&
  typeof node.props.component.type !== 'string';

const toNucleonIcon = (node: ReactNode): ReactNode =>
  isLegacyIcon(node) ? (
    <Icon key={node.key} glyph={node.props.component.type as IconGlyph} />
  ) : (
    node
  );

const flattenFragments = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenFragments(child.props.children)
      : [child],
  );

const isBlank = (node: ReactNode): boolean =>
  typeof node === 'string' && node.trim() === '';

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

    const iconNode = toNucleonIcon(icon);
    const content = flattenFragments(children)
      .filter((node) => !isBlank(node))
      .map(toNucleonIcon);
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

    const label = (
      <S.Label className="ds-button-label" data-testid="ds-button-label">
        {mode !== ButtonMode.LABEL_ICON && iconNode}
        {content}
        {mode === ButtonMode.LABEL_ICON && iconNode}
        {tagProps && mode !== ButtonMode.SINGLE_ICON && (
          <LegacyStyles.Tag
            {...tagProps}
            shape={TagShape.MEDIUM_ROUND}
            asPill
          />
        )}
        {/* The legacy spinner's test id, which the E2E suites wait on. */}
        {isLoading && <S.Label data-testid="button-spinner" />}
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
      tooltip: tooltipProps?.title ?? undefined,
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
