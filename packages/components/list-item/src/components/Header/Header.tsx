import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonHeader } from '../../NucleonListItem/NucleonHeader';
import type { HeaderProps } from './Header.types';
import { Header as LegacyHeader } from './LegacyHeader';

export const Header = forwardRef<HTMLDivElement, HeaderProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonHeader {...props} ref={ref} />
  ) : (
    <LegacyHeader {...props} ref={ref} />
  ),
);
