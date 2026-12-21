import { screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import ProgressBar, { Multivalue, ProgressTiles } from '../../index';
import {
  MAPPING,
  mapProgressLook,
  stepValues,
  toneFromColor,
} from '../NucleonProgressBar.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

describe('mapProgressLook', () => {
  it('maps thin to the sm size and the default to md', () => {
    expect(mapProgressLook({ thin: true }).size).toBe('sm');
    expect(mapProgressLook({}).size).toBe('md');
  });

  it('is primary with no customColor', () => {
    expect(mapProgressLook({})).toEqual({
      tone: 'primary',
      size: 'md',
      notes: [],
    });
  });

  it.each([
    ['var(--ds-color-background-success-solid)', 'success'],
    ['var(--ds-color-background-warning-solid)', 'warning'],
    ['var(--ds-color-background-danger-solid)', 'destructive'],
    ['var(--ds-color-icon-warning-default)', 'warning'],
    ['var(--ds-color-icon-danger-default)', 'destructive'],
    ['var(--ds-color-text-error-default)', 'destructive'],
    ['var(--ds-color-icon-info-default)', 'info'],
    ['var(--ds-progressbar-bar-fill-default)', 'primary'],
    ['green', 'success'],
    ['fern-600', 'success'],
    ['yellow', 'warning'],
    ['orange-500', 'warning'],
    ['red', 'destructive'],
    ['mars', 'destructive'],
    ['cyan', 'info'],
    ['blue', 'primary'],
  ] as const)('maps the status colour %s to the %s tone', (color, tone) => {
    expect(toneFromColor(color)).toBe(tone);
    expect(mapProgressLook({ customColor: color })).toEqual(
      expect.objectContaining({ tone, notes: [] }),
    );
  });

  it.each([
    '#0070f3',
    'rgb(0, 0, 0)',
    'var(--ds-color-icon-base-default)',
    'violet',
  ])('falls back to primary with a note for %s, which names no status', (color) => {
    const look = mapProgressLook({ customColor: color });

    expect(look.tone).toBe('primary');
    expect(look.notes).toContainEqual(
      expect.objectContaining({ prop: 'customColor', change: 'changed' }),
    );
  });

  it('notes containerStyles, which never applied', () => {
    expect(mapProgressLook({ containerStyles: {} }).notes).toContainEqual(
      expect.objectContaining({ prop: 'containerStyles', change: 'dropped' }),
    );
  });

  it('documents every legacy prop of the bar and the legacy-only exports', () => {
    expect(MAPPING.map((row) => row.was)).toEqual([
      'percent',
      'label (stacked)',
      'description',
      'inline',
      'thin',
      'customColor',
      'steps',
      'width',
      'containerStyles',
      'ProgressTiles',
      'Multivalue',
    ]);
  });
});

describe('stepValues', () => {
  it('fills the steps in order, as the legacy tiles did', () => {
    expect(stepValues(21, 6).map(Math.round)).toEqual([100, 26, 0, 0, 0, 0]);
  });

  it('treats fewer than one step as one bar', () => {
    expect(stepValues(40, 0)).toEqual([40]);
  });
});

describe('ProgressBar design contract', () => {
  // The legacy bar takes no ref and has no ds- root class, so only the adapter is checked.
  it('keeps the DOM contract under design="nucleon"', () => {
    expect(
      checkDesignContract({
        name: 'progress-bar',
        Component: ProgressBar,
        props: { label: 'Upload', description: 'Two files left', percent: 40 },
        builtInTestIds: [
          'progress-bar-label',
          'progress-bar-max-percent',
          'progress-bar-description',
        ],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('ProgressBar under design="nucleon"', () => {
  it('keeps the legacy container class and its default test id', () => {
    renderNucleon(<ProgressBar percent={60} />);

    const root = screen.getByTestId('progress-bar-container');
    expect(root).toHaveClass('ds-progress-bar', 'progress-bar-container');
  });

  it('renders a Nucleon progressbar with the percent as its value', () => {
    renderNucleon(<ProgressBar percent={60} thin />);
    const bar = screen.getByRole('progressbar', { name: 'Progress' });

    expect(bar).toHaveAttribute('aria-valuenow', '60');
    expect(bar).toHaveAttribute('data-size', 'sm');
  });

  it('shows the label with the percent and names the bar by the label', () => {
    renderNucleon(<ProgressBar label="Upload" percent={60} />);

    expect(screen.getByTestId('progress-bar-label')).toHaveTextContent('Upload');
    expect(screen.getByTestId('progress-bar-max-percent')).toHaveTextContent(
      '60%',
    );
    expect(screen.getByRole('progressbar', { name: 'Upload' })).toBeVisible();
  });

  it('shows the description under the bar and describes the bar with it', () => {
    renderNucleon(<ProgressBar description="Two files left" />);

    expect(screen.getByTestId('progress-bar-description')).toHaveTextContent(
      'Two files left',
    );
    expect(screen.getByRole('progressbar')).toHaveAccessibleDescription(
      'Two files left',
    );
  });

  it('puts the label, or the percent, after the bar when inline', () => {
    const { rerender, container } = renderNucleon(
      <ProgressBar inline percent={25} description="hidden as before" />,
    );
    const value = () => container.querySelector('.ds-progress-bar-value');

    expect(value()).toHaveTextContent('25%');
    expect(screen.queryByTestId('progress-bar-description')).toBeNull();
    expect(screen.queryByTestId('progress-bar-label')).toBeNull();

    rerender(<ProgressBar inline percent={25} label="1/4" />);
    expect(value()).toHaveTextContent('1/4');
    expect(screen.getByRole('progressbar', { name: '1/4' })).toBeVisible();
  });

  it('maps a status colour to the indicator tone', () => {
    const { container } = renderNucleon(
      <ProgressBar customColor="var(--ds-color-background-danger-solid)" />,
    );

    expect(
      container.querySelector('[data-slot=progress-indicator]'),
    ).toHaveAttribute('data-tone', 'destructive');
  });

  it('reports a colour that names no status', () => {
    renderNucleon(<ProgressBar customColor="#0070f3" />);

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-progress-bar',
      'customColor',
      expect.any(String),
    );
  });

  it('renders one hidden bar per step inside a single progressbar', () => {
    const { container } = renderNucleon(<ProgressBar percent={21} steps={6} />);
    const bar = screen.getByRole('progressbar');

    expect(bar).toHaveAttribute('aria-valuenow', '21');
    expect(container.querySelectorAll('[data-slot=progress]')).toHaveLength(6);
    expect(
      container.querySelectorAll('[data-slot=progress][aria-hidden=true]'),
    ).toHaveLength(6);
  });

  it('puts width on each bar, where the legacy bar put it', () => {
    const { container } = renderNucleon(<ProgressBar width="300px" />);

    expect(container.querySelector('[data-slot=progress]')).toHaveStyle({
      width: '300px',
    });
  });

  it('passes a caller name to the progressbar', () => {
    renderNucleon(<ProgressBar aria-label="Storage used" />);

    expect(
      screen.getByRole('progressbar', { name: 'Storage used' }),
    ).toBeVisible();
  });
});

describe('legacy fallback under design="nucleon"', () => {
  it('keeps ProgressTiles on its legacy DOM', () => {
    const { container } = renderNucleon(
      <ProgressTiles
        data-testid="tiles"
        label="Model quality"
        percent={50}
        tileWidth="24px"
        colors={['red', 'yellow', 'green']}
      />,
    );

    expect(screen.getByText('Model quality')).toBeVisible();
    expect(
      screen.getByTestId('tiles').querySelector('.progress-bar-wrapper')
        ?.children,
    ).toHaveLength(3);
    expect(container.querySelector('[data-slot=progress]')).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('keeps Multivalue on its legacy DOM, one bar per value', () => {
    const onClick = vi.fn();
    const { container } = renderNucleon(
      <Multivalue
        data-testid="multivalue"
        values={[
          { percent: 60, color: 'blue', onClick },
          { percent: 20, color: 'grey' },
        ]}
      />,
    );
    const bars = screen.getByTestId('multivalue').children;

    expect(bars).toHaveLength(2);
    (bars[0] as HTMLElement).click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-slot=progress]')).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });
});
