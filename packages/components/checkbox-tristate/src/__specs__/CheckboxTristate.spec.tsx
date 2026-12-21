import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import CheckboxTristate, { type CheckboxTristateChangeEvent } from '../index';

// jsdom has no PointerEvent; Base UI re-dispatches the control's click to its input as one.
beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', {
      configurable: true,
      value: MouseEvent,
    });
  }
});

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

describe('CheckboxTristate', () => {
  it('renders the legacy tristate checkbox in the legacy design', () => {
    const { container } = renderWithProvider(
      <CheckboxTristate checked={undefined}>Label</CheckboxTristate>,
    );

    expect(
      container.querySelector('.ds-checkbox-box-indeterminate'),
    ).not.toBeNull();
    expect(container.querySelector('[data-slot="choice"]')).toBeNull();
  });

  it('keeps ds-checkbox’s DOM contract under design="nucleon"', () => {
    expect(
      checkDesignContract({
        name: 'checkbox',
        Component: CheckboxTristate,
        props: { children: 'Label' },
        designs: ['nucleon'],
      }),
    ).toEqual(['[nucleon] data-testid does not reach the root']);
  });

  it('cycles through the Nucleon checkbox under design="nucleon"', () => {
    const onChange = vi.fn<(event: CheckboxTristateChangeEvent) => void>();
    renderNucleon(
      <CheckboxTristate defaultChecked={false} onChange={onChange}>
        Label
      </CheckboxTristate>,
    );
    const control = screen.getByRole('checkbox');

    expect(document.querySelector('[data-slot="choice"]')).not.toBeNull();
    fireEvent.click(control);
    fireEvent.click(control);
    expect(control).toHaveAttribute('aria-checked', 'mixed');
    fireEvent.click(control);

    expect(onChange.mock.calls.map(([event]) => event.target.checked)).toEqual(
      [true, undefined, false],
    );
  });
});
