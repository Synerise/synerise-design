import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { CheckM, WarningFillM } from '@synerise/ds-icon';

import InlineAlert from '../../index';
import { MAPPING, mapInlineAlertTone } from '../NucleonInlineAlert.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const messageOf = (container: Element) =>
  container.querySelector('[data-slot="message"]');

const markerGlyph = (container: Element) =>
  container.querySelector('[data-slot="icon"] svg');

describe('mapInlineAlertTone', () => {
  it.each([
    ['success', 'success'],
    ['alert', 'destructive'],
    ['warning', 'warning'],
    ['info', 'info'],
  ] as const)('maps type %s to tone %s', (type, tone) => {
    expect(mapInlineAlertTone(type)).toBe(tone);
  });

  it('lists every legacy prop in MAPPING', () => {
    expect(MAPPING.map((row) => row.was)).toEqual(
      expect.arrayContaining(['message', 'withLink', 'withEmphasis']),
    );
  });
});

describe('InlineAlert design contract', () => {
  // The legacy alert takes no ref, so only the adapter is checked.
  it('keeps the DOM contract under design="nucleon"', () => {
    expect(
      checkDesignContract({
        name: 'inline-alert',
        Component: InlineAlert,
        props: { type: 'warning', message: 'Check the settings' },
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('InlineAlert under design="nucleon"', () => {
  it('renders an sm Message inside the span.ds-inline-alert root', () => {
    const { container } = renderNucleon(
      <InlineAlert type="alert" message="Could not save" className="extra" />,
    );
    const root = container.firstElementChild;
    const message = messageOf(container);

    expect(root?.tagName).toBe('SPAN');
    expect(root).toHaveClass('ds-inline-alert', 'extra');
    expect(message?.parentElement).toBe(root);
    expect(message).toHaveAttribute('data-size', 'sm');
    expect(message).toHaveAttribute('data-variant', 'strip');
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save');
    expect(markerGlyph(container)).toBeInTheDocument();
  });

  it('mounts a new Message when the tone changes, under the same root', () => {
    const { container, rerender } = renderNucleon(
      <InlineAlert type="info" message="Checking the address" />,
    );
    const root = container.firstElementChild;
    const before = messageOf(container);

    rerender(<InlineAlert type="alert" message="The address is invalid" />);

    expect(container.firstElementChild).toBe(root);
    expect(messageOf(container)).not.toBe(before);
    expect(messageOf(container)).toHaveAttribute('role', 'alert');
  });

  it('gives a role from the caller to the Message, not the root', () => {
    const { container } = renderNucleon(
      <InlineAlert type="alert" message="Saved with gaps" role="status" />,
    );

    expect(messageOf(container)).toHaveAttribute('role', 'status');
    expect(container.firstElementChild).not.toHaveAttribute('role');
  });

  it('puts withLink in the actions and drops the emphasis next to it', () => {
    renderNucleon(
      <InlineAlert
        type="info"
        message="Session expiring."
        withLink={<a href="#renew">Renew</a>}
        withEmphasis="Soon"
      />,
    );

    expect(
      screen.getByRole('link', { name: 'Renew' }).closest('[data-slot="actions"]'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Soon')).not.toBeInTheDocument();
  });

  it('shows the emphasis after the message', () => {
    renderNucleon(
      <InlineAlert type="alert" message="Failed." withEmphasis="Retry" />,
    );

    expect(screen.getByText('Retry')).toHaveAttribute('data-weight', 'medium');
  });

  it('renders a toned icon with no box when there is no message', () => {
    const onClick = vi.fn();
    const { container } = renderNucleon(
      <InlineAlert type="success" message="" hoverButton onClick={onClick} />,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(messageOf(container)).not.toBeInTheDocument();
    expect(root.querySelector('[data-slot="icon"]')).toHaveAttribute(
      'data-tone',
      'success',
    );
    expect(declarationsFor(root)).toContain('cursor:pointer');
    fireEvent.click(root);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['a bare glyph', <CheckM key="g" />],
    ['a legacy Icon', <Icon key="i" component={<WarningFillM />} />],
  ])('takes %s as the customIcon', (_, customIcon) => {
    const { container } = renderNucleon(
      <InlineAlert type="info" message="Note" customIcon={customIcon} />,
    );

    expect(markerGlyph(container)).toBeInTheDocument();
  });

  it('still shows a customIcon that is not a glyph', () => {
    renderNucleon(
      <InlineAlert
        type="info"
        message="Note"
        customIcon={<img alt="brand" src="" />}
      />,
    );

    expect(screen.getByAltText('brand')).toBeInTheDocument();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-inline-alert',
      'customIcon',
      expect.any(String),
    );
  });

  it('reports the dropped icon colour and hover colour', () => {
    renderNucleon(
      <InlineAlert
        type="warning"
        message="Check"
        hoverButton
        customIcon={<Icon component={<WarningFillM />} color="red" />}
      />,
    );

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-inline-alert',
      'customIcon color / size',
      expect.any(String),
    );
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-inline-alert',
      'hoverButton',
      expect.any(String),
    );
  });

  it('dims a disabled alert with the Nucleon opacity', () => {
    const { container } = renderNucleon(
      <InlineAlert type="info" message="Loading" disabled />,
    );
    const root = container.firstElementChild;

    expect(root).toHaveAttribute('aria-disabled', 'true');
    expect(declarationsFor(root)).toContain(
      'opacity:var(--nucleon-opacity-disabled)',
    );
  });

  it('keeps the deprecated iconAlert off the DOM', () => {
    const { container } = renderNucleon(
      <InlineAlert type="info" message="Note" iconAlert />,
    );

    expect(container.firstElementChild).not.toHaveAttribute('iconAlert');
  });
});
