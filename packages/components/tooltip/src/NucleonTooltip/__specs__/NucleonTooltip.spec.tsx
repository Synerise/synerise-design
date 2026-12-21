import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, {
  type CSSProperties,
  forwardRef,
  type HTMLAttributes,
} from 'react';

import { designCompatWarning, useDesign } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import { Button as NucleonButton } from '@synerise/nucleon/Button';

import Tooltip, { type TooltipProps } from '../../index';
import * as Legacy from '../../Tooltip.styles';
import {
  droppedPopoverProps,
  hasContent,
  MAPPING,
  toShortcut,
  toSideAlign,
  toTriggers,
} from '../NucleonTooltip.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

/** The static class a styled component's selector targets. */
const hook = (component: object) => String(component).slice(1);

const bubble = () => screen.getByRole('tooltip');

const openByHover = async (element: HTMLElement) => {
  await userEvent.hover(element);
  return waitFor(() => bubble());
};

/** Says which design it renders in; takes trigger props and a ref like any element. */
const DesignProbe = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  (props, ref) => (
    <span ref={ref} {...props}>
      {useDesign()}
    </span>
  ),
);

/** An element that drops its ref, as many consumer components do. */
const NoRefTrigger = (props: HTMLAttributes<HTMLSpanElement>) => (
  <span {...props}>No ref</span>
);

beforeEach(() => {
  vi.mocked(designCompatWarning).mockClear();
});

describe('NucleonTooltip map', () => {
  it('maps every legacy placement to a side and an alignment', () => {
    expect(toSideAlign(undefined)).toMatchObject({ side: 'top', align: 'center' });
    expect(toSideAlign('topLeft')).toMatchObject({ side: 'top', align: 'start' });
    expect(toSideAlign('topRight')).toMatchObject({ side: 'top', align: 'end' });
    expect(toSideAlign('bottomCenter')).toMatchObject({
      side: 'bottom',
      align: 'center',
    });
    expect(toSideAlign('bottomRight')).toMatchObject({
      side: 'bottom',
      align: 'end',
    });
    expect(toSideAlign('leftTop')).toMatchObject({ side: 'left', align: 'start' });
    expect(toSideAlign('rightBottom')).toMatchObject({ side: 'right', align: 'end' });
  });

  it('opens an unknown placement on top and reports it', () => {
    const unknown = 'middle' as TooltipProps['placement'];
    expect(toSideAlign(unknown)).toEqual({
      side: 'top',
      align: 'center',
      isKnown: false,
    });
  });

  it('shows a bubble only for the props legacy showed one for', () => {
    expect(hasContent({ title: 'T' })).toBe(true);
    expect(hasContent({ description: 'D' })).toBe(true);
    expect(hasContent({ render: () => null })).toBe(true);
    expect(hasContent({ shortCuts: 'K', image: 'I', button: 'B' })).toBe(
      false,
    );
  });

  it('reads the triggers from a value or a list', () => {
    expect(toTriggers(undefined)).toEqual({
      hover: true,
      click: false,
      focus: false,
    });
    expect(toTriggers(['click', 'hover'])).toMatchObject({
      hover: true,
      click: true,
    });
    expect(toTriggers([])).toEqual({ hover: false, click: false, focus: false });
  });

  it('sends text keys to Nucleon and keeps any other node as a cap', () => {
    expect(toShortcut(['⌘', 'K', 1])).toEqual({
      text: ['⌘', 'K', '1'],
      nodes: [],
    });
    const glyph = <svg />;
    expect(toShortcut([glyph, '⌘'])).toEqual({ text: [], nodes: [glyph, '⌘'] });
  });

  it('keeps popoverProps.open and names every other key it drops', () => {
    expect(
      droppedPopoverProps({ open: false, modal: true, placement: undefined }),
    ).toEqual(['modal']);
    expect(droppedPopoverProps(undefined)).toEqual([]);
  });

  it('documents each prop it maps', () => {
    expect(Object.keys(MAPPING)).toEqual(
      expect.arrayContaining([
        'title',
        'type',
        'render',
        'placement',
        'trigger',
        'zIndex',
        'popoverProps',
      ]),
    );
  });
});

