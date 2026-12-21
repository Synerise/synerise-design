import { screen } from '@testing-library/react';
import React from 'react';

import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { ArrowUpM } from '@synerise/ds-icon';

import ShortCuts from '../../index';
import { mapKbdTone } from '../NucleonShortCuts.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

describe('mapKbdTone', () => {
  it.each([
    [undefined, 'default'],
    ['light', 'default'],
    ['dark', 'inherit'],
  ] as const)('maps color %s to tone %s', (color, tone) => {
    expect(mapKbdTone(color)).toBe(tone);
  });
});

describe('ShortCuts design contract', () => {
  // The legacy cap has no ref and no root class, so only the adapter is checked.
  it('keeps the DOM contract under design="nucleon"', () => {
    expect(
      checkDesignContract({
        name: 'short-cuts',
        Component: ShortCuts,
        props: { children: 'K' },
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('ShortCuts under design="nucleon"', () => {
  it('renders a Nucleon kbd with the text', () => {
    renderNucleon(<ShortCuts color="dark">Esc</ShortCuts>);
    const cap = screen.getByText('Esc');

    expect(cap.tagName).toBe('KBD');
    expect(cap).toHaveAttribute('data-tone', 'inherit');
  });

  it.each([
    ['a bare glyph', <ArrowUpM key="g" />],
    ['a legacy Icon', <Icon key="i" component={<ArrowUpM />} />],
  ])('turns %s into a 16 px Nucleon icon', (_, icon) => {
    const { container } = renderNucleon(<ShortCuts icon={icon} />);
    const cap = container.querySelector('kbd');

    expect(cap?.querySelector('[data-slot="icon"] svg')).toBeInTheDocument();
    expect(declarationsFor(cap)).toContain('--nc-icon-size:16px');
  });
});
