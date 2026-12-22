import React, { type ReactNode } from 'react';
import styled from 'styled-components';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { FileM } from '@synerise/ds-icon';

import {
  CardWrapper,
  Container,
  Description,
  IconWrapper,
  Main,
  Title,
} from '../../CardSelect.styles';
import { CardSelectGroupWrapper } from '../../CardSelectGroup/CardSelectGroup.styles';
import CardSelect, { CardSelectGroup } from '../../index';
import {
  droppedProps,
  hasNucleonIcon,
  MAPPING,
  toNucleonAlign,
  toNucleonSize,
} from '../NucleonCardSelect.map';

const renderNucleon = (ui: ReactNode) =>
  renderWithProvider(ui, undefined, { design: 'nucleon' });

const staticClass = (component: object) => String(component).slice(1);
const card = () => document.querySelector('[data-slot="card-select"]');
const checkbox = () => screen.getByRole('checkbox');
const slot = (name: string) =>
  document.querySelector(`[data-slot="card-select-${name}"]`);

afterEach(() => vi.restoreAllMocks());

describe('NucleonCardSelect map', () => {
  it('names every legacy prop once', () => {
    const was = MAPPING.map((row) => row.was);
    expect(new Set(was).size).toBe(was.length);
  });

  it('maps size and position', () => {
    expect(toNucleonSize('small')).toBe('sm');
    expect(toNucleonSize('medium')).toBe('md');
    expect(toNucleonSize(undefined)).toBe('md');
    expect(toNucleonAlign('left')).toBe('start');
    expect(toNucleonAlign('right')).toBe('end');
    expect(toNucleonAlign(undefined)).toBe('center');
  });

  it('draws glyphs only', () => {
    expect(hasNucleonIcon(undefined)).toBe(true);
    expect(hasNucleonIcon(<FileM />)).toBe(true);
    expect(hasNucleonIcon(<Icon component={<FileM />} />)).toBe(true);
    expect(hasNucleonIcon('ad-simple-push-l')).toBe(false);
    expect(hasNucleonIcon(<img alt="" src="x.png" />)).toBe(false);
  });

  it('lists the props it drops', () => {
    expect(droppedProps({})).toEqual([]);
    expect(droppedProps({ iconSize: 32, tickSize: 20, raised: true })).toEqual(
      ['iconSize', 'tickSize', 'raised'],
    );
  });
});

