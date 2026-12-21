import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Button from '@synerise/ds-button';
import Icon, { CloseM, WarningFillM } from '@synerise/ds-icon';
import Popconfirm, { type PopconfirmProps } from '@synerise/ds-popconfirm';

import { NUCLEON_MODE } from '../../utils/chromatic';

const IMAGE =
  'https://cdn.pixabay.com/photo/2013/11/28/10/36/road-220058_960_720.jpg';

const VARIANTS: [string, Partial<PopconfirmProps>][] = [
  ['title + buttons', {}],
  [
    'icon + description',
    {
      icon: <Icon component={<WarningFillM />} />,
      description: 'The item and its history are removed for good.',
    },
  ],
  ['okType danger', { okType: 'danger', okText: 'Delete' }],
  [
    'closeIcon + hideButtons',
    {
      closeIcon: <Icon component={<CloseM />} />,
      hideButtons: true,
      description: 'An information card with no buttons.',
    },
  ],
  [
    'withLink',
    {
      description: 'Read how deleting works first.',
      withLink: <a href="#docs">Learn more</a>,
    },
  ],
  ['images', { description: 'With a slideshow.', images: [IMAGE] }],
];

const cellStyle = {
  position: 'relative',
  width: 360,
  height: 380,
  padding: 8,
  verticalAlign: 'top',
} as const;

const meta: Meta = {
  title: 'Components/Popconfirm/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/**
 * Every content variant of an open Popconfirm, in both designs. Each layer mounts in its own cell
 * (getPopupContainer) and opens below its trigger; three columns keep the two rows inside the
 * snapshot viewport, so no layer flips over its neighbour.
 */
export const PopconfirmMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 360px)',
        gap: 16,
      }}
    >
      {VARIANTS.map(([name, props]) => (
        <div key={name} style={cellStyle} data-matrix-cell>
          <div style={{ marginBottom: 8 }}>{name}</div>
          <Popconfirm
            title="Delete this item?"
            okText="Yes"
            cancelText="No"
            placement="bottomLeft"
            open
            staticVisible
            getPopupContainer={(trigger) =>
              (trigger.closest('[data-matrix-cell]') as HTMLElement | null) ??
              document.body
            }
            {...props}
          >
            <Button>Delete</Button>
          </Popconfirm>
        </div>
      ))}
    </div>
  ),
};
