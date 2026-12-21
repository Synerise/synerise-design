import { fireEvent, screen } from '@testing-library/react';
import React, { createRef } from 'react';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import type {
  CheckboxChangeEvent,
  CheckboxTristateChangeEvent,
} from '../../Checkbox.types';
import Checkbox, { CheckboxIndicator } from '../../index';
import {
  definedProps,
  errorLine,
  isSoloCheckbox,
  MAPPING,
  rootClassName,
  toNucleonValue,
} from '../NucleonCheckbox.map';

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

const control = () => screen.getByRole('checkbox');
const hiddenInput = (root: ParentNode = document) =>
  root.querySelector('input[type="checkbox"]') as HTMLInputElement;

describe('definedProps', () => {
  it('drops undefined entries so they cannot override a default', () => {
    expect(definedProps({ a: 1, b: undefined, c: null, d: false })).toEqual({
      a: 1,
      c: null,
      d: false,
    });
  });
});

describe('NucleonCheckbox.map', () => {
  it('documents every legacy prop, export and DOM hook', () => {
    expect(MAPPING.map((row) => row.was)).toEqual([
      'children / description / errorText (a row)',
      'no children, description or errorText (solo)',
      'withoutPadding',
      'hasError',
      'checked / defaultChecked / indeterminate / disabled',
      'onChange(event)',
      'tristate',
      'value / name / id',
      'autoFocus / tabIndex',
      'data-* / aria-* (on the <input>)',
      'className / style (on div.ds-checkbox)',
      'class hooks',
      'Checkbox.Group',
      'CheckboxIndicator',
    ]);
  });

  it.each([
    [{}, true],
    [{ children: 'Label' }, false],
    [{ description: 'Help' }, false],
    [{ errorText: 'Required' }, false],
    [{ errorText: false }, true],
  ])('decides solo for %o as the legacy checkbox does', (props, solo) => {
    expect(isSoloCheckbox(props)).toBe(solo);
  });

  it.each([
    [false, undefined],
    ['', undefined],
    [null, undefined],
    ['Required', 'Required'],
  ])('passes only content to the error line: %o', (errorText, line) => {
    expect(errorLine(errorText)).toBe(line);
  });

  it.each([
    [undefined, undefined],
    ['a', 'a'],
    [3, '3'],
    [true, 'true'],
  ])('gives Nucleon a string value for %o', (value, nucleonValue) => {
    expect(toNucleonValue(value)).toBe(nucleonValue);
  });

  it('keeps the root class hooks', () => {
    expect(rootClassName({ isDisabled: true, className: 'mine' })).toBe(
      'ds-checkbox ant-checkbox-wrapper ds-checkbox-wrapper ds-checkbox-disabled mine',
    );
  });
});

