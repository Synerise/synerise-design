import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';
import { fn } from 'storybook/test';

import Button from '@synerise/ds-button';
import Icon, { SettingsM } from '@synerise/ds-icon';
import Modal, { type ModalProps } from '@synerise/ds-modal';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { TAB_PROPS } from './Modal.data';

const BODY = <p>Modal content.</p>;

const VARIANTS: [string, Partial<ModalProps>][] = [
  ['title + footer', { title: 'Edit record' }],
  [
    'headerActions + description',
    {
      title: 'Edit record',
      description: 'Changes apply to every workspace.',
      headerActions: (
        <Button type="ghost" mode="single-icon" aria-label="Settings">
          <Icon component={<SettingsM />} />
        </Button>
      ),
    },
  ],
  [
    'tabs + bottom bar',
    {
      title: 'Edit record',
      headerTabProps: TAB_PROPS,
      headerBottomBar: <div>Bottom bar</div>,
      footer: null,
    },
  ],
  [
    'footer slots + texts',
    {
      title: 'Edit record',
      prefix: <Button type="ghost">prefix</Button>,
      infix: <Button type="ghost">infix</Button>,
      suffix: <Button type="ghost">suffix</Button>,
      texts: { okButton: 'Save', cancelButton: 'Discard' },
    },
  ],
  ['blank (small)', { blank: true, footer: null }],
  ['centered (small)', { title: 'Delete record?', centered: true }],
  [
    'no footer, bodyFullWidth',
    { title: 'Edit record', footer: null, bodyFullWidth: true },
  ],
  ['fullScreen', { title: 'Edit record', size: 'fullScreen' }],
];

// The transform makes each cell the containing block of the fixed dialog and its scrim.
const cellStyle = {
  position: 'relative',
  width: 600,
  height: 420,
  transform: 'translateZ(0)',
  overflow: 'hidden',
  outline: '1px dashed var(--ds-color-border-base-default)',
} as const;

/** One cell; its modal mounts once the cell exists, since legacy reads getContainer while rendering. */
const MatrixCell = ({
  name,
  props,
}: {
  name: string;
  props: Partial<ModalProps>;
}) => {
  const [cell, setCell] = useState<HTMLDivElement | null>(null);
  return (
    <div>
      <div style={{ marginBottom: 8 }}>{name}</div>
      <div ref={setCell} style={cellStyle} />
      {cell && (
        <Modal
          open
          size="small"
          onOk={fn()}
          onCancel={fn()}
          getContainer={() => cell}
          {...props}
        >
          {BODY}
        </Modal>
      )}
    </div>
  );
};

const meta: Meta = {
  title: 'Components/Modal/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/**
 * Every header, footer and placement variant of an open Modal, in both designs. Each modal mounts
 * in its own cell (getContainer), so the cells hold one dialog each.
 */
export const ModalMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 600px)',
        gap: 16,
      }}
    >
      {VARIANTS.map(([name, props]) => (
        <MatrixCell key={name} name={name} props={props} />
      ))}
    </div>
  ),
};
