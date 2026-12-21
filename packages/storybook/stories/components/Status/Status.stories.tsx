import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Status from '@synerise/ds-status';
import { customColors } from '@synerise/ds-tokens/names';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  REACT_NODE_AS_STRING,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

const TYPES = [
  'default',
  'primary',
  'success',
  'warning',
  'danger',
  'info',
  'disabled',
] as const;

const ROW = { display: 'flex', gap: '8px', flexWrap: 'wrap' } as const;

const COLOR_OPTIONS = {
  blue: customColors.blue['600'],
  grey: customColors.grey['600'],
  red: customColors.red['600'],
  green: customColors.green['600'],
  yellow: customColors.yellow['600'],
  pink: customColors.pink['600'],
  mars: customColors.mars['600'],
  orange: customColors.orange['600'],
  fern: customColors.fern['600'],
  cyan: customColors.cyan['600'],
  purple: customColors.purple['600'],
  violet: customColors.violet['600'],
};

export default {
  title: 'Components/Status',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  component: Status,
  decorators: [centeredPaddedWrapper],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    label: REACT_NODE_AS_STRING,
    type: {
      ...controlFromOptionsArray('select', [...TYPES, 'custom']),
    },
    color: {
      ...controlFromOptionsArray('select', Object.keys(COLOR_OPTIONS)),
      mapping: COLOR_OPTIONS,
    },
    dashed: BOOLEAN_CONTROL,
  },
} as Meta<typeof Status>;

type Story = StoryObj<typeof Status>;

export const Default: Story = {
  args: {
    label: 'Status',
    type: 'primary',
    dashed: false,
  },
};

/** Every semantic `type`, one status each. */
export const Types: Story = {
  parameters: { controls: { include: [] } },
  render: () => (
    <div style={ROW}>
      {TYPES.map((type) => (
        <Status key={type} type={type} label={type} />
      ))}
    </div>
  ),
};

/** `dashed` on every semantic `type`. */
export const Dashed: Story = {
  parameters: { controls: { include: [] } },
  render: () => (
    <div style={ROW}>
      {TYPES.map((type) => (
        <Status key={type} type={type} label={type} dashed />
      ))}
    </div>
  ),
};

/** `type="custom"` takes its colour from `color`. */
export const Custom: Story = {
  args: {
    label: 'Custom',
    type: 'custom',
    color: customColors.violet['600'],
  },
};
