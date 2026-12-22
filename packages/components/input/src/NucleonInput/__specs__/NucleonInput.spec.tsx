import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { createRef, type MutableRefObject } from 'react';
import styled from 'styled-components';

import { renderWithProvider } from '@synerise/ds-core/testing';
import Icon, { UserM } from '@synerise/ds-icon';

import { Input, PasswordInput, RawInput, TextArea } from '../../index';
import * as Legacy from '../../Input.styles';
import { TextareaWrapper } from '../../Textarea/Textarea.styles';
import { MAPPING, toAutoResizeBounds, toFieldSize } from '../NucleonInput.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const staticClass = (component: object) => String(component).slice(1);
const field = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="field"]');
const addons = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="field-addon"]'));
const input = () => screen.getByTestId('input-autosize-input');

/** onChange that records the value at call time: a controlled input resets right after. */
const changeSpy = () => {
  const values: string[] = [];
  const onChange = vi.fn((event: React.ChangeEvent<HTMLInputElement>) => {
    values.push(event.target.value);
  });
  return { onChange, values };
};

describe('NucleonInput.map', () => {
  it.each([
    ['small', 'sm'],
    ['middle', 'md'],
    ['default', 'md'],
    ['large', 'md'],
    [undefined, 'md'],
  ] as const)('maps size %s to %s', (size, expected) => {
    expect(toFieldSize(size)).toBe(expected);
  });

  it('keeps the legacy 150-400 px for autoResize and lets stretchToFit fill the row', () => {
    expect(toAutoResizeBounds(true)).toEqual({
      minWidth: '150px',
      maxWidth: '400px',
    });
    expect(
      toAutoResizeBounds({
        minWidth: '80px',
        maxWidth: '200px',
        stretchToFit: true,
      }),
    ).toEqual({ minWidth: '80px', maxWidth: '100%' });
    expect(toAutoResizeBounds(false)).toBeUndefined();
  });

  it('documents every switched export', () => {
    expect(Object.keys(MAPPING)).toEqual(['Input', 'RawInput', 'TextArea']);
  });
});

