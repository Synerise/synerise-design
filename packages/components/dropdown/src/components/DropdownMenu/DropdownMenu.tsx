import React from 'react';

import { useDesign } from '@synerise/ds-core';
import type { ListItemProps } from '@synerise/ds-list-item';

import NucleonDropdownMenu from '../../NucleonDropdown/NucleonDropdownMenu';
import type { DropdownMenuProps } from './DropdownMenu.types';
import { DropdownMenu as LegacyDropdownMenu } from './LegacyDropdownMenu';

export const DropdownMenu = <ItemType extends ListItemProps>(
  props: DropdownMenuProps<ItemType>,
) =>
  useDesign() === 'nucleon' ? (
    <NucleonDropdownMenu {...props} />
  ) : (
    <LegacyDropdownMenu {...props} />
  );
