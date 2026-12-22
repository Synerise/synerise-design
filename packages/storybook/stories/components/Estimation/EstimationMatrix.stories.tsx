import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import styled from 'styled-components';

import Button from '@synerise/ds-button';
import Estimation, { type EstimationProps } from '@synerise/ds-estimation';
import Icon, { RefreshM, ShowM } from '@synerise/ds-icon';
import { customColors } from '@synerise/ds-tokens/names';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { Bold } from './Estimation.styles';

const refresh = (
  <Button type="ghost-primary" mode="icon-label">
    <Icon component={<RefreshM />} /> Refresh
  </Button>
);

const total = (
  <>
    Total: <Bold level={6}>872,221</Bold>
  </>
);

const reachSplit: EstimationProps['progressBarValues'] = [
  {
    percent: 52,
    color: customColors.green['600'],
    label: (
      <>
        Estimated reach: <Bold level={6}>52%</Bold>
      </>
    ),
  },
  {
    percent: 12,
    color: customColors.yellow['600'],
    label: (
      <>
        Global control group: <Bold level={6}>12%</Bold> of estimated reach
      </>
    ),
  },
  { percent: 36, color: customColors.grey['200'] },
];

const BASE: EstimationProps = {
  label: 'Estimated reach',
  tooltip: 'This is the tooltip text',
  value: '12,221',
  calculatedDate: '2 minutes ago',
  footerButtons: refresh,
};

/** Each cell is one Estimation under its variant name. */
const VARIANTS: Record<string, EstimationProps> = {
  Default: BASE,
  WithTotal: { ...BASE, total },
  WithProgressBar: { ...BASE, total, progressBarValues: reachSplit },
  StatusSplit: {
    ...BASE,
    label: 'Files',
    tooltip: undefined,
    value: '18',
    total: 'of 24',
    progressBarValues: [
      {
        percent: 75,
        color: 'var(--ds-color-background-success-solid)',
        label: '18 will upload',
      },
      {
        percent: 17,
        color: 'var(--ds-color-background-warning-solid)',
        label: '4 already there',
      },
      {
        percent: 8,
        color: 'var(--ds-color-background-danger-solid)',
        label: '2 too large',
      },
    ],
    calculatedDate: undefined,
    footerButtons: undefined,
  },
  TwoActions: {
    ...BASE,
    footerButtons: (
      <>
        <Button type="ghost" mode="icon-label">
          <Icon component={<ShowM />} /> Show conditions
        </Button>
        {refresh}
      </>
    ),
  },
  Loading: { ...BASE, total, progressBarValues: reachSplit, isLoading: true },
  LoadingParts: {
    ...BASE,
    total,
    progressBarValues: reachSplit,
    isLoading: { total: true, progressBar: true },
  },
  WithError: { ...BASE, value: 'N/a', errorMessage: 'An error occurred' },
  ValueOnly: { value: '12,221' },
};

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 360px);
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

const EstimationMatrix = () => (
  <Grid>
    {Object.entries(VARIANTS).map(([name, props]) => (
      <Cell key={name}>
        {name}
        <Estimation {...props} />
      </Cell>
    ))}
  </Grid>
);

export default {
  title: 'Components/Estimation/Matrix',
  tags: ['nucleon-adapted'],
  component: Estimation,
  parameters: { ...NUCLEON_MODE },
} satisfies Meta<typeof Estimation>;

export const Matrix: StoryObj<typeof Estimation> = {
  render: () => <EstimationMatrix />,
};
