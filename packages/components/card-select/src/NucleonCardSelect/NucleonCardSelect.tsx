import '@synerise/nucleon/CardSelect/styles';

import React, {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import { useIntl } from 'react-intl';

import {
  designCompatWarning,
  LegacyDesignScope,
  toNucleonGlyph,
  tooltipTitle,
  withOuterDesign,
} from '@synerise/ds-core';
import Tag, { TagShape } from '@synerise/ds-tag';
import Tooltip from '@synerise/ds-tooltip';
import { CardSelect } from '@synerise/nucleon/CardSelect';

import type { CardSelectProps } from '../CardSelect.types';
import LegacyCardSelect from '../LegacyCardSelect';
import {
  droppedProps,
  hasNucleonIcon,
  toNucleonAlign,
  toNucleonSize,
} from './NucleonCardSelect.map';
import * as S from './NucleonCardSelect.styles';

const INFO_MESSAGE = {
  id: 'DS.CARD-SELECT.INFO',
  defaultMessage: 'More information',
};

/** Nucleon's parts take no class of their own: the legacy hooks go onto them by their slot. */
const SLOT_HOOKS: [string, string][] = [
  ['[data-slot="card-select-control"]', S.HOOKS.control],
  ['[data-slot="card-select-icon"]', S.HOOKS.icon],
  ['[data-slot="card-select-text"]', S.HOOKS.main],
  ['[data-slot="card-select-text"] > :first-child', S.HOOKS.title],
  ['[data-slot="card-select-text"] > :nth-child(2)', S.HOOKS.description],
];

const useSlotHooks = (root: RefObject<HTMLElement>) => {
  // Runs after every render: a title or a description can appear later.
  useLayoutEffect(() => {
    for (const [selector, hooks] of SLOT_HOOKS) {
      root.current?.querySelector(selector)?.classList.add(...hooks.split(' '));
    }
  });
};

// The legacy container carried `value` as a DOM attribute; the E2E suites read it.
const legacyValueAttribute = (value: boolean): Record<string, string> => ({
  value: String(value),
});

const definedEntries = <T extends Record<string, unknown>>(entries: T) =>
  Object.fromEntries(
    Object.entries(entries).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

const NucleonCard = ({
  title,
  description,
  customTickVisible,
  customTickVisibleComponent,
  tickVisible = true,
  stretchToFit,
  raised,
  value = false,
  size = 'medium',
  disabled,
  onChange,
  onClick,
  icon,
  iconSize,
  tickSize,
  elementsPosition = 'center',
  className,
  error,
  tagProps,
  tagTooltipProps,
  infoTooltipProps,
}: CardSelectProps) => {
  const intl = useIntl();
  const containerRef = useRef<HTMLDivElement>(null);
  useSlotHooks(containerRef);

  const dropped = droppedProps({ iconSize, tickSize, raised });
  const info = tooltipTitle(infoTooltipProps);
  useEffect(() => {
    for (const prop of dropped) {
      designCompatWarning(
        'ds-card-select',
        prop,
        'Nucleon sizes and draws the card by its size; the prop is ignored.',
      );
    }
    if (info.dropped.length > 0) {
      designCompatWarning(
        'ds-card-select',
        'infoTooltipProps',
        `only the title is shown; ${info.dropped.join(', ')} ignored.`,
      );
    }
  });

  const tagNode: ReactNode = tagProps && (
    <Tag {...tagProps} shape={TagShape.SMALL_SQUARE} asPill />
  );
  const tag =
    tagNode && tagTooltipProps ? (
      <Tooltip {...tagTooltipProps}>
        <span>{tagNode}</span>
      </Tooltip>
    ) : (
      tagNode
    );

  return (
    <S.Wrapper className={S.HOOKS.wrapper} $stretch={stretchToFit}>
      <S.Container
        ref={containerRef}
        className={[S.HOOKS.container, className].filter(Boolean).join(' ')}
        $stretch={stretchToFit}
        {...legacyValueAttribute(value)}
      >
        <CardSelect
          size={toNucleonSize(size)}
          align={toNucleonAlign(elementsPosition)}
          hasIndicator={tickVisible}
          isChecked={value}
          onCheckedChange={() => (onClick ? onClick() : onChange?.(!value))}
          isDisabled={Boolean(disabled)}
          isInvalid={Boolean(error)}
          labels={{ info: intl.formatMessage(INFO_MESSAGE) }}
          {...definedEntries({
            title,
            description: size === 'small' ? undefined : description,
            icon: toNucleonGlyph(icon),
            info: info.title,
            aside: customTickVisible ? customTickVisibleComponent : undefined,
            tag: tag || undefined,
          })}
        />
      </S.Container>
    </S.Wrapper>
  );
};

/**
 * ds-card-select under `design="nucleon"`: Nucleon's CardSelect inside the two legacy divs, or the
 * legacy card in a LegacyDesignScope when the icon is not a glyph Nucleon can draw.
 */
const NucleonCardSelect = (props: CardSelectProps) => {
  if (hasNucleonIcon(props.icon)) {
    return <NucleonCard {...props} />;
  }
  return (
    <LegacyDesignScope>
      <LegacyCardSelect
        {...props}
        title={withOuterDesign(props.title)}
        description={withOuterDesign(props.description)}
        customTickVisibleComponent={withOuterDesign(
          props.customTickVisibleComponent,
        )}
      />
    </LegacyDesignScope>
  );
};

export default NucleonCardSelect;