describe('NucleonTooltip', () => {
  it('stays legacy outside design="nucleon"', async () => {
    renderWithProvider(
      <Tooltip open title="Legacy">
        <span>Trigger</span>
      </Tooltip>,
    );
    await waitFor(() => expect(screen.getByText('Legacy')).toBeTruthy());
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('opens the Nucleon bubble on hover with the title', async () => {
    renderNucleon(
      <Tooltip title="Save changes">
        <button type="button">Save</button>
      </Tooltip>,
    );
    const tip = await openByHover(screen.getByRole('button'));

    expect(tip).toHaveAttribute('data-slot', 'tooltip');
    expect(tip).toHaveTextContent('Save changes');
    expect(tip).toHaveClass('ds-tooltip');
    expect(
      tip.querySelector(`.${hook(Legacy.TooltipTitleWrapper)}`),
    ).toHaveTextContent('Save changes');
  });

  it('keeps legacy’s trigger and content hooks for E2E suites', async () => {
    renderNucleon(
      <Tooltip title="Copy">
        <button type="button">Copy</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button');

    expect(trigger).toHaveAttribute('data-testid', 'popover-tooltip-trigger');
    expect(trigger).toHaveAttribute('data-popover-trigger', 'true');
    expect(trigger).toHaveAttribute('data-state', 'closed');
    expect(trigger).not.toHaveAttribute('aria-controls');
    expect(trigger.previousElementSibling).toHaveAttribute('hidden');

    const tip = await openByHover(trigger);
    expect(tip).toHaveAttribute('data-testid', 'popover-tooltip-content');
    expect(trigger).toHaveAttribute('data-state', 'open');
    expect(trigger).toHaveAttribute('aria-controls', tip.id);
    expect(trigger.getAttribute('aria-describedby')).toContain(tip.id);
  });

  it('lets the trigger element keep its own test id, data-slot and handlers', async () => {
    const onMouseEnter = vi.fn();
    renderNucleon(
      <Tooltip title="Duplicate">
        <NucleonButton data-testid="own" onMouseEnter={onMouseEnter}>
          Duplicate
        </NucleonButton>
      </Tooltip>,
    );
    const trigger = screen.getByTestId('own');

    expect(trigger).toHaveAttribute('data-slot', 'button');
    await openByHover(trigger);
    expect(onMouseEnter).toHaveBeenCalled();
  });

  it('forwards the ref to the trigger element, as legacy did', () => {
    const ref = React.createRef<HTMLElement>();
    renderNucleon(
      <Tooltip title="Tip" ref={ref}>
        <button type="button">Forwarding</button>
      </Tooltip>,
    );
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('anchors the bubble on the trigger node even when the element drops refs', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderNucleon(
      <Tooltip title="Anchored">
        <NoRefTrigger />
      </Tooltip>,
    );
    errors.mockRestore();
    await openByHover(screen.getByText('No ref'));
    expect(bubble()).toHaveTextContent('Anchored');
  });

  it('gives an element’s imperative handle its ref, and Base UI the DOM node', async () => {
    const handle = React.createRef<{ focus: () => void }>();
    const WithHandle = forwardRef<
      { focus: () => void },
      HTMLAttributes<HTMLSpanElement>
    >((props, forwarded) => {
      React.useImperativeHandle(forwarded, () => ({ focus: () => {} }));
      return <span {...props}>Handle</span>;
    });
    renderNucleon(
      <Tooltip title="From a handle">
        <WithHandle ref={handle} />
      </Tooltip>,
    );
    expect(handle.current).toHaveProperty('focus');
    await openByHover(screen.getByText('Handle'));
    expect(bubble()).toHaveTextContent('From a handle');
  });

  it('wraps text in a box that takes the trigger props, as legacy did', async () => {
    renderNucleon(<Tooltip title="Tip">Plain text</Tooltip>);
    const box = screen.getByText('Plain text');

    expect(box.tagName).toBe('SPAN');
    expect(box).toHaveAttribute('data-testid', 'popover-tooltip-trigger');
    await openByHover(box);
  });

  it('renders the children alone when disabled or empty', () => {
    renderNucleon(
      <>
        <div>
          <Tooltip title="Tip" disabled>
            <button type="button">Disabled</button>
          </Tooltip>
        </div>
        <div>
          <Tooltip shortCuts="K">
            <button type="button">Empty</button>
          </Tooltip>
        </div>
      </>,
    );
    for (const name of ['Disabled', 'Empty']) {
      const button = screen.getByRole('button', { name });
      expect(button).not.toHaveAttribute('data-testid');
      expect(button.previousElementSibling).toBeNull();
    }
  });

  it('stacks the description under the title in the large types only', async () => {
    const { rerender } = renderNucleon(
      <Tooltip open title="Title" description="Hidden in default" />,
    );
    await waitFor(() => bubble());
    expect(bubble()).not.toHaveTextContent('Hidden in default');

    rerender(
      <Tooltip open type="largeSimple" title="Title" description="Shown" />,
    );
    expect(bubble()).toHaveTextContent('TitleShown');
    expect(
      bubble().querySelector(`.${hook(Legacy.TooltipDescription)}`),
    ).toHaveTextContent('Shown');
  });

  it('scrolls a largeScrollable description in a Nucleon ScrollArea', async () => {
    renderNucleon(
      <Tooltip open type="largeScrollable" title="T" description="Long" />,
    );
    await waitFor(() => bubble());
    expect(
      bubble().querySelector('[data-slot="scroll-area-viewport"]'),
    ).toHaveTextContent('Long');
  });

  it('keeps status, icon, image and button in legacy’s order', async () => {
    renderNucleon(
      <Tooltip
        open
        type="largeSimple"
        status="Status"
        icon={<svg data-testid="glyph" />}
        title="Title"
        image={<img alt="Picture" />}
        description="Description"
        button={<button type="button">Learn more</button>}
      />,
    );
    await waitFor(() => bubble());

    expect(bubble()).toHaveTextContent('StatusTitleDescriptionLearn more');
    expect(screen.getByTestId('glyph')).toBeTruthy();
    expect(screen.getByAltText('Picture')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Learn more' })).toBeTruthy();
  });

  it('keeps clicks inside the bubble away from the trigger’s ancestors', async () => {
    const onRowClick = vi.fn();
    renderNucleon(
      // biome-ignore lint/a11y/noStaticElementInteractions: a row that reacts to clicks, as in a table
      // biome-ignore lint/a11y/useKeyWithClickEvents: only the click matters here
      <div onClick={onRowClick}>
        <Tooltip open title="T" type="largeSimple" button="Footer">
          <span>Row</span>
        </Tooltip>
      </div>,
    );
    await waitFor(() => bubble());
    fireEvent.click(screen.getByText('Footer'));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('shows text shortcuts as Nucleon caps and other keys as caps too', async () => {
    const { rerender } = renderNucleon(
      <Tooltip open title="Submit" shortCuts={['⌘', 'K']} />,
    );
    await waitFor(() => bubble());
    expect(bubble().querySelectorAll('kbd kbd, kbd')).not.toHaveLength(0);
    expect(bubble()).toHaveAttribute('data-shortcut');
    expect(bubble()).toHaveTextContent('Submit⌘K');

    rerender(
      <Tooltip
        open
        title="Submit"
        shortCuts={[<svg key="enter" data-testid="enter" />, '⌘']}
      />,
    );
    expect(screen.getByTestId('enter').closest('kbd')).not.toBeNull();
    expect(bubble()).toHaveTextContent('Submit⌘');
  });

  it('puts overlayStyle on the bubble and places it by side and alignment', async () => {
    renderNucleon(
      <Tooltip
        open
        title="T"
        placement="bottomLeft"
        overlayStyle={{ minWidth: 350 }}
      />,
    );
    await waitFor(() => bubble());
    expect(bubble()).toHaveStyle({ minWidth: '350px' });
    expect(bubble()).toHaveAttribute('data-side', 'bottom');
    expect(bubble()).toHaveAttribute('data-align', 'start');
  });

  it('leaves the default stacking to the design bridge', async () => {
    renderNucleon(<Tooltip open title="Default" />);
    await waitFor(() => bubble());

    expect(bubble().closest('[data-ds-layer-host]')).toBeNull();
  });

  it('stacks the bubble at its own zIndex, inside getPopupContainer’s node', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    renderNucleon(
      <Tooltip open title="Own" zIndex={42} getPopupContainer={() => container}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    await waitFor(() => bubble());
    const host = bubble().closest<HTMLElement>('[data-ds-layer-host="tooltip"]');

    expect(host?.style.getPropertyValue('--nc-tooltip-z-index')).toBe('42');
    expect(container).toContainElement(host);
    container.remove();
  });

  it('portals into getPopupContainer’s node, called with the trigger', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const getPopupContainer = vi.fn(() => container);
    renderNucleon(
      <Tooltip title="Inside" getPopupContainer={getPopupContainer}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    const tip = await openByHover(screen.getByRole('button'));

    expect(getPopupContainer).toHaveBeenCalledWith(screen.getByRole('button'));
    expect(container).toContainElement(tip);
    container.remove();
  });

  it('copies open in when it changes, and hover still changes it', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = renderNucleon(
      <Tooltip open={false} title="Tip" onOpenChange={onOpenChange}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    await openByHover(screen.getByRole('button'));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    rerender(
      <Tooltip open={true} title="Tip" onOpenChange={onOpenChange}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    rerender(
      <Tooltip open={false} title="Tip" onOpenChange={onOpenChange}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  });

  it('keeps it shut with popoverProps.open false and warns about the other keys', async () => {
    renderNucleon(
      <Tooltip title="Tip" popoverProps={{ open: false, modal: true }}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole('button'));
    await new Promise((resolve) => setTimeout(resolve, 150));

    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-tooltip',
      'popoverProps.modal',
      expect.any(String),
    );
  });

  it('opens an unknown placement on top and warns', async () => {
    renderNucleon(
      <Tooltip title="Tip" placement={'middle' as TooltipProps['placement']}>
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    await openByHover(screen.getByRole('button'));

    expect(bubble()).toHaveAttribute('data-side', 'top');
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-tooltip',
      'placement',
      expect.any(String),
    );
  });

  it('stays open when a hover tooltip’s trigger is pressed', async () => {
    renderNucleon(
      <Tooltip title="Copied!">
        <button type="button">Copy</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button');
    await openByHover(trigger);
    await userEvent.click(trigger);

    expect(bubble()).toHaveTextContent('Copied!');
  });

  it('opens a click tooltip on click only, and toggles it', async () => {
    renderNucleon(
      <Tooltip title="Clicked" trigger="click">
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button');
    await userEvent.hover(trigger);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(screen.queryByRole('tooltip')).toBeNull();

    await userEvent.click(trigger);
    await waitFor(() => bubble());
    await userEvent.click(trigger);
    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
  });

  it('closes a click tooltip after timeToHideAfterClick', async () => {
    const onOpenChange = vi.fn();
    renderNucleon(
      <Tooltip
        title="Copied"
        trigger="click"
        timeToHideAfterClick={50}
        onOpenChange={onOpenChange}
      >
        <button type="button">Copy</button>
      </Tooltip>,
    );
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() => bubble());
    await act(() => new Promise((resolve) => setTimeout(resolve, 80)));

    await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('NucleonTooltip render fallback', () => {
  it('renders render() in the legacy tooltip, with the trigger and the body in the outer design', async () => {
    renderNucleon(
      <Tooltip open render={() => <DesignProbe data-testid="body" />}>
        <DesignProbe data-testid="trigger" />
      </Tooltip>,
    );
    await waitFor(() => screen.getByTestId('body'));

    const content = screen.getByTestId('popover-tooltip-content');
    expect(content.querySelector(`.${hook(Legacy.TooltipWrapper)}`)).not.toBeNull();
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(screen.getByTestId('body')).toHaveTextContent('nucleon');
    expect(screen.getByTestId('trigger')).toHaveTextContent('nucleon');
    expect(screen.getByTestId('trigger')).toHaveAttribute(
      'data-popover-trigger',
      'true',
    );
  });

  it('keeps the trigger working: hover opens it and the ref reaches the element', async () => {
    const ref = React.createRef<HTMLElement>();
    const onMouseEnter = vi.fn();
    renderNucleon(
      <Tooltip ref={ref} render={() => <span>Card</span>}>
        <DesignProbe data-testid="trigger" onMouseEnter={onMouseEnter} />
      </Tooltip>,
    );
    const trigger = screen.getByTestId('trigger');

    expect(ref.current).toBe(trigger);
    await userEvent.hover(trigger);
    await waitFor(() => screen.getByText('Card'));
    expect(onMouseEnter).toHaveBeenCalled();
  });

  it('boxes several trigger nodes so they still take the trigger props', async () => {
    renderNucleon(
      <Tooltip render={() => <span>Card</span>}>
        <DesignProbe data-testid="first" />
        <DesignProbe data-testid="second" />
      </Tooltip>,
    );
    const box = screen.getByTestId('first').parentElement as HTMLElement;

    expect(box).toHaveAttribute('data-testid', 'popover-tooltip-trigger');
    expect(screen.getByTestId('second')).toHaveTextContent('nucleon');
    await userEvent.hover(box);
    await waitFor(() => screen.getByText('Card'));
  });
});

type TriggerPassThrough = {
  className?: string;
  style?: CSSProperties;
  'data-testid'?: string;
};

/**
 * Tooltip has no root of its own: the caller's child is the trigger, and className / style /
 * data-testid / ref reach the page through it. The harness puts what checkDesignContract passes on
 * that child, as callers do, plus the class its `name` check looks for, so the contract checked is
 * the tooltip keeping the child's own props and ref, the open bubble's test id, and the same trigger
 * node across re-renders.
 */
const TooltipOnTrigger = forwardRef<HTMLElement, TriggerPassThrough>(
  ({ className, ...pass }, ref) => (
    <Tooltip open title="Contract" ref={ref}>
      <button
        type="button"
        className={['ds-tooltip-contract-trigger', className].join(' ')}
        {...pass}
      >
        Trigger
      </button>
    </Tooltip>
  ),
);

describe('Tooltip DOM contract', () => {
  // The open bubble's test id is checked below, not through builtInTestIds: the helper looks right
  // after the first render, and the Nucleon bubble mounts a tick later, once Base UI reads the
  // portal container that useLayerContainer fills after the commit.
  it('keeps the trigger’s props, ref and node in both designs', () => {
    expect(
      checkDesignContract({
        name: 'tooltip-contract-trigger',
        Component: TooltipOnTrigger,
        props: {},
      }),
    ).toEqual([]);
  });

  it.each(['legacy', 'nucleon'] as const)(
    '[%s] marks the open bubble popover-tooltip-content',
    async (design) => {
      renderWithProvider(<TooltipOnTrigger />, undefined, { design });

      expect(
        await screen.findByTestId('popover-tooltip-content'),
      ).toHaveTextContent('Contract');
    },
  );

  // The helper always gives the root its own data-testid, so the built-in trigger id is checked
  // here: the trigger takes popover-tooltip-trigger unless it brings its own, in both designs.
  it.each(['legacy', 'nucleon'] as const)(
    '[%s] marks the trigger popover-tooltip-trigger unless it has its own test id',
    (design) => {
      const { unmount } = renderWithProvider(
        <Tooltip title="Tip">
          <button type="button">Plain</button>
        </Tooltip>,
        undefined,
        { design },
      );
      expect(screen.getByTestId('popover-tooltip-trigger')).toBe(
        screen.getByRole('button'),
      );
      unmount();

      renderWithProvider(
        <Tooltip title="Tip">
          <button type="button" data-testid="own">
            Own
          </button>
        </Tooltip>,
        undefined,
        { design },
      );
      expect(screen.getByRole('button')).toHaveAttribute('data-testid', 'own');
      expect(screen.queryByTestId('popover-tooltip-trigger')).toBeNull();
    },
  );
});