describe('Checkbox under design="nucleon"', () => {
  it('keeps the DOM contract on the root label (data-* go to the control, as on the legacy input)', () => {
    expect(
      checkDesignContract({
        name: 'checkbox',
        Component: Checkbox,
        props: { children: 'Label' },
        statics: ['Group'],
        designs: ['nucleon'],
      }),
    ).toEqual(['[nucleon] data-testid does not reach the root']);
  });

  it('renders a Choice row with the label, the description and the error', () => {
    const ref = createRef<HTMLLabelElement>();
    renderNucleon(
      <Checkbox ref={ref} description="Help text" errorText="Required">
        Accept terms
      </Checkbox>,
    );

    const root = ref.current as HTMLLabelElement;
    expect(root.tagName).toBe('LABEL');
    expect(root).toHaveAttribute('data-slot', 'choice');
    expect(root).toHaveClass('ds-checkbox', 'ds-checkbox-wrapper');
    expect(screen.getByText('Accept terms')).toBeInTheDocument();
    expect(screen.getByText('Help text')).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(control()).toHaveAttribute('aria-invalid', 'true');
    expect(control()).toHaveAccessibleName('Accept terms');
  });

  it('keeps the error text when it is the only content', () => {
    renderNucleon(<Checkbox errorText="Required" />);

    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="choice"]')).not.toBeNull();
  });

  it('renders a bare checkbox inside a plain label when solo', () => {
    const ref = createRef<HTMLLabelElement>();
    renderNucleon(<Checkbox ref={ref} aria-label="Select row" />);

    const root = ref.current as HTMLLabelElement;
    expect(root.tagName).toBe('LABEL');
    expect(root).toHaveClass('ds-checkbox', 'ds-checkbox-wrapper');
    expect(root.querySelector('[data-slot="choice"]')).toBeNull();
    expect(control()).toHaveAccessibleName('Select row');
    expect(control()).toHaveClass('ds-checkbox-box');
  });

  it('marks hasError invalid without an error line', () => {
    renderNucleon(<Checkbox hasError>Label</Checkbox>);

    expect(control()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  it('toggles uncontrolled and emits the legacy event shape', () => {
    const onChange = vi.fn<(event: CheckboxChangeEvent) => void>();
    renderNucleon(
      <Checkbox name="terms" value="yes" onChange={onChange}>
        Label
      </Checkbox>,
    );

    fireEvent.click(control());

    expect(control()).toHaveAttribute('aria-checked', 'true');
    expect(control()).toHaveClass('ds-checkbox-box-checked');
    expect(hiddenInput().checked).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    const event = onChange.mock.calls[0][0];
    expect(event.target).toEqual({
      type: 'checkbox',
      value: 'yes',
      name: 'terms',
      checked: true,
    });
    expect(event.nativeEvent).toBeInstanceOf(Event);
    expect(typeof event.stopPropagation).toBe('function');
    expect(typeof event.preventDefault).toBe('function');
  });

  it.each([
    ['the title', 'Label', () => screen.getByText('Label')],
    ['the solo label', undefined, () => control().parentElement],
  ])('toggles once from a click on %s', (_where, children, target) => {
    const onChange = vi.fn();
    renderNucleon(<Checkbox onChange={onChange}>{children}</Checkbox>);

    fireEvent.click(target() as HTMLElement);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(control()).toHaveAttribute('aria-checked', 'true');
  });

  it('stays as the caller says when controlled', () => {
    const onChange = vi.fn();
    renderNucleon(
      <Checkbox checked={false} onChange={onChange}>
        Label
      </Checkbox>,
    );

    fireEvent.click(control());

    expect(onChange.mock.calls[0][0].target.checked).toBe(true);
    expect(control()).toHaveAttribute('aria-checked', 'false');
  });

  it('starts from defaultChecked', () => {
    renderNucleon(<Checkbox defaultChecked>Label</Checkbox>);

    expect(control()).toHaveAttribute('aria-checked', 'true');
  });

  it('shows indeterminate as mixed', () => {
    renderNucleon(<Checkbox indeterminate>Label</Checkbox>);

    expect(control()).toHaveAttribute('aria-checked', 'mixed');
    expect(control()).toHaveClass('ds-checkbox-box-indeterminate');
  });

  it('does not change when disabled, and marks the root and the input', () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLLabelElement>();
    renderNucleon(
      <Checkbox ref={ref} disabled onChange={onChange}>
        Label
      </Checkbox>,
    );

    fireEvent.click(control());

    expect(onChange).not.toHaveBeenCalled();
    expect(ref.current).toHaveClass('ds-checkbox-disabled');
    expect(hiddenInput()).toBeDisabled();
  });

  it('puts data-* and aria-* on the control', () => {
    renderNucleon(
      <Checkbox data-testid="terms" data-att="checkbox_terms">
        Label
      </Checkbox>,
    );

    expect(screen.getByTestId('terms')).toBe(control());
    expect(control()).toHaveAttribute('data-att', 'checkbox_terms');
  });

  it('puts id on the hidden input, so an outside label toggles it', () => {
    const onChange = vi.fn();
    renderNucleon(
      <>
        <label htmlFor="outside">Outside</label>
        <Checkbox id="outside" onChange={onChange} />
      </>,
    );

    expect(hiddenInput()).toHaveAttribute('id', 'outside');
    fireEvent.click(screen.getByText('Outside'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('focuses the control on mount with autoFocus and passes tabIndex', () => {
    renderNucleon(
      <Checkbox autoFocus tabIndex={-1}>
        Label
      </Checkbox>,
    );

    expect(control()).toHaveFocus();
    expect(control()).toHaveAttribute('tabindex', '-1');
  });

  it.each([
    ['a row', <Checkbox key="row">Label</Checkbox>],
    ['a solo box', <Checkbox key="solo" />],
  ])('keeps %s in the tab order without a tabIndex', (_, node) => {
    renderNucleon(node);

    expect(control()).toHaveAttribute('tabindex', '0');
  });

  it('lets explicitly undefined pass-through props keep Base UI defaults', () => {
    renderNucleon(<Checkbox role={undefined}>Label</Checkbox>);

    expect(control()).toHaveAttribute('role', 'checkbox');
  });

  it('accepts withoutPadding with nothing to remove', () => {
    renderNucleon(<Checkbox withoutPadding>Label</Checkbox>);

    expect(control()).toBeInTheDocument();
  });

  it('keeps the root node across re-renders between modes of the same row', () => {
    const ref = createRef<HTMLLabelElement>();
    const { rerender } = renderNucleon(
      <Checkbox ref={ref} checked={false}>
        Label
      </Checkbox>,
    );
    const root = ref.current;

    rerender(
      <Checkbox ref={ref} checked>
        Label
      </Checkbox>,
    );

    expect(ref.current).toBe(root);
  });
});

describe('Checkbox tristate under design="nucleon"', () => {
  it('cycles unchecked → checked → indeterminate → unchecked', () => {
    const onChange = vi.fn<(event: CheckboxTristateChangeEvent) => void>();
    renderNucleon(
      <Checkbox tristate defaultChecked={false} onChange={onChange}>
        Label
      </Checkbox>,
    );

    fireEvent.click(control());
    expect(control()).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(control());
    expect(control()).toHaveAttribute('aria-checked', 'mixed');
    fireEvent.click(control());
    expect(control()).toHaveAttribute('aria-checked', 'false');

    expect(onChange.mock.calls.map(([event]) => event.target.checked)).toEqual(
      [true, undefined, false],
    );
  });

  it('starts indeterminate without a value and follows the controlled value', () => {
    const { rerender } = renderNucleon(
      <Checkbox tristate checked={undefined}>
        Label
      </Checkbox>,
    );
    expect(control()).toHaveAttribute('aria-checked', 'mixed');

    rerender(
      <Checkbox tristate checked>
        Label
      </Checkbox>,
    );
    expect(control()).toHaveAttribute('aria-checked', 'true');
  });
});

describe('Checkbox.Group under design="nucleon"', () => {
  it('drives its children and reports values in child order', () => {
    const onChange = vi.fn();
    const { container } = renderNucleon(
      <Checkbox.Group defaultValue={[2]} onChange={onChange} name="numbers">
        <Checkbox value={1}>One</Checkbox>
        <Checkbox value={2}>Two</Checkbox>
      </Checkbox.Group>,
    );

    const group = container.querySelector('.ds-checkbox-group');
    expect(group).toHaveClass('ant-checkbox-group');
    const [one, two] = screen.getAllByRole('checkbox');
    expect(two).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(one);

    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
    expect(one).toHaveAttribute('aria-checked', 'true');
    expect(
      container.querySelectorAll('[data-slot="choice"].ds-checkbox'),
    ).toHaveLength(2);
  });

  it('renders options as the same rows, and disables them all', () => {
    renderNucleon(
      <Checkbox.Group options={['A', { label: 'B', value: 'b' }]} disabled />,
    );

    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(2);
    expect(screen.getByText('B')).toBeInTheDocument();
    for (const box of boxes) {
      expect(box).toHaveAttribute('data-disabled');
    }
  });
});

describe('CheckboxIndicator (legacy fallback)', () => {
  it('stays the legacy box under design="nucleon"', () => {
    const { container } = renderNucleon(<CheckboxIndicator checked />);

    expect(container.querySelector('.ds-checkbox-inner')).not.toBeNull();
    expect(container.querySelector('[data-slot^="checkbox"]')).toBeNull();
  });
});
