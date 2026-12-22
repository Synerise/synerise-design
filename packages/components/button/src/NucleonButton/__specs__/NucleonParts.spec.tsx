import { fireEvent, screen } from '@testing-library/react';
import React, { createRef } from 'react';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { AddM } from '@synerise/ds-icon';

import { ButtonToggle, Creator, CreatorStatus } from '../../index';
import { BUTTON_TOGGLE_MAPPING, CREATOR_MAPPING } from '../NucleonParts.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const warnSpy = () => vi.spyOn(console, 'warn').mockImplementation(() => {});

describe('Nucleon part mappings', () => {
  it('lists every legacy prop with a change kind', () => {
    for (const row of [...CREATOR_MAPPING, ...BUTTON_TOGGLE_MAPPING]) {
      expect(row.was).not.toBe('');
      expect(['same', 'renamed', 'changed', 'dropped']).toContain(row.change);
    }
  });
});

describe('Creator under design="nucleon"', () => {
  it('keeps the legacy DOM contract in both designs', () => {
    expect(
      checkDesignContract({
        name: 'button-creator',
        Component: Creator,
        props: { label: 'Add item' },
        builtInTestIds: ['ds-add-button-label'],
      }),
    ).toEqual([]);
  });

  it('renders a 48 px SlotButton tile with the legacy hooks', () => {
    const onClick = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    renderNucleon(
      <Creator ref={ref} label="Add item" onClick={onClick} data-testid="c" />,
    );
    const button = screen.getByTestId('c');

    expect(button).toHaveAttribute('data-slot', 'slot-button');
    expect(button).toHaveAttribute('data-tile', 'true');
    expect(button).toHaveClass('ds-button-creator');
    expect(ref.current).toBe(button);
    expect(screen.getByTestId('ds-add-button-label')).toHaveTextContent(
      'Add item',
    );
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders the icon-only square with its aria-label and no tooltip', () => {
    renderNucleon(<Creator aria-label="Add" />);
    const button = screen.getByRole('button', { name: 'Add' });

    expect(button).toHaveAttribute('data-size', 'icon');
    expect(screen.queryByTestId('ds-add-button-label')).toBeNull();
    fireEvent.mouseOver(button);
    fireEvent.focus(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('fills the row with block and keeps the words centred unless labelAlign is left', () => {
    const { rerender } = renderNucleon(
      <Creator block label="Add" data-testid="c" />,
    );
    const button = screen.getByTestId('c');
    expect(button).toHaveClass('ds-button-creator-block');
    expect(button).toHaveAttribute('data-label-align', 'center');

    rerender(<Creator block labelAlign="left" label="Add" data-testid="c" />);
    expect(screen.getByTestId('c')).toHaveAttribute('data-label-align', 'left');
  });

  it('maps status Error to isInvalid and disabled to isDisabled', () => {
    renderNucleon(
      <Creator status={CreatorStatus.Error} disabled data-testid="c" />,
    );
    const button = screen.getByTestId('c');

    expect(button).toHaveAttribute('aria-invalid', 'true');
    expect(button).toBeDisabled();
  });

  it('drops status Upload with a warning', () => {
    const warn = warnSpy();
    renderNucleon(<Creator status={CreatorStatus.Upload} data-testid="c" />);

    expect(screen.getByTestId('c')).not.toHaveAttribute('aria-invalid');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('Creator status="upload"'),
    );
    warn.mockRestore();
  });
});

describe('ButtonToggle under design="nucleon"', () => {
  it('renders a Nucleon toggle with the legacy class hooks and label', () => {
    renderNucleon(
      <ButtonToggle activated className="mine">
        Day
      </ButtonToggle>,
    );
    const toggle = screen.getByRole('button', { name: 'Day' });

    expect(toggle).toHaveAttribute('data-slot', 'toggle');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle).toHaveClass('ds-button', 'ds-button-primary', 'mine');
    expect(screen.getByTestId('ds-button-label')).toHaveTextContent('Day');
  });

  it('maps solid to a segment and ghost to a ghost toggle', () => {
    const { rerender } = renderNucleon(<ButtonToggle>Day</ButtonToggle>);
    const toggle = () => screen.getByRole('button', { name: 'Day' });

    expect(toggle()).toHaveAttribute('data-variant', 'segment');
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
    expect(toggle()).toHaveClass('ds-button-secondary');

    rerender(
      <ButtonToggle type="ghost" activated>
        Day
      </ButtonToggle>,
    );
    expect(toggle()).toHaveAttribute('data-variant', 'ghost');
    expect(toggle()).toHaveAttribute('aria-pressed', 'true');
    expect(toggle()).toHaveClass('ds-button-ghost');
  });

  it('stays controlled: a click calls onClick and leaves the pressed state to the caller', () => {
    const onClick = vi.fn();
    renderNucleon(<ButtonToggle onClick={onClick}>Day</ButtonToggle>);
    const toggle = screen.getByRole('button', { name: 'Day' });

    fireEvent.click(toggle);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });

  it('maps size and single-icon mode, and converts a legacy icon', () => {
    const { rerender } = renderNucleon(
      <ButtonToggle size="large">Day</ButtonToggle>,
    );
    expect(screen.getByRole('button')).toHaveAttribute('data-size', 'lg');

    rerender(
      <ButtonToggle mode="single-icon" aria-label="Add">
        <Icon component={<AddM />} />
      </ButtonToggle>,
    );
    const toggle = screen.getByRole('button', { name: 'Add' });
    expect(toggle).toHaveAttribute('data-size', 'icon');
    expect(toggle.querySelector('[data-slot="icon"]')).not.toBeNull();
  });

  it('puts the split separator before the last child', () => {
    renderNucleon(
      <ButtonToggle mode="split">
        Day <Icon component={<AddM />} />
      </ButtonToggle>,
    );
    const label = screen.getByTestId('ds-button-label');
    const parts = [...label.children].map((node) =>
      node.getAttribute('data-slot'),
    );

    expect(parts).toEqual(['button-label', 'separator', 'icon']);
  });

  it('disables and forwards the ref', () => {
    const ref = createRef<HTMLButtonElement>();
    renderNucleon(
      <ButtonToggle ref={ref} disabled>
        Day
      </ButtonToggle>,
    );
    const toggle = screen.getByRole('button', { name: 'Day' });

    expect(ref.current).toBe(toggle);
    expect(toggle).toHaveAttribute('data-disabled');
  });

  it('wraps the toggle in a tooltip from tooltipProps.title', () => {
    renderNucleon(
      <ButtonToggle tooltipProps={{ title: 'Pick a day' }}>Day</ButtonToggle>,
    );

    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute(
      'data-testid',
      'popover-tooltip-trigger',
    );
  });

  it('drops loading and tagProps with a warning', () => {
    const warn = warnSpy();
    renderNucleon(
      <ButtonToggle loading tagProps={{ name: 'new' }}>
        Day
      </ButtonToggle>,
    );

    expect(screen.queryByTestId('button-spinner')).toBeNull();
    expect(screen.queryByText('new')).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('ButtonToggle loading'),
    );
    warn.mockRestore();
  });

  it('renders the legacy toggle without design="nucleon"', () => {
    renderWithProvider(<ButtonToggle activated>Day</ButtonToggle>);
    const toggle = screen.getByRole('button', { name: 'Day' });

    expect(toggle).not.toHaveAttribute('data-slot');
    expect(toggle).toHaveClass('ds-button-primary');
  });
});
