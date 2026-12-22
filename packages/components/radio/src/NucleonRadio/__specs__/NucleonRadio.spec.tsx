import { fireEvent, screen } from '@testing-library/react';
import React, { Fragment } from 'react';
import styled from 'styled-components';

import { designCompatWarning, useDesign } from '@synerise/ds-core';
import {
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Radio from '../../index';
import type { RadioChangeEvent } from '../../Radio.types';
import {
  hasButtonChild,
  hasOnlyButtonChildren,
  MAPPING,
  mapButtonGroupLook,
  mapGroupLayout,
  toRadioKey,
} from '../NucleonRadio.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const DesignProbe = () => <span data-testid="probe">{useDesign()}</span>;

// jsdom has no PointerEvent, and Base UI's radio dispatches one when it is clicked.
beforeAll(() => {
  if (!('PointerEvent' in window)) {
    vi.stubGlobal('PointerEvent', MouseEvent);
  }
});

beforeEach(() => {
  vi.mocked(designCompatWarning).mockClear();
});

describe('NucleonRadio map', () => {
  it.each([
    ['a', 'a'],
    [1, '1'],
    [true, 'true'],
    [false, 'false'],
    [undefined, ''],
  ])('keys value %s as %s', (value, key) => {
    expect(toRadioKey(value)).toBe(key);
  });

  it('finds a segmented button among the children, through fragments', () => {
    const Button = () => null;
    const Other = () => null;
    expect(
      hasButtonChild(
        <>
          <Other />
          <Fragment>
            <Button />
          </Fragment>
        </>,
        [Button],
      ),
    ).toBe(true);
    expect(hasButtonChild([<Other key="o" />, 'text'], [Button])).toBe(false);
  });

  it('lays fullWidth out as a row and drops big with a note', () => {
    expect(mapGroupLayout({})).toEqual({ isRow: false, notes: [] });
    expect(mapGroupLayout({ fullWidth: true, big: true })).toEqual({
      isRow: true,
      notes: [expect.objectContaining({ prop: 'big', change: 'dropped' })],
    });
  });

  it('records the legacy fallback for segmented buttons', () => {
    expect(MAPPING).toContainEqual(
      expect.objectContaining({ now: 'legacy fallback' }),
    );
  });
});

describe('Radio under design="nucleon"', () => {
  it('renders a Choice row around a Nucleon radio, named by its label', () => {
    renderNucleon(
      <Radio.Group defaultValue="a">
        <Radio value="a" label="First" description="About first" />
        <Radio value="b">Second</Radio>
      </Radio.Group>,
    );
    const first = screen.getByRole('radio', { name: 'First' });

    expect(first).toHaveAttribute('data-slot', 'radio');
    expect(first).toHaveAttribute('aria-checked', 'true');
    expect(first).toHaveAccessibleDescription('About first');
    expect(screen.getByRole('radio', { name: 'Second' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    expect(first.closest('[data-slot="choice"]')).toHaveClass(
      'ds-radio-field',
      'ds-radio',
      'ds-radio-checked',
    );
  });

  it('keeps the class hooks and the input the E2E suites query', () => {
    const { container } = renderNucleon(
      <Radio.Group value="CUSTOM">
        <Radio value="CUSTOM" label="Custom" />
      </Radio.Group>,
    );
    const input = container.querySelector<HTMLInputElement>(
      'label.ds-radio input[type="radio"][value="CUSTOM"]',
    );

    expect(input).toBeChecked();
    expect(input?.closest('span.ant-radio.ds-radio-box')).not.toBeNull();
    expect(container.querySelector('.ds-radio-inner')).toHaveAttribute(
      'data-slot',
      'radio',
    );
    expect(container.querySelector('.ds-radio-group')).toHaveAttribute(
      'data-slot',
      'radio-group',
    );
  });

  it('puts className, style and onClick on the row, data-* on the radio', () => {
    const onClick = vi.fn();
    const Styled = styled(Radio)`
      outline-offset: 7px;
    `;
    renderNucleon(
      <Styled
        value="a"
        label="Row"
        className="custom"
        style={{ marginTop: 7 }}
        onClick={onClick}
        data-testid="row-radio"
      />,
    );
    const radio = screen.getByTestId('row-radio');
    const row = radio.closest('[data-slot="choice"]') as HTMLElement;

    expect(radio).toHaveAttribute('role', 'radio');
    expect(row).toHaveClass('custom');
    expect(row.style.marginTop).toBe('7px');
    expect(declarationsFor(row)).toContain('outline-offset:7px');
    fireEvent.click(row);
    expect(onClick).toHaveBeenCalled();
  });

  it("reports the radio's own value type, the radio's onChange first", () => {
    const calls: string[] = [];
    const onGroupChange = vi.fn((event: RadioChangeEvent) => {
      calls.push('group');
      return event;
    });
    renderNucleon(
      <Radio.Group value={false} onChange={onGroupChange} name="flag">
        <Radio value={false} label="No" />
        <Radio
          value={true}
          label="Yes"
          data-test-id="yes"
          onChange={() => calls.push('radio')}
        />
      </Radio.Group>,
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Yes' }));

    expect(calls).toEqual(['radio', 'group']);
    expect(onGroupChange.mock.calls[0][0].target).toMatchObject({
      value: true,
      checked: true,
      name: 'flag',
      type: 'radio',
      'data-test-id': 'yes',
    });
  });

  it('selects uncontrolled and leaves a disabled radio alone', () => {
    const onChange = vi.fn();
    renderNucleon(
      <Radio.Group defaultValue={1} onChange={onChange}>
        <Radio value={1} label="One" />
        <Radio value={2} label="Two" />
        <Radio value={3} label="Three" disabled />
      </Radio.Group>,
    );

    fireEvent.click(screen.getByRole('radio', { name: 'Three' }));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('radio', { name: 'Two' }));
    expect(onChange.mock.calls[0][0].target.value).toBe(2);
    expect(screen.getByRole('radio', { name: 'Two' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(
      screen.getByRole('radio', { name: 'Three' }).closest('.ds-radio'),
    ).toHaveClass('ds-radio-disabled');
  });

  it("keeps Base UI's tab stop unless the caller sets one, and puts id on the input", () => {
    renderNucleon(
      <Radio.Group defaultValue="b">
        <Radio value="a" label="A" />
        <Radio value="b" label="B" />
        <Radio value="c" label="C" id="own-id" tabIndex={3} />
      </Radio.Group>,
    );

    expect(screen.getByRole('radio', { name: 'A' }).tabIndex).toBe(-1);
    expect(screen.getByRole('radio', { name: 'B' }).tabIndex).toBe(0);
    expect(screen.getByRole('radio', { name: 'B' }).id).not.toBe('');
    // Base UI gives a caller's id to the hidden input, where the legacy radio had it too.
    expect(document.getElementById('own-id')).toHaveAttribute('type', 'radio');
    expect(screen.getByRole('radio', { name: 'C' }).tabIndex).toBe(3);
  });

  it('disables every radio of a disabled group', () => {
    renderNucleon(
      <Radio.Group disabled>
        <Radio value="a" label="A" />
      </Radio.Group>,
    );

    expect(screen.getByRole('radio', { name: 'A' })).toHaveAttribute(
      'data-disabled',
    );
  });

  it('renders options as the same rows', () => {
    renderNucleon(
      <Radio.Group options={['A', { label: 'B', value: 'b', disabled: true }]} />,
    );

    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByRole('radio', { name: 'B' })).toHaveAttribute(
      'data-disabled',
    );
  });

  it('wraps a stand-alone radio in a group of one, controlled by checked', () => {
    const onChange = vi.fn();
    const { rerender } = renderNucleon(
      <Radio value="x" label="Alone" checked={false} onChange={onChange} />,
    );
    const radio = screen.getByRole('radio', { name: 'Alone' });

    fireEvent.click(radio);
    expect(onChange.mock.calls[0][0].target).toMatchObject({
      value: 'x',
      checked: true,
    });
    expect(radio).toHaveAttribute('aria-checked', 'false');

    rerender(
      <Radio value="x" label="Alone" checked={true} onChange={onChange} />,
    );
    expect(screen.getByRole('radio', { name: 'Alone' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('checks an uncontrolled stand-alone radio on click', () => {
    renderNucleon(<Radio value="x" label="Alone" />);
    fireEvent.click(screen.getByRole('radio', { name: 'Alone' }));

    expect(screen.getByRole('radio', { name: 'Alone' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });

  it('shows the tooltip glyph and warns about dropped tooltipConfig props', () => {
    renderNucleon(
      <Radio
        value="a"
        label="With tip"
        tooltip="About"
        tooltipConfig={{ placement: 'bottom' }}
      />,
    );

    expect(screen.getByTestId('label-tooltip-trigger')).toBeInTheDocument();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-radio',
      'tooltipConfig.placement',
      expect.any(String),
    );
  });

  it('lays a fullWidth group out as a row and warns about big', () => {
    const { container } = renderNucleon(
      <Radio.Group fullWidth big>
        <Radio value="a" label="A" />
      </Radio.Group>,
    );

    expect(
      declarationsFor(container.querySelector('.ds-radio-group')),
    ).toContain('flex-direction:row');
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-radio',
      'big',
      expect.any(String),
    );
  });

  it('forwards data-* and aria-* to the group, not a form field bag', () => {
    const { container } = renderNucleon(
      <Radio.Group
        data-testid="group"
        aria-label="Choice"
        {...({ type: 'radio' } as object)}
      >
        <Radio value="a" label="A" />
      </Radio.Group>,
    );
    const group = screen.getByTestId('group');

    expect(group).toHaveAttribute('aria-label', 'Choice');
    expect(group).not.toHaveAttribute('type');
    expect(container.querySelector('[role="radiogroup"]')).toBe(group);
  });
});

describe('Radio.Button groups under design="nucleon"', () => {
  const pressed = (label: string) =>
    screen.getByRole('button', { name: label }).getAttribute('aria-pressed');

  it('renders a group of buttons as a segment ToggleGroup, through fragments', () => {
    const onChange = vi.fn();
    const { container } = renderNucleon(
      <Radio.Group defaultValue="a" onChange={onChange} className="mine">
        <>
          <Radio.Button value="a">A</Radio.Button>
          <Radio.Button value="b">B</Radio.Button>
        </>
      </Radio.Group>,
    );
    const group = container.querySelector('[data-slot="toggle-group"]');

    expect(group).toHaveAttribute('data-variant', 'segment');
    expect(group).toHaveClass('ds-radio-group', 'ant-radio-group', 'mine');
    expect(container.querySelector('input')).toBeNull();
    expect(pressed('A')).toBe('true');
    expect(screen.getByRole('button', { name: 'A' })).toHaveClass(
      'ds-radio-button',
      'ds-radio-button-checked',
    );

    fireEvent.click(screen.getByText('B'));
    expect(onChange).toHaveBeenCalledTimes(1);
    const event: RadioChangeEvent = onChange.mock.calls[0][0];
    expect(event.target.value).toBe('b');
    expect(event.target.checked).toBe(true);
    expect(pressed('A')).toBe('false');
    expect(pressed('B')).toBe('true');

    fireEvent.click(screen.getByText('B'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('fires the button\'s own onChange before the group\'s, keeping value types', () => {
    const order: string[] = [];
    renderNucleon(
      <Radio.Group
        value={1}
        onChange={(event) => order.push(`group:${typeof event.target.value}`)}
      >
        <Radio.Button value={1}>One</Radio.Button>
        <Radio.Button value={2} onChange={() => order.push('button')}>
          Two
        </Radio.Button>
      </Radio.Group>,
    );

    fireEvent.click(screen.getByText('Two'));
    expect(order).toEqual(['button', 'group:number']);
    expect(pressed('One')).toBe('true');
  });

  it('renders optionType="button" options as toggles', () => {
    const onChange = vi.fn();
    renderNucleon(
      <Radio.Group
        optionType="button"
        options={['A', { label: 'B', value: 'b', disabled: true }]}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole('button', { name: 'B' })).toBeDisabled();
    fireEvent.click(screen.getByText('A'));
    expect(onChange.mock.calls[0][0].target.value).toBe('A');
  });

  it('maps size, disables the group and stretches with fullWidth', () => {
    const { container } = renderNucleon(
      <Radio.Group size="small" disabled fullWidth defaultValue="a">
        <Radio.Button value="a">A</Radio.Button>
      </Radio.Group>,
    );
    expect(container.querySelector('[data-slot="toggle-group"]')).toHaveStyle({
      width: '100%',
    });
    expect(screen.getByRole('button', { name: 'A' })).toHaveAttribute(
      'data-size',
      'sm',
    );
    expect(screen.getByRole('button', { name: 'A' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'A' })).toHaveClass(
      'ds-radio-button-disabled',
    );
  });

  it('warns for big and name', () => {
    renderNucleon(
      <Radio.Group big fullWidth name="period" defaultValue="a">
        <Radio.Button value="a">A</Radio.Button>
      </Radio.Group>,
    );

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-radio',
      'big',
      expect.any(String),
    );
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-radio',
      'name',
      expect.any(String),
    );
  });

  it('keeps a lone Radio.Button legacy', () => {
    const { container } = renderNucleon(
      <Radio.Button value="a">A</Radio.Button>,
    );

    expect(container.querySelector('label.ds-radio-button')).not.toBeNull();
    expect(container.querySelector('[data-slot]')).toBeNull();
  });

  it('keeps a group mixing buttons and radios legacy, the content in the outer design', () => {
    const { container } = renderNucleon(
      <Radio.Group defaultValue="a">
        <Radio.Button value="a">
          <DesignProbe />
        </Radio.Button>
        <Radio value="b" label="Adapted child" />
      </Radio.Group>,
    );

    expect(container.querySelector('[data-slot="toggle-group"]')).toBeNull();
    expect(container.querySelector('label.ds-radio-button')).not.toBeNull();
    expect(screen.getByTestId('probe')).toHaveTextContent('nucleon');
    expect(
      screen.getByRole('radio', { name: 'Adapted child' }),
    ).toHaveAttribute('data-slot', 'radio');
  });
});

describe('Radio button-group map', () => {
  it('maps the sizes and the big full-width group', () => {
    expect(mapButtonGroupLook({ size: 'small' }).size).toBe('sm');
    expect(mapButtonGroupLook({}).size).toBe('md');
    expect(mapButtonGroupLook({ size: 'large' }).size).toBe('lg');
    expect(mapButtonGroupLook({ big: true, fullWidth: true }).size).toBe('lg');
    expect(mapButtonGroupLook({ big: true }).notes).toEqual([]);
  });

  it('accepts only button children for a toggle group', () => {
    const types = [Radio.Button];
    expect(
      hasOnlyButtonChildren(
        [<Radio.Button key="a" value="a" />, ' '],
        types,
      ),
    ).toBe(true);
    expect(
      hasOnlyButtonChildren(
        [<Radio.Button key="a" value="a" />, <Radio key="b" value="b" />],
        types,
      ),
    ).toBe(false);
    expect(hasOnlyButtonChildren(null, types)).toBe(false);
  });
});

describe('Radio under design="legacy"', () => {
  it('is unchanged', () => {
    const { container } = renderWithProvider(
      <Radio.Group defaultValue="a">
        <Radio value="a" label="A" />
      </Radio.Group>,
    );

    expect(container.querySelector('[data-slot]')).toBeNull();
    expect(container.querySelector('.ds-radio-field')).not.toBeNull();
  });
});
