import { act, fireEvent, screen } from '@testing-library/react';
import React, { createRef } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Switch, { RawSwitch } from '../../index';
import { isShown, labelTooltip, MAPPING } from '../NucleonSwitch.map';

// jsdom has no PointerEvent; Base UI's switch dispatches one to its hidden input on a click.
if (typeof window.PointerEvent === 'undefined') {
  class PointerEventStub extends MouseEvent {
    readonly pointerType: string;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerType = init.pointerType ?? '';
    }
  }
  window.PointerEvent = PointerEventStub as unknown as typeof PointerEvent;
}

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const toggle = () => screen.getByRole('switch');

describe('NucleonSwitch map', () => {
  it.each([
    [undefined, false],
    [null, false],
    [false, false],
    ['', false],
    ['  ', false],
    ['Label', true],
    [0, true],
  ])('isShown(%s) is %s', (node, shown) => {
    expect(isShown(node)).toBe(shown);
  });

  it('shows an element', () => {
    expect(isShown(<b>x</b>)).toBe(true);
  });

  it('takes the tooltip words, tooltipConfig first, and lists the dropped keys', () => {
    expect(labelTooltip('Words')).toEqual({
      title: 'Words',
      description: undefined,
      dropped: [],
    });
    expect(
      labelTooltip('Words', {
        title: 'Config',
        description: 'More',
        placement: 'left',
      }),
    ).toEqual({ title: 'Config', description: 'More', dropped: ['placement'] });
    expect(labelTooltip(null)).toBeUndefined();
    expect(labelTooltip(undefined, {})).toBeUndefined();
  });

  it('lists the legacy props in MAPPING', () => {
    expect(MAPPING.map((row) => row.was).join(' ')).toEqual(
      expect.stringContaining('errorText'),
    );
    expect(MAPPING.map((row) => row.was)).toEqual(
      expect.arrayContaining([
        'checked, defaultChecked',
        'tooltip, tooltipConfig',
        'withFormElementMargin',
        'size',
      ]),
    );
  });
});

describe('Switch design contract', () => {
  // Switch sends style and data-testid to the toggle (call-site margins and E2E ids), not the
  // root, so the generic contract runs on RawSwitch, whose root is the toggle.
  it('keeps the RawSwitch contract in both designs', () => {
    expect(
      checkDesignContract({
        name: 'switch-toggle',
        Component: RawSwitch,
        props: {},
      }),
    ).toEqual([]);
  });

  it.each(['legacy', 'nucleon'] as const)(
    'keeps className and ref on the root, style and data-testid on the toggle (%s)',
    (design) => {
      const ref = createRef<HTMLDivElement>();
      renderWithProvider(
        <Switch
          ref={ref}
          label="Label"
          className="caller"
          style={{ marginLeft: '12px' }}
          data-testid="switch-test"
        />,
        undefined,
        { design },
      );
      expect(ref.current).toHaveClass('ds-switch', 'caller');
      expect(screen.getByTestId('switch-test')).toBe(toggle());
      expect(toggle()).toHaveStyle({ marginLeft: '12px' });
      expect(ref.current).toContainElement(toggle());
    },
  );
});

describe('Switch form attributes', () => {
  it.each(['legacy', 'nucleon'] as const)(
    'keeps name and value on the button, and no named checkbox (%s)',
    (design) => {
      const { container } = renderWithProvider(
        <>
          <Switch label="A" name="notify" defaultChecked />
          <RawSwitch {...{ name: 'raw', value: 'on' }} />
        </>,
        undefined,
        { design },
      );

      expect(
        container.querySelector('button[type="button"][name="notify"]'),
      ).toHaveAttribute('role', 'switch');
      expect(
        container.querySelector('button[type="button"][name="raw"]'),
      ).toHaveAttribute('value', 'on');
      expect(container.querySelector('input[name]')).toBeNull();
    },
  );
});