// No checkDesignContract: legacy puts data-testid and style on the <input>, not the root that takes
// the ref, and RawInput and TextArea take no ref, so the contract is checked by hand below.
describe('Input under design="nucleon"', () => {
  it('renders a Nucleon Field with the input as its control', () => {
    const { container } = renderNucleon(<Input placeholder="Name" />);
    expect(field(container)).toBeInTheDocument();
    expect(input().tagName).toBe('INPUT');
    expect(input()).toHaveAttribute('data-slot', 'field-control');
    expect(input()).toHaveAttribute('autocomplete', 'off');
    expect(input()).toHaveAttribute('placeholder', 'Name');
  });

  it('stays legacy under the default design', () => {
    const { container } = renderWithProvider(<Input />);
    expect(field(container)).toBeNull();
    expect(input()).toBeInTheDocument();
  });

  it('keeps the ref, className and the legacy static classes on the same elements', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = renderNucleon(<Input ref={ref} className="mine" />);
    const root = container.querySelector('.ds-input');
    expect(ref.current).toBe(root);
    expect(root).toHaveClass('mine', staticClass(Legacy.OuterWrapper));
    expect(container.querySelector('.ds-input-wrapper')).toHaveClass(
      staticClass(Legacy.InputWrapper),
    );
    expect(input()).toHaveClass(
      'ds-input-control',
      staticClass(Legacy.NativeInput),
    );
  });

  it('lets a styled(Input) override reach the root', () => {
    const Wide = styled(Input)`
      width: 321px;
    `;
    const { container } = renderNucleon(<Wide />);
    expect(container.querySelector('.ds-input')).toHaveStyle({
      width: '321px',
    });
  });

  it('keeps the 16 px gap under the field unless resetMargin', () => {
    const { container, rerender } = renderNucleon(<Input />);
    expect(container.querySelector('.ds-input')).toHaveStyle({
      margin: '0px 0px 16px 0px',
    });
    rerender(<Input resetMargin />);
    expect(container.querySelector('.ds-input')).toHaveStyle({
      margin: '0px',
    });
  });

  it('passes native attributes to the input and style to the box', () => {
    const { container } = renderNucleon(
      <Input
        data-testid="email"
        name="email"
        maxLength={20}
        aria-label="Email"
        type="email"
        style={{ width: 240 }}
      />,
    );
    const control = screen.getByTestId('email');
    expect(control).toHaveAttribute('name', 'email');
    expect(control).toHaveAttribute('maxlength', '20');
    expect(control).toHaveAttribute('aria-label', 'Email');
    expect(control).toHaveAttribute('type', 'email');
    expect(field(container)).toHaveStyle({ width: '240px' });
    expect(control).not.toHaveAttribute('style');
  });

  it('keeps the generated id, which the label points at', () => {
    renderNucleon(<Input id="caller" label="Email" />);
    const control = screen.getByLabelText('Email');
    expect(control).toBe(input());
    expect(control.id).not.toBe('caller');
    expect(control.id).not.toBe('');
  });

  it('maps size small to sm, and large to md with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container, rerender } = renderNucleon(<Input size="small" />);
    expect(field(container)).toHaveAttribute('data-size', 'sm');
    rerender(<Input size="large" />);
    expect(field(container)).toHaveAttribute('data-size', 'md');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-input size'),
    );
    warn.mockRestore();
  });

  it('marks the field invalid on error or errorText and shows the text', () => {
    const { container, rerender } = renderNucleon(<Input error />);
    expect(field(container)).toHaveAttribute('data-invalid');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input()).toHaveClass('error');
    rerender(<Input errorText="Required" />);
    expect(field(container)).toHaveAttribute('data-invalid');
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('maps disabled and readOnly to the field', () => {
    const { container, rerender } = renderNucleon(<Input disabled />);
    expect(field(container)).toHaveAttribute('data-disabled');
    expect(input()).toBeDisabled();
    rerender(<Input readOnly />);
    expect(field(container)).toHaveAttribute('data-readonly');
    expect(input()).toHaveAttribute('readonly');
  });

  it('calls onChange, and not past counterLimit, with the counter in the frame', () => {
    const { onChange, values } = changeSpy();
    renderNucleon(<Input value="abc" counterLimit={5} onChange={onChange} />);
    expect(screen.getByTestId('counter')).toHaveTextContent('3/5');
    fireEvent.change(input(), { target: { value: 'abcd' } });
    expect(values).toEqual(['abcd']);
    fireEvent.change(input(), { target: { value: 'abcdef' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('renders a custom counter', () => {
    renderNucleon(
      <Input value="ab" renderCustomCounter={(count) => `${count} chars`} />,
    );
    expect(screen.getByTestId('custom-counter')).toHaveTextContent('2 chars');
  });

  it('calls onKeyDown and onPressEnter', () => {
    const onKeyDown = vi.fn();
    const onPressEnter = vi.fn();
    renderNucleon(<Input onKeyDown={onKeyDown} onPressEnter={onPressEnter} />);
    fireEvent.keyDown(input(), { key: 'a' });
    fireEvent.keyDown(input(), { key: 'Enter' });
    expect(onKeyDown).toHaveBeenCalledTimes(2);
    expect(onPressEnter).toHaveBeenCalledTimes(1);
  });

  it('hands the <input> to handleInputRef', () => {
    let received: MutableRefObject<HTMLInputElement | null> | undefined;
    renderNucleon(
      <Input
        handleInputRef={(ref) => {
          received = ref;
        }}
      />,
    );
    expect(received?.current).toBe(input());
  });

  it('puts prefixel, innerPrefix and suffixel into addons around the input', () => {
    const { container } = renderNucleon(
      <Input prefixel="https://" innerPrefix="@" suffixel=".com" />,
    );
    const [prefix, inner, suffix] = addons(container);
    expect(prefix).toHaveClass('ds-input-prefix');
    expect(prefix).toHaveAttribute('data-side', 'leading');
    expect(prefix).toHaveTextContent('https://');
    expect(inner).toHaveClass('ds-input-inner-prefix');
    expect(inner).toHaveAttribute('data-side', 'leading');
    expect(suffix).toHaveClass('ds-input-suffix');
    expect(suffix).toHaveAttribute('data-side', 'trailing');
    expect(inner.nextElementSibling).toBe(input());
  });

  it('takes addonBefore and addonAfter when prefixel and suffixel are unset', () => {
    renderNucleon(<Input addonBefore="before" addonAfter="after" />);
    expect(screen.getByText('before')).toHaveClass('ds-input-prefix');
    expect(screen.getByText('after')).toHaveClass('ds-input-suffix');
  });

  it('clears the value with the clear button, through onChange', () => {
    const { onChange, values } = changeSpy();
    const { rerender } = renderNucleon(
      <Input allowClear value="abc" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'clear' }));
    expect(values).toEqual(['']);
    expect(input()).toHaveFocus();
    rerender(<Input allowClear value="abc" disabled onChange={onChange} />);
    expect(screen.queryByRole('button', { name: 'clear' })).toBeNull();
    rerender(<Input allowClear value="" onChange={onChange} />);
    expect(screen.queryByRole('button', { name: 'clear' })).toBeNull();
  });

  it('shows icon1 and icon2 in the icons addon, which focuses the input', async () => {
    const { container } = renderNucleon(
      <Input
        icon1={<Icon component={<UserM />} data-testid="first" />}
        icon1Tooltip={<span>Who</span>}
        icon2={<Icon component={<UserM />} data-testid="second" />}
      />,
    );
    const icons = container.querySelector('.ds-input-icons');
    expect(icons).toHaveAttribute('data-side', 'trailing');
    expect(screen.getByTestId('first')).toHaveClass('icon', 'icon1');
    expect(screen.getByTestId('second')).toHaveClass('icon', 'icon2');
    fireEvent.click(screen.getByTestId('second'));
    expect(input()).toHaveFocus();
    await userEvent.hover(screen.getByTestId('first'));
    expect(await screen.findByText('Who')).toBeInTheDocument();
  });

  describe('expandable', () => {
    const overflow = (element: HTMLElement) => {
      Object.defineProperty(element, 'scrollWidth', {
        configurable: true,
        value: 500,
      });
      Object.defineProperty(element, 'clientWidth', {
        configurable: true,
        value: 100,
      });
    };

    it('offers the expand icon once the text overflows and edits it in a textarea', async () => {
      const onChange = vi.fn();
      renderNucleon(<Input expandable onChange={onChange} />);
      expect(screen.queryByTestId('ds-input-icon-expand')).toBeNull();
      overflow(input());
      fireEvent.change(input(), { target: { value: 'a long text' } });
      fireEvent.click(await screen.findByTestId('ds-input-icon-expand'));
      const textarea = await screen.findByTestId('inputExpandTextarea');
      expect(textarea.tagName).toBe('TEXTAREA');
      expect(textarea).toHaveFocus();
      expect(textarea).toHaveValue('a long text');
      fireEvent.change(textarea, { target: { value: 'edited' } });
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          target: expect.objectContaining({ value: 'edited' }),
        }),
      );
      fireEvent.blur(textarea);
      await waitFor(() =>
        expect(screen.queryByTestId('inputExpandTextarea')).toBeNull(),
      );
      expect(input()).toHaveValue('edited');
      expect(input()).toHaveFocus();
    });
  });

  it('sizes the box to its text with autoResize', () => {
    const { container } = renderNucleon(
      <Input autoResize={{ minWidth: '120px', maxWidth: '300px' }} value="x" />,
    );
    expect(field(container)).toHaveStyle({
      display: 'inline-flex',
      minWidth: '120px',
      maxWidth: '300px',
    });
    expect(field(container)?.querySelector('span[aria-hidden]')).not.toBeNull();
  });

  it('keeps PasswordInput working through Input', () => {
    renderNucleon(<PasswordInput value="secret" onChange={() => {}} />);
    expect(input()).toHaveAttribute('type', 'password');
  });
});

