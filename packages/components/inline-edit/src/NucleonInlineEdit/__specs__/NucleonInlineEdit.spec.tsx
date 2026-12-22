import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { createRef, useState } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { CheckS } from '@synerise/ds-icon';

import InlineEdit, { InlineSelect } from '../../index';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const field = () => screen.getByTestId('inline-edit-autosize-input');

const ControlledEdit = ({
  onChange,
  onBlur,
  onEnterPress,
  initial = 'Title',
}: {
  onChange?: (value: string) => void;
  onBlur?: (value: string) => void;
  onEnterPress?: (key: string) => void;
  initial?: string;
}) => {
  const [value, setValue] = useState(initial);
  return (
    <InlineEdit
      input={{
        name: 'page-title',
        value,
        placeholder: 'Name it',
        onChange: (event) => {
          setValue(event.target.value);
          onChange?.(event.target.value);
        },
        onBlur: (event) => onBlur?.(event.target.value),
        onEnterPress: (event) => onEnterPress?.(event.key),
      }}
    />
  );
};

describe('InlineEdit design contract', () => {
  // The legacy component has no ref, so only the adapter is checked.
  it('keeps the DOM contract', () => {
    expect(
      checkDesignContract({
        name: 'inline-edit',
        Component: InlineEdit,
        props: { input: { value: 'Title', onChange: () => {} } },
        builtInTestIds: ['inline-edit-autosize-input'],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });

  it('keeps the DOM contract for a plain InlineSelect', () => {
    expect(
      checkDesignContract({
        name: 'inline-edit',
        Component: InlineSelect,
        props: { input: {}, dataSource: [{ text: 'One' }] },
        builtInTestIds: ['inline-select-autosize-input'],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('InlineEdit under design="nucleon"', () => {
  beforeEach(() => {
    vi.mocked(designCompatWarning).mockClear();
  });

  it('renders Nucleon InlineEdit inside the ds-inline-edit root', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(
      <InlineEdit
        ref={ref}
        className="mine"
        style={{ maxWidth: 250 }}
        data-qa="title"
        size="large"
        input={{ name: 'page-title', value: 'Title', onChange: () => {} }}
      />,
    );
    const input = field();
    const root = ref.current;

    expect(root).toHaveClass('ds-inline-edit', 'mine');
    expect(root).toHaveStyle({ maxWidth: '250px' });
    expect(root).toHaveAttribute('data-qa', 'title');
    expect(input).toHaveAttribute('data-slot', 'inline-edit-input');
    expect(input).toHaveClass('autosize-input');
    expect(input.closest('[data-slot="inline-edit"]')).toHaveAttribute(
      'data-size',
      'lg',
    );
    expect(root).toContainElement(input);
  });

  it.each([
    ['small', 'sm'],
    ['normal', 'md'],
    [undefined, 'md'],
  ] as const)('maps size %s to %s', (size, nucleonSize) => {
    renderNucleon(
      <InlineEdit size={size} input={{ value: 'x', onChange: () => {} }} />,
    );

    expect(field().closest('[data-slot="inline-edit"]')).toHaveAttribute(
      'data-size',
      nucleonSize,
    );
  });

  it('keeps the input attributes and the id derived from the name', () => {
    renderNucleon(
      <InlineEdit
        input={{
          name: 'page-title',
          value: 7,
          onChange: () => {},
          placeholder: 'Name it',
          maxLength: 20,
        }}
      />,
    );
    const input = field();

    expect(input).toHaveValue('7');
    expect(input).toHaveAttribute('id', 'pageTitle');
    expect(input).toHaveAttribute('name', 'page-title');
    expect(input).toHaveAttribute('placeholder', 'Name it');
    expect(input).toHaveAttribute('maxlength', '20');
    expect(input).toHaveAttribute('autocomplete', 'off');
  });

  it('falls back to the id "id" without a name, as legacy did', () => {
    renderNucleon(<InlineEdit input={{ value: '', onChange: () => {} }} />);

    expect(field()).toHaveAttribute('id', 'id');
  });

  it('maps error, disabled, readOnly and hideIcon', () => {
    renderNucleon(
      <InlineEdit
        error
        disabled
        hideIcon
        input={{ value: 'x', onChange: () => {}, readOnly: true }}
      />,
    );
    const box = field().closest('[data-slot="inline-edit"]');

    expect(box).toHaveAttribute('data-invalid');
    expect(box).toHaveAttribute('data-disabled');
    expect(box).toHaveAttribute('data-readonly');
    expect(field()).toBeDisabled();
    expect(box?.querySelector('[data-slot="inline-edit-icon"]')).toBeNull();
  });

  it('ignores input.disabled, as legacy did', () => {
    renderNucleon(
      <InlineEdit input={{ value: 'x', onChange: () => {}, disabled: true }} />,
    );

    expect(field()).toBeEnabled();
  });

  it('shows the pencil by default', () => {
    renderNucleon(<InlineEdit input={{ value: 'x', onChange: () => {} }} />);

    expect(
      document.querySelector('[data-slot="inline-edit-icon"]'),
    ).not.toBeNull();
  });

  it('calls input.onChange with the change event while typing', async () => {
    const onChange = vi.fn();
    renderNucleon(<ControlledEdit onChange={onChange} />);

    await userEvent.type(field(), 's');

    expect(onChange).toHaveBeenLastCalledWith('Titles');
    expect(field()).toHaveValue('Titles');
  });

  it('calls input.onChange with the text from focus when Escape reverts it', async () => {
    const onChange = vi.fn();
    const onBlur = vi.fn();
    renderNucleon(<ControlledEdit onChange={onChange} onBlur={onBlur} />);

    act(() => field().focus());
    fireEvent.change(field(), { target: { value: 'Title!!' } });
    fireEvent.keyDown(field(), { key: 'Escape' });

    expect(onChange).toHaveBeenLastCalledWith('Title');
    expect(field()).toHaveValue('Title');
    expect(onBlur).toHaveBeenLastCalledWith('Title');
  });

  it('calls onEnterPress on Enter and leaves the field', async () => {
    const onEnterPress = vi.fn();
    const onBlur = vi.fn();
    renderNucleon(
      <ControlledEdit onEnterPress={onEnterPress} onBlur={onBlur} />,
    );

    act(() => field().focus());
    fireEvent.keyDown(field(), { key: 'Enter' });

    expect(onEnterPress).toHaveBeenCalledWith('Enter');
    expect(onBlur).toHaveBeenCalledWith('Title');
    expect(field()).not.toHaveFocus();
  });

  it('focuses the input with autoFocus', () => {
    renderNucleon(
      <InlineEdit autoFocus input={{ value: 'x', onChange: () => {} }} />,
    );

    expect(field()).toHaveFocus();
  });

  it('shows tooltipTitle as a tooltip over the field', async () => {
    renderNucleon(
      <InlineEdit
        tooltipTitle="Rename"
        input={{ value: 'x', onChange: () => {} }}
      />,
    );

    await userEvent.hover(field());

    expect(await screen.findByText('Rename')).toBeInTheDocument();
  });

  it('warns about customIcon and keeps Nucleon\'s pencil', () => {
    renderNucleon(
      <InlineEdit
        customIcon={<CheckS />}
        input={{ value: 'x', onChange: () => {} }}
      />,
    );

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-inline-edit',
      'customIcon',
      expect.any(String),
    );
    expect(
      document.querySelector('[data-slot="inline-edit-icon"]'),
    ).not.toBeNull();
  });

  it('keeps the root node across a re-render', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = renderNucleon(
      <InlineEdit ref={ref} input={{ value: 'a', onChange: () => {} }} />,
    );
    const root = ref.current;

    rerender(
      <InlineEdit ref={ref} input={{ value: 'b', onChange: () => {} }} />,
    );

    expect(ref.current).toBe(root);
  });
});

const DATA_SOURCE = [
  { text: 'Daily', onClick: vi.fn() },
  { text: 'Weekly' },
  { text: 'Monthly', disabled: true },
];

describe('InlineSelect under design="nucleon"', () => {
  beforeEach(() => {
    vi.mocked(designCompatWarning).mockClear();
  });

  it('renders Nucleon InlineSelect with the chosen text', () => {
    renderNucleon(
      <InlineSelect
        className="mine"
        size="small"
        error
        dataSource={DATA_SOURCE}
        input={{ name: 'period', value: 'Weekly' }}
      />,
    );
    const trigger = screen.getByTestId('inline-select-autosize-input');

    expect(trigger).toHaveAttribute('data-slot', 'inline-select');
    expect(trigger).toHaveAttribute('data-size', 'sm');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAttribute('id', 'period');
    expect(trigger).toHaveTextContent('Weekly');
    expect(trigger.closest('.ds-inline-edit')).toHaveClass('mine');
  });

  it('shows a text no item matches, as legacy did', () => {
    renderNucleon(
      <InlineSelect dataSource={DATA_SOURCE} placeholder="Pick a period" input={{}} />,
    );

    expect(screen.getByTestId('inline-select-autosize-input')).toHaveTextContent(
      'Pick a period',
    );
  });

  it('calls onValueChange and the item onClick with the dataSource item', async () => {
    const onValueChange = vi.fn();
    renderNucleon(
      <InlineSelect
        dataSource={DATA_SOURCE}
        input={{}}
        placeholder="Pick"
        onValueChange={onValueChange}
      />,
    );

    await userEvent.click(screen.getByTestId('inline-select-autosize-input'));
    await userEvent.click(await screen.findByRole('option', { name: 'Daily' }));

    expect(onValueChange).toHaveBeenCalledWith(DATA_SOURCE[0]);
    expect(DATA_SOURCE[0].onClick).toHaveBeenCalledWith(DATA_SOURCE[0]);
    expect(screen.getByTestId('inline-select-autosize-input')).toHaveTextContent(
      'Daily',
    );
  });

  it('marks a disabled item as disabled', async () => {
    renderNucleon(
      <InlineSelect dataSource={DATA_SOURCE} input={{}} expanded />,
    );

    expect(
      await screen.findByRole('option', { name: 'Monthly' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('opens the list in getPopupContainer', async () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    renderNucleon(
      <InlineSelect
        dataSource={DATA_SOURCE}
        input={{}}
        dropdownProps={{ getPopupContainer: () => host }}
      />,
    );

    await userEvent.click(screen.getByTestId('inline-select-autosize-input'));

    expect(
      await within(host).findByRole('option', { name: 'Daily' }),
    ).toBeInTheDocument();
    host.remove();
  });

  it('warns about what Nucleon drops', () => {
    renderNucleon(
      <InlineSelect
        dataSource={DATA_SOURCE}
        input={{}}
        hideIcon
        inputStyle={{ fontWeight: 500 }}
        dropdownOverlayStyle={{ minWidth: 150 }}
        dropdownProps={{ placement: 'topLeft' }}
      />,
    );
    const props = vi
      .mocked(designCompatWarning)
      .mock.calls.map(([, prop]) => prop);

    expect(props).toEqual(
      expect.arrayContaining([
        'InlineSelect hideIcon',
        'InlineSelect inputStyle',
        'InlineSelect dropdownOverlayStyle',
        'InlineSelect dropdownProps.placement',
      ]),
    );
  });

  it('renders legacy for items Nucleon options cannot show, with their content in the outer design', async () => {
    const ref = createRef<HTMLDivElement>();
    const onValueChange = vi.fn();
    const items = [
      { text: 'Done', prefixel: <Icon component={<CheckS />} /> },
      { text: 'Open' },
    ];
    renderNucleon(
      <InlineSelect
        ref={ref}
        dataSource={items}
        input={{}}
        placeholder="Status"
        onValueChange={onValueChange}
      />,
    );
    const legacyInput = screen.getByTestId('inline-select-autosize-input');

    expect(legacyInput.tagName).toBe('INPUT');
    expect(ref.current).toBeNull();
    // The legacy chevron is a legacy ds-icon, not a Nucleon one.
    expect(
      legacyInput.closest('.ds-inline-edit')?.querySelector('[data-slot="icon"]'),
    ).toBeNull();

    await act(async () => {
      fireEvent.click(legacyInput);
    });
    const done = await screen.findByText('Done');
    const option = done.closest('.ds-list-item') ?? done.parentElement;

    // The consumer's prefixel keeps the outer (Nucleon) design.
    expect(option?.querySelector('[data-slot="icon"]')).not.toBeNull();

    fireEvent.click(done);

    expect(onValueChange).toHaveBeenCalledWith(items[0]);
  });
});
