import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import Confirmation, {
  type ConfirmationProps,
  Prompt,
  type PromptProps,
} from '@synerise/ds-confirmation';
import type { ListItemProps } from '@synerise/ds-list-item';

import { NUCLEON_MODE } from '../../utils/chromatic';
import ConfirmationMeta, * as ConfirmationStories from './Confirmation.stories';
import PromptMeta, { Default as PromptDefault } from './Prompt.stories';

type Props = ConfirmationProps<ListItemProps>;

const VARIANTS: [string, Partial<Props>][] = [
  [
    'BatchActionConfirmation',
    ConfirmationStories.BatchActionConfirmation.args ?? {},
  ],
  ['SuccessType', ConfirmationStories.SuccessType.args ?? {}],
  ['InformativeType', ConfirmationStories.InformativeType.args ?? {}],
  ['WarningType', ConfirmationStories.WarningType.args ?? {}],
  ['DecisionConfirmation', ConfirmationStories.DecisionConfirmation.args ?? {}],
  ['RelatedObjects', ConfirmationStories.RelatedObjects.args ?? {}],
];

// The transform makes each cell the containing block of the fixed dialog and its scrim.
const cellStyle = {
  position: 'relative',
  width: 600,
  height: 640,
  transform: 'translateZ(0)',
  overflow: 'hidden',
  outline: '1px dashed var(--ds-color-border-base-default)',
} as const;

/** ds-modal's getContainer, which Confirmation and Prompt pass on to it but do not type. */
const inCell = (cell: HTMLDivElement) =>
  ({ getContainer: () => cell }) as unknown as Partial<Props & PromptProps>;

const MatrixCell = ({
  name,
  render,
}: {
  name: string;
  render: (cell: HTMLDivElement) => React.ReactNode;
}) => {
  const [cell, setCell] = useState<HTMLDivElement | null>(null);
  return (
    <div>
      <div style={{ marginBottom: 8 }}>{name}</div>
      <div ref={setCell} style={cellStyle} />
      {cell && render(cell)}
    </div>
  );
};

const meta: Meta = {
  title: 'Components/Confirmation/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/**
 * Every Confirmation story and the Prompt, open, in both designs. Each dialog mounts in its own
 * cell, so the cells hold one dialog each.
 */
export const ConfirmationMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 600px)',
        gap: 16,
      }}
    >
      {VARIANTS.map(([name, args]) => (
        <MatrixCell
          key={name}
          name={name}
          render={(cell) => (
            <Confirmation
              {...(ConfirmationMeta.args as Props)}
              {...args}
              {...inCell(cell)}
            />
          )}
        />
      ))}
      <MatrixCell
        name="Prompt"
        render={(cell) => (
          <Prompt
            {...(PromptMeta.args as PromptProps)}
            {...PromptDefault.args}
            {...inCell(cell)}
          />
        )}
      />
    </div>
  ),
};
