import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import EditableItemsList, {
  type EditableItemsListProps,
} from '@synerise/ds-editable-items-list';
import { Input } from '@synerise/ds-input';

import { fixedWrapper400 } from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

type Row = { id: string; value: string };

const toRows = (count: number): Row[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `row-${index + 1}`,
    value: `Value ${index + 1}`,
  }));

type ListArgs = Partial<EditableItemsListProps<Row>> & {
  initialCount?: number;
};

/** Holds the rows, as a screen does: Add appends one, ✕ removes it. */
const StatefulList = ({ initialCount = 2, ...props }: ListArgs) => {
  const [rows, setRows] = useState(() => toRows(initialCount));
  const [next, setNext] = useState(initialCount + 1);
  return (
    <EditableItemsList<Row>
      items={rows}
      addButtonLabel="Add parameter"
      deleteTooltip="Remove"
      renderRowElement={(index, row) => (
        <Input aria-label={`Parameter ${index + 1}`} defaultValue={row.value} />
      )}
      onAdd={() => {
        setRows([...rows, { id: `row-${next}`, value: '' }]);
        setNext(next + 1);
      }}
      onDelete={(id) => setRows(rows.filter((row) => row.id !== id))}
      {...props}
    />
  );
};

const meta: Meta<ListArgs> = {
  title: 'Components/EditableItemsList',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  component: StatefulList,
  decorators: [fixedWrapper400],
  render: (args) => <StatefulList {...args} />,
};

export default meta;

type Story = StoryObj<ListArgs>;

export const Default: Story = {
  parameters: { ...NO_SNAPSHOT },
};

/** At minRowLength the ✕ cannot remove the last row; at maxRowLength Add is disabled. */
export const AtTheLimits: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { initialCount: 3, minRowLength: 3, maxRowLength: 3 },
};

export const Empty: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { initialCount: 0, minRowLength: 0 },
};