describe('RawSwitch under design="nucleon"', () => {
  it('is a native button with role switch and the legacy class hooks', () => {
    renderNucleon(<RawSwitch className="caller" />);
    const button = toggle();
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-checked', 'false');
    expect(button).toHaveClass('ant-switch', 'ds-switch-toggle', 'caller');
    expect(button).toHaveAttribute('data-slot', 'switch');
    expect(declarationsFor(button)).toContain('border:0');
  });

  it('toggles uncontrolled from defaultChecked and reports the next value with the click event', () => {
    const onChange = vi.fn();
    const onClick = vi.fn();
    renderNucleon(
      <RawSwitch defaultChecked onChange={onChange} onClick={onClick} />,
    );
    expect(toggle()).toHaveClass('ant-switch-checked', 'ds-switch-checked');

    fireEvent.click(toggle());

    expect(toggle()).toHaveAttribute('aria-checked', 'false');
    expect(toggle()).not.toHaveClass('ds-switch-checked');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toBe(false);
    expect(onChange.mock.calls[0][1].type).toBe('click');
    expect(onClick).toHaveBeenCalledWith(false, expect.anything());
  });

  it('stays on the controlled value', () => {
    const onChange = vi.fn();
    renderNucleon(<RawSwitch checked onChange={onChange} />);

    fireEvent.click(toggle());

    expect(onChange).toHaveBeenCalledWith(false, expect.anything());
    expect(toggle()).toHaveAttribute('aria-checked', 'true');
  });

  it('lets the caller stop the click from reaching the row', () => {
    const onRowClick = vi.fn();
    renderNucleon(
      // biome-ignore lint/a11y/noStaticElementInteractions: a table row that handles clicks
      // biome-ignore lint/a11y/useKeyWithClickEvents: the spec only checks propagation
      <div onClick={onRowClick}>
        <RawSwitch onChange={(_checked, event) => event.stopPropagation()} />
      </div>,
    );

    fireEvent.click(toggle());

    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('is disabled with the disabled classes and does not toggle', () => {
    const onChange = vi.fn();
    renderNucleon(<RawSwitch disabled onChange={onChange} />);

    fireEvent.click(toggle());

    expect(toggle()).toBeDisabled();
    expect(toggle()).toHaveClass('ant-switch-disabled', 'ds-switch-disabled');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows a silent spinner beside a busy, disabled switch while loading', () => {
    const { container } = renderNucleon(<RawSwitch loading />);

    expect(toggle()).toBeDisabled();
    expect(toggle()).toHaveAttribute('aria-busy', 'true');
    expect(toggle()).toHaveClass('ds-switch-loading', 'ds-switch-disabled');
    const spinner = container.querySelector('[data-slot="spinner"]');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(toggle().parentElement).toHaveClass('ds-switch-busy');
    expect(toggle().parentElement).toContainElement(spinner as HTMLElement);
  });

  it('forwards native attributes and keeps a spread type off the button', () => {
    const onBlur = vi.fn();
    const input = { name: 'enabled', type: 'checkbox', onBlur };
    renderNucleon(<RawSwitch {...input} aria-label="Enabled" title="Hint" />);

    expect(toggle()).toHaveAttribute('type', 'button');
    expect(toggle()).toHaveAttribute('title', 'Hint');
    expect(toggle()).toHaveAccessibleName('Enabled');
    fireEvent.blur(toggle());
    expect(onBlur).toHaveBeenCalled();
  });
});

describe('Switch under design="nucleon"', () => {
  it('renders a Choice row named by the label, with the description', () => {
    const { container } = renderNucleon(
      <Switch label="Notifications" description="Email me" />,
    );

    expect(container.querySelector('[data-slot="choice"]')).toBeInTheDocument();
    expect(toggle()).toHaveAccessibleName('Notifications');
    expect(toggle()).toHaveAccessibleDescription('Email me');
    expect(container.querySelector('.switch-label')).toHaveTextContent(
      'Notifications',
    );
    expect(container.querySelector('.switch-description')).toHaveTextContent(
      'Email me',
    );
  });

  it('toggles from a click on the label', () => {
    const onChange = vi.fn();
    renderNucleon(<Switch label="Notifications" onChange={onChange} />);

    fireEvent.click(screen.getByText('Notifications'));

    expect(onChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it('shows errorText as the row error and keeps the error class on the toggle', () => {
    renderNucleon(<Switch label="Consent" errorText="Required" />);

    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(toggle()).toHaveClass('error');
    expect(toggle()).toHaveAttribute('aria-invalid', 'true');
  });

  it('disables the row and fades it while loading', () => {
    const { container } = renderNucleon(
      <Switch label="Sync" description="Hourly" loading />,
    );

    expect(toggle()).toBeDisabled();
    expect(container.querySelector('[data-slot="choice"]')).toHaveAttribute(
      'data-disabled',
    );
  });

  it('renders the bare switch with no label, named by aria-label', () => {
    const { container } = renderNucleon(
      <Switch label="" aria-label="Show code" />,
    );

    expect(
      container.querySelector('[data-slot="choice"]'),
    ).not.toBeInTheDocument();
    expect(toggle()).toHaveAccessibleName('Show code');
    expect(container.querySelector('.ds-switch')).toContainElement(toggle());
  });

  it('shows the tooltip trigger after the label, and hides it for tooltip={null}', () => {
    const { rerender } = renderNucleon(
      <Switch label="Label" tooltip="More about it" />,
    );
    const trigger = screen.getByTestId('label-tooltip-trigger');
    expect(trigger.querySelector('[data-slot="icon"]')).toBeInTheDocument();
    expect(trigger.closest('[data-slot="label-trailing"]')).not.toBeNull();

    rerender(<Switch label="Label" tooltip={null} />);
    expect(
      screen.queryByTestId('label-tooltip-trigger'),
    ).not.toBeInTheDocument();
  });

  it('warns once about tooltipConfig keys a Nucleon tooltip has no place for', () => {
    renderNucleon(
      <Switch label="Label" tooltipConfig={{ title: 'T', placement: 'left' }} />,
    );

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-switch',
      'tooltipConfig',
      expect.stringContaining('placement'),
    );
  });

  it('keeps focus on the switch after a change (no blur)', () => {
    vi.useFakeTimers();
    try {
      renderNucleon(<Switch label="Label" />);
      toggle().focus();
      fireEvent.click(toggle());
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(toggle()).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the form margin on the root', () => {
    const { container } = renderNucleon(
      <Switch label="Label" withFormElementMargin />,
    );

    expect(container.querySelector('.ds-switch')).toHaveStyle({
      marginBottom: '16px',
    });
  });
});
