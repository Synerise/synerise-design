import {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from 'react';

import type {
  StepperOrientation as NucleonOrientation,
  StepperSize as NucleonSize,
  StepStatus,
} from '@synerise/nucleon/Stepper';

import Step from '../Step/Step';
import type { StepProps } from '../Step/Step.types';
import {
  ORIENTATIONS,
  type StepperOrientation,
  type StepperSize,
} from '../Stepper.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Stepper + Stepper.Step children',
    now: 'Stepper items',
    change: 'changed',
    note: 'The Step elements are read into items (Fragments flattened); a step’s value is its place.',
  },
  {
    was: 'orientation',
    now: 'orientation',
    change: 'same',
    note: 'vertical stays vertical; any other value is horizontal, as legacy drew it.',
  },
  {
    was: 'size small / default',
    now: 'size sm / md',
    change: 'renamed',
    note: 'sm folds every label but the active one in a row, with the label in a tooltip.',
  },
  {
    was: 'Step stepNumber',
    now: 'the step’s place',
    change: 'changed',
    note: 'Nucleon numbers the steps itself; a stepNumber that is not the place warns.',
  },
  {
    was: 'Step active',
    now: 'value',
    change: 'changed',
    note: 'The first active step is the value; another active step warns and shows as not active.',
  },
  {
    was: 'Step validated / warning / done',
    now: 'status invalid / warning / done',
    change: 'renamed',
    note: 'Same priority. A done + warning step shows its number in the warning colour, no check.',
  },
  {
    was: 'Step tooltip',
    now: 'hint',
    change: 'renamed',
    note: 'A warning glyph after the active step’s label, its words in a tooltip.',
  },
  {
    was: 'the label tooltip on the circle',
    now: '—',
    change: 'dropped',
    note: 'The label shows beside the circle; a folded (sm) label shows in Nucleon’s tooltip.',
  },
  {
    was: 'Step onClick',
    now: 'onValueChange',
    change: 'changed',
    note: 'Any step with onClick makes the steps buttons; a click runs that step’s onClick.',
  },
  {
    was: 'Step children',
    now: 'item content',
    change: 'same',
    note: 'Shown under the active step in the vertical stepper only, as before.',
  },
  {
    was: 'an element around a Step',
    now: 'the same element around the step’s label',
    change: 'changed',
    note: 'A click Tooltip on a step now opens from its label.',
  },
  {
    was: 'any other child',
    now: 'the legacy stepper',
    change: 'same',
    note: 'Legacy fallback (LegacyDesignScope): Nucleon takes steps only.',
  },
  {
    was: 'style / ds-stepper',
    now: 'the ol root',
    change: 'same',
    note: 'The root also carries StepperWrapper’s static class, so selectors on it still match.',
  },
  {
    was: '—',
    now: 'labels',
    change: 'changed',
    note: 'Screen-reader words from DS.STEPPER.* (list name, “Step N”, status).',
  },
];

/** One legacy step: its props, and the element it was wrapped in, if any. */
export type ReadStep = {
  props: StepProps;
  wrapper?: ReactElement<{ children?: ReactNode }>;
};

const isStep = (node: ReactNode): node is ReactElement<StepProps> =>
  isValidElement(node) && node.type === Step;

const flatten = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children)
      : [child],
  );

const wrappedStep = (node: ReactNode) => {
  if (!isValidElement<{ children?: ReactNode }>(node)) {
    return undefined;
  }
  const inner = Children.toArray(node.props.children);
  return inner.length === 1 && isStep(inner[0]) ? inner[0] : undefined;
};

/**
 * The legacy children as steps, or `undefined` when one of them is neither a Step nor an element
 * around a Step: Nucleon renders steps only, so that stepper stays legacy.
 */
export const readSteps = (children: ReactNode): ReadStep[] | undefined => {
  const steps: ReadStep[] = [];
  for (const child of flatten(children)) {
    if (isStep(child)) {
      steps.push({ props: child.props });
      continue;
    }
    const inner = wrappedStep(child);
    if (!inner || !isValidElement<{ children?: ReactNode }>(child)) {
      return undefined;
    }
    steps.push({ props: inner.props, wrapper: child });
  }
  return steps;
};

/** A step's value: its place, which is also the number Nucleon shows. */
export const stepValue = (index: number) => String(index + 1);

export const toStatus = ({
  done,
  warning,
  validated,
}: Pick<StepProps, 'done' | 'warning' | 'validated'>):
  | StepStatus
  | undefined => {
  if (validated) {
    return 'invalid';
  }
  if (warning) {
    return 'warning';
  }
  return done ? 'done' : undefined;
};

export const toNucleonSize = (size?: StepperSize): NucleonSize =>
  size === 'small' ? 'sm' : 'md';

export const toNucleonOrientation = (
  orientation?: StepperOrientation,
): NucleonOrientation =>
  orientation === ORIENTATIONS.VERTICAL ? 'vertical' : 'horizontal';

/** The first active step's value (`null` for none) and whether another step was active too. */
export const activeValue = (steps: ReadStep[]) => {
  const active = steps.flatMap(({ props }, index) =>
    props.active ? [stepValue(index)] : [],
  );
  return { value: active[0] ?? null, hasSeveral: active.length > 1 };
};

/** Whether a step's stepNumber differs from the place Nucleon shows. */
export const hasRenumberedStep = (steps: ReadStep[]) =>
  steps.some(({ props }, index) => props.stepNumber !== index + 1);
