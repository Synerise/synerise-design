import '@synerise/nucleon/GroupLabel/styles';

import classnames from 'classnames';
import React, { forwardRef } from 'react';

import Icon, { InfoFillS } from '@synerise/ds-icon';
import Tooltip from '@synerise/ds-tooltip';
import { GroupLabel } from '@synerise/nucleon/GroupLabel';

import type { HeaderProps } from '../components/Header/Header.types';
import { STATIC_CLASSES } from './NucleonListItem.map';

/** A header row under `design="nucleon"`: Nucleon's GroupLabel, as a menu's group label. */
export const NucleonHeader = forwardRef<HTMLDivElement, HeaderProps>(
  ({ text, children, tooltip, className, ...htmlAttributes }, ref) => (
    <GroupLabel
      inset="menu"
      ref={ref}
      className={classnames(STATIC_CLASSES.header, className)}
      trailing={
        tooltip ? (
          <Tooltip type="default" trigger="hover" title={tooltip}>
            <span>
              <Icon component={<InfoFillS />} />
            </span>
          </Tooltip>
        ) : undefined
      }
      {...htmlAttributes}
    >
      {text || children}
    </GroupLabel>
  ),
);
