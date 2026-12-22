import { fireEvent, screen } from '@testing-library/react';
import React, { type ReactNode } from 'react';

import { useDesign } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Tooltip from '@synerise/ds-tooltip';

import Stepper from '../../Stepper';
import { StepperWrapper } from '../../Stepper.styles';
import {
  activeValue,
  hasRenumberedStep,
  MAPPING,
  readSteps,
  toNucleonOrientation,
  toNucleonSize,
  toStatus,
} from '../NucleonStepper.map';

const renderNucleon = (ui: ReactNode) =>
  renderWithProvider(ui, undefined, { design: 'nucleon' });

const root = () => document.querySelector('[data-slot="stepper"]');
const rows = () =>
  Array.from(document.querySelectorAll('[data-slot="stepper-step-row"]'));

const DesignProbe = ({ name }: { name: string }) => (
  <span data-testid={`probe-${name}`}>{useDesign()}</span>
);

const threeSteps = (extra: { onClick?: () => void } = {}) => [
  <Stepper.Step key="a" stepNumber={1} label="Details" done {...extra} />,
  <Stepper.Step key="b" stepNumber={2} label="Settings" active />,
  <Stepper.Step key="c" stepNumber={3} label="Review" />,
];

describe('NucleonStepper map', () => {
  it('documents every legacy prop', () => {
    expect(MAPPING.length).toBeGreaterThan(10);
    for (const row of MAPPING) {
      expect(row.was).toBeTruthy();
      expect(row.now).toBeTruthy();
    }
  });

  it('gives the legacy status flags their priority', () => {
    expect(toStatus({})).toBeUndefined();
    expect(toStatus({ done: true })).toBe('done');
    expect(toStatus({ done: true, warning: true })).toBe('warning');
    expect(toStatus({ done: true, warning: true, validated: true })).toBe(
      'invalid',
    );
  });

  it('maps size and orientation', () => {
    expect(toNucleonSize('small')).toBe('sm');
    expect(toNucleonSize('default')).toBe('md');
    expect(toNucleonSize(undefined)).toBe('md');
    expect(toNucleonOrientation('vertical')).toBe('vertical');
    expect(toNucleonOrientation('horizontal')).toBe('horizontal');
    expect(toNucleonOrientation('diagonal')).toBe('horizontal');
  });

  it('reads steps, Fragments and wrapped steps, and gives up on anything else', () => {
    const wrapper = (
      <span data-testid="wrapper">
        <Stepper.Step stepNumber={3} label="Wrapped" />
      </span>
    );
    const steps = readSteps([
      <Stepper.Step key="a" stepNumber={1} label="One" />,
      <React.Fragment key="f">
        <Stepper.Step stepNumber={2} label="Two" />
        {false}
      </React.Fragment>,
      React.cloneElement(wrapper, { key: 'w' }),
    ]);
    expect(steps?.map(({ props }) => props.label)).toEqual([
      'One',
      'Two',
      'Wrapped',
    ]);
    expect(steps?.[2].wrapper).toBeTruthy();
    expect(readSteps(['text'])).toBeUndefined();
    expect(readSteps(<div>not a step</div>)).toBeUndefined();
  });

  it('takes the first active step and notices renumbered steps', () => {
    const steps = readSteps([
      <Stepper.Step key="a" stepNumber={1} label="One" />,
      <Stepper.Step key="b" stepNumber={2} label="Two" active />,
      <Stepper.Step key="c" stepNumber={3} label="Three" active />,
    ]);
    expect(steps && activeValue(steps)).toEqual({
      value: '2',
      hasSeveral: true,
    });
    expect(activeValue([])).toEqual({ value: null, hasSeveral: false });
    expect(steps && hasRenumberedStep(steps)).toBe(false);
    const renumbered = readSteps(
      <Stepper.Step stepNumber={5} label="Five" />,
    );
    expect(renumbered && hasRenumberedStep(renumbered)).toBe(true);
  });
});

