import '@synerise/nucleon/Tabs/styles';

import React, { useMemo, useRef } from 'react';
import { useIntl } from 'react-intl';

import { Tabs } from '@synerise/nucleon/Tabs';

import { TabsContainer } from '../Tabs.styles';
import type { TabsProps } from '../Tabs.types';
import {
  toActiveValue,
  toNucleonAction,
  toNucleonItem,
  warnUnderscore,
} from './NucleonTabs.map';
import { useLegacyTabHooks } from './useLegacyTabHooks';

// A styled component stringifies to its static class selector, `.<componentId>`.
const ROOT_CLASS_NAME = `ds-tabs ${String(TabsContainer).slice(1)}`;

/**
 * Tabs under `design="nucleon"`: Nucleon's Tabs, which measures the strip and overflows into its
 * own More menu. Tabs are known by their index; MAPPING in NucleonTabs.map.ts lists every prop.
 */
const NucleonTabs = ({
  activeTab,
  tabs,
  handleTabClick,
  configuration,
  underscore = true,
  block,
  topPadding,
}: TabsProps) => {
  warnUnderscore(underscore);
  const { formatMessage } = useIntl();
  const rootRef = useRef<HTMLDivElement>(null);
  useLegacyTabHooks(rootRef, underscore);

  const items = useMemo(() => tabs.map(toNucleonItem), [tabs]);
  const labels = useMemo(
    () => ({
      more: formatMessage({ id: 'DS.TABS.MORE', defaultMessage: 'More tabs' }),
    }),
    [formatMessage],
  );

  if (tabs.length === 0 && !configuration) {
    return null;
  }
  return (
    <Tabs
      ref={rootRef}
      className={ROOT_CLASS_NAME}
      data-popup-container
      style={topPadding === undefined ? undefined : { paddingTop: topPadding }}
      items={items}
      value={toActiveValue(activeTab, tabs.length)}
      onValueChange={(value) => handleTabClick(Number(value))}
      isFull={Boolean(block)}
      action={toNucleonAction(configuration)}
      labels={labels}
    />
  );
};

export default NucleonTabs;
