import { act, fireEvent, screen } from '@testing-library/react';
import React, { createRef, type MutableRefObject, useState } from 'react';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { CheckS, SearchM } from '@synerise/ds-icon';

import type { AutocompleteInputHandle } from '../../Autocomplete.types';
import Autocomplete from '../../index';
import {
  dataAttributes,
  filterOptions,
  MAPPING,
  toAutoResizeBounds,
} from '../NucleonAutocomplete.map';

const { Option } = Autocomplete;
const COLORS = ['red', 'green', 'blue'].map((value) => ({ value }));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const input = () => screen.getByTestId('autocomplete-autosize-input');
const field = () => input().closest('[data-slot="field"]') as HTMLElement;

const Controlled = ({
  onChange,
  ...props
}: Partial<React.ComponentProps<typeof Autocomplete>>) => {
  const [value, setValue] = useState('');
  return (
    <Autocomplete
      options={COLORS}
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
    />
  );
};

describe('Autocomplete design contract', () => {
  // The legacy component has no ref, so only the adapter is checked.
  it('keeps the DOM contract', () => {
    expect(
      checkDesignContract({
        name: 'autocomplete',
        Component: Autocomplete,
        props: { options: COLORS },
        builtInTestIds: ['autocomplete-autosize-input'],
        statics: ['Option'],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });

  it('keeps Autocomplete.Option in the legacy design', () => {
    renderWithProvider(
      <Autocomplete open value="">
        <Option value="red">Red</Option>
      </Autocomplete>,
    );

    expect(input().tagName).toBe('INPUT');
    expect(input().closest('[data-slot="field"]')).toBeNull();
    expect(screen.getAllByTestId('autocomplete-option')).toHaveLength(1);
  });
});

describe('Autocomplete under design="nucleon"', () => {
  it('renders the typed text in a Nucleon field, with the combobox semantics', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(
      <Autocomplete
        ref={ref}
        id="country"
        placeholder="Country"
        maxLength={20}
        defaultValue="Po"
        options={COLORS}
      />,
    );

    expect(input().getAttribute('data-slot')).toBe('field-control');
    expect(input().getAttribute('role')).toBe('combobox');
    expect(input().getAttribute('aria-autocomplete')).toBe('list');
    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(input().getAttribute('autocomplete')).toBe('off');
    expect(input().getAttribute('id')).toBe('country');
    expect(input().getAttribute('placeholder')).toBe('Country');
    expect(input().getAttribute('maxlength')).toBe('20');
    expect((input() as HTMLInputElement).value).toBe('Po');
    expect(ref.current?.classList.contains('ds-autocomplete')).toBe(true);
  });

  it('keeps label, description and error in the form-field frame', () => {
    renderNucleon(
      <Autocomplete
        label="Label"
        description="Description"
        errorText="Error"
        options={COLORS}
      />,
    );

    expect(screen.getByText('Label')).toBeTruthy();
    expect(screen.getByText('Description')).toBeTruthy();
    expect(screen.getByText('Error')).toBeTruthy();
    expect(field().hasAttribute('data-invalid')).toBe(true);
  });

  it('maps error, disabled and readOnly onto the field', () => {
    const { rerender } = renderNucleon(
      <Autocomplete error options={COLORS} />,
    );
    expect(field().hasAttribute('data-invalid')).toBe(true);

    rerender(<Autocomplete disabled options={COLORS} />);
    expect(field().hasAttribute('data-disabled')).toBe(true);
    expect((input() as HTMLInputElement).disabled).toBe(true);

    rerender(<Autocomplete readOnly options={COLORS} />);
    expect(field().hasAttribute('data-readonly')).toBe(true);
    expect((input() as HTMLInputElement).readOnly).toBe(true);
  });

  it('opens on focus and lists the options in the legacy list', () => {
    const onDropdownVisibleChange = vi.fn();
    renderNucleon(
      <Autocomplete
        options={COLORS}
        onDropdownVisibleChange={onDropdownVisibleChange}
      />,
    );

    fireEvent.focus(input());

    expect(onDropdownVisibleChange).toHaveBeenCalledWith(true);
    expect(input().getAttribute('aria-expanded')).toBe('true');
    expect(screen.getAllByTestId('autocomplete-option')).toHaveLength(3);
  });

  it('does not open while read-only', () => {
    const onDropdownVisibleChange = vi.fn();
    renderNucleon(
      <Autocomplete
        readOnly
        options={COLORS}
        onDropdownVisibleChange={onDropdownVisibleChange}
      />,
    );

    fireEvent.focus(input());

    expect(onDropdownVisibleChange).not.toHaveBeenCalled();
    expect(screen.queryByTestId('autocomplete-option')).toBeNull();
  });

  it('reports typing through onSearch and onChange, and a pick through onSelect', async () => {
    const onSearch = vi.fn();
    const onChange = vi.fn();
    const onSelect = vi.fn();
    renderNucleon(
      <Controlled onSearch={onSearch} onChange={onChange} onSelect={onSelect} />,
    );

    fireEvent.change(input(), { target: { value: 'gr' } });

    expect(onSearch).toHaveBeenCalledWith('gr');
    expect(onChange).toHaveBeenLastCalledWith('gr');

    await act(async () => {
      fireEvent.click(screen.getByText('green'));
    });

    expect(onSelect).toHaveBeenCalledWith('green');
    expect(onChange).toHaveBeenLastCalledWith('green');
    expect((input() as HTMLInputElement).value).toBe('green');
    expect(input().getAttribute('aria-expanded')).toBe('false');
  });

  it('picks the first enabled option on Enter', () => {
    const onSelect = vi.fn();
    renderNucleon(
      <Autocomplete
        options={[{ value: 'red', disabled: true }, { value: 'green' }]}
        onSelect={onSelect}
      />,
    );

    fireEvent.focus(input());
    fireEvent.keyDown(input(), { key: 'Enter' });

    expect(onSelect).toHaveBeenCalledWith('green');
  });

  it('keeps Enter to itself with defaultActiveFirstOption off', () => {
    const onSelect = vi.fn();
    renderNucleon(
      <Autocomplete
        options={COLORS}
        defaultActiveFirstOption={false}
        onSelect={onSelect}
      />,
    );

    fireEvent.focus(input());
    fireEvent.keyDown(input(), { key: 'Enter' });

    expect(onSelect).not.toHaveBeenCalled();
  });

  it('filters by the typed text with filterOption', () => {
    renderNucleon(<Controlled filterOption />);

    fireEvent.change(input(), { target: { value: 'bl' } });

    expect(screen.getAllByTestId('autocomplete-option')).toHaveLength(1);
    expect(screen.getByText('blue')).toBeTruthy();
  });

  it('shows notFoundContent when nothing is left', () => {
    renderNucleon(<Controlled filterOption notFoundContent="No match" />);

    fireEvent.change(input(), { target: { value: 'xyz' } });

    expect(screen.getByTestId('autocomplete-not-found').textContent).toBe(
      'No match',
    );
  });

  it('clears the text with a Nucleon ghost button', () => {
    const onChange = vi.fn();
    const onSearch = vi.fn();
    renderNucleon(
      <Controlled allowClear onChange={onChange} onSearch={onSearch} />,
    );

    expect(screen.queryByTestId('autocomplete-clear')).toBeNull();

    fireEvent.change(input(), { target: { value: 'red' } });
    const clear = screen.getByTestId('autocomplete-clear');

    expect(clear.getAttribute('aria-label')).toBe('clear');
    expect(clear.querySelector('[data-slot="icon"]')).not.toBeNull();

    fireEvent.click(clear);

    expect(onSearch).toHaveBeenLastCalledWith('');
    expect(onChange).toHaveBeenLastCalledWith('');
    expect((input() as HTMLInputElement).value).toBe('');
  });

  it('renders the caller’s icons at the end of the field, in the outer design', () => {
    renderNucleon(
      <Autocomplete
        options={COLORS}
        icon1={<Icon component={<SearchM />} />}
        icon1Tooltip="Search"
      />,
    );
    const icons = field().querySelector('.ds-autocomplete-icons');

    expect(icons?.getAttribute('data-slot')).toBe('field-addon');
    expect(icons?.querySelector('[data-slot="icon"]')).not.toBeNull();
  });

  it('gives option labels and notFoundContent the outer design inside the legacy list', () => {
    renderNucleon(
      <Autocomplete open value="">
        <Option value="done">
          <Icon component={<CheckS />} />
          Done
        </Option>
      </Autocomplete>,
    );
    const option = screen.getByTestId('autocomplete-option');

    // The row is the legacy ds-list-item; the caller's icon is a Nucleon one.
    expect(option.classList.contains('ds-list-item')).toBe(true);
    expect(option.querySelector('[data-slot="icon"]')).not.toBeNull();
  });

  it('follows a controlled open', () => {
    const { rerender } = renderNucleon(
      <Autocomplete open={false} options={COLORS} />,
    );
    expect(screen.queryByTestId('autocomplete-option')).toBeNull();

    rerender(<Autocomplete open options={COLORS} />);
    expect(screen.getAllByTestId('autocomplete-option')).toHaveLength(3);
  });

  it('hands the input handle to handleInputRef', () => {
    let handle: MutableRefObject<AutocompleteInputHandle | null> | undefined;
    renderNucleon(
      <Autocomplete
        options={COLORS}
        handleInputRef={(ref) => {
          handle = ref;
        }}
      />,
    );

    expect(handle?.current?.input).toBe(input());
    act(() => handle?.current?.focus());
    expect(document.activeElement).toBe(input());
  });

  it('keeps the legacy root width', () => {
    const { rerender } = renderNucleon(<Autocomplete options={COLORS} />);
    const root = input().closest('.ds-autocomplete') as HTMLElement;
    expect(getComputedStyle(root).width).toBe('200px');

    rerender(<Autocomplete options={COLORS} autoResize />);
    expect(getComputedStyle(root).width).toBe('100%');
  });
});

describe('NucleonAutocomplete.map', () => {
  it('filters only when asked', () => {
    expect(filterOptions(COLORS, 're')).toBe(COLORS);
    expect(filterOptions(COLORS, 're', false)).toBe(COLORS);
    expect(filterOptions(COLORS, '', true)).toBe(COLORS);
    expect(filterOptions(COLORS, 'RE', true)).toEqual([
      { value: 'red' },
      { value: 'green' },
    ]);
    expect(
      filterOptions(COLORS, 'x', (_query, option) => option.value === 'blue'),
    ).toEqual([{ value: 'blue' }]);
  });

  it('matches a string label too', () => {
    expect(
      filterOptions([{ value: 'pl', label: 'Poland' }], 'pol', true),
    ).toHaveLength(1);
  });

  it('turns autoResize into the box bounds', () => {
    expect(toAutoResizeBounds()).toBeUndefined();
    expect(toAutoResizeBounds(true)).toBeUndefined();
    expect(toAutoResizeBounds({ minWidth: '80px', maxWidth: '300px' })).toEqual(
      { minWidth: '80px', maxWidth: '300px' },
    );
    expect(toAutoResizeBounds({ minWidth: '80px', stretchToFit: true })).toEqual(
      { minWidth: '80px', maxWidth: '100%' },
    );
  });

  it('keeps only the data-* attributes', () => {
    expect(dataAttributes({ 'data-testid': 'a', title: 'b' })).toEqual({
      'data-testid': 'a',
    });
  });

  it('lists every decision', () => {
    expect(MAPPING.length).toBeGreaterThan(10);
  });
});
