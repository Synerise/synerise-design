import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { ItemWrapper, ListDivider, TextItem } from './Elements';
import LegacyList from './LegacyList';
import type { ListPropsType } from './List.types';
import NucleonList from './NucleonList/NucleonList';

export { isNestedArray } from './LegacyList';

const ListSwitch = <T,>(props: ListPropsType<T>) =>
  useDesign() === 'nucleon' ? (
    <NucleonList<T> {...props} />
  ) : (
    <LegacyList<T> {...props} />
  );

/**
 * DS-native list: `renderItem` over a flat or nested `dataSource`, with `List.Item`,
 * `List.ItemWrapper` and `List.Divider` attached. Under `DSProvider design="nucleon"` the list and
 * its parts render Nucleon (GroupLabel, Item, Surface).
 */
const List = Object.assign(ListSwitch, {
  Item: TextItem,
  ItemWrapper,
  Divider: ListDivider,
});

export default List;
