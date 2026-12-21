import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import styled from 'styled-components';

import FormField, { FormFieldProps } from '@synerise/ds-form-field';
import { customColors } from '@synerise/ds-tokens/names';

import {
  fixedWrapper400,
  REACT_NODE_AS_STRING,
  REACT_NODE_NO_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

const ChildrenWrapper = styled.div`
  opacity: 0.5;
  background: ${customColors.grey['200']};
  line-height: 30px;
`;

export default {
  component: FormField,
  title: 'Components/FormField',
  tags: ['autodocs', 'nucleon-adapted'],
  parameters: {
    layout: 'centered',
    // FormFieldMatrix snapshots these in both designs.
    ...NO_SNAPSHOT,
  },
  args: {
    children: <ChildrenWrapper>{'{render children here}'}</ChildrenWrapper>,
  },
  argsTypes: {
    tooltipConfig: { control: false },
    children: REACT_NODE_NO_CONTROL,
    description: REACT_NODE_AS_STRING,
    tooltip: REACT_NODE_AS_STRING,
    rightSide: REACT_NODE_AS_STRING,
    label: REACT_NODE_AS_STRING,
    errorText: REACT_NODE_AS_STRING,
  },
  decorators: [fixedWrapper400],
} as Meta<FormFieldProps>;

export const Default: StoryObj<FormFieldProps> = {};
export const WithLabelAndDescription: StoryObj<FormFieldProps> = {
  args: {
    label: 'Label',
    description: 'Description',
    tooltip: 'Label tooltip text',
  },
};

export const CompleteExample: StoryObj<FormFieldProps> = {
  decorators: [fixedWrapper400],
  args: {
    label: 'Label',
    description: 'Description',
    errorText: 'Error message',
    tooltip: 'Label tooltip text',
    rightSide: 'counter / link / anything',
  },
};

export const LabelOnly: StoryObj<FormFieldProps> = {
  args: { label: 'Label' },
};

export const ErrorOnly: StoryObj<FormFieldProps> = {
  args: { label: 'Label', errorText: 'Error message' },
};

export const RightSideOnly: StoryObj<FormFieldProps> = {
  args: { rightSide: '12 / 100' },
};

export const TruncatedLabel: StoryObj<FormFieldProps> = {
  args: {
    label:
      'A label far too long for the field, so the end of it is cut off with an ellipsis',
    rightSide: '12 / 100',
  },
};
