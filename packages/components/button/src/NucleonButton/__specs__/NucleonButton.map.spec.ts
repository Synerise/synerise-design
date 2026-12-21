import { mapButtonLook } from '../NucleonButton.map';

describe('mapButtonLook', () => {
  it.each([
    [undefined, 'secondary'],
    ['primary', 'primary'],
    ['tertiary', 'ghost'],
    ['ghost-primary', 'ghost'],
    ['danger', 'destructive'],
    ['success', 'primary'],
    ['custom-color-ghost', 'ghost'],
  ])('maps type %s to variant %s', (type, variant) => {
    expect(mapButtonLook({ type }).variant).toBe(variant);
  });

  it('renders an unknown type as secondary and says so', () => {
    const look = mapButtonLook({ type: 'neon' });

    expect(look.variant).toBe('secondary');
    expect(look.notes).toContainEqual(
      expect.objectContaining({ prop: 'type="neon"', change: 'dropped' }),
    );
  });

  it.each([
    ['small', undefined, 'sm'],
    ['middle', undefined, 'md'],
    ['large', undefined, 'lg'],
    ['small', 'single-icon', 'icon-sm'],
    [undefined, 'single-icon', 'icon'],
    ['large', 'single-icon', 'icon-lg'],
  ] as const)('maps size %s in mode %s to %s', (size, mode, expected) => {
    expect(mapButtonLook({ size, mode }).size).toBe(expected);
  });

  it('drops the palette colour only on a custom-colour type', () => {
    const dropped = (type: string) =>
      mapButtonLook({ type, color: 'red' }).notes.some((note) => note.prop === 'color');

    expect(dropped('custom-color')).toBe(true);
    expect(dropped('primary')).toBe(false);
  });

  it('keeps the tooltip title and drops the rest of tooltipProps', () => {
    const { notes } = mapButtonLook({
      tooltipProps: { title: 'Save', placement: 'top' },
    });

    expect(notes).toContainEqual(
      expect.objectContaining({ prop: 'tooltipProps', change: 'dropped' }),
    );
  });
});
