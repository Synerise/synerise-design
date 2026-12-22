import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { userEvent, within } from 'storybook/test';

import { ConfirmationProps } from '@synerise/ds-confirmation';
import { ListItemProps } from '@synerise/ds-list-item';

import { NUCLEON_MODE } from '../../utils/chromatic';
import ConfirmationMeta, { RelatedObjects } from './Confirmation.stories';

export default {
  ...ConfirmationMeta,
  title: 'Components/Confirmation/Tests',
  tags: ['visualtests', 'nucleon-adapted'],
  // Ends on the related-objects face, which the matrix does not show: snapshotted in both designs.
  parameters: { ...ConfirmationMeta.parameters, ...NUCLEON_MODE },
} as Meta<ConfirmationProps<ListItemProps>>;

const RELATED_OBJECTS_BUTTON_LABEL = 'RELATED_OBJECTS_BUTTON_LABEL';
const RELATED_OBJECTS_TITLE = 'Related objects';

export const RelatedObjectsModal: StoryObj<ConfirmationProps<ListItemProps>> = {
  args: {
    ...RelatedObjects.args,
    texts: {
      relatedObjectsTitle: RELATED_OBJECTS_TITLE,
      relatedObjectsButtonLabel: RELATED_OBJECTS_BUTTON_LABEL,
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement.parentElement!);
    await userEvent.click(
      await canvas.findByText(RELATED_OBJECTS_BUTTON_LABEL),
    );
    await canvas.findByText(RELATED_OBJECTS_TITLE);
  },
};
