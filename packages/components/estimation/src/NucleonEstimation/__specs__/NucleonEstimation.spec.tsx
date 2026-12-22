import { screen, within } from '@testing-library/react';
import React, { createRef } from 'react';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Estimation from '../../Estimation';
import {
  EstimationCalculatedDate,
  EstimationInner,
  EstimationTitle,
  EstimationWrapper,
} from '../../Estimation.styles';
import { MAPPING, toLoading, toneFromColor, toSegments } from '../NucleonEstimation.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const hook = (component: { toString: () => string }) =>
  String(component).slice(1);
const slot = (name: string) =>
  document.querySelector(`[data-slot="${name}"]`) as HTMLElement | null;

describe('NucleonEstimation map', () => {
  it('reads a segment colour as the tone it stands for', () => {
    expect(toneFromColor('var(--ds-color-background-success-solid)')).toBe(
      'success',
    );
    expect(toneFromColor('var(--ds-color-background-warning-solid)')).toBe(
      'warning',
    );
    expect(toneFromColor('var(--ds-color-background-danger-solid)')).toBe(
      'destructive',
    );
    expect(toneFromColor('var(--ds-color-custom-yellow-500)')).toBe('warning');
    expect(toneFromColor('green-600')).toBe('success');
    expect(toneFromColor('#ff0000')).toBeUndefined();
  });

  it('leaves out the track-coloured remainder and keeps the rest in order', () => {
    const { segments, notes } = toSegments([
      {
        percent: 40,
        color: 'var(--ds-color-background-success-solid)',
        label: 'Reach',
      },
      { percent: 10, color: 'var(--ds-color-custom-yellow-500)' },
      { percent: 50, color: 'var(--ds-progressbar-bar-bg-track)' },
    ]);

    expect(segments).toEqual([
      { value: 40, tone: 'success', label: 'Reach' },
      { value: 10, tone: 'warning', label: undefined },
    ]);
    expect(notes).toEqual([]);
  });

  it('leaves out a trailing grey remainder, but keeps a grey segment mid-bar as primary', () => {
    expect(
      toSegments([
        { percent: 52, color: 'var(--ds-color-custom-green-600)' },
        { percent: 36, color: 'var(--ds-color-custom-grey-200)' },
      ]).segments,
    ).toEqual([{ value: 52, tone: 'success', label: undefined }]);

    const { segments, notes } = toSegments([
      { percent: 20, color: 'var(--ds-color-custom-grey-200)' },
      { percent: 30, color: 'var(--ds-color-background-success-solid)' },
    ]);
    expect(segments?.map((segment) => segment.tone)).toEqual([
      'primary',
      'success',
    ]);
    expect(notes.map((note) => note.prop)).toEqual(['progressBarValues.color']);
  });

  it('notes a labelled remainder it drops', () => {
    const { segments, notes } = toSegments([
      { percent: 100, color: 'var(--ds-progressbar-bar-bg-track)', label: 'Rest' },
    ]);

    expect(segments).toEqual([]);
    expect(notes.map((note) => note.prop)).toEqual(['progressBarValues.color']);
  });

  it('draws an unknown colour as primary, and notes it', () => {
    const { segments, notes } = toSegments([{ percent: 30, color: '#f00' }]);

    expect(segments).toEqual([{ value: 30, tone: 'primary', label: undefined }]);
    expect(notes.map((note) => note.prop)).toEqual(['progressBarValues.color']);
  });

  it('notes the segment handlers and tooltips it drops', () => {
    const { notes } = toSegments([
      {
        percent: 30,
        color: 'var(--ds-color-background-success-solid)',
        onClick: () => undefined,
        tooltip: 'Reach',
      },
    ]);

    expect(notes.map((note) => note.prop)).toEqual([
      'progressBarValues.onClick',
      'progressBarValues.tooltip',
    ]);
  });

  it('has no bar without values', () => {
    expect(toSegments(undefined).segments).toBeUndefined();
    expect(toSegments([]).segments).toBeUndefined();
  });

  it('reads legacy loading', () => {
    expect(toLoading(undefined)).toEqual({
      isLoading: false,
      isTotalLoading: false,
    });
    expect(toLoading(true)).toEqual({ isLoading: true, isTotalLoading: false });
    expect(toLoading({ total: true, progressBar: true })).toEqual({
      isLoading: true,
      isTotalLoading: true,
    });
  });

  it('documents every mapped prop with its decision row', () => {
    for (const entry of Object.values(MAPPING)) {
      expect(entry).toMatch(/estimation-\d\d/);
    }
  });
});

