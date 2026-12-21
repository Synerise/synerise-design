import React from 'react';

import { useDesign } from '@synerise/ds-core';
import { renderWithProvider } from '@synerise/ds-core/testing';
import { screen } from '@testing-library/react';

import { Popover, PopoverContent, PopoverTrigger } from '../index';

const DesignProbe = () => <span data-testid="probe">{useDesign()}</span>;

const renderOpen = (design: 'legacy' | 'nucleon') =>
  renderWithProvider(
    <Popover open testId="design">
      <PopoverTrigger>
        <button type="button">trigger</button>
      </PopoverTrigger>
      <PopoverContent>
        <DesignProbe />
      </PopoverContent>
    </Popover>,
    undefined,
    { design },
  );

describe('Popover under the nucleon design', () => {
  it('keeps its legacy engine: the bare floating-ui layer, no Nucleon surface', () => {
    renderOpen('nucleon');
    const layer = screen.getByTestId('probe').closest('[data-popover-content]');

    expect(layer).toBeInTheDocument();
    expect(layer?.closest('[data-floating-ui-portal]')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="popup"]')).toBeNull();
  });

  it.each([
    'legacy',
    'nucleon',
  ] as const)('leaves the caller content in the %s design', (design) => {
    renderOpen(design);

    expect(screen.getByTestId('probe')).toHaveTextContent(design);
  });
});
