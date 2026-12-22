import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { createRef } from 'react';
import styled from 'styled-components';

import { renderWithProvider } from '@synerise/ds-core/testing';

import InputNumber from '../../InputNumber';
import {
  InputField,
  InputNumberContainer,
  InputNumberRoot,
} from '../../InputNumber.styles';
import {
  MAPPING,
  splitInputProps,
  toFormatOptions,
  toLocale,
  toNucleonSize,
  toNumberValue,
  toStep,
  toStepInfo,
} from '../NucleonInputNumber.map';

const renderNucleon = (
  node: React.ReactElement,
  notation: 'EU' | 'US' = 'EU',
) =>
  renderWithProvider(node, undefined, {
    design: 'nucleon',
    dataFormatConfig: { numberFormatNotation: notation },
  });

const hook = (component: { toString: () => string }) =>
  String(component).slice(1);
const box = () =>
  document.querySelector('[data-slot="number-field"]') as HTMLElement;
const input = () => screen.getByRole('spinbutton') as HTMLInputElement;

describe('NucleonInputNumber map', () => {
  it('maps the sizes Nucleon has, and notes large', () => {
    expect(toNucleonSize('small')).toEqual({ size: 'sm', notes: [] });
    expect(toNucleonSize('middle')).toEqual({ size: 'md', notes: [] });
    expect(toNucleonSize(undefined)).toEqual({ size: 'md', notes: [] });
    expect(toNucleonSize('large').size).toBe('md');
    expect(toNucleonSize('large').notes.map((note) => note.prop)).toEqual([
      'size',
    ]);
  });

  it('reads form values as numbers, an empty one as null', () => {
    expect(toNumberValue(undefined)).toBeUndefined();
    expect(toNumberValue(null)).toBeNull();
    expect(toNumberValue('')).toBeNull();
    expect(toNumberValue('12.5')).toBe(12.5);
    expect(toNumberValue('abc')).toBeNull();
    expect(toNumberValue(Number.NaN)).toBeNull();
    expect(toNumberValue(3)).toBe(3);
  });

  it('takes a positive step and the notation locale', () => {
    expect(toStep('0.01')).toBe(0.01);
    expect(toStep(0)).toBeUndefined();
    expect(toStep(undefined)).toBeUndefined();
    expect(toLocale('US')).toBe('en-US');
    expect(toLocale('EU')).toBe('pl');
    expect(toLocale(undefined)).toBe('pl');
  });

  it('keeps every decimal unless the caller rounds', () => {
    expect(toFormatOptions(undefined)).toEqual({
      maximumFractionDigits: 20,
      useGrouping: 'always',
    });
    expect(toFormatOptions({ maximumFractionDigits: 0 })).toEqual({
      maximumFractionDigits: 0,
      useGrouping: 'always',
    });
  });

  it('reads a step from the change reason', () => {
    expect(toStepInfo(1, 2, 'increment-press')).toEqual({
      offset: 1,
      type: 'up',
    });
    expect(toStepInfo(5, 4, 'keyboard')).toEqual({ offset: 1, type: 'down' });
    expect(toStepInfo(undefined, 10, 'keyboard')).toEqual({
      offset: 10,
      type: 'up',
    });
    expect(toStepInfo(1, 2, 'input-change')).toBeUndefined();
    expect(toStepInfo(1, null, 'keyboard')).toBeUndefined();
  });

  it('splits input attributes from handlers', () => {
    const onFocus = vi.fn();
    const onClick = vi.fn();
    expect(
      splitInputProps({
        'data-testid': 'qty',
        maxLength: 15,
        inputMode: 'numeric',
        spellCheck: false,
        autoComplete: 'off',
        'aria-label': 'owned',
        onFocus,
        onClick,
        title: undefined,
      }),
    ).toEqual({
      handlers: { onFocus },
      attributes: {
        'data-testid': 'qty',
        maxlength: '15',
        inputmode: 'numeric',
        autocomplete: 'off',
      },
      dropped: ['onClick'],
    });
  });

  it('names a decision row for every mapped prop', () => {
    for (const row of Object.values(MAPPING)) {
      expect(row).toMatch(/^input-number-\d{2}: /);
    }
  });
});

