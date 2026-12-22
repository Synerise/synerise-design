import '@synerise/nucleon/Stepper/styles';

import React, {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
} from 'react';
import { useIntl } from 'react-intl';

import {
  designCompatWarning,
  LegacyDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';
import { type StepItem, Stepper } from '@synerise/nucleon/Stepper';

import LegacyStepper from '../LegacyStepper';
import Step from '../Step/Step';
import type { StepProps } from '../Step/Step.types';
import type { StepperProps } from '../Stepper.types';
import {
  activeValue,
  hasRenumberedStep,
  type ReadStep,
  readSteps,
  stepValue,
  toNucleonOrientation,
  toNucleonSize,
  toStatus,
} from './NucleonStepper.map';
import { ROOT_CLASS_NAME } from './NucleonStepper.styles';

const OWNER = 'Stepper';

const definedEntries = <T extends Record<string, unknown>>(entries: T) =>
  Object.fromEntries(
    Object.entries(entries).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

const toItem = ({ props, wrapper }: ReadStep, index: number): StepItem => ({
  value: stepValue(index),
  label: wrapper ? cloneElement(wrapper, undefined, props.label) : props.label,
  ...definedEntries({
    status: toStatus(props),
    hint: props.tooltip || undefined,
    content: props.children,
  }),
});

/** The legacy stepper for children Nucleon cannot take; what the caller passed keeps its design. */
const LegacyFallback = ({ children, ...props }: StepperProps) => (
  <LegacyDesignScope>
    <LegacyStepper {...props}>
      {Children.map(children, (child) =>
        isValidElement<StepProps>(child) && child.type === Step
          ? cloneElement(child, {
              label: withOuterDesign(child.props.label),
              tooltip: withOuterDesign(child.props.tooltip),
              children: withOuterDesign(child.props.children),
            })
          : withOuterDesign(child),
      )}
    </LegacyStepper>
  </LegacyDesignScope>
);

export const NucleonStepper = ({
  orientation,
  size,
  style,
  children,
}: StepperProps) => {
  const intl = useIntl();
  const steps = readSteps(children);
  const { value, hasSeveral } = activeValue(steps ?? []);
  const isRenumbered = Boolean(steps && hasRenumberedStep(steps));

  useEffect(() => {
    if (hasSeveral) {
      designCompatWarning(
        OWNER,
        'active',
        'Nucleon has one active step: the first one shows as active',
      );
    }
    if (isRenumbered) {
      designCompatWarning(
        OWNER,
        'stepNumber',
        'Nucleon numbers the steps by their place: a different stepNumber is not shown',
      );
    }
  }, [hasSeveral, isRenumbered]);

  if (!steps) {
    return (
      <LegacyFallback orientation={orientation} size={size} style={style}>
        {children}
      </LegacyFallback>
    );
  }

  const isClickable = steps.some(({ props }) => props.onClick);
  const handleValueChange = (next: string) =>
    steps[Number(next) - 1]?.props.onClick?.();

  return (
    <Stepper
      className={ROOT_CLASS_NAME}
      items={steps.map(toItem)}
      value={value}
      orientation={toNucleonOrientation(orientation)}
      size={toNucleonSize(size)}
      labels={{
        steps: intl.formatMessage({
          id: 'DS.STEPPER.STEPS',
          defaultMessage: 'Steps',
        }),
        step: intl.formatMessage({
          id: 'DS.STEPPER.STEP',
          defaultMessage: 'Step',
        }),
        done: intl.formatMessage({
          id: 'DS.STEPPER.DONE',
          defaultMessage: 'Done',
        }),
        warning: intl.formatMessage({
          id: 'DS.STEPPER.WARNING',
          defaultMessage: 'Needs attention',
        }),
        invalid: intl.formatMessage({
          id: 'DS.STEPPER.INVALID',
          defaultMessage: 'Invalid',
        }),
      }}
      {...(style && { style })}
      {...(isClickable && { onValueChange: handleValueChange })}
    />
  );
};
