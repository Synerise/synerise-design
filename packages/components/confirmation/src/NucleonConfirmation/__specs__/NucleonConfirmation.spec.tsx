import React, { type ReactNode } from 'react';

import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProvider } from '@synerise/ds-core/testing';
import { WarningFillM } from '@synerise/ds-icon';

import Confirmation from '../../Confirmation';
import { ConfirmationModalContent } from '../../Confirmation.styles';
import type { ConfirmationType } from '../../Confirmation.types';
import { Prompt } from '../../components/Prompt';
import {
  DECISION_OPTIONS,
  ITEM_NAME,
  ITEMS,
  PROPS,
  RELATED_OBJECTS_LABEL,
} from '../../__specs__/testData';
import { ICON_TONE, MAPPING } from '../NucleonConfirmation.map';

beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', {
      configurable: true,
      value: MouseEvent,
    });
  }
});

const renderNucleon = (node: ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const NUCLEON_PROPS = { ...PROPS, icon: <WarningFillM /> };
const dialog = () => screen.getByRole('dialog');
/** The icon over the title, not the ×'s. */
const questionIcon = () =>
  screen
    .getByRole('heading', { name: PROPS.title })
    .previousElementSibling?.querySelector('[data-slot="icon"]');

describe('NucleonConfirmation map', () => {
  it('names every legacy feature once', () => {
    const was = MAPPING.map((row) => row.was);
    expect(new Set(was).size).toBe(was.length);
  });

  it('tones the icon by type', () => {
    expect(ICON_TONE).toEqual({
      negative: 'destructive',
      success: 'success',
      warning: 'warning',
      informative: 'muted',
    });
  });
});

describe('NucleonConfirmation', () => {
  it('renders the question as a Nucleon prompt named and described by it', () => {
    renderNucleon(<Confirmation {...NUCLEON_PROPS} type="negative" open />);
    expect(dialog()).toHaveAttribute('data-placement', 'prompt');
    expect(dialog()).toHaveAccessibleName(PROPS.title);
    expect(dialog()).toHaveAccessibleDescription(PROPS.description);
    expect(
      within(dialog()).getByRole('heading', { name: PROPS.title }),
    ).toHaveAttribute('data-slot', 'dialog-title');
    expect(screen.getByText(PROPS.description)).toHaveAttribute(
      'data-slot',
      'dialog-description',
    );
  });

  it("keeps the legacy content's static class on the question", () => {
    renderNucleon(<Confirmation {...NUCLEON_PROPS} type="negative" open />);
    const question = screen.getByRole('heading', { name: PROPS.title })
      .parentElement as HTMLElement;
    expect(question).toHaveClass(
      String(ConfirmationModalContent).slice(1),
    );
  });

  it.each(
    Object.entries(ICON_TONE) as [ConfirmationType, string][],
  )('draws the %s icon in the %s tone', (type, tone) => {
    renderNucleon(<Confirmation {...NUCLEON_PROPS} type={type} open />);
    const icon = questionIcon();
    expect(icon).toHaveAttribute('data-tone', tone);
    expect(icon?.querySelector('svg')).not.toBeNull();
  });

  it('still shows an icon that is not a glyph', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    renderNucleon(<Confirmation {...PROPS} type="negative" open />);
    expect(within(dialog()).getByText(PROPS.icon)).toBeInTheDocument();
    warn.mockRestore();
  });

  it('keeps the buttons, their test ids and handlers, and the ×', async () => {
    const onOk = vi.fn();
    const onCancel = vi.fn();
    renderNucleon(
      <Confirmation
        {...NUCLEON_PROPS}
        type="negative"
        open
        onOk={onOk}
        onCancel={onCancel}
      />,
    );
    await userEvent.click(screen.getByTestId('main-button'));
    expect(onOk).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByTestId('cancel-button'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByTestId('modal-close'));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it('renders the extras under the text, on Nucleon padding steps', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    renderNucleon(
      <Confirmation
        {...NUCLEON_PROPS}
        type="negative"
        open
        additionalInfo="More context"
        batchActionItems={ITEMS}
        decisionOptions={DECISION_OPTIONS}
      />,
    );
    expect(screen.getByText('More context')).toBeInTheDocument();
    expect(await screen.findByText(ITEM_NAME)).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(DECISION_OPTIONS.length);
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining('ds-panel padding'),
    );
    warn.mockRestore();
  });

  it('shows the related objects and goes back with a named button', async () => {
    renderNucleon(
      <Confirmation
        {...NUCLEON_PROPS}
        type="negative"
        open
        relatedObjects="RELATED_OBJECTS"
      />,
    );
    await userEvent.click(screen.getByText(RELATED_OBJECTS_LABEL));
    expect(screen.getByText('RELATED_OBJECTS')).toBeInTheDocument();
    expect(screen.queryByTestId('main-button')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(dialog()).toHaveAccessibleName(PROPS.title);
    expect(screen.queryByText('RELATED_OBJECTS')).toBeNull();
  });

  it('names the back button in the provider locale', async () => {
    renderWithProvider(
      <Confirmation
        {...NUCLEON_PROPS}
        type="negative"
        open
        relatedObjects="RELATED_OBJECTS"
      />,
      undefined,
      { design: 'nucleon', locale: 'pl-PL' },
    );
    await userEvent.click(screen.getByText(RELATED_OBJECTS_LABEL));
    expect(screen.getByRole('button', { name: 'Wstecz' })).toBeInTheDocument();
  });

  it('opens on the question again after closing on the related objects', async () => {
    const afterClose = vi.fn();
    const props = {
      ...NUCLEON_PROPS,
      type: 'negative' as const,
      relatedObjects: 'RELATED_OBJECTS',
      afterClose,
    };
    const { rerender } = renderNucleon(<Confirmation {...props} open />);
    await userEvent.click(screen.getByText(RELATED_OBJECTS_LABEL));
    rerender(<Confirmation {...props} open={false} />);
    expect(afterClose).toHaveBeenCalledTimes(1);
    rerender(<Confirmation {...props} open />);
    expect(dialog()).toHaveAccessibleName(PROPS.title);
  });
});

describe('NucleonPrompt', () => {
  it('renders the content and the two buttons', async () => {
    const onOk = vi.fn();
    renderNucleon(
      <Prompt
        open
        type="informative"
        title="Rename"
        content={<p>Content</p>}
        onOk={onOk}
        onCancel={vi.fn()}
        mainButtonProps={{ 'data-testid': 'main-button' }}
      />,
    );
    expect(dialog()).toHaveAccessibleName('Rename');
    expect(screen.getByText('Content')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('main-button'));
    expect(onOk).toHaveBeenCalledTimes(1);
  });
});

// checkDesignContract needs a ref to the root element. Confirmation and Prompt take no ref and
// their root is ds-modal's, whose own spec runs the contract; this checks what reaches it.
describe('the caller’s modal props', () => {
  const PASS_THROUGH = {
    className: 'caller-class',
    style: { marginTop: '7px' },
    'data-testid': 'caller-root',
  } as object;

  it.each([
    ['legacy', 'Confirmation'],
    ['nucleon', 'Confirmation'],
    ['legacy', 'Prompt'],
    ['nucleon', 'Prompt'],
  ] as const)('reach ds-modal’s root in %s (%s)', (design, component) => {
    renderWithProvider(
      component === 'Confirmation' ? (
        <Confirmation {...PROPS} type="negative" open {...PASS_THROUGH} />
      ) : (
        <Prompt
          {...PROPS}
          type="negative"
          open
          content="CONTENT"
          {...PASS_THROUGH}
        />
      ),
      undefined,
      { design },
    );
    const root = screen.getByTestId('caller-root');
    expect(root).toHaveClass('ds-modal', 'caller-class');
    expect(root).toHaveStyle({ marginTop: '7px' });
    expect(root).toContainElement(screen.getByRole('dialog'));
  });
});
