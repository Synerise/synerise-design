import { fireEvent, screen } from '@testing-library/react';
import React, { type ReactNode, useState } from 'react';
import { FormattedMessage } from 'react-intl';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { SearchM } from '@synerise/ds-icon';

import SearchBar from '../../SearchBar';
import { PlaceholderWrapper, SearchBarWrapper } from '../../SearchBar.styles';
import { hasClearButton, MAPPING } from '../NucleonSearchBar.map';

const renderNucleon = (ui: ReactNode) =>
  renderWithProvider(ui, undefined, { design: 'nucleon' });

const staticClass = (component: object) => String(component).slice(1);
const root = () => document.querySelector('[data-slot="field"]');
const input = () => screen.getByRole('textbox') as HTMLInputElement;
const noop = () => {};

describe('NucleonSearchBar map', () => {
  it('names every legacy prop once', () => {
    const was = MAPPING.map((row) => row.was);
    expect(new Set(was).size).toBe(was.length);
  });

  it('shows the clear button with onClearInput and a value or a prefix', () => {
    expect(hasClearButton({ value: 'a' })).toBe(false);
    expect(hasClearButton({ onClearInput: noop, value: '' })).toBe(false);
    expect(hasClearButton({ onClearInput: noop, value: 'a' })).toBe(true);
    expect(
      hasClearButton({ onClearInput: noop, value: '', valuePrefix: 'Name:' }),
    ).toBe(true);
  });
});

