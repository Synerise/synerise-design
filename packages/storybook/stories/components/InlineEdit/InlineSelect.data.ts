import React from 'react';
import { fn } from 'storybook/test';

import Icon, { CheckS, CloseS } from '@synerise/ds-icon';
import type { ListItemProps } from '@synerise/ds-list-item';

export const DATA_SOURCE: ListItemProps[] = [
  {
    text: 'Option one',
    onClick: fn(),
  },
  {
    text: 'Option two',
    onClick: fn(),
  },
  {
    text: 'Option three',
    onClick: fn(),
  },
];

export const RICH_DATA_SOURCE: ListItemProps[] = [
  {
    text: 'Active',
    prefixel: React.createElement(Icon, {
      component: React.createElement(CheckS),
    }),
    onClick: fn(),
  },
  {
    text: 'Closed',
    prefixel: React.createElement(Icon, {
      component: React.createElement(CloseS),
    }),
    onClick: fn(),
  },
];
