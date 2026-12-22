import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import styled from 'styled-components';

import InputNumber, { type InputNumberProps } from '@synerise/ds-input-number';

import { NUCLEON_MODE } from '../../utils/chromatic';

/** Each cell is one InputNumber under its variant name. */
const VARIANTS: Record<string, InputNumberProps> = {
  Default: { placeholder: 'Enter a number' },
  WithDefaultValue: { defaultValue: 40 },
  WithLabelAndDescription: {
    label: 'Label',
    description: 'Description',
    defaultValue: 12,
  },
  WithTooltip: {
    label: 'Label',
    description: 'Description',
    tooltip: 'Tooltip text',
  },
  WithErrorMessage: {
    label: 'Label',
    description: 'Description',
    error: true,
    errorText: 'An error occurred',
    defaultValue: 250,
  },
  PrefixSuffix: {
    label: 'Price',
    prefixel: '$',
    suffixel: 'USD',
    defaultValue: 1234.5,
    step: 0.01,
  },
  AtMax: { label: 'Items', defaultValue: 10, min: 1, max: 10 },
  Small: { size: 'small', defaultValue: 3 },
  Large: { size: 'large', defaultValue: 3 },
  Disabled: { label: 'Disabled', disabled: true, defaultValue: 5 },
  ReadOnly: { label: 'Read only', readOnly: true, defaultValue: 5 },
  Raw: { raw: true, defaultValue: 7, label: 'Not shown' },
  WithAutoSize: {
    autoResize: { minWidth: '50px', maxWidth: '170px' },
    defaultValue: 99,
  },
  Integer: {
    label: 'Integer',
    valueFormatOptions: { maximumFractionDigits: 0 },
    defaultValue: 1500000,
  },
};

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 260px);
  gap: 32px 24px;
  padding: 16px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  color: var(--ds-color-text-base-muted);
`;

const InputNumberMatrix = () => (
  <Grid>
    {Object.entries(VARIANTS).map(([name, props]) => (
      <Cell key={name}>
        {name}
        <InputNumber {...props} />
      </Cell>
    ))}
  </Grid>
);

export default {
  title: 'Components/InputElements/InputNumber/Matrix',
  tags: ['nucleon-adapted'],
  component: InputNumber,
  parameters: { ...NUCLEON_MODE },
} satisfies Meta<typeof InputNumber>;

export const Matrix: StoryObj<typeof InputNumber> = {
  render: () => <InputNumberMatrix />,
};
