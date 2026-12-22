import React from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyStepper from './LegacyStepper';
import { NucleonStepper } from './NucleonStepper/NucleonStepper';
import Step from './Step/Step';
import type { StepperProps } from './Stepper.types';

const Stepper = (props: StepperProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonStepper {...props} />
  ) : (
    <LegacyStepper {...props} />
  );

Stepper.Step = Step;

export default Stepper;
