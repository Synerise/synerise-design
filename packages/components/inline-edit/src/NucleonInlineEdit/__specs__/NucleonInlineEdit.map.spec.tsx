import React from 'react';

import {
  definedOnly,
  indexOfText,
  inlineSelectNotes,
  isPlainDataSource,
  MAPPING,
  mapInlineEdit,
  toInputId,
  toNucleonSize,
  toSelectItems,
} from '../NucleonInlineEdit.map';

const onChange = () => {};

describe('toNucleonSize', () => {
  it.each([
    ['small', 'sm'],
    ['normal', 'md'],
    ['large', 'lg'],
    [undefined, 'md'],
    ['huge', 'md'],
  ])('maps %s to %s', (size, expected) => {
    expect(toNucleonSize(size)).toBe(expected);
  });
});

describe('toInputId', () => {
  it('camel-cases the name, else falls back to "id"', () => {
    expect(toInputId('page-title')).toBe('pageTitle');
    expect(toInputId(undefined)).toBe('id');
    expect(toInputId('')).toBe('id');
  });
});

describe('definedOnly', () => {
  it('drops the keys set to undefined', () => {
    expect(definedOnly({ a: 1, b: undefined, c: null })).toEqual({
      a: 1,
      c: null,
    });
  });
});

describe('mapInlineEdit', () => {
  it('maps the flags and the value', () => {
    expect(
      mapInlineEdit({
        input: { value: 12, onChange, readOnly: true },
        size: 'small',
        disabled: true,
        error: true,
        hideIcon: true,
      }),
    ).toMatchObject({
      value: '12',
      size: 'sm',
      hasIcon: false,
      isInvalid: true,
      isDisabled: true,
      isReadOnly: true,
      notes: [],
    });
  });

  it('defaults to a visible pencil and an enabled, valid field', () => {
    expect(mapInlineEdit({ input: { value: 'a', onChange } })).toMatchObject({
      size: 'md',
      hasIcon: true,
      isInvalid: false,
      isDisabled: false,
      isReadOnly: false,
    });
  });

  it('keeps the input attributes, leaves out the handled ones and the unset ones', () => {
    const { inputAttributes } = mapInlineEdit({
      input: {
        name: 'page-title',
        value: 'a',
        onChange,
        onBlur: () => {},
        onEnterPress: () => {},
        disabled: true,
        maxLength: 10,
        placeholder: undefined,
      },
    });

    expect(inputAttributes).toEqual({
      autoComplete: 'off',
      name: 'page-title',
      maxLength: 10,
      id: 'pageTitle',
    });
  });

  it('lets the input set autoComplete', () => {
    expect(
      mapInlineEdit({ input: { value: '', onChange, autoComplete: 'on' } })
        .inputAttributes,
    ).toMatchObject({ autoComplete: 'on' });
  });

  it('notes a custom icon', () => {
    expect(
      mapInlineEdit({ input: { value: '', onChange }, customIcon: <i /> })
        .notes,
    ).toEqual([
      expect.objectContaining({ prop: 'customIcon', change: 'dropped' }),
    ]);
  });
});

describe('InlineSelect items', () => {
  it('tells plain text items from rich ones', () => {
    expect(isPlainDataSource([{ text: 'a' }, { text: 2 }])).toBe(true);
    expect(isPlainDataSource([{ text: <b>a</b> }])).toBe(false);
    expect(isPlainDataSource([{ text: 'a', prefixel: <i /> }])).toBe(false);
    expect(isPlainDataSource([{ text: 'a', description: 'b' }])).toBe(false);
    expect(isPlainDataSource([{ text: undefined }])).toBe(false);
  });

  it('turns items into options keyed by index', () => {
    expect(toSelectItems([{ text: 'a' }, { text: 2, disabled: true }])).toEqual(
      [
        { value: 0, label: 'a' },
        { value: 1, label: '2', isDisabled: true },
      ],
    );
  });

  it('finds the item showing a text', () => {
    const items = [{ text: 'a' }, { text: 2 }];
    expect(indexOfText(items, '2')).toBe(1);
    expect(indexOfText(items, 'x')).toBe(-1);
  });
});

describe('inlineSelectNotes', () => {
  it('notes nothing for the defaults', () => {
    expect(
      inlineSelectNotes({ dropdownProps: {}, dropdownOverlayStyle: {} }),
    ).toEqual([]);
  });

  it('keeps getPopupContainer and notes the rest', () => {
    const notes = inlineSelectNotes({
      hideIcon: true,
      dropdownProps: {
        getPopupContainer: () => document.body,
        placement: 'topLeft',
        trigger: undefined,
      },
      dropdownOverlayStyle: { minWidth: 150 },
      inputStyle: { fontWeight: 500 },
    });

    expect(notes.map((note) => note.prop)).toEqual([
      'hideIcon',
      'dropdownProps.placement',
      'dropdownOverlayStyle',
      'inputStyle',
    ]);
  });
});

describe('MAPPING', () => {
  it('records every row with a known change', () => {
    for (const row of MAPPING) {
      expect(['same', 'renamed', 'changed', 'dropped']).toContain(row.change);
      expect(row.was).not.toBe('');
    }
  });
});
