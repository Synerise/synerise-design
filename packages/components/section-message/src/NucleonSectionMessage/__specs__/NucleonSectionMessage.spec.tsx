import { fireEvent, screen, within } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { InfoM, WarningM } from '@synerise/ds-icon';

import SectionMessage from '../../index';
import { MAPPING, mapSectionTone } from '../NucleonSectionMessage.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const markerGlyph = (root: Element) =>
  root.querySelector('[data-slot="icon"] svg');

const actionsOf = (root: Element) =>
  root.querySelector('[data-slot="actions"]') as HTMLElement;

describe('mapSectionTone', () => {
  it.each([
    ['positive', 'success'],
    ['notice', 'warning'],
    ['negative', 'destructive'],
    ['neutral', 'neutral'],
    ['supply', 'neutral'],
    ['service', 'neutral'],
    ['entity', 'neutral'],
  ] as const)('maps type %s to tone %s', (type, tone) => {
    expect(mapSectionTone(type)).toBe(tone);
  });

  it('lists the close and the dropped colours in MAPPING', () => {
    expect(MAPPING.map((row) => row.was)).toEqual(
      expect.arrayContaining([
        'withClose + onClose',
        'customColor, customColorIcon',
      ]),
    );
  });
});

describe('SectionMessage design contract', () => {
  // The legacy message takes no ref and has no ds- class, so only the adapter is checked.
  it('keeps the DOM contract under design="nucleon"', () => {
    expect(
      checkDesignContract({
        name: 'section-message',
        Component: SectionMessage,
        props: { type: 'neutral', description: 'Rows are refreshed hourly' },
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('SectionMessage under design="nucleon"', () => {
  it('renders a Message strip on a div with the legacy test id', () => {
    renderNucleon(
      <SectionMessage
        type="negative"
        message="Import failed"
        description="Three rows have no id"
      />,
    );
    const root = screen.getByTestId('ds-section-message-negative');

    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('ds-section-message');
    expect(root).toHaveAttribute('data-slot', 'message');
    expect(root).toHaveAttribute('data-variant', 'strip');
    expect(root).toHaveAttribute('role', 'alert');
    expect(
      root.querySelector('[data-slot="message-title"]'),
    ).toHaveTextContent('Import failed');
    expect(
      root.querySelector('[data-slot="message-text"]'),
    ).toHaveTextContent('Three rows have no id');
    expect(markerGlyph(root)).toBeInTheDocument();
  });

  it('mounts a new root when the tone changes, so the new role is announced', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { rerender } = renderNucleon(
      <SectionMessage ref={ref} type="neutral" description="Checking" />,
    );
    const before = ref.current;

    rerender(<SectionMessage ref={ref} type="negative" description="Failed" />);

    expect(ref.current).not.toBe(before);
    expect(ref.current).toBe(screen.getByTestId('ds-section-message-negative'));
    expect(ref.current).toHaveAttribute('role', 'alert');
  });

  it('lets a data-testid and a role from the caller win', () => {
    renderNucleon(
      <SectionMessage
        type="negative"
        description="Saved"
        data-testid="save-summary"
        role="status"
      />,
    );

    expect(screen.getByTestId('save-summary')).toHaveAttribute(
      'role',
      'status',
    );
  });

  it.each([
    ['icon as a glyph', { icon: <InfoM /> }],
    ['icon as a legacy Icon', { icon: <Icon component={<InfoM />} /> }],
    ['customIcon', { customIcon: <Icon component={<WarningM />} /> }],
  ])('puts %s in the marker', (_, iconProps) => {
    renderNucleon(
      <SectionMessage type="neutral" description="Note" {...iconProps} />,
    );

    expect(
      markerGlyph(screen.getByTestId('ds-section-message-neutral')),
    ).toBeInTheDocument();
  });

  it('still shows an icon that is not a glyph', () => {
    renderNucleon(
      <SectionMessage
        type="neutral"
        description="Note"
        icon={<img alt="brand" src="" />}
      />,
    );

    expect(screen.getByAltText('brand')).toBeInTheDocument();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-section-message',
      'icon',
      expect.any(String),
    );
  });

  it('closes through a named Nucleon button in the actions', () => {
    const onClose = vi.fn();
    renderNucleon(
      <SectionMessage
        type="notice"
        description="Index disabled"
        withClose
        onClose={onClose}
      />,
    );
    const root = screen.getByTestId('ds-section-message-notice');
    const close = within(actionsOf(root)).getByRole('button', {
      name: 'Dismiss',
    });

    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('puts withLink, show more and suffixel in the actions, in order', () => {
    const onShowMore = vi.fn();
    renderNucleon(
      <SectionMessage
        type="neutral"
        description="Read the docs"
        withLink={<a href="#docs">Docs</a>}
        showMoreLabel="Read more"
        onShowMore={onShowMore}
        suffixel={<button type="button">Copy</button>}
      />,
    );
    const actions = actionsOf(screen.getByTestId('ds-section-message-neutral'));
    const names = Array.from(actions.querySelectorAll('a, button')).map(
      (node) => node.textContent,
    );

    expect(names).toEqual(['Docs', 'Read more', 'Copy']);
    fireEvent.click(within(actions).getByRole('button', { name: 'Read more' }));
    expect(onShowMore).toHaveBeenCalledTimes(1);
  });

  it('renders no actions when there is nothing to put there', () => {
    renderNucleon(<SectionMessage type="neutral" description="Plain" />);

    expect(
      actionsOf(screen.getByTestId('ds-section-message-neutral')),
    ).toBeNull();
  });

  it('keeps moreButtons, else the list, under the text', () => {
    const { rerender } = renderNucleon(
      <SectionMessage
        type="neutral"
        description="Fix these"
        unorderedList={<ul><li>Missing name</li></ul>}
      />,
    );
    const text = () =>
      screen
        .getByTestId('ds-section-message-neutral')
        .querySelector('[data-slot="message-text"]') as HTMLElement;

    expect(within(text()).getByText('Missing name')).toBeInTheDocument();

    rerender(
      <SectionMessage
        type="neutral"
        description="Fix these"
        moreButtons={<button type="button">Fix all</button>}
        unorderedList={<ul><li>Missing name</li></ul>}
      />,
    );
    expect(within(text()).getByRole('button', { name: 'Fix all' })).toBeInTheDocument();
    expect(screen.queryByText('Missing name')).not.toBeInTheDocument();
  });

  it('shows the emphasis only without a link', () => {
    renderNucleon(
      <SectionMessage type="neutral" description="Rows" withEmphasis="12" />,
    );

    expect(screen.getByText('12')).toHaveAttribute('data-weight', 'medium');
  });

  it('drops custom colours with a warning and keeps color off the DOM', () => {
    renderNucleon(
      <SectionMessage
        type="neutral"
        description="Note"
        customColorIcon="grey"
        color="grey"
      />,
    );

    expect(screen.getByTestId('ds-section-message-neutral')).not.toHaveAttribute(
      'color',
    );
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-section-message',
      'customColor / customColorIcon',
      expect.any(String),
    );
  });
});