describe('NucleonCardSelect', () => {
  it('keeps the same contract as the legacy card', () => {
    const props = { title: 'Card' };
    const legacy = checkDesignContract({
      name: 'card-select',
      Component: CardSelect,
      props,
      designs: ['legacy'],
    });
    const nucleon = checkDesignContract({
      name: 'card-select',
      Component: CardSelect,
      props,
      designs: ['nucleon'],
    });
    expect(nucleon).toEqual(
      legacy.map((violation) => violation.replace('[legacy]', '[nucleon]')),
    );
  });

  it('keeps the two legacy divs, their hooks and the value attribute', () => {
    renderNucleon(<CardSelect className="mine" title="Card" value />);
    const container = card()?.parentElement as HTMLElement;
    const wrapper = container.parentElement as HTMLElement;
    expect(wrapper.tagName).toBe('DIV');
    expect(wrapper).toHaveClass(
      'ds-card-select-wrapper',
      staticClass(CardWrapper),
    );
    expect(container.tagName).toBe('DIV');
    expect(container).toHaveClass(
      'ds-card-select',
      'mine',
      staticClass(Container),
    );
    expect(container).toHaveAttribute('value', 'true');
  });

  it('puts the legacy hooks on the Nucleon parts', () => {
    renderNucleon(
      <CardSelect title="Card" description="Text" icon={<FileM />} />,
    );
    expect(slot('control')).toHaveClass('ds-card-select-tick');
    expect(slot('icon')).toHaveClass(staticClass(IconWrapper));
    expect(slot('text')).toHaveClass(staticClass(Main));
    expect(screen.getByText('Card')).toHaveClass(staticClass(Title));
    expect(screen.getByText('Text')).toHaveClass(staticClass(Description));
  });

  it('keeps the root node and a styled() override on the card', () => {
    const Styled = styled(CardSelect)`
      outline-offset: 5px;
    `;
    const view = renderNucleon(<Styled title="A" />);
    const before = card()?.parentElement;
    expect(declarationsFor(before as HTMLElement)).toContain(
      'outline-offset:5px',
    );
    view.rerender(<Styled title="B" />);
    expect(card()?.parentElement).toBe(before);
  });

  it('calls onChange with the toggled value on a click anywhere', async () => {
    const onChange = vi.fn();
    renderNucleon(<CardSelect title="Card" onChange={onChange} />);
    await userEvent.click(screen.getByText('Card'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(checkbox()).toHaveAttribute('aria-checked', 'false');
  });

  it('calls onClick in place of onChange', async () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    renderNucleon(
      <CardSelect title="Card" value onChange={onChange} onClick={onClick} />,
    );
    await userEvent.click(screen.getByText('Card'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  // Base UI's checkbox builds a PointerEvent on a direct click, which jsdom lacks: clicks go
  // through the label here, and the browser check covers the control itself.
  it('is a checkbox named by its title, in the tab order', () => {
    renderNucleon(<CardSelect title="Card" value />);
    const control = screen.getByRole('checkbox', { name: 'Card' });
    expect(control).toHaveAttribute('aria-checked', 'true');
    expect(control).toHaveAttribute('tabindex', '0');
  });

  it('never changes when disabled, and shows error as invalid', async () => {
    const onChange = vi.fn();
    renderNucleon(
      <CardSelect title="Card" disabled error onChange={onChange} />,
    );
    await userEvent.click(screen.getByText('Card'));
    expect(onChange).not.toHaveBeenCalled();
    expect(card()).toHaveAttribute('data-disabled');
    expect(checkbox()).toHaveAttribute('aria-invalid', 'true');
  });

  it('maps size and position, and hides the description in small cards', () => {
    const view = renderNucleon(
      <CardSelect
        title="Card"
        description="Text"
        size="small"
        elementsPosition="left"
      />,
    );
    expect(card()).toHaveAttribute('data-size', 'sm');
    expect(card()).toHaveAttribute('data-align', 'start');
    expect(screen.queryByText('Text')).toBeNull();
    view.rerender(<CardSelect title="Card" description="Text" />);
    expect(card()).toHaveAttribute('data-size', 'md');
    expect(screen.getByText('Text')).toBeInTheDocument();
  });

  it('hides the indicator without tickVisible and keeps the control', () => {
    renderNucleon(<CardSelect title="Card" tickVisible={false} />);
    expect(card()).toHaveAttribute('data-indicator', 'hidden');
    expect(checkbox()).toBeInTheDocument();
  });

  it('puts the custom tick in the aside corner', () => {
    renderNucleon(
      <CardSelect
        title="Card"
        customTickVisible
        customTickVisibleComponent={<b data-testid="custom" />}
      />,
    );
    expect(slot('aside')).toContainElement(screen.getByTestId('custom'));
  });

  it('turns the icon into the illustration glyph', () => {
    renderNucleon(<CardSelect title="Card" icon={<Icon component={<FileM />} />} />);
    expect(slot('icon')?.querySelector('svg')).not.toBeNull();
  });

  it('shows the info tooltip title in a named info button', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    renderNucleon(
      <CardSelect
        title="Card"
        infoTooltipProps={{ title: 'Help', placement: 'top' }}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'More information' }),
    ).toHaveAttribute('data-slot', 'card-select-info');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('ds-card-select infoTooltipProps'),
    );
  });

  it('names the info button in the DSProvider locale', () => {
    renderWithProvider(
      <CardSelect title="Card" infoTooltipProps={{ title: 'Help' }} />,
      undefined,
      { design: 'nucleon', locale: 'pl-PL' },
    );
    expect(
      screen.getByRole('button', { name: 'Więcej informacji' }),
    ).toBeInTheDocument();
  });

  it('renders a small tag inside the card', () => {
    renderNucleon(<CardSelect title="Card" tagProps={{ name: 'New' }} />);
    expect(slot('tag')).toHaveTextContent('New');
    expect(slot('tag')?.querySelector('[data-slot="tag"]')).toHaveAttribute(
      'data-size',
      'sm',
    );
  });

  it('warns once about the props Nucleon ignores', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    renderNucleon(
      <CardSelect title="Card" icon={<FileM />} iconSize={32} raised />,
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('ds-card-select iconSize'),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('ds-card-select raised'),
    );
  });

  it('fills the height of its cell with stretchToFit', () => {
    renderNucleon(<CardSelect title="Card" stretchToFit />);
    const container = card()?.parentElement as HTMLElement;
    expect(declarationsFor(container.parentElement as HTMLElement)).toContain(
      'height:100%',
    );
  });

  it('renders the legacy card for an icon that is not a glyph', () => {
    renderNucleon(
      <CardSelect
        icon="ad-simple-push-l"
        value
        title={<Icon component={<FileM />} data-testid="title-icon" />}
      />,
    );
    expect(card()).toBeNull();
    const tick = document.querySelector('.ds-card-select-tick');
    // The legacy internals stay legacy; the caller's title keeps the outer design.
    expect(tick?.querySelector('[data-slot="icon"]')).toBeNull();
    expect(tick?.querySelector('.ds-icon')).not.toBeNull();
    expect(
      document.querySelector('.ds-card-select [data-slot="icon"] svg'),
    ).not.toBeNull();
  });
});

describe('NucleonCardSelectGroup', () => {
  it('lays independent cards in columns on Nucleon gaps', async () => {
    const onChange = vi.fn();
    renderNucleon(
      <CardSelectGroup
        className="mine"
        size="small"
        columns={3}
        items={[
          { key: 'a', title: 'A', onChange },
          { key: 'b', title: 'B', value: true },
        ]}
      />,
    );
    const group = document.querySelector(
      `.${staticClass(CardSelectGroupWrapper)}`,
    ) as HTMLElement;
    expect(group).toHaveClass('mine');
    const css = declarationsFor(group);
    expect(css).toContain('grid-template-columns:repeat(3,minmax(0,1fr))');
    expect(css).toContain('gap:var(--nucleon-space-4)');
    expect(document.querySelectorAll('[data-slot="card-select"]')).toHaveLength(
      2,
    );
    expect(
      document.querySelectorAll('[data-slot="card-select"][data-size="sm"]'),
    ).toHaveLength(2);
    await userEvent.click(screen.getByText('A'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getAllByRole('checkbox')[1]).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('puts every card in one row when columns is null', () => {
    renderNucleon(
      <CardSelectGroup columns={null}>
        <CardSelect title="A" />
        <CardSelect title="B" />
      </CardSelectGroup>,
    );
    const group = document.querySelector(
      `.${staticClass(CardSelectGroupWrapper)}`,
    ) as HTMLElement;
    expect(declarationsFor(group)).toContain(
      'grid-template-columns:repeat(2,minmax(0,1fr))',
    );
    expect(declarationsFor(group)).toContain('gap:var(--nucleon-space-5)');
  });
});
