import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import React, { createRef, type ReactElement } from 'react';

import Button from '@synerise/ds-button';
import { designCompatWarning } from '@synerise/ds-core';
import { renderWithProvider } from '@synerise/ds-core/testing';

import Select from '../../index';
import type { SelectOption, SelectProps } from '../../Select.types';
import {
  compatNotes,
  contentStyle,
  dropdownZIndex,
  labelText,
  MAPPING,
  rowContent,
  truncateLabel,
  usesCombobox,
} from '../NucleonSelect.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const OPTIONS: SelectOption[] = [
  { value: 'insta', label: 'Instagram' },
  { value: 'fb', label: 'Facebook' },
  { value: 'x', label: 'X', disabled: true },
];

const renderNucleon = (node: ReactElement) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const trigger = () => document.querySelector<HTMLElement>('.ds-select');
const openList = async () => {
  const node = trigger();
  if (!node) {
    throw new Error('no trigger');
  }
  await act(async () => {
    fireEvent.pointerDown(node, { pointerType: 'mouse', button: 0 });
    fireEvent.mouseDown(node, { button: 0 });
    fireEvent.click(node);
  });
  await waitFor(() =>
    expect(document.querySelector('.ds-select-dropdown')).not.toBeNull(),
  );
};
const option = (name: string) =>
  screen
    .getAllByTestId('select-option')
    .find((row) => row.textContent?.includes(name)) as HTMLElement;

describe('NucleonSelect map', () => {
  it('routes a plain list to Select and the rest to Combobox', () => {
    expect(usesCombobox({})).toBe(false);
    expect(usesCombobox({ mode: 'multiple' })).toBe(true);
    expect(usesCombobox({ showSearch: true })).toBe(true);
    expect(usesCombobox({ allowClear: true })).toBe(true);
    expect(usesCombobox({ loading: false })).toBe(true);
    expect(usesCombobox({ onPopupScroll: () => undefined })).toBe(true);
  });

  it('names the props Nucleon drops', () => {
    expect(
      compatNotes({
        grey: true,
        showArrow: false,
        clearIcon: <span />,
        suffixIcon: <span />,
        size: 'large',
        maxTagCount: 'responsive',
        maxLength: 3,
        listItemHeight: 40,
      }).map((note) => note.prop),
    ).toEqual([
      'grey',
      'showArrow',
      'clearIcon',
      'suffixIcon',
      'size',
      'maxTagCount',
      'maxLength',
      'listItemHeight',
    ]);
    expect(compatNotes({ size: 'middle', maxTagCount: 2 })).toEqual([]);
  });

  it('moves the dropdown zIndex to the layer host and fixes a numeric width', () => {
    expect(
      contentStyle({
        dropdownStyle: { zIndex: 5, minWidth: 300 },
        dropdownMatchSelectWidth: 220,
      }),
    ).toEqual({ minWidth: 0, width: 220 });
    expect(contentStyle({ dropdownMatchSelectWidth: false })).toBeUndefined();
    expect(dropdownZIndex({ zIndex: 5 })).toBe(5);
    expect(dropdownZIndex({ zIndex: 'auto' })).toBeUndefined();
  });

  it('keeps the legacy row, tag and label text rules', () => {
    expect(rowContent({ value: 'a', label: 'A', children: 'Rich' })).toBe(
      'Rich',
    );
    expect(rowContent({ value: 'a' })).toBe('a');
    expect(truncateLabel('Instagram', 4)).toBe('Inst...');
    expect(truncateLabel('Inst', 4)).toBe('Inst');
    expect(labelText(<b>x</b>, 7)).toBe('7');
    expect(labelText('Seven', 7)).toBe('Seven');
    expect(MAPPING.length).toBeGreaterThan(10);
  });
});

