import { screen } from '@testing-library/react';
import React, { createRef, type ReactNode } from 'react';
import styled from 'styled-components';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Panel from '../../Panel';
import { droppedNotes, MAPPING, toSurfacePadding } from '../NucleonPanel.map';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  warn.mockRestore();
});
const warnings = () => warn.mock.calls.map((call) => String(call[0])).join('\n');

const renderNucleon = (node: ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const surface = () =>
  document.querySelector('[data-slot="surface"]') as HTMLElement | null;

describe('NucleonPanel.map', () => {
  it('names a decision row for every mapping', () => {
    for (const entry of Object.values(MAPPING)) {
      expect(entry).toMatch(/panel-\d\d/);
    }
  });

  it('maps an even padding on a Nucleon step, through theme.space as Box does', () => {
    expect(toSurfacePadding({})).toEqual({ padding: 'sm' });
    expect(toSurfacePadding({ p: 16 })).toEqual({ padding: 'md' });
    expect(toSurfacePadding({ padding: '24px' })).toEqual({ padding: 'lg' });
    expect(toSurfacePadding({ p: 0 })).toEqual({ padding: 'none' });
    // An index into theme.space: 4 is 24 px, 1 is 8 px.
    expect(toSurfacePadding({ p: 4 })).toEqual({ padding: 'lg' });
    expect(toSurfacePadding({ px: 1, py: 1 })).toEqual({ padding: 'sm' });
  });

  it('takes the step nearest the largest side, with a note, off the steps', () => {
    expect(toSurfacePadding({ p: '12px 16px' })).toMatchObject({
      padding: 'md',
      note: { prop: 'padding' },
    });
    expect(toSurfacePadding({ p: '32px 24px' }).padding).toBe('lg');
    expect(toSurfacePadding({ p: 16, pb: 12 }).padding).toBe('md');
    expect(toSurfacePadding({ py: '12px', px: '16px' }).padding).toBe('md');
    // 12 px (theme.space[2]) sits between sm and md: the larger step.
    expect(toSurfacePadding({ p: 2 }).padding).toBe('md');
    expect(toSurfacePadding({ p: [16, 24] })).toMatchObject({
      padding: 'md',
      note: { prop: 'padding' },
    });
    expect(toSurfacePadding({ p: '1em' })).toMatchObject({
      padding: 'sm',
      note: { prop: 'padding' },
    });
  });

  it('notes the props the panel drops', () => {
    expect(droppedNotes({})).toEqual([]);
    expect(
      droppedNotes({
        radius: 3,
        greyBackground: true,
        backgroundColor: 'red',
        color: 'blue',
      }).map((note) => note.prop),
    ).toEqual(['radius', 'greyBackground', 'color', 'backgroundColor']);
  });
});

describe('NucleonPanel', () => {
  it('keeps the legacy DOM contract (no new violation)', () => {
    const props = { children: 'Content' };
    const legacy = checkDesignContract({
      name: 'panel',
      Component: Panel,
      props,
      designs: ['legacy'],
    }).map((violation) => violation.replace('[legacy] ', ''));
    const nucleon = checkDesignContract({
      name: 'panel',
      Component: Panel,
      props,
      designs: ['nucleon'],
    }).map((violation) => violation.replace('[nucleon] ', ''));

    expect(nucleon).toEqual(legacy);
  });

  it('renders the content in a Nucleon panel surface, sm padding by default', () => {
    renderNucleon(
      <Panel>
        <span>Content</span>
      </Panel>,
    );
    expect(surface()).toHaveAttribute('data-kind', 'panel');
    expect(surface()).toHaveAttribute('data-padding', 'sm');
    expect(surface()).toContainElement(screen.getByText('Content'));
  });

  it('keeps ref, className and style on the outer div and the rest on the surface', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(
      <Panel
        ref={ref}
        className="mine"
        style={{ width: 200 }}
        data-testid="panel-box"
        p={16}
      >
        Content
      </Panel>,
    );
    const outer = ref.current as HTMLDivElement;
    expect(outer).toHaveClass('mine');
    expect(outer).toHaveStyle({ width: '200px' });
    expect(outer).toContainElement(surface());
    expect(surface()).toBe(screen.getByTestId('panel-box'));
    expect(surface()).toHaveAttribute('data-padding', 'md');
  });

  it('lands a styled(Panel) override on the outer div', () => {
    const Styled = styled(Panel)`
      display: flex;
    `;
    const ref = createRef<HTMLDivElement>();
    renderNucleon(<Styled ref={ref}>Content</Styled>);
    expect(ref.current).toHaveStyle({ display: 'flex' });
  });

  it('keeps the caller layout props on the surface', () => {
    renderNucleon(
      <Panel mt={24} display="flex" alignItems="center">
        Content
      </Panel>,
    );
    expect(surface()).toHaveStyle({
      marginTop: '24px',
      display: 'flex',
      alignItems: 'center',
    });
  });

  it('renders the label and its tooltip above the surface', () => {
    renderNucleon(
      <Panel label="Returned value" tooltip="What comes back">
        Content
      </Panel>,
    );
    const label = screen.getByText('Returned value');
    expect(surface()).not.toContainElement(label);
    expect(
      label.compareDocumentPosition(surface() as HTMLElement) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId('label-tooltip-trigger')).toBeInTheDocument();
  });

  it('warns about the props it drops and an off-step padding', () => {
    renderNucleon(
      <Panel radius={3} greyBackground backgroundColor="red" p="12px 16px">
        Content
      </Panel>,
    );
    const text = warnings();
    expect(text).toContain('ds-panel radius');
    expect(text).toContain('ds-panel greyBackground');
    expect(text).toContain('ds-panel backgroundColor');
    expect(text).toContain('ds-panel padding');
    expect(surface()?.style.backgroundColor).toBe('');
  });

  it('stays legacy outside the nucleon design', () => {
    renderWithProvider(<Panel>Content</Panel>);
    expect(surface()).toBeNull();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});