describe('NucleonInputNumber', () => {
  it('renders the legacy input number outside nucleon', () => {
    renderWithProvider(<InputNumber defaultValue={3} />);

    expect(box()).toBeNull();
    expect(document.querySelector('.ds-input-number-handler-up')).not.toBeNull();
  });

  it('keeps the legacy hooks on the box, the container and the number input', () => {
    const ref = createRef<HTMLDivElement>();
    renderNucleon(
      <InputNumber
        ref={ref}
        className="mine"
        style={{ width: 120 }}
        data-testid="qty"
        min={1}
        max={10}
        defaultValue={4}
      />,
    );

    expect(box()).toHaveClass('ds-input-number', hook(InputNumberRoot), 'mine');
    expect(box()).toHaveStyle({ width: '120px' });
    expect(ref.current).toBe(box());
    expect(box().closest(`.${hook(InputNumberContainer)}`)).not.toBeNull();
    expect(input()).toHaveClass('ds-input-number-input', hook(InputField));
    expect(input()).toBe(screen.getByTestId('qty'));
    expect(input()).toHaveAttribute('aria-valuemin', '1');
    expect(input()).toHaveAttribute('aria-valuemax', '10');
    expect(input()).toHaveAttribute('aria-valuenow', '4');
  });

  it('lets a styled() override reach the box', () => {
    const Wide = styled(InputNumber)`
      width: 240px;
    `;
    renderNucleon(<Wide />);

    expect(box()).toHaveStyle({ width: '240px' });
  });

  it('copies input attributes onto the number input and drops removed ones', () => {
    const { rerender } = renderNucleon(
      <InputNumber maxLength={15} inputMode="numeric" tabIndex={2} />,
    );
    expect(input()).toHaveAttribute('maxlength', '15');
    expect(input()).toHaveAttribute('inputmode', 'numeric');
    expect(input()).toHaveAttribute('tabindex', '2');

    rerender(<InputNumber inputMode="numeric" />);
    expect(input()).not.toHaveAttribute('maxlength');
  });

  it('labels the number by its form field, and shows the description and error', () => {
    renderNucleon(
      <InputNumber
        id="qty"
        label="Quantity"
        description="Items per order"
        errorText="Too many"
      />,
    );

    expect(screen.getByLabelText('Quantity')).toBe(input());
    expect(input()).toHaveAttribute('id', 'qty');
    expect(screen.getByText('Items per order')).toBeInTheDocument();
    expect(screen.getByText('Too many')).toBeInTheDocument();
    expect(input()).toHaveAttribute('aria-invalid', 'true');
  });

  it('renders no form field when raw', () => {
    renderNucleon(<InputNumber raw label="Quantity" />);

    expect(screen.queryByText('Quantity')).toBeNull();
    expect(document.querySelector('.ds-form-field')).toBeNull();
  });

  it('shows the prefix and the suffix in the box', () => {
    renderNucleon(<InputNumber prefixel="$" suffixel="USD" />);

    expect(box()).toHaveTextContent('$');
    expect(box()).toHaveTextContent('USD');
  });

  it('emits typed numbers, and null for an empty field', async () => {
    const onChange = vi.fn();
    renderNucleon(<InputNumber onChange={onChange} />);

    await userEvent.type(input(), '42');
    expect(onChange).toHaveBeenLastCalledWith(42);

    await userEvent.clear(input());
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('keeps typing when the screen ignores onChange, and follows a new value', () => {
    const { rerender } = renderNucleon(<InputNumber value={1} />);
    act(() => input().focus());
    fireEvent.change(input(), { target: { value: '7' } });
    act(() => input().blur());
    expect(input()).toHaveValue('7');

    rerender(<InputNumber value={9} />);
    expect(input()).toHaveValue('9');

    rerender(<InputNumber value={'' as unknown as number} />);
    expect(input()).toHaveValue('');
  });

  it('formats with the DSProvider number notation', () => {
    const { unmount } = renderNucleon(<InputNumber defaultValue={1234.5} />);
    expect(input().value.replace(/\s/g, ' ')).toBe('1 234,5');
    unmount();

    renderNucleon(<InputNumber defaultValue={1234567.5} />, 'US');
    expect(input()).toHaveValue('1,234,567.5');
  });

  it('steps with the buttons and the arrows, and reports it with onStep', () => {
    const onChange = vi.fn();
    const onStep = vi.fn();
    renderNucleon(
      <InputNumber
        defaultValue={5}
        step={2}
        max={20}
        onChange={onChange}
        onStep={onStep}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Increase Value' }));
    expect(onChange).toHaveBeenLastCalledWith(7);
    expect(onStep).toHaveBeenLastCalledWith(7, { offset: 2, type: 'up' });

    fireEvent.keyDown(input(), { key: 'ArrowDown' });
    expect(onStep).toHaveBeenLastCalledWith(5, { offset: 2, type: 'down' });

    fireEvent.keyDown(input(), { key: 'ArrowUp', shiftKey: true });
    expect(onStep).toHaveBeenLastCalledWith(20, { offset: 15, type: 'up' });
    expect(input()).toHaveAttribute('aria-valuenow', '20');
  });

  it('re-aligns an out-of-range value on blur, then calls onBlur', () => {
    const onChange = vi.fn();
    const onBlur = vi.fn();
    renderNucleon(<InputNumber max={100} onChange={onChange} onBlur={onBlur} />);

    act(() => input().focus());
    fireEvent.change(input(), { target: { value: '250' } });
    act(() => input().blur());

    expect(onChange).toHaveBeenLastCalledWith(100);
    expect(input()).toHaveValue('100');
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onBlur.mock.calls[0][0].target).toBe(input());
  });

  it('calls input handlers for the number input only', () => {
    const onFocus = vi.fn();
    const onKeyDown = vi.fn();
    renderNucleon(<InputNumber onFocus={onFocus} onKeyDown={onKeyDown} />);

    fireEvent.keyDown(input(), { key: 'Enter' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Increase Value' }), {
      key: 'Enter',
    });
    act(() => screen.getByRole('button', { name: 'Decrease Value' }).focus());

    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onFocus).not.toHaveBeenCalled();
  });

  it('hides the steppers when read-only and greys them when disabled', () => {
    const { rerender } = renderNucleon(<InputNumber readOnly defaultValue={1} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(input()).toHaveAttribute('readonly');

    rerender(<InputNumber disabled defaultValue={1} />);
    expect(input()).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Increase Value' })).toBeDisabled();
  });

  it('focuses the number on mount with autoFocus', () => {
    renderNucleon(<InputNumber autoFocus />);

    expect(input()).toHaveFocus();
  });

  it('warns once for large, autoResize and a dropped handler', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <InputNumber size="large" autoResize onClick={() => undefined} />,
    );

    const props = warn.mock.calls.map((call) => String(call[0]));
    expect(props.some((text) => text.includes('size'))).toBe(true);
    expect(props.some((text) => text.includes('autoResize'))).toBe(true);
    expect(props.some((text) => text.includes('onClick'))).toBe(true);
    expect(box()).toHaveAttribute('data-size', 'md');
    warn.mockRestore();
  });
});
