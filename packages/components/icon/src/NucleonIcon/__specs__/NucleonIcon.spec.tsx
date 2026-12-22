import { fireEvent, screen } from '@testing-library/react';
import React, { createRef } from 'react';

import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import { IconContainer } from '../../Icon.styles';
import Icon, { AddM, GlobeClockM, ObjectFunnelM } from '../../index';
import { MAPPING, toIconSize } from '../NucleonIcon.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const root = () => document.querySelector('.ds-icon') as HTMLElement;
const nucleonIcon = () => root().querySelector('[data-slot="icon"]');

describe('NucleonIcon map', () => {
  it('reads a legacy size as px, and a CSS length as it is', () => {
    expect(toIconSize(undefined)).toBeUndefined();
    expect(toIconSize('')).toBeUndefined();
    expect(toIconSize(48)).toBe('48px');
    expect(toIconSize('96')).toBe('96px');
    expect(toIconSize('1.5em')).toBe('1.5em');
  });

  it('documents every mapped prop with its decision row', () => {
    for (const entry of Object.values(MAPPING)) {
      expect(entry).toMatch(/icon-\d\d/);
    }
  });
});

describe('NucleonIcon', () => {
  it('stays legacy outside the nucleon design', () => {
    renderWithProvider(<Icon component={<AddM />} />);

    expect(nucleonIcon()).toBeNull();
    expect(screen.getByTestId('ds-icon-add-m')).toBeInTheDocument();
  });

  it('keeps the legacy root div around a Nucleon Icon holding the glyph', () => {
    renderNucleon(<Icon component={<AddM />} />);

    expect(root().tagName).toBe('DIV');
    expect(root()).toHaveClass(String(IconContainer).slice(1));
    expect(nucleonIcon()).toContainElement(screen.getByTestId('ds-icon-add-m'));
  });

  it('keeps the glyph element’s own props', () => {
    renderNucleon(
      <Icon component={<AddM className="own" data-testid="own-glyph" />} />,
    );

    expect(screen.getByTestId('own-glyph')).toHaveClass('own');
    expect(screen.getByTestId('own-glyph')).toHaveAttribute(
      'focusable',
      'false',
    );
  });

  it('shows a node that is not a glyph as it is', () => {
    renderNucleon(<Icon component={<img alt="Logo" src="logo.png" />} />);

    const image = screen.getByAltText('Logo');
    expect(nucleonIcon()).toContainElement(image);
    expect(image).not.toHaveAttribute('focusable');
  });

  it('keeps an empty icon box without a glyph', () => {
    renderNucleon(<Icon />);

    expect(nucleonIcon()).toBeEmptyDOMElement();
  });

  it('loads a glyph by name', async () => {
    renderNucleon(<Icon iconName="VarTypeStringM" />);

    const glyph = await screen.findByTestId('ds-icon-var-type-string-m');
    expect(nucleonIcon()).toContainElement(glyph);
  });

  it('sizes the icon through Nucleon’s size property', () => {
    renderNucleon(<Icon component={<AddM />} size={48} />);
    expect(root().style.getPropertyValue('--nc-icon-size')).toBe('48px');
  });

  it('leaves the size to Nucleon when none is set', () => {
    renderNucleon(<Icon component={<AddM />} />);
    expect(root().style.getPropertyValue('--nc-icon-size')).toBe('');
  });

  it('colours the icon from color, over the caller’s style', () => {
    renderNucleon(
      <Icon
        component={<AddM />}
        color="var(--ds-color-icon-danger-default)"
        style={{ color: 'inherit', marginRight: 4 }}
      />,
    );

    expect(root().style.color).toBe('var(--ds-color-icon-danger-default)');
    expect(root().style.marginRight).toBe('4px');
    expect(root()).not.toHaveAttribute('color');
  });

  it('strokes the glyph with its colour when stroke is set with a colour', () => {
    renderNucleon(<Icon component={<AddM />} color="red" stroke />);
    const svg = screen.getByTestId('ds-icon-add-m');

    expect(declarationsFor(svg, { within: root() })).toContain(
      'stroke:currentColor',
    );
  });

  it('does not stroke without a colour, as legacy', () => {
    renderNucleon(<Icon component={<AddM />} stroke />);
    const svg = screen.getByTestId('ds-icon-add-m');

    expect(declarationsFor(svg, { within: root() })).not.toContain('stroke:');
  });

  it('names the icon from name, and keeps its title', () => {
    renderNucleon(<Icon component={<AddM />} name="Add" />);

    expect(root()).toHaveAttribute('title', 'Add');
    expect(screen.getByRole('img', { name: 'Add' })).toBe(nucleonIcon());
  });

  it('hides an unnamed icon from assistive technology', () => {
    renderNucleon(<Icon component={<AddM />} />);

    expect(nucleonIcon()).toHaveAttribute('aria-hidden', 'true');
  });

  it('keeps a click handler and its pointer on the root', () => {
    const onClick = vi.fn();
    renderNucleon(<Icon component={<AddM />} onClick={onClick} />);
    fireEvent.click(root());

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(declarationsFor(root())).toContain('cursor:pointer');
  });

  it('keeps the glyph’s SVG node when the props change', () => {
    const view = renderNucleon(<Icon component={<AddM />} color="red" />);
    const svg = screen.getByTestId('ds-icon-add-m');
    view.rerender(<Icon component={<AddM />} color="blue" size={32} />);

    expect(screen.getByTestId('ds-icon-add-m')).toBe(svg);
  });

  it('keeps an object icon’s own colours', () => {
    renderNucleon(<Icon component={<ObjectFunnelM />} color="red" />);
    const path = screen
      .getByTestId('ds-icon-object-funnel-m')
      .querySelector('path');

    expect(path?.getAttribute('style')).toMatch(/fill: var\(--ds-/);
  });

  it('keeps a stroke glyph’s fill="none" for the design bridge to honour', () => {
    renderNucleon(<Icon component={<GlobeClockM />} />);

    expect(screen.getByTestId('ds-icon-globe-clock-m')).toHaveAttribute(
      'fill',
      'none',
    );
  });

  it('forwards the ref to the root div', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(<Icon component={<AddM />} ref={ref} />);

    expect(ref.current).toBe(root());
  });
});

describe('Icon DOM contract', () => {
  it('keeps the root contract and the glyph test id in both designs', () => {
    expect(
      checkDesignContract({
        name: 'icon',
        Component: Icon,
        props: { component: <AddM /> },
        builtInTestIds: ['ds-icon-add-m'],
      }),
    ).toEqual([]);
  });
});
