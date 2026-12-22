import React, { type ComponentType } from 'react';

import { useDesign } from '@synerise/ds-core';
import SearchBar from '@synerise/ds-search-bar';

import { BackAction } from './components/BackAction/BackAction';
import { BottomAction } from './components/BottomAction/BottomAction';
import { MenuWrapper } from './components/DropdownMenuList/DropdownMenuList.styles';
import { TextTrigger } from './components/TextTrigger/TextTrigger';
import { Wrapper } from './Dropdown.styles';
import type { DropdownProps } from './Dropdown.types';
import LegacyDropdown from './LegacyDropdown';
import NucleonDropdown from './NucleonDropdown/NucleonDropdown';

type SubComponents = {
  Wrapper: typeof Wrapper;
  MenuWrapper: typeof MenuWrapper;
  SearchInput: typeof SearchBar;
  BottomAction: typeof BottomAction;
  BackAction: typeof BackAction;
  TextTrigger: typeof TextTrigger;
};

export const Dropdown: ComponentType<DropdownProps> & SubComponents = (
  props: DropdownProps,
) =>
  useDesign() === 'nucleon' ? (
    <NucleonDropdown {...props} />
  ) : (
    <LegacyDropdown {...props} />
  );

Dropdown.Wrapper = Wrapper;
Dropdown.MenuWrapper = MenuWrapper;
Dropdown.SearchInput = SearchBar;
Dropdown.BottomAction = BottomAction;
Dropdown.BackAction = BackAction;
Dropdown.TextTrigger = TextTrigger;

export default Dropdown;
