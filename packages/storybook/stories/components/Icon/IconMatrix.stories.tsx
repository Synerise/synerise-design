import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import styled from 'styled-components';

import Icon, {
  AddM,
  ErrorXl,
  GlobeClockM,
  type IconProps,
  InfoM,
  ObjectFunnelM,
  UserColor,
  WarningL,
} from '@synerise/ds-icon';

import { NUCLEON_MODE } from '../../utils/chromatic';

/** Each cell is one Icon under its variant name. */
const VARIANTS: Record<string, IconProps> = {
  Default: { component: <AddM /> },
  Size16: { component: <AddM />, size: 16 },
  Size48: { component: <AddM />, size: 48 },
  Size96String: { component: <AddM />, size: '96' },
  ColorToken: {
    component: <InfoM />,
    color: 'var(--ds-color-icon-danger-default)',
  },
  StrokeGlyph: { component: <GlobeClockM /> },
  StrokeWithColor: {
    component: <GlobeClockM />,
    color: 'var(--ds-color-icon-brand-default)',
    stroke: true,
  },
  LargeSetDefault: { component: <WarningL />, size: 48 },
  XLargeSetDefault: { component: <ErrorXl />, size: 96 },
  ObjectIcon: { component: <ObjectFunnelM /> },
  ObjectIconIgnoresColor: {
    component: <ObjectFunnelM />,
    color: 'var(--ds-color-icon-danger-default)',
  },
  ColorIcon: { component: <UserColor />, size: 48 },
  Named: { component: <InfoM />, name: 'More information' },
  NotAGlyph: {
    component: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" fill="currentColor" />
      </svg>
    ),
  },
  Empty: {},
};

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, max-content);
  gap: 24px 32px;
  padding: 16px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  color: var(--ds-color-text-base-muted);
`;

const Stage = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  min-height: 96px;
  color: var(--ds-color-text-base-default);
`;

const IconMatrix = () => (
  <Grid>
    {Object.entries(VARIANTS).map(([name, props]) => (
      <Cell key={name}>
        {name}
        <Stage>
          <Icon {...props} />
          <span>Label</span>
        </Stage>
      </Cell>
    ))}
  </Grid>
);

export default {
  title: 'Components/Icon/Matrix',
  tags: ['nucleon-adapted'],
  component: Icon,
  parameters: { ...NUCLEON_MODE },
} satisfies Meta<typeof Icon>;

export const Matrix: StoryObj<typeof Icon> = {
  render: () => <IconMatrix />,
};
