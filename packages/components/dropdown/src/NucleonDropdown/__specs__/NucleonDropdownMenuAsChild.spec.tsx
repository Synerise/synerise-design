import React, { type MouseEventHandler } from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import { fireEvent, screen, waitFor } from '@testing-library/react';

import { DropdownMenu } from '../../components/DropdownMenu/DropdownMenu';
import { mergeTriggerProps } from '../mergeTriggerProps';

const TRIGGER_TEXT = 'Open menu';
const ITEM_TEXT = 'First item';

const renderMenu = (onClick: MouseEventHandler | undefined, withSearch: boolean) =>
  renderWithProvider(
    <DropdownMenu
      asChild
      trigger="click"
      withSearch={withSearch}
      dataSource={[{ itemKey: 'a', text: ITEM_TEXT }]}
    >
      <button type="button" onClick={onClick}>
        {TRIGGER_TEXT}
      </button>
    </DropdownMenu>,
    undefined,
    { design: 'nucleon' },
  );

const clickTrigger = () => fireEvent.click(screen.getByText(TRIGGER_TEXT));
const waitForClosed = () =>
  waitFor(() => expect(screen.queryByText(ITEM_TEXT)).not.toBeInTheDocument());

describe.each([
  ['nucleon menu', false],
  ['legacy fallback (withSearch)', true],
])('%s', (_, withSearch) => {
  describe.each([
    ['undefined onClick', undefined],
    ['own onClick', vi.fn()],
  ])('trigger with %s', (_n, onClick) => {
    beforeEach(() => onClick?.mockClear());

    it('reopens after an item is clicked', async () => {
      renderMenu(onClick, withSearch);
      clickTrigger();
      fireEvent.click(await screen.findByText(ITEM_TEXT));
      await waitForClosed();
      clickTrigger();
      expect(await screen.findByText(ITEM_TEXT)).toBeInTheDocument();
    });

    it('closes on a second trigger click', async () => {
      renderMenu(onClick, withSearch);
      clickTrigger();
      await screen.findByText(ITEM_TEXT);
      clickTrigger();
      await waitForClosed();
    });

    it.runIf(onClick)('still calls the trigger handler', () => {
      renderMenu(onClick, withSearch);
      clickTrigger();
      clickTrigger();
      expect(onClick).toHaveBeenCalledTimes(2);
    });
  });
});

describe('mergeTriggerProps', () => {
  it('keeps the trigger value when the element passes undefined', () => {
    const onClick = vi.fn();
    expect(mergeTriggerProps({ onClick }, { onClick: undefined }).onClick).toBe(onClick);
  });

  it('runs both handlers, the element first', () => {
    const calls: string[] = [];
    const merged = mergeTriggerProps(
      { onClick: () => calls.push('trigger') },
      { onClick: () => calls.push('element') },
    );
    (merged.onClick as () => void)();
    expect(calls).toEqual(['element', 'trigger']);
  });

  it('lets the element win for other props', () => {
    expect(
      mergeTriggerProps({ className: 'trigger' }, { className: 'element' }),
    ).toEqual({ className: 'element' });
  });
});
