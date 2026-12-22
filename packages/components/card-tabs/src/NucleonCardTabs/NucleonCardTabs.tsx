import React, {
  Children,
  cloneElement,
  type ForwardedRef,
  forwardRef,
  useEffect,
} from 'react';

import {
  designCompatWarning,
  LegacyDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';

import type { CardTabProps } from '../CardTab/CardTab.types';
import type { CardTabsProps } from '../CardTabs.types';
import LegacyCardTabs from '../LegacyCardTabs';
import {
  type CardTabChild,
  isCardTabChild,
  mixedActions,
} from './NucleonCardTabs.map';
import { CONTAINER_HOOK } from './NucleonCardTabs.styles';
import { NucleonCardTabsRow } from './NucleonCardTabsRow';

// What a caller passed in as nodes keeps the outer design inside the legacy fallback.
const withOuterDesignContent = <IdType extends string | number>(
  child: CardTabChild<IdType>,
) => {
  const props = child.props as Partial<
    Record<'prefixIcon' | 'colorDot' | 'suffixIcon', unknown>
  >;
  const outer: Record<string, unknown> = {};
  for (const name of ['prefixIcon', 'colorDot', 'suffixIcon'] as const) {
    if (props[name] !== undefined) {
      outer[name] = withOuterDesign(
        props[name] as Parameters<typeof withOuterDesign>[0],
      );
    }
  }
  return Object.keys(outer).length
    ? cloneElement(child, outer as Partial<CardTabProps<IdType>>)
    : child;
};

const NucleonCardTabsInner = <IdType extends string | number>(
  props: CardTabsProps<IdType>,
  ref: ForwardedRef<HTMLDivElement>,
) => {
  const {
    children = [],
    className,
    onChangeOrder,
    onAddTab,
    addTabLabel,
    maxTabsCount,
    ...htmlAttributes
  } = props;
  const childList = Children.toArray(children).filter(isCardTabChild<IdType>);
  const cards = childList.map((child) => child.props);
  const mixed = mixedActions(cards);
  const mixedKey = mixed.join(',');

  useEffect(() => {
    if (mixedKey) {
      designCompatWarning(
        'ds-card-tabs',
        mixedKey,
        'differs between cards; Nucleon’s ⋯ menu is the same on every card, so the row renders legacy.',
      );
    }
  }, [mixedKey]);

  if (mixed.length > 0) {
    return (
      <LegacyDesignScope>
        <LegacyCardTabs {...props}>
          {childList.map(withOuterDesignContent)}
        </LegacyCardTabs>
      </LegacyDesignScope>
    );
  }

  return (
    <NucleonCardTabsRow
      data-testid="card-tabs-container"
      {...htmlAttributes}
      ref={ref}
      className={['ds-card-tabs', CONTAINER_HOOK, className]
        .filter(Boolean)
        .join(' ')}
      cards={cards}
      onChangeOrder={onChangeOrder}
      onAddTab={onAddTab}
      addTabLabel={addTabLabel}
      maxTabsCount={maxTabsCount}
    />
  );
};

export const NucleonCardTabs = forwardRef(NucleonCardTabsInner) as <
  IdType extends string | number,
>(
  props: CardTabsProps<IdType> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReturnType<typeof NucleonCardTabsInner>;