describe('NucleonStepper', () => {
  it('keeps the legacy DOM contract', () => {
    const check = (design: 'legacy' | 'nucleon') =>
      checkDesignContract({
        name: 'stepper',
        Component: Stepper,
        props: { children: threeSteps() },
        statics: ['Step'],
        designs: [design],
      }).map((violation) => violation.replace(`[${design}] `, ''));

    expect(check('nucleon')).toEqual(check('legacy'));
  });

  it('renders Nucleon steps with the legacy hooks on the root', () => {
    renderNucleon(<Stepper style={{ margin: 3 }}>{threeSteps()}</Stepper>);

    const list = root();
    expect(list?.tagName).toBe('OL');
    expect(list).toHaveClass('ds-stepper', String(StepperWrapper).slice(1));
    expect(list).toHaveStyle({ margin: '3px' });
    expect(list).toHaveAttribute('aria-label', 'Steps');
    expect(list).toHaveAttribute('data-orientation', 'horizontal');
    expect(list).toHaveAttribute('data-size', 'md');
    expect(rows().map((row) => row.getAttribute('data-status'))).toEqual([
      'done',
      null,
      null,
    ]);
    expect(rows()[1]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(
      document.querySelectorAll('[data-slot="stepper-connector"]'),
    ).toHaveLength(2);
  });

  it('maps the warning and validated flags', () => {
    renderNucleon(
      <Stepper>
        <Stepper.Step stepNumber={1} label="One" done warning />
        <Stepper.Step stepNumber={2} label="Two" done validated />
      </Stepper>,
    );
    expect(rows().map((row) => row.getAttribute('data-status'))).toEqual([
      'warning',
      'invalid',
    ]);
  });

  it('shows the tooltip as the hint of the active step only', () => {
    renderNucleon(
      <Stepper>
        <Stepper.Step stepNumber={1} label="One" tooltip="Not here" />
        <Stepper.Step stepNumber={2} label="Two" active tooltip="Check it" />
      </Stepper>,
    );
    const hints = document.querySelectorAll('[data-slot="stepper-hint"]');
    expect(hints).toHaveLength(1);
    expect(
      document.querySelector('[data-slot="stepper-hint-text"]'),
    ).toHaveTextContent('Check it');
  });

  it('runs the clicked step’s onClick, and nothing for a step without one', () => {
    const onClick = vi.fn();
    renderNucleon(<Stepper>{threeSteps({ onClick })}</Stepper>);

    expect(rows().every((row) => row.tagName === 'BUTTON')).toBe(true);
    fireEvent.click(rows()[0]);
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.click(rows()[2]);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders plain rows when no step is clickable', () => {
    renderNucleon(<Stepper>{threeSteps()}</Stepper>);
    expect(rows().every((row) => row.tagName === 'DIV')).toBe(true);
  });

  it('maps the small size and the vertical stepper with the active content', () => {
    const { unmount } = renderNucleon(
      <Stepper size="small">{threeSteps()}</Stepper>,
    );
    expect(root()).toHaveAttribute('data-size', 'sm');
    unmount();

    renderNucleon(
      <Stepper orientation="vertical">
        <Stepper.Step stepNumber={1} label="One">
          First content
        </Stepper.Step>
        <Stepper.Step stepNumber={2} label="Two" active>
          Second content
        </Stepper.Step>
      </Stepper>,
    );
    expect(root()).toHaveAttribute('data-orientation', 'vertical');
    expect(screen.getByText('Second content')).toBeInTheDocument();
    expect(screen.queryByText('First content')).not.toBeInTheDocument();
  });

  it('puts an element around a step around its label', () => {
    renderNucleon(
      <Stepper>
        <span data-testid="wrapper">
          <Stepper.Step stepNumber={1} label="Scheduled" />
        </span>
        <Stepper.Step stepNumber={2} label="Train" />
      </Stepper>,
    );
    const wrapper = screen.getByTestId('wrapper');
    expect(wrapper).toHaveTextContent('Scheduled');
    expect(wrapper.closest('[data-slot="stepper-label"]')).toBeTruthy();
  });

  it('warns once for a second active step and a renumbered step', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <Stepper>
        <Stepper.Step stepNumber={1} label="One" active />
        <Stepper.Step stepNumber={7} label="Two" active />
      </Stepper>,
    );
    const messages = warn.mock.calls.map(([message]) => String(message));
    expect(messages.some((m) => m.includes('Stepper active'))).toBe(true);
    expect(messages.some((m) => m.includes('Stepper stepNumber'))).toBe(true);
    expect(rows()[0]).toHaveAttribute('aria-current', 'step');
    expect(rows()[1]).not.toHaveAttribute('aria-current');
    warn.mockRestore();
  });

  it('falls back to the legacy stepper for a child that is not a step', () => {
    renderNucleon(
      <Stepper>
        <Stepper.Step stepNumber={1} label="One" />
        plain text
      </Stepper>,
    );
    expect(root()).toBeNull();
    expect(document.querySelector('.ds-stepper')).toBeTruthy();
    expect(document.querySelector('.ds-step')).toBeTruthy();
    expect(screen.getByText('plain text')).toBeInTheDocument();
  });

  it('renders the fallback in the legacy design and gives the caller’s content the outer one', () => {
    renderNucleon(
      <Stepper orientation="vertical">
        <Stepper.Step stepNumber={1} label="One" done />
        <Stepper.Step
          stepNumber={2}
          label={<DesignProbe name="label" />}
          active
        >
          <DesignProbe name="content" />
        </Stepper.Step>
        <DesignProbe name="other" />
      </Stepper>,
    );
    expect(root()).toBeNull();
    expect(screen.getByTestId('probe-label')).toHaveTextContent('nucleon');
    expect(screen.getByTestId('probe-content')).toHaveTextContent('nucleon');
    expect(screen.getByTestId('probe-other')).toHaveTextContent('nucleon');
    // The done step's check is the legacy Step's own ds-icon: legacy inside the scope.
    const check = document.querySelector('.ds-step .ds-icon');
    expect(check?.querySelector('svg')).toBeTruthy();
    expect(check?.querySelector('[data-slot="icon"]')).toBeNull();
  });

  it('opens a click Tooltip around a step from its label', async () => {
    renderNucleon(
      <Stepper>
        <Tooltip trigger="click" title="Next run 10:00">
          <Stepper.Step stepNumber={1} label="Scheduled" />
        </Tooltip>
        <Stepper.Step stepNumber={2} label="Train" />
      </Stepper>,
    );
    expect(screen.queryByText('Next run 10:00')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Scheduled'));
    expect(await screen.findByText('Next run 10:00')).toBeInTheDocument();
  });
});