describe('RawInput under design="nucleon"', () => {
  it('renders a bare Field: className and style on the box, attributes on the input', () => {
    const { container } = renderNucleon(
      <RawInput
        className="raw"
        style={{ width: 100 }}
        placeholder="Raw"
        error
        size="small"
        label="dropped"
      />,
    );
    const box = field(container);
    expect(box).toHaveClass('raw');
    expect(box).toHaveStyle({ width: '100px' });
    expect(box).toHaveAttribute('data-size', 'sm');
    expect(box).toHaveAttribute('data-invalid');
    const control = screen.getByPlaceholderText('Raw');
    expect(control).toHaveClass('error', staticClass(Legacy.NativeInput));
    expect(screen.queryByText('dropped')).toBeNull();
    expect(container.querySelector('.ds-input')).toBeNull();
  });
});

describe('TextArea under design="nucleon"', () => {
  const textarea = () => screen.getByRole('textbox');

  it('renders a multiline Field with the textarea as its control', () => {
    const { container } = renderNucleon(
      <TextArea
        className="mine"
        rows={6}
        placeholder="Notes"
        resize="none"
        style={{ color: 'inherit' }}
        wrapperStyle={{ width: 300 }}
      />,
    );
    const box = field(container);
    expect(box).toHaveAttribute('data-multiline');
    expect(box).toHaveClass('ds-textarea', staticClass(TextareaWrapper));
    expect(box).toHaveStyle({ width: '300px' });
    expect(textarea().tagName).toBe('TEXTAREA');
    expect(textarea()).toHaveAttribute('rows', '6');
    expect(textarea()).toHaveStyle({ resize: 'none' });
    expect(textarea()).toHaveClass(staticClass(Legacy.RawTextArea));
    expect(container.querySelector('.ds-input')).toHaveClass('mine');
  });

  it('keeps the frame, the counter limit and handleInputRef', () => {
    const onChange = vi.fn();
    let received: MutableRefObject<HTMLTextAreaElement | null> | undefined;
    renderNucleon(
      <TextArea
        label="Notes"
        errorText="Too short"
        value="ab"
        counterLimit={3}
        onChange={onChange}
        handleInputRef={(ref) => {
          received = ref;
        }}
      />,
    );
    expect(screen.getByLabelText('Notes')).toBe(textarea());
    expect(screen.getByText('Too short')).toBeInTheDocument();
    expect(screen.getByTestId('counter')).toHaveTextContent('2/3');
    expect(received?.current).toBe(textarea());
    fireEvent.change(textarea(), { target: { value: 'abc' } });
    fireEvent.change(textarea(), { target: { value: 'abcd' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('maps disabled and shows icon1 in a trailing addon', () => {
    const { container } = renderNucleon(
      <TextArea disabled icon1={<Icon component={<UserM />} data-testid="i1" />} />,
    );
    expect(textarea()).toBeDisabled();
    expect(container.querySelector('.ds-input-icons')).toContainElement(
      screen.getByTestId('i1'),
    );
  });
});
