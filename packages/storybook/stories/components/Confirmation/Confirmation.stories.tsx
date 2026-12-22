import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { fn } from 'storybook/test';

import Confirmation, { ConfirmationProps } from '@synerise/ds-confirmation';
import Description, { DescriptionRow } from '@synerise/ds-description';
import { ErrorXl, LaunchXl, PauseXl, PlayXl } from '@synerise/ds-icon';
import { ListItemProps } from '@synerise/ds-list-item';
import { legacyColumnConfigAdapter, TreeTable } from '@synerise/ds-table-new';

import {
  BOOLEAN_CONTROL,
  NUMBER_CONTROL,
  REACT_NODE_AS_STRING,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import {
  BATCH_ITEMS,
  COLUMNS,
  DECISION_OPTIONS,
  RELATED_OBJECTS_COUNT,
  RELATED_OBJECTS_DATA,
} from './Confirmation.data';

export default {
  component: Confirmation,
  title: 'Components/Confirmation/Confirmation',
  parameters: {
    layout: 'padded',
    ...NO_SNAPSHOT,
  },
  tags: ['new', 'nucleon-adapted'],
  args: {
    type: 'negative',
    description: 'Please confirm',
    icon: <ErrorXl />,
    open: true,
    texts: {
      mainButtonLabel: 'Yes, activate',
      secondaryButtonLabel: 'No, cancel',
    },
    onOk: fn(),
    onCancel: fn(),
  },
  argTypes: {
    description: REACT_NODE_AS_STRING,
    title: REACT_NODE_AS_STRING,
    open: BOOLEAN_CONTROL,
    zIndex: NUMBER_CONTROL,
    icon: { control: false },
    mainButtonProps: { control: false },
    secondaryButtonProps: { control: false },
    texts: { control: false },
  },
} as Meta<ConfirmationProps<ListItemProps>>;

export const BatchActionConfirmation: StoryObj<
  ConfirmationProps<ListItemProps>
> = {
  args: {
    type: 'negative',
    title: 'Delete 54 aggregates?',
    description:
      'Deleting this analysis will cause errors in 3 analyses that contain it. This action can’t be undone',
    texts: {
      mainButtonLabel: 'Yes, delete',
      secondaryButtonLabel: 'No, keep',
    },
    batchActionItems: BATCH_ITEMS,
  },
};

export const SuccessType: StoryObj<ConfirmationProps<ListItemProps>> = {
  args: {
    title: 'Launch campaign?',
    type: 'success',
    icon: <PlayXl />,
    texts: {
      mainButtonLabel: 'Yes, activate',
      secondaryButtonLabel: 'No, cancel',
    },
    onCancel: undefined,
  },
};

export const InformativeType: StoryObj<ConfirmationProps<ListItemProps>> = {
  args: {
    title: 'Launch campaign?',
    type: 'informative',
    icon: <LaunchXl />,
    texts: {
      mainButtonLabel: 'Yes, launch',
      secondaryButtonLabel: 'No, cancel',
    },
    additionalInfo: (
      <Description type="inline">
        <DescriptionRow label="Audience:" value="22 123" />
        <DescriptionRow label="Scheduled:" value="23 May, 2024, 13:25" />
      </Description>
    ),
  },
};

export const WarningType: StoryObj<ConfirmationProps<ListItemProps>> = {
  args: {
    title: 'Launch campaign?',
    type: 'warning',
    icon: <PauseXl />,
    texts: {
      mainButtonLabel: 'Yes, activate',
      secondaryButtonLabel: 'No, cancel',
    },
  },
};

export const DecisionConfirmation: StoryObj<ConfirmationProps<ListItemProps>> =
  {
    args: {
      title: 'Delete folder?',
      description: 'Folder contain 23 objects.',
      type: 'negative',
      icon: <ErrorXl />,
      texts: {
        mainButtonLabel: 'Delete',
        secondaryButtonLabel: 'No, keep',
        decisionTitle: 'What do you want to do with items in this folder?',
      },
      decisionOptions: DECISION_OPTIONS,
    },
  };

export const RelatedObjects: StoryObj<ConfirmationProps<ListItemProps>> = {
  args: {
    title: 'Delete segmentation?',
    type: 'negative',
    icon: <ErrorXl />,
    texts: {
      mainButtonLabel: 'Delete',
      secondaryButtonLabel: 'No, keep',
      relatedObjectsTitle: 'Related objects',
      relatedObjectsButtonLabel: `Show ${RELATED_OBJECTS_COUNT} related objects`,
    },
    relatedObjects: (
      <TreeTable
        hideColumnNames
        hideTitleBar={true}
        data={RELATED_OBJECTS_DATA}
        columns={legacyColumnConfigAdapter(COLUMNS)}
        pagination={false}
      />
    ),
  },
};
