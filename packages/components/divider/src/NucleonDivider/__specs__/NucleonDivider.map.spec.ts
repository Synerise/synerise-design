import { mapDividerLook } from '../NucleonDivider.map';

describe('mapDividerLook', () => {
  it('draws a line with no label as a Separator', () => {
    expect(mapDividerLook({})).toEqual({
      kind: 'separator',
      inset: 'none',
      notes: [],
    });
  });

  it('turns withSideMargin into the sm inset on a horizontal line only', () => {
    expect(mapDividerLook({ withSideMargin: true })).toMatchObject({
      inset: 'sm',
    });
    expect(
      mapDividerLook({ withSideMargin: true, type: 'vertical' }),
    ).toMatchObject({ inset: 'none' });
  });

  it('draws a dashed line with no label solid, and says so', () => {
    expect(mapDividerLook({ dashed: true }).notes).toContainEqual(
      expect.objectContaining({ prop: 'dashed', change: 'dropped' }),
    );
  });

  it.each([
    ['labelAbove', { labelAbove: 'Section' }],
    ['labelBelow', { labelBelow: 'Section' }],
    ['labelBelow, dashed', { labelBelow: 'Section', dashed: true }],
  ])('turns %s into a GroupLabel with its dotted rule', (_, props) => {
    const look = mapDividerLook(props);

    expect(look).toEqual({ kind: 'label', hasRule: true, notes: [] });
  });

  it('draws a line for blank labels', () => {
    expect(mapDividerLook({ labelAbove: ' ', labelBelow: '' }).kind).toBe(
      'separator',
    );
  });

  it('turns hiddenLine with a label into a GroupLabel without a rule', () => {
    expect(
      mapDividerLook({ hiddenLine: true, labelAbove: 'Section' }),
    ).toMatchObject({ kind: 'label', hasRule: false });
  });

  it('renders nothing for hiddenLine without a label, as before', () => {
    expect(mapDividerLook({ hiddenLine: true }).kind).toBe('none');
  });

  it('drops a colour', () => {
    expect(mapDividerLook({ color: 'red' }).notes).toContainEqual(
      expect.objectContaining({ prop: 'color', change: 'dropped' }),
    );
  });
});