describe('NucleonSearchBar', () => {
  it('keeps the DOM contract (the legacy root never had ds-search-bar)', () => {
    const props = { value: '', placeholder: 'Search', onSearchChange: noop };
    expect(
      checkDesignContract({
        name: 'search-bar',
        Component: SearchBar,
        props,
        designs: ['nucleon'],
      }),
    ).toEqual([]);
    expect(
      checkDesignContract({
        name: 'search-bar',
        Component: SearchBar,
        props,
        designs: ['legacy'],
      }),
    ).toEqual(['[legacy] the root lacks the ds-search-bar class']);
  });

  it('renders a Nucleon field that keeps the legacy hooks', () => {
    renderNucleon(
      <SearchBar value="" placeholder="Search" onSearchChange={noop} />,
    );
    const field = root();
    expect(field).toHaveClass('ds-search-bar', staticClass(SearchBarWrapper));
    expect(field).toHaveAttribute('data-testid', 'input-wrapper');
    expect(field?.querySelector('[data-slot="field-addon"]')).toBeNull();
    expect(
      screen.getByTestId('input-wrapper').querySelector('input'),
    ).toBe(input());
  });

  it('uses a text placeholder as the input’s own, and names the input by it', () => {
    const onSearchChange = vi.fn();
    renderNucleon(
      <SearchBar
        value=""
        placeholder="Search profiles"
        onSearchChange={onSearchChange}
      />,
    );
    expect(input()).toHaveAttribute('placeholder', 'Search profiles');
    expect(screen.getByRole('textbox', { name: 'Search profiles' })).toBe(
      input(),
    );
    fireEvent.change(input(), { target: { value: 'ann' } });
    expect(onSearchChange).toHaveBeenCalledWith('ann');
  });

  it('lays a node placeholder over the empty input, and names the input by it', () => {
    const { rerender } = renderNucleon(
      <SearchBar
        value=""
        placeholder={
          <span>
            Search or type <kbd>/</kbd>
          </span>
        }
        onSearchChange={noop}
      />,
    );
    const overlay = document.querySelector('.ds-search-bar-placeholder');
    expect(overlay).toHaveClass(staticClass(PlaceholderWrapper));
    expect(overlay).toHaveAttribute('aria-hidden', 'true');
    expect(overlay).not.toHaveAttribute('hidden');
    expect(input()).not.toHaveAttribute('placeholder');
    expect(input()).toHaveAttribute('aria-labelledby', overlay?.id);
    expect(
      screen.getByRole('textbox', { name: 'Search or type /' }),
    ).toBeInTheDocument();

    rerender(
      <SearchBar
        value="ann"
        placeholder={<span>Search</span>}
        onSearchChange={noop}
      />,
    );
    expect(document.querySelector('.ds-search-bar-placeholder')).toHaveAttribute(
      'hidden',
    );
  });

  it('puts the icon and the prefix in the leading addon', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <SearchBar
        value=""
        placeholder="Search"
        onSearchChange={noop}
        iconLeft={<Icon component={<SearchM />} color="red" />}
        valuePrefix="Name:"
      />,
    );
    const addon = root()?.querySelector(
      '[data-slot="field-addon"][data-side="leading"]',
    );
    expect(addon?.querySelector('[data-slot="icon"] svg')).not.toBeNull();
    expect(addon).toHaveTextContent('Name:');
    expect(
      warn.mock.calls.some(([m]) => String(m).includes('icon color / size')),
    ).toBe(true);
    warn.mockRestore();
  });

  it('clears through a ghost button in clear-btn and keeps the focus in the input', () => {
    const onClearInput = vi.fn();
    renderNucleon(
      <SearchBar
        value="ann"
        placeholder="Search"
        onSearchChange={noop}
        onClearInput={onClearInput}
      />,
    );
    const wrapper = screen.getByTestId('clear-btn');
    expect(wrapper.tagName).toBe('DIV');
    const button = screen.getByRole('button', { name: 'Clear' });
    expect(wrapper).toContainElement(button);
    expect(button).toHaveAttribute('data-testid', 'popover-tooltip-trigger');
    expect(fireEvent.mouseDown(button)).toBe(false);
    fireEvent.click(button);
    expect(onClearInput).toHaveBeenCalledTimes(1);
    expect(input()).toHaveFocus();
  });

  it('names the clear button by a text clearTooltip', () => {
    renderNucleon(
      <SearchBar
        value="ann"
        placeholder="Search"
        onSearchChange={noop}
        onClearInput={noop}
        clearTooltip="Wyczyść"
      />,
    );
    expect(screen.getByRole('button', { name: 'Wyczyść' })).toBeInTheDocument();
  });

  it('names the clear button by a node clearTooltip', () => {
    renderNucleon(
      <SearchBar
        value="ann"
        placeholder="Search"
        onSearchChange={noop}
        onClearInput={noop}
        clearTooltip={<FormattedMessage id="X" defaultMessage="Reset" />}
      />,
    );
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
  });

  it('shows no clear button without onClearInput or without a value', () => {
    renderNucleon(
      <SearchBar value="" placeholder="Search" onSearchChange={noop} onClearInput={noop} />,
    );
    expect(screen.queryByTestId('clear-btn')).toBeNull();
  });

  it('reports the input once per handleInputRef callback', () => {
    const handleInputRef = vi.fn();
    const Host = () => {
      const [query, setQuery] = useState('');
      return (
        <SearchBar
          value={query}
          placeholder="Search"
          onSearchChange={setQuery}
          handleInputRef={handleInputRef}
        />
      );
    };
    renderNucleon(<Host />);
    fireEvent.change(input(), { target: { value: 'a' } });
    fireEvent.change(input(), { target: { value: 'ab' } });
    expect(handleInputRef).toHaveBeenCalledTimes(1);
    expect(handleInputRef.mock.calls[0][0].current).toBe(input());
  });

  it('focuses the input on mount, after the delay when one is set', () => {
    vi.useFakeTimers();
    renderNucleon(
      <SearchBar
        value=""
        placeholder="Search"
        onSearchChange={noop}
        autofocus
        autofocusDelay={50}
      />,
    );
    expect(input()).not.toHaveFocus();
    vi.advanceTimersByTime(50);
    expect(input()).toHaveFocus();
    vi.useRealTimers();
  });

  it('focuses the input at once without a delay', () => {
    renderNucleon(
      <SearchBar value="" placeholder="Search" onSearchChange={noop} autofocus />,
    );
    expect(input()).toHaveFocus();
  });

  it('marks the root is-focused while the input has the focus', () => {
    renderNucleon(
      <SearchBar value="" placeholder="Search" onSearchChange={noop} />,
    );
    fireEvent.focus(input());
    expect(root()).toHaveClass('is-focused');
    fireEvent.blur(input());
    expect(root()).not.toHaveClass('is-focused');
  });

  it('disables the field and the input', () => {
    renderNucleon(
      <SearchBar value="" placeholder="Search" onSearchChange={noop} disabled />,
    );
    expect(root()).toHaveAttribute('data-disabled');
    expect(input()).toBeDisabled();
  });

  it('warns once that borderRadius is dropped', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <SearchBar
        value=""
        placeholder="Search"
        onSearchChange={noop}
        borderRadius
      />,
    );
    expect(
      warn.mock.calls.some(([m]) =>
        String(m).includes('ds-search-bar borderRadius'),
      ),
    ).toBe(true);
    warn.mockRestore();
  });
});
