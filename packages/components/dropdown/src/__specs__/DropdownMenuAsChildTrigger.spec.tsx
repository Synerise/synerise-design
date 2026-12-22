import React, { type MouseEventHandler } from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import { fireEvent, screen, waitFor } from '@testing-library/react';

import { DropdownMenu } from '../components/DropdownMenu/DropdownMenu';

const TRIGGER_TEXT = 'Open menu';
const ITEM_TEXT = 'First item';

const renderMenu = (onClick: MouseEventHandler | undefined) =>
  renderWithProvider(
    <DropdownMenu
      asChild
      trigger="click"
      dataSource={[{ itemKey: 'a', text: ITEM_TEXT }]}
    >
      <button type="button" onClick={onClick}>
        {TRIGGER_TEXT}
      </button>
    </DropdownMenu>,
  );

const clickTrigger = () => fireEvent.click(screen.getByText(TRIGGER_TEXT));

const waitForClosed = () =>
  waitFor(() => expect(screen.queryByText(ITEM_TEXT)).not.toBeInTheDocument());

describe.each([
  ['an explicit undefined onClick', undefined],
  ['its own onClick', vi.fn()],
])('DropdownMenu asChild with a trigger that has %s', (_, onClick) => {
  beforeEach(() => {
    onClick?.mockClear();
  });

  it('reopens after an item is clicked', async () => {
    renderMenu(onClick);

    clickTrigger();
    fireEvent.click(await screen.findByText(ITEM_TEXT));
    await waitForClosed();

    clickTrigger();
    expect(await screen.findByText(ITEM_TEXT)).toBeInTheDocument();
  });

  it('closes on a second trigger click', async () => {
    renderMenu(onClick);

    clickTrigger();
    await screen.findByText(ITEM_TEXT);

    clickTrigger();
    await waitForClosed();
  });

  it.runIf(onClick)('still calls the trigger handler', () => {
    renderMenu(onClick);

    clickTrigger();
    clickTrigger();

    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
