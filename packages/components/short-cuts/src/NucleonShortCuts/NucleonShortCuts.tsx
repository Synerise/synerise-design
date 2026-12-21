import '@synerise/nucleon/Kbd/styles';

import React, { forwardRef } from 'react';
import styled from 'styled-components';

import { toNucleonIcon } from '@synerise/ds-core';
import { Kbd } from '@synerise/nucleon/Kbd';

import type { ShortCutsProps } from '../ShortCuts.types';
import { mapKbdTone } from './NucleonShortCuts.map';

// 16 px is Nucleon's small-icon step; a 24 px icon would overflow the 20 px cap.
const Cap = styled(Kbd)`
  --nc-icon-size: 16px;
`;

const NucleonShortCuts = forwardRef<HTMLElement, ShortCutsProps>(
  (
    {
      size: _size,
      color,
      autoWidth: _autoWidth,
      icon,
      children,
      className,
      ...rest
    },
    ref,
  ) => (
    <Cap
      {...rest}
      ref={ref}
      tone={mapKbdTone(color)}
      className={className ? `ds-short-cuts ${className}` : 'ds-short-cuts'}
    >
      {icon ? toNucleonIcon(icon, 'ds-short-cuts') : children}
    </Cap>
  ),
);

NucleonShortCuts.displayName = 'NucleonShortCuts';

export default NucleonShortCuts;
