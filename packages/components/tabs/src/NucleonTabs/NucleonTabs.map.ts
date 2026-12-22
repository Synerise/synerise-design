import { createElement, Fragment, type ReactNode } from 'react';

import { designCompatWarning, toNucleonGlyph } from '@synerise/ds-core';
import type {
  TabItem as NucleonTabItem,
  TabsAction,
} from '@synerise/nucleon/Tabs';

import type { Configuration, TabItem } from '../Tabs.types';

const OWNER = 'ds-tabs';

/** A tab's value is its index: legacy tabs are known by their place in the array. */
export const toValue = (index: number) => String(index);

/** The active index as Nucleon's value; null (no tab) when unset or out of range. */
export const toActiveValue = (activeTab: number | undefined, count: number) =>
  typeof activeTab === 'number' && activeTab >= 0 && activeTab < count
    ? toValue(activeTab)
    : null;

const toSuffix = (
  suffixel: ReactNode,
): Pick<NucleonTabItem, 'count' | 'trailing'> => {
  if (typeof suffixel === 'number') {
    return { count: suffixel };
  }
  return suffixel === undefined || suffixel === null || suffixel === false
    ? {}
    : { trailing: suffixel };
};

/**
 * A legacy icon becomes Nucleon's glyph. Anything else is not a glyph: it stays visible in front
 * of the label, as the label's own content.
 */
const toIconAndLabel = (
  icon: ReactNode,
  label: ReactNode,
): Pick<NucleonTabItem, 'icon' | 'label'> => {
  if (icon === undefined || icon === null || icon === false) {
    return { label };
  }
  const glyph = toNucleonGlyph(icon);
  if (glyph) {
    return { icon: glyph, label };
  }
  designCompatWarning(
    OWNER,
    'icon',
    'Only a ds-icon glyph becomes the tab icon; other nodes render before the label.',
  );
  return { label: createElement(Fragment, null, icon, label) };
};

export const toNucleonItem = (
  { label, icon, disabled, tooltip, tooltipProps, suffixel }: TabItem,
  index: number,
): NucleonTabItem => {
  if (tooltipProps) {
    designCompatWarning(
      OWNER,
      'tooltipProps',
      'A Nucleon tab shows its tooltip text only; tooltipProps are ignored.',
    );
  }
  return {
    value: toValue(index),
    ...toIconAndLabel(icon, label),
    ...toSuffix(suffixel),
    ...(tooltip ? { tooltip } : {}),
    ...(disabled ? { isDisabled: true } : {}),
  };
};

export const toNucleonAction = (
  configuration?: Configuration,
): TabsAction | undefined =>
  configuration && {
    label: configuration.label,
    onSelect: configuration.action,
    ...(configuration.disabled ? { isDisabled: true } : {}),
  };

export const warnUnderscore = (underscore?: boolean) => {
  if (underscore === false) {
    designCompatWarning(
      OWNER,
      'underscore',
      'Nucleon tabs always draw their active indicator.',
    );
  }
};

/** Every legacy prop and where it lands under `design="nucleon"`. */
export const MAPPING = {
  tabs: 'items; each value is the tab index as a string',
  activeTab: 'value (null when unset or out of range)',
  handleTabClick:
    'onValueChange → handleTabClick(Number(value)), the More menu included',
  configuration: 'action ({ label, onSelect: action, isDisabled: disabled })',
  block: 'isFull',
  underscore:
    'false is dropped with a warning: Nucleon always draws its indicator',
  topPadding: 'padding-top on the root, only when passed',
  visible: 'ignored, as before',
  'TabItem.label': 'label',
  'TabItem.icon':
    'a ds-icon glyph → icon; other nodes render before the label, with a warning',
  'TabItem.disabled': 'isDisabled',
  'TabItem.tooltip': 'tooltip',
  'TabItem.tooltipProps': 'dropped with a warning',
  'TabItem.suffixel': 'a number → count (badge), anything else → trailing',
} as const;
