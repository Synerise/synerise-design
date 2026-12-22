import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { type ReactNode } from 'react';

import Button from '@synerise/ds-button';
import Dropdown, {
  DropdownMenu,
  type DropdownMenuListItemProps,
} from '@synerise/ds-dropdown';
import Icon, { EditM, FileViewM, TrashM } from '@synerise/ds-icon';
import ListItem, { ListWrapper } from '@synerise/ds-list-item';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { MENU_ITEMS } from './DropdownMenu.data';

const inCell = (trigger: HTMLElement) =>
  (trigger.closest('[data-matrix-cell]') as HTMLElement | null) ??
  document.body;

const ROWS = (
  <ListWrapper>
    <ListItem>First row</ListItem>
    <ListItem prefixel={<Icon component={<EditM />} />}>With an icon</ListItem>
    <ListItem disabled>Disabled row</ListItem>
  </ListWrapper>
);

const STATE_ITEMS: DropdownMenuListItemProps[] = [
  { type: 'header', text: 'View' },
  {
    text: 'Preview',
    id: 'preview',
    prefixel: <Icon component={<FileViewM />} />,
    checked: true,
  },
  { text: 'Edit', id: 'edit', description: 'Opens the editor' },
  { text: 'Archived', id: 'archived', disabled: true },
  { type: 'divider' },
  {
    type: 'danger',
    text: 'Delete',
    id: 'delete',
    prefixel: <Icon component={<TrashM />} />,
  },
];

/** Each cell is one open Dropdown or DropdownMenu under its variant name. */
const VARIANTS: Record<string, ReactNode> = {
  'Dropdown size small': (
    <Dropdown open size="small" overlay={ROWS} getPopupContainer={inCell}>
      <Button>Open</Button>
    </Dropdown>
  ),
  'Dropdown split footer': (
    <Dropdown
      open
      size="medium"
      overlay={ROWS}
      footer={{
        left: 'Three rows',
        right: <Button type="primary">Apply</Button>,
      }}
      getPopupContainer={inCell}
    >
      <Button>Open</Button>
    </Dropdown>
  ),
  'Dropdown match-trigger': (
    <Dropdown
      open
      asChild
      size="match-trigger"
      overlay={ROWS}
      getPopupContainer={inCell}
    >
      <Button block>A wide trigger the layer matches</Button>
    </Dropdown>
  ),
  'DropdownMenu items': (
    <DropdownMenu
      open
      asChild
      dataSource={MENU_ITEMS}
      getPopupContainer={inCell}
    >
      <Button>Open</Button>
    </DropdownMenu>
  ),
  'DropdownMenu header, checked, description, disabled': (
    <DropdownMenu
      open
      asChild
      size="medium"
      dataSource={STATE_ITEMS}
      getPopupContainer={inCell}
    >
      <Button>Open</Button>
    </DropdownMenu>
  ),
};

const cellStyle = {
  position: 'relative',
  width: 340,
  height: 300,
  padding: 8,
  verticalAlign: 'top',
} as const;

const meta: Meta = {
  title: 'Components/Dropdown/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/**
 * Every open Dropdown and DropdownMenu variant, in both designs. Each layer mounts in its own cell
 * (getPopupContainer) and opens below its trigger, so no layer covers a neighbour. The legacy
 * fallbacks (withSearch, footer…) keep their own stories: they look legacy in both designs.
 */
export const DropdownMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 340px)',
        gap: 16,
      }}
    >
      {Object.entries(VARIANTS).map(([name, node]) => (
        <div key={name} style={cellStyle} data-matrix-cell>
          <div style={{ marginBottom: 8 }}>{name}</div>
          {node}
        </div>
      ))}
    </div>
  ),
};
