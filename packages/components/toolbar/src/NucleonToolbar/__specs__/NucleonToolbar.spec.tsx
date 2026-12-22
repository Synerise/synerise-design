import React, { createRef } from 'react';
import styled from 'styled-components';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import { fireEvent, screen } from '@testing-library/react';

import Toolbar, {
  ToolbarButton,
  ToolbarDivider,
  ToolbarGroup,
  ToolbarLabel,
} from '../../index';
import { MAPPING } from '../NucleonToolbar.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

describe('the DOM contract under design="nucleon"', () => {
  it.each([
    ['toolbar-group', ToolbarGroup, { children: 'Tools' }],
    ['toolbar-label', ToolbarLabel, { children: '100%' }],
    ['toolbar-divider', ToolbarDivider, {}],
  ] as const)('holds for ds-%s', (name, Component, props) => {
    expect(
      checkDesignContract({
        name,
        // The three parts share the contract's pass-through props.
        Component: Component as React.ComponentType<object>,
        props,
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('ToolbarGroup under design="nucleon"', () => {
  it('is a FloatingBar that takes the HTML attributes', () => {
    renderNucleon(
      <ToolbarGroup aria-label="Zoom" id="zoom" isCompact>
        Tools
      </ToolbarGroup>,
    );
    const group = screen.getByRole('toolbar', { name: 'Zoom' });
    expect(group).toHaveAttribute('data-slot', 'floating-bar');
    expect(group).toHaveAttribute('id', 'zoom');
    expect(group).not.toHaveAttribute('isCompact');
    expect(group).not.toHaveAttribute('iscompact');
  });

  it('moves focus between its buttons with the arrow keys', () => {
    renderNucleon(
      <ToolbarGroup aria-label="History">
        <ToolbarButton aria-label="Back">Back</ToolbarButton>
        <ToolbarButton aria-label="Forward">Forward</ToolbarButton>
      </ToolbarGroup>,
    );
    const back = screen.getByRole('button', { name: 'Back' });
    const forward = screen.getByRole('button', { name: 'Forward' });
    expect(back).toHaveAttribute('tabindex', '0');
    expect(forward).toHaveAttribute('tabindex', '-1');

    back.focus();
    fireEvent.keyDown(back, { key: 'ArrowRight' });
    expect(forward).toHaveFocus();
  });

  it('lets a styled() override position the bar', () => {
    const Positioned = styled(ToolbarGroup)`
      position: absolute;
    `;
    const ref = createRef<HTMLDivElement>();
    renderNucleon(<Positioned ref={ref}>Tools</Positioned>);
    expect(ref.current).toHaveAttribute('data-slot', 'floating-bar');
    expect(ref.current?.className).toContain('ds-toolbar-group');
  });
});

describe('ToolbarLabel and ToolbarDivider under design="nucleon"', () => {
  it('renders the label as FloatingBarText with its test id and style', () => {
    renderNucleon(
      <ToolbarLabel data-testid="zoom-level" style={{ padding: '0 6px' }}>
        100%
      </ToolbarLabel>,
    );
    const label = screen.getByTestId('zoom-level');
    expect(label).toHaveAttribute('data-slot', 'floating-bar-text');
    expect(label).toHaveTextContent('100%');
    expect(label.style.padding).toBe('0px 6px');
  });

  it('renders the divider as a vertical separator inside the bar', () => {
    renderNucleon(
      <ToolbarGroup>
        <ToolbarButton>One</ToolbarButton>
        <ToolbarDivider data-testid="line" />
        <ToolbarButton>Two</ToolbarButton>
      </ToolbarGroup>,
    );
    const line = screen.getByTestId('line');
    expect(line).toHaveAttribute('data-slot', 'separator');
    expect(line).toHaveAttribute('data-orientation', 'vertical');
    expect(line.parentElement).toHaveAttribute('data-slot', 'floating-bar');
  });
});

describe('Toolbar under design="nucleon"', () => {
  it('keeps the legacy row around the bars', () => {
    renderNucleon(
      <Toolbar data-testid="row">
        <ToolbarGroup>One</ToolbarGroup>
        <ToolbarGroup>Two</ToolbarGroup>
      </Toolbar>,
    );
    const row = screen.getByTestId('row');
    expect(row.children).toHaveLength(2);
    for (const bar of Array.from(row.children)) {
      expect(bar).toHaveAttribute('data-slot', 'floating-bar');
    }
  });
});

describe('the legacy design', () => {
  it('keeps the legacy parts, with no Nucleon slot', () => {
    const { container } = renderWithProvider(
      <Toolbar>
        <ToolbarGroup>
          <ToolbarLabel>100%</ToolbarLabel>
          <ToolbarDivider />
        </ToolbarGroup>
      </Toolbar>,
    );
    expect(container.querySelector('[data-slot]')).toBeNull();
    expect(screen.queryByRole('toolbar')).toBeNull();
  });
});

describe('MAPPING', () => {
  it('names every public part and gives each row a note', () => {
    const parts = MAPPING.map((row) => row.was.split(' ')[0]);
    for (const part of [
      'Toolbar',
      'ToolbarGroup',
      'ToolbarLabel',
      'ToolbarDivider',
      'ToolbarButton',
    ]) {
      expect(parts).toContain(part);
    }
    for (const row of MAPPING) {
      expect(row.note.length).toBeGreaterThan(0);
    }
  });
});
