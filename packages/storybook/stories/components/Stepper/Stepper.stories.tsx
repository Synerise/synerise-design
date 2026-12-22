import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import Stepper from '@synerise/ds-stepper';

import {
  CLASSNAME_ARG_CONTROL,
  centeredPaddedWrapper,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';
import { STEPPER_STEPS, StepData } from './Stepper.data';

type StoryProps = typeof Stepper & {
  steps: Array<StepData>;
  activeIndex?: number;
};
export default {
  title: 'Components/Stepper',
  // nucleon-adapted: the Nucleon interaction-test project and the matrix's Nucleon mode cover it.
  tags: ['autodocs', 'nucleon-adapted'],
  component: Stepper,
  decorators: [centeredPaddedWrapper],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    style: STYLE_ARG_CONTROL,
    activeIndex: { table: { category: 'Story options' } },
    steps: { table: { category: 'Story options' } },
  },
  render: ({ steps, activeIndex, ...args }) => {
    const [activeStep, setActiveStep] = useState(activeIndex);
    const handleStepClick = (index) => setActiveStep(index);
    return (
      <Stepper {...args}>
        {steps.map((step: StepData, index: number) => (
          <Stepper.Step
            {...step}
            onClick={() => handleStepClick(index)}
            active={index === activeStep}
            done={index < activeStep}
          />
        ))}
      </Stepper>
    );
  },
  args: {
    steps: STEPPER_STEPS,
  },
} as Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Default: Story = {
  parameters: { ...NO_SNAPSHOT },
};

export const AllDone: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    activeIndex: STEPPER_STEPS.length,
  },
};

export const WithWarningAndValidation: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    activeIndex: 3,
    steps: STEPPER_STEPS.map((step, index) => ({
      ...step,
      warning: index === 2,
      validated: index === 3,
    })),
  },
};

const STATUS_STEPS = [
  { label: 'Done', done: true },
  { label: 'Done with a warning', done: true, warning: true },
  { label: 'Invalid', validated: true },
  { label: 'Active', active: true, tooltip: 'Active step hint' },
  { label: 'Warning', warning: true },
  { label: 'Next' },
];

const matrixLabelStyle = {
  fontSize: 11,
  color: 'var(--ds-color-text-base-subtle)',
};

const MATRIX_ROWS = [
  { label: 'horizontal · default', orientation: 'horizontal', size: 'default' },
  { label: 'horizontal · small', orientation: 'horizontal', size: 'small' },
  { label: 'vertical · default', orientation: 'vertical', size: 'default' },
];

export const StepperMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div style={{ display: 'grid', gap: 32, padding: 24 }}>
      {MATRIX_ROWS.map(({ label, orientation, size }) => (
        <div key={label} style={{ display: 'grid', gap: 8 }}>
          <span style={matrixLabelStyle}>{label}</span>
          <Stepper orientation={orientation} size={size}>
            {STATUS_STEPS.map((step, index) => (
              <Stepper.Step
                key={step.label}
                stepNumber={index + 1}
                onClick={index === 0 ? () => {} : undefined}
                {...step}
              >
                {step.active && 'Content of the active step'}
              </Stepper.Step>
            ))}
          </Stepper>
        </div>
      ))}
    </div>
  ),
};
