import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Icon, { ExternalLinkM } from '@synerise/ds-icon';
import ListItem from '@synerise/ds-list-item';
import Panel, { type PanelProps } from '@synerise/ds-panel';

import { NUCLEON_MODE } from '../../utils/chromatic';

const ROW = (
  <ListItem suffixel={<Icon component={<ExternalLinkM />} />}>
    Process name
  </ListItem>
);

const VARIANTS: [string, Partial<PanelProps>][] = [
  ['default', {}],
  ['label + tooltip', { label: 'Label', tooltip: 'Tooltip description' }],
  ['p={16}', { p: 16 }],
  ['p="24px"', { p: '24px' }],
  ['p="12px 16px" (nearest step)', { p: '12px 16px' }],
  ['greyBackground (legacy shadow)', { greyBackground: true }],
];

const meta: Meta = {
  title: 'Components/Panel/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every Panel variant, in both designs. */
export const PanelMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 300px)',
        gap: 24,
      }}
    >
      {VARIANTS.map(([name, props]) => (
        <div key={name}>
          <div style={{ marginBottom: 8 }}>{name}</div>
          <Panel {...props}>{ROW}</Panel>
        </div>
      ))}
    </div>
  ),
};