describe('Select under design="nucleon"', () => {
  beforeEach(() => vi.mocked(designCompatWarning).mockClear());

  it('stays legacy without the nucleon design', () => {
    renderWithProvider(<Select options={OPTIONS} />);
    expect(trigger()).not.toHaveAttribute('data-slot');
  });

  it('keeps the legacy shell: ref and className on the container, style and attributes on the row', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(
      <Select
        ref={ref}
        className="mine"
        style={{ width: 240 }}
        data-testid="platform"
        aria-label="Platform"
        options={OPTIONS}
        placeholder="Pick one"
      />,
    );
    expect(ref.current).toHaveClass('ds-select-container', 'mine');
    const row = screen.getByTestId('platform');
    expect(row).toHaveClass('ds-select-wrapper');
    expect(row).toHaveStyle({ width: '240px' });
    expect(row).toHaveAttribute('aria-label', 'Platform');
    expect(trigger()).toHaveAttribute('data-slot', 'select-trigger');
    expect(trigger()?.tagName).toBe('DIV');
    expect(
      document.querySelector('.ds-select-selection-placeholder'),
    ).toHaveTextContent('Pick one');
  });

  it('puts the ref on the row when raw, without the form-field frame', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(<Select raw ref={ref} label="Hidden" options={OPTIONS} />);
    expect(ref.current).toHaveClass('ds-select-wrapper');
    expect(document.querySelector('.ds-select-container')).toBeNull();
    expect(screen.queryByText('Hidden')).toBeNull();
  });

  it('opens a Nucleon list with the legacy row hooks and reports the choice', async () => {
    const onChange = vi.fn();
    const onSelect = vi.fn();
    const onDropdownVisibleChange = vi.fn();
    renderNucleon(
      <Select
        options={OPTIONS}
        onChange={onChange}
        onSelect={onSelect}
        onDropdownVisibleChange={onDropdownVisibleChange}
        dropdownClassName="extra"
      />,
    );
    await openList();
    expect(onDropdownVisibleChange).toHaveBeenCalledWith(true);
    const dropdown = document.querySelector('.ds-select-dropdown');
    expect(dropdown).toHaveClass('extra');
    expect(dropdown?.querySelector('[role="listbox"]')).not.toBeNull();
    expect(trigger()).toHaveClass('ds-select-open');
    const row = option('Facebook');
    expect(row).toHaveClass('ds-select-item-option');
    expect(row).toHaveAttribute('data-slot', 'select-item');
    expect(option('X')).toHaveAttribute('data-disabled');
    await act(async () => {
      fireEvent.pointerDown(row, { pointerType: 'mouse', button: 0 });
      fireEvent.click(row);
    });
    expect(onChange).toHaveBeenCalledWith('fb', OPTIONS[1]);
    expect(onSelect).toHaveBeenCalledWith('fb', OPTIONS[1]);
    expect(
      document.querySelector('.ds-select-selection-item'),
    ).toHaveTextContent('Facebook');
  });

  it('shows the optionLabelProp field in the trigger and the children in the row', async () => {
    renderNucleon(
      <Select defaultValue="a" optionLabelProp="label">
        <Select.Option value="a" label="Short">
          Rich row
        </Select.Option>
      </Select>,
    );
    expect(
      document.querySelector('.ds-select-selection-item'),
    ).toHaveTextContent('Short');
    await openList();
    expect(option('Rich row')).toHaveClass('ds-select-item-option-selected');
  });

  it('shows notFoundContent in an empty plain list', async () => {
    renderNucleon(<Select options={[]} notFoundContent="Nothing here" />);
    await openList();
    expect(document.querySelector('.ds-select-empty')).toHaveTextContent(
      'Nothing here',
    );
  });

  it('marks the trigger disabled and invalid', () => {
    renderNucleon(<Select options={OPTIONS} disabled errorText="Required" />);
    expect(trigger()).toHaveClass('ds-select-disabled', 'error');
    expect(trigger()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('keeps prefixel and suffixel content', () => {
    renderNucleon(
      <Select
        options={OPTIONS}
        prefixel={<span>Before</span>}
        suffixel={<span>After</span>}
      />,
    );
    expect(
      screen.getByText('Before').closest('[data-slot="field-addon"]'),
    ).not.toBeNull();
    expect(screen.getByText('After').closest('.ds-select-suffixel')).not.toBeNull();
  });

  it('fires onFocus and onBlur only when focus enters or leaves the select', () => {
    const onFocus = vi.fn();
    const onBlur = vi.fn();
    renderNucleon(
      <>
        <Select options={OPTIONS} onFocus={onFocus} onBlur={onBlur} />
        <button type="button">Outside</button>
      </>,
    );
    act(() => trigger()?.focus());
    expect(onFocus).toHaveBeenCalledTimes(1);
    act(() => screen.getByRole('button', { name: 'Outside' }).focus());
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('warns once per dropped prop', () => {
    renderNucleon(<Select options={OPTIONS} grey size="large" />);
    expect(designCompatWarning).toHaveBeenCalledWith(
      'Select',
      'grey',
      expect.any(String),
    );
    expect(designCompatWarning).toHaveBeenCalledWith(
      'Select',
      'size',
      expect.any(String),
    );
  });
});

describe('Select as a Nucleon Combobox', () => {
  it('searches in the list and filters the rows', async () => {
    const onSearch = vi.fn();
    renderNucleon(<Select showSearch options={OPTIONS} onSearch={onSearch} />);
    expect(trigger()).toHaveAttribute('data-slot', 'combobox-trigger');
    await openList();
    const input = document.querySelector<HTMLInputElement>(
      '[data-slot="combobox-input"]',
    );
    expect(input).toHaveClass('ds-select-search');
    await act(async () => {
      fireEvent.change(input as HTMLInputElement, { target: { value: 'face' } });
    });
    expect(onSearch).toHaveBeenCalledWith('face');
    expect(screen.getAllByTestId('select-option')).toHaveLength(1);
  });

  it('renders the chosen values as tags with the legacy hooks and removes one', () => {
    const onChange = vi.fn();
    const onDeselect = vi.fn();
    renderNucleon(
      <Select
        mode="multiple"
        options={OPTIONS}
        defaultValue={['insta', 'fb']}
        onChange={onChange}
        onDeselect={onDeselect}
      />,
    );
    expect(trigger()).toHaveClass('ds-select-multiple');
    const tags = document.querySelectorAll('.ds-select-selection-item');
    expect(tags).toHaveLength(2);
    const remove = document.querySelector(
      '.ds-select-selection-item-remove',
    ) as HTMLElement;
    expect(remove).not.toBeNull();
    fireEvent.click(remove);
    expect(onChange).toHaveBeenCalledWith(['fb'], [OPTIONS[1]]);
    expect(onDeselect).toHaveBeenCalledWith('insta', OPTIONS[0]);
    expect(document.querySelectorAll('.ds-select-selection-item')).toHaveLength(
      1,
    );
  });

  it('keeps maxTagCount and maxTagTextLength', () => {
    renderNucleon(
      <Select
        mode="multiple"
        options={OPTIONS}
        defaultValue={['insta', 'fb']}
        maxTagCount={1}
        maxTagTextLength={4}
      />,
    );
    expect(document.querySelectorAll('.ds-select-selection-item')).toHaveLength(
      1,
    );
    expect(screen.getByText('Inst...')).toBeInTheDocument();
    expect(screen.getByTestId('select-tag-overflow')).toHaveTextContent('+ 1');
  });

  it('clears the value with the legacy clear hooks', async () => {
    const onChange = vi.fn();
    const onClear = vi.fn();
    renderNucleon(
      <Select
        allowClear
        clearTooltip="Clear it"
        options={OPTIONS}
        defaultValue="fb"
        onChange={onChange}
        onClear={onClear}
      />,
    );
    const clear = await screen.findByTestId('select-clear');
    expect(clear).toHaveClass('ds-select-clear');
    expect(clear).toHaveAttribute('aria-label', 'Clear it');
    await act(async () => {
      fireEvent.click(clear);
    });
    expect(onChange).toHaveBeenCalledWith(undefined, undefined);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('shows a spinner while loading instead of the rows', async () => {
    renderNucleon(<Select loading options={OPTIONS} />);
    await openList();
    expect(document.querySelector('.ds-select-loading')).not.toBeNull();
    expect(screen.queryAllByTestId('select-option')).toHaveLength(0);
  });

  it('adds the parts of a tags query split by a token separator', async () => {
    const onChange = vi.fn();
    renderNucleon(
      <Select mode="tags" tokenSeparators={[',']} onChange={onChange} />,
    );
    await openList();
    const input = document.querySelector(
      '[data-slot="combobox-input"]',
    ) as HTMLInputElement;
    await act(async () => {
      fireEvent.change(input, { target: { value: 'red, blue,' } });
    });
    expect(onChange).toHaveBeenLastCalledWith(
      ['red', 'blue'],
      [
        { value: 'red', key: 'red' },
        { value: 'blue', key: 'blue' },
      ],
    );
  });

  it('fires onPopupScroll from the list', async () => {
    const onPopupScroll = vi.fn();
    renderNucleon(<Select options={OPTIONS} onPopupScroll={onPopupScroll} />);
    await openList();
    const scroller = document.querySelector(
      '.ds-select-dropdown [data-slot="scroll-area-viewport"], .ds-select-dropdown [data-slot="scroll-area"] > *',
    ) as HTMLElement;
    expect(scroller).not.toBeNull();
    fireEvent.scroll(scroller);
    expect(onPopupScroll).toHaveBeenCalled();
  });
});

describe('Select legacy fallback (dropdownRender)', () => {
  const props: SelectProps = {
    options: OPTIONS,
    label: 'Platform',
    defaultOpen: true,
    dropdownRender: (menu) => (
      <div>
        {menu}
        <Button>Add platform</Button>
      </div>
    ),
  };

  it('renders the legacy select in a legacy scope, the caller content in the outer design', () => {
    renderNucleon(<Select {...props} />);
    expect(trigger()).not.toHaveAttribute('data-slot');
    expect(
      screen.getByRole('button', { name: 'Add platform' }),
    ).toHaveAttribute('data-slot', 'button');
    expect(option('Instagram')).not.toHaveAttribute('data-slot');
  });

  it('keeps the adapted ds-form-field it renders legacy, the caller prefixel in the outer design', () => {
    renderNucleon(<Select {...props} prefixel={<Button>Prefix</Button>} />);
    expect(screen.getByText('Platform').closest('[data-slot="label"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Prefix' })).toHaveAttribute(
      'data-slot',
      'button',
    );
  });
});
