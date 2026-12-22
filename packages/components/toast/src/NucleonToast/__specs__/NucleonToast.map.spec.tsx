import React from 'react';

import Icon, { Check3M } from '@synerise/ds-icon';

import {
  mapShowToast,
  toNucleonTimeout,
  toNucleonTone,
  toToastIcon,
} from '../NucleonToast.map';

const ID = 'toast-1';
const notesOf = (notes: { prop: string }[]) => notes.map(({ prop }) => prop);

describe('toNucleonTone', () => {
  it.each([
    ['success', 'success'],
    ['negative', 'destructive'],
    ['warning', 'warning'],
    ['informative', 'info'],
  ] as const)('maps %s to %s', (type, tone) => {
    expect(toNucleonTone(type)).toBe(tone);
  });

  it('gives an unknown type the info tone', () => {
    expect(toNucleonTone('unknown' as never)).toBe('info');
  });
});

describe('toNucleonTimeout', () => {
  it('passes a finite duration and turns Infinity into 0', () => {
    expect(toNucleonTimeout(4000)).toBe(4000);
    expect(toNucleonTimeout(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('toToastIcon', () => {
  it('turns a ds-icon into its glyph', () => {
    expect(toToastIcon(<Icon component={<Check3M />} />)).toEqual({
      icon: Check3M,
      notes: [],
    });
  });

  it('notes a ds-icon colour or size', () => {
    const { icon, notes } = toToastIcon(
      <Icon component={<Check3M />} color="red" />,
    );
    expect(icon).toBe(Check3M);
    expect(notesOf(notes)).toEqual(['customIcon color / size']);
  });

  it('notes a node that is not a glyph and keeps the tone’s', () => {
    const { icon, notes } = toToastIcon(<img alt="" src="icon.svg" />);
    expect(icon).toBeUndefined();
    expect(notesOf(notes)).toEqual(['customIcon']);
  });
});

describe('mapShowToast', () => {
  it('maps the common props and sets no key it has no value for', () => {
    const onDismiss = vi.fn();
    const { message, notes } = mapShowToast(
      'negative',
      { message: 'Failed', description: 'Try again', withClose: true, onDismiss },
      { duration: 8000 },
      ID,
    );

    expect(message).toEqual({
      id: ID,
      tone: 'destructive',
      title: 'Failed',
      description: 'Try again',
      isDismissable: true,
      timeout: 8000,
      onClose: onDismiss,
    });
    expect(notes).toEqual([]);
  });

  it('leaves out every optional key for a bare message', () => {
    const { message } = mapShowToast('success', { message: 'Saved' }, undefined, ID);
    expect(message).toEqual({ id: ID, tone: 'success', title: 'Saved' });
  });

  it('shows expandedContent only while expanded', () => {
    const list = <ul data-testid="list" />;
    expect(
      mapShowToast('negative', { message: 'm', expandedContent: list }, undefined, ID)
        .message.description,
    ).toBeUndefined();
    expect(
      mapShowToast(
        'negative',
        { message: 'm', expandedContent: list, expanded: true },
        undefined,
        ID,
      ).message.description,
    ).toBe(list);
  });

  it('shows the button under the description and notes it', () => {
    const button = <button type="button">Refresh</button>;
    const { message, notes } = mapShowToast(
      'informative',
      { message: 'm', description: 'd', button },
      undefined,
      ID,
    );
    expect(message.description).toBeTruthy();
    expect(notesOf(notes)).toEqual(['button']);
  });

  it('notes what a live Nucleon toast cannot keep', () => {
    const { notes } = mapShowToast(
      'success',
      {
        message: 'm',
        expander: true,
        onCloseClick: vi.fn(),
        title: 'tooltip',
      },
      { position: 'top-right', className: 'x', style: {}, removeDelay: 10 },
      ID,
    );
    expect(notesOf(notes)).toEqual([
      'expander',
      'onCloseClick',
      'HTML attributes',
      'options.position',
      'options.className',
      'options.style',
      'options.removeDelay',
    ]);
  });

  it('takes the bottom-left position Nucleon draws without a note', () => {
    expect(
      mapShowToast('success', { message: 'm' }, { position: 'bottom-left' }, ID)
        .notes,
    ).toEqual([]);
  });
});