describe('NucleonEstimation', () => {
  it('stays legacy outside the nucleon design', () => {
    renderWithProvider(<Estimation value="1,234" />);

    expect(slot('estimation')).toBeNull();
    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('renders Nucleon Estimation with the legacy hooks on its root and value', () => {
    renderNucleon(<Estimation value="1,234" className="mine" />);
    const root = slot('estimation');

    expect(root).toHaveClass(
      'ds-estimation',
      hook(EstimationWrapper),
      hook(EstimationInner),
      'mine',
    );
    expect(screen.getByText('1,234')).toHaveClass(hook(EstimationTitle));
    expect(slot('estimation-value')).toContainElement(
      screen.getByText('1,234'),
    );
  });

  it('names the card from its label and shows the tooltip glyph', () => {
    renderNucleon(
      <Estimation value="1" label="Estimated reach" tooltip="How it counts" />,
    );

    expect(
      screen.getByRole('group', { name: 'Estimated reach' }),
    ).toBeInTheDocument();
    expect(slot('estimation-info')).toHaveAttribute(
      'aria-label',
      'More information',
    );
  });

  it('shows the total', () => {
    renderNucleon(<Estimation value="1" total="of 5,000" />);
    expect(slot('estimation-total')).toHaveTextContent('of 5,000');
  });

  it('draws the split bar with a legend for labelled segments', () => {
    renderNucleon(
      <Estimation
        value="1"
        label="Reach"
        progressBarValues={[
          {
            percent: 60,
            color: 'var(--ds-color-background-success-solid)',
            label: 'Will upload',
          },
          {
            percent: 40,
            color: 'var(--ds-color-background-danger-solid)',
            label: 'Skipped',
          },
        ]}
      />,
    );

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    const legend = slot('estimation-legend') as HTMLElement;
    expect(within(legend).getByText('Will upload')).toBeInTheDocument();
    expect(within(legend).getByText('Skipped')).toBeInTheDocument();
  });

  it('draws no bar for an empty list of values', () => {
    renderNucleon(<Estimation value="1" progressBarValues={[]} />);

    expect(slot('estimation-progress')).toBeNull();
    expect(screen.queryByText('0')).toBeNull();
  });

  it('shows skeletons and the loading text while loading', () => {
    renderNucleon(<Estimation value="1,234" isLoading />);

    expect(screen.queryByText('1,234')).toBeNull();
    expect(slot('estimation')).toHaveAttribute('aria-busy', 'true');
    expect(slot('estimation-status')).toHaveTextContent('Loading...');
  });

  it('shows the total as a skeleton when the loading object asks for it', () => {
    renderNucleon(
      <Estimation value="1" total="of 5,000" isLoading={{ total: true }} />,
    );

    expect(slot('estimation-total')).toBeNull();
    expect(screen.queryByText('of 5,000')).toBeNull();
  });

  it('shows the error in the footer', () => {
    renderNucleon(<Estimation value="N/a" errorMessage="Cannot count" />);

    expect(slot('estimation-error')).toHaveTextContent('Cannot count');
    expect(slot('estimation')).toHaveAttribute('data-invalid');
  });

  it('writes a calculated date as DS relative time in a <time>, in the legacy date hook', () => {
    const date = new Date();
    renderNucleon(<Estimation value="1" calculatedDate={date} />);
    const status = slot('estimation-status') as HTMLElement;

    expect(status).toHaveTextContent(/Calculated:\s*a few seconds ago/);
    const time = status.querySelector('time');
    expect(time).toHaveAttribute('dateTime', date.toISOString());
    expect(time?.parentElement).toHaveClass(hook(EstimationCalculatedDate));
  });

  it('shows a calculated node as it is', () => {
    renderNucleon(<Estimation value="1" calculatedDate="yesterday" />);

    expect(screen.getByText('yesterday')).toHaveClass(
      hook(EstimationCalculatedDate),
    );
  });

  it('survives an invalid date', () => {
    renderNucleon(<Estimation value="1" calculatedDate={new Date('x')} />);

    expect(slot('estimation-status')).toBeInTheDocument();
    expect(slot('estimation-status')?.querySelector('time')).toBeNull();
  });

  it('uses the caller’s texts', () => {
    renderNucleon(
      <Estimation
        value="1"
        calculatedDate="now"
        texts={{ calculated: 'Counted at' }}
      />,
    );

    expect(slot('estimation-status')).toHaveTextContent('Counted at now');
  });

  it('puts the footer buttons in the actions, under the legacy footer test id', () => {
    renderNucleon(
      <Estimation
        value="1"
        footerButtons={<a href="https://example.com">Show matching</a>}
      />,
    );

    const host = screen.getByTestId('estimation-footer');
    expect(slot('estimation-footer')).toContainElement(host);
    expect(within(host).getByRole('link')).toHaveAttribute(
      'href',
      'https://example.com',
    );
  });

  it('has no footer without buttons, time, loading or error', () => {
    renderNucleon(<Estimation value="1" />);
    expect(slot('estimation-footer')).toBeNull();
  });

  it('warns once about tooltipConfig', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    renderNucleon(
      <Estimation value="1" tooltip="Info" tooltipConfig={{ title: 'x' }} />,
    );

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-estimation tooltipConfig'),
    );
    warn.mockRestore();
  });

  it('forwards the ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(<Estimation value="1" ref={ref} />);

    expect(ref.current).toBe(slot('estimation'));
  });
});

describe('Estimation DOM contract', () => {
  it('keeps the root contract and the footer test id under nucleon', () => {
    expect(
      checkDesignContract({
        name: 'estimation',
        Component: Estimation,
        props: { value: '1', footerButtons: <button type="button">Go</button> },
        builtInTestIds: ['estimation-footer'],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});
