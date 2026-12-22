import '@synerise/nucleon/GroupLabel/styles';

import React from 'react';

import Icon, { InfoFillS } from '@synerise/ds-icon';
import Tooltip from '@synerise/ds-tooltip';
import { GroupLabel } from '@synerise/nucleon/GroupLabel';

import type { SearchHeaderProps } from '../Elements/SearchHeader/SearchHeader.types';

/** A dropdown section's header: a menu-inset GroupLabel, the info tooltip as its trailing icon. */
export const NucleonSearchHeader = ({
  headerText,
  tooltip,
}: SearchHeaderProps) => (
  <GroupLabel
    inset="menu"
    hasRule={false}
    className="ds-search-header"
    {...(tooltip && {
      trailing: (
        <Tooltip type="default" trigger="hover" title={tooltip}>
          <Icon component={<InfoFillS />} />
        </Tooltip>
      ),
    })}
  >
    {headerText}
  </GroupLabel>
);

export default NucleonSearchHeader;
