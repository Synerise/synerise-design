import { fireEvent, screen } from '@testing-library/react';
import React, { useState } from 'react';

import Button, { ButtonToggle } from '@synerise/ds-button';
import { renderWithProvider } from '@synerise/ds-core/testing';

import ButtonGroup, { ButtonDivider } from '../../index';
import {
  droppedGroupProps,
  groupClassName,
  MAPPING,
  toActionsAlign,
  toToggleGroupVariant,
} from '../NucleonButtonGroup.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const groupOf = (text: string) =>
  screen.getByText(text).closest('.ds-button-group-inner') as HTMLElement;

describe('NucleonButtonGroup map', () => {
  it('maps position, variant, class hooks and dropped props', () => {
    expect(toActionsAlign('left')).toBe('start');
    expect(toActionsAlign('right')).toBe('end');
    expect(toToggleGroupVariant(['ghost', 'ghost'])).toBe('ghost');
    expect(toToggleGroupVariant(['ghost', undefined])).toBe('segment');
    expect(groupClassName('large')).toBe(
      'ant-btn-group ds-button-group-inner ant-btn-group-lg ds-button-group-lg',
    );
    expect(droppedGroupProps({ splitMode: true, error: false })).toEqual([
      'splitMode',
    ]);
    for (const row of MAPPING) {
      expect(['same', 'renamed', 'changed', 'dropped']).toContain(row.change);
    }
  });
});

describe('ButtonGroup under design="nucleon"', () => {
  // No checkDesignContract: ButtonGroup takes no ref in either design (nor data-testid in legacy),
  // so the contract's root lookup cannot run; this checks the part that applies.
  it.each(['legacy', 'nucleon'] as const)(
    'puts className and style on the ds-button-group root under %s',
    (design) => {
      const { container } = renderWithProvider(
        <ButtonGroup className="mine" style={{ marginTop: 7 }}>
          <Button>Save</Button>
        </ButtonGroup>,
        undefined,
        { design },
      );
      const root = container.querySelector('.ds-button-group');

      expect(root).toHaveClass('mine');
      expect(root).toHaveStyle({ marginTop: '7px' });
    },
  );

  it('lays buttons out in Nucleon Actions with the legacy class hooks', () => {
    renderNucleon(
      <ButtonGroup className="mine" size="large" buttonsPosition="right">
        <Button>Cancel</Button>
        <Button type="primary">Save</Button>
      </ButtonGroup>,
    );
    const row = groupOf('Save');

    expect(row).toHaveAttribute('data-slot', 'actions');
    expect(row).toHaveAttribute('data-align', 'end');
    expect(row).toHaveClass('ds-button-group-inner', 'ds-button-group-lg');
    expect(row.closest('.ds-button-group')).toHaveClass('mine');
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'data-size',
      'lg',
    );
  });

  it('keeps the default centre position and fills the row with fullWidth', () => {
    renderNucleon(
      <ButtonGroup fullWidth>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>,
    );
    const row = groupOf('One');

    expect(row).toHaveAttribute('data-position', 'center');
    expect(row.closest('.ds-button-group')).toHaveStyle({ width: '100%' });
  });

  it('keeps the title above and the description below the row', () => {
    renderNucleon(
      <ButtonGroup title="Period" description="Pick one">
        <Button>Day</Button>
      </ButtonGroup>,
    );

    expect(screen.getByRole('heading', { name: 'Period' })).toBeInTheDocument();
    expect(screen.getByText('Pick one').tagName).toBe('P');
  });

  it('turns a group of ButtonToggles into a Nucleon ToggleGroup that follows activated', () => {
    const Harness = () => {
      const [day, setDay] = useState('Day');
      return (
        <ButtonGroup>
          {['Day', 'Week'].map((label) => (
            <ButtonToggle
              key={label}
              activated={day === label}
              onClick={() => setDay(label)}
            >
              {label}
            </ButtonToggle>
          ))}
        </ButtonGroup>
      );
    };
    renderNucleon(<Harness />);
    const row = groupOf('Day');
    const day = screen.getByRole('button', { name: 'Day' });
    const week = screen.getByRole('button', { name: 'Week' });

    expect(row).toHaveAttribute('data-slot', 'toggle-group');
    expect(row).toHaveAttribute('data-variant', 'segment');
    expect(day).toHaveAttribute('aria-pressed', 'true');
    expect(week).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(week);
    expect(day).toHaveAttribute('aria-pressed', 'false');
    expect(week).toHaveAttribute('aria-pressed', 'true');
  });

  it('makes a ghost toggle group when every toggle is ghost', () => {
    renderNucleon(
      <ButtonGroup>
        <ButtonToggle type="ghost">Bold</ButtonToggle>
        <ButtonToggle type="ghost" activated>
          Italic
        </ButtonToggle>
      </ButtonGroup>,
    );

    expect(groupOf('Bold')).toHaveAttribute('data-variant', 'ghost');
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('keeps a mixed group in Actions', () => {
    renderNucleon(
      <ButtonGroup>
        <ButtonToggle>Day</ButtonToggle>
        <Button>Reset</Button>
      </ButtonGroup>,
    );

    expect(groupOf('Day')).toHaveAttribute('data-slot', 'actions');
  });

  it('warns once for splitMode, error and disabled', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <ButtonGroup splitMode error disabled>
        <Button>Save</Button>
      </ButtonGroup>,
    );

    for (const prop of ['splitMode', 'error', 'disabled']) {
      expect(warn).toHaveBeenCalledWith(expect.stringContaining(prop));
    }
    warn.mockRestore();
  });

  it('renders ButtonDivider as a vertical Nucleon separator', () => {
    renderNucleon(<ButtonDivider />);

    expect(screen.getByRole('separator')).toHaveAttribute(
      'data-orientation',
      'vertical',
    );
  });

  it('renders the legacy group without design="nucleon"', () => {
    renderWithProvider(
      <ButtonGroup>
        <Button>Save</Button>
      </ButtonGroup>,
    );

    expect(groupOf('Save')).not.toHaveAttribute('data-slot');
  });
});
