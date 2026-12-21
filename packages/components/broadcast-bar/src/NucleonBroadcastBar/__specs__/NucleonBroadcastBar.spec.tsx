import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import Icon, { CheckM, WarningFillM } from '@synerise/ds-icon';

import BroadcastBar from '../../index';
import { mapBroadcastTone } from '../NucleonBroadcastBar.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const marker = (container: Element) =>
  container.querySelector('[data-slot="icon"]');

describe('mapBroadcastTone', () => {
  it.each([
    ['success', 'success'],
    ['warning', 'warning'],
    ['negative', 'destructive'],
  ] as const)('maps type %s to tone %s', (type, tone) => {
    expect(mapBroadcastTone(type)).toBe(tone);
  });
});

describe('BroadcastBar under design="nucleon"', () => {
  it('renders a Nucleon banner with the description and the type icon', () => {
    const { container } = renderNucleon(
      <BroadcastBar type="negative" description="Personal data is visible" />,
    );
    const banner = screen.getByRole('alert');

    expect(banner).toHaveAttribute('data-slot', 'message');
    expect(banner).toHaveAttribute('data-variant', 'banner');
    expect(banner).toHaveClass('ds-broadcast-bar');
    expect(banner).toHaveTextContent('Personal data is visible');
    expect(marker(container)?.querySelector('svg')).toBeInTheDocument();
  });

  it('keeps the button as an action', () => {
    renderNucleon(
      <BroadcastBar
        type="success"
        description="Saved"
        button={<button type="button">Undo</button>}
      />,
    );

    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
  });

  it.each([
    ['a bare glyph', <CheckM key="g" />],
    ['a legacy Icon', <Icon key="i" component={<WarningFillM />} />],
  ])('takes %s as the customIcon', (_, customIcon) => {
    const { container } = renderNucleon(
      <BroadcastBar type="success" customIcon={customIcon} />,
    );

    expect(marker(container)?.querySelector('svg')).toBeInTheDocument();
  });

  it('still shows a customIcon that is not a glyph', () => {
    renderNucleon(
      <BroadcastBar type="success" customIcon={<img alt="brand" src="" />} />,
    );

    expect(screen.getByAltText('brand')).toBeInTheDocument();
  });

  it('closes through a real button only with withClose and onCloseClick', () => {
    const onCloseClick = vi.fn();
    const { rerender } = renderNucleon(
      <BroadcastBar type="warning" withClose onCloseClick={onCloseClick} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onCloseClick).toHaveBeenCalledTimes(1);

    rerender(<BroadcastBar type="warning" onCloseClick={onCloseClick} />);
    expect(
      screen.queryByRole('button', { name: 'Dismiss' }),
    ).not.toBeInTheDocument();
  });
});
