import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { type ReactElement } from 'react';
import styled from 'styled-components';

import CardTabs, {
  CardTab,
  type CardTabProps,
  type CardTabsPropsBase,
  prefixType,
} from '@synerise/ds-card-tabs';
import Icon, { ShowM } from '@synerise/ds-icon';

import { NUCLEON_MODE } from '../../utils/chromatic';

const noop = () => undefined;

const ACTIONS = {
  onSelectTab: noop,
  onChangeName: noop,
  onDuplicateTab: noop,
  onRemoveTab: noop,
};

const tab = (index: number, props: Partial<CardTabProps<number>> = {}) => (
  <CardTab
    key={index}
    id={index}
    name={`Variant ${String.fromCharCode(65 + index)}`}
    prefix={prefixType.TAG}
    tag={String.fromCharCode(65 + index)}
    active={index === 0}
    {...ACTIONS}
    {...(props as object)}
  />
);

const row = (
  count: number,
  props?: (index: number) => Partial<CardTabProps<number>>,
) => Array.from({ length: count }, (_, index) => tab(index, props?.(index)));

type Variant = {
  row?: Omit<CardTabsPropsBase<number>, 'children'>;
  cards: ReactElement[];
};

/** Each cell is one CardTabs row (or loose cards) under its variant name. */
const VARIANTS: Record<string, Variant> = {
  Default: { cards: row(3) },
  WithAddLabel: {
    row: { onAddTab: noop, addTabLabel: 'Add variant', maxTabsCount: 5 },
    cards: row(3),
  },
  AddAtMax: { row: { onAddTab: noop, maxTabsCount: 2 }, cards: row(2) },
  Reorder: { row: { onChangeOrder: noop }, cards: row(3) },
  Invalid: { cards: row(3, (index) => ({ invalid: index < 2 })) },
  Disabled: { cards: row(3, (index) => ({ disabled: index > 0 })) },
  DotPrefix: {
    cards: row(
      3,
      () => ({ prefix: prefixType.DOT }) as Partial<CardTabProps<number>>,
    ),
  },
  IconPrefix: {
    cards: row(
      2,
      () =>
        ({
          prefix: prefixType.ICON,
          prefixIcon: <Icon component={<ShowM />} />,
        }) as Partial<CardTabProps<number>>,
    ),
  },
  NoActions: {
    cards: row(3, () => ({
      onChangeName: undefined,
      onDuplicateTab: undefined,
      onRemoveTab: undefined,
    })),
  },
  LongNames: {
    row: { onAddTab: noop },
    cards: row(4, (index) => ({
      name: `A variant with a rather long name ${index + 1}`,
    })),
  },
  MixedActions: {
    cards: row(3, (index) => ({ onRemoveTab: index === 0 ? undefined : noop })),
  },
};

const Grid = styled.div`
  display: grid;
  grid-template-columns: 588px;
  gap: 32px;
  padding: 16px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  color: var(--ds-color-text-base-muted);
`;

const Loose = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const CardTabsMatrix = () => (
  <Grid>
    {Object.entries(VARIANTS).map(([name, variant]) => (
      <Cell key={name}>
        {name}
        <CardTabs {...variant.row}>{variant.cards}</CardTabs>
      </Cell>
    ))}
    <Cell>
      StandaloneCards
      <Loose>
        {row(3, () => ({ onChangeName: undefined, onDuplicateTab: undefined }))}
      </Loose>
    </Cell>
  </Grid>
);

export default {
  title: 'Components/CardTabs/Matrix',
  tags: ['nucleon-adapted'],
  component: CardTabs,
  parameters: { ...NUCLEON_MODE },
} satisfies Meta<typeof CardTabs>;

export const Matrix: StoryObj<typeof CardTabs> = {
  render: () => <CardTabsMatrix />,
};
