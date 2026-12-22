import type { IconProps } from '../Icon.types';

/**
 * How each legacy prop reaches Nucleon. The decisions are the `icon-NN` rows of the batch-5
 * decision page.
 */
export const MAPPING = {
  component:
    'the glyph Nucleon’s Icon renders: the element itself, its own props kept; any other node shown as it is (icon-02)',
  iconName: 'the loaded glyph; an empty icon box while its set loads (icon-03)',
  size: '--nc-icon-size on the root, Nucleon’s own sizing property (icon-04)',
  color: 'CSS color on the root; the icon inherits it (icon-05)',
  stroke: 'stroke: currentColor on the SVG when a colour is set (icon-06)',
  name: 'title on the root and the icon’s label (icon-08)',
  className:
    'on the root, after ds-icon and the IconContainer hook (icon-01, icon-13)',
} as const satisfies Partial<Record<keyof IconProps, string>>;

/** A legacy size in px: a number or a numeric string; any other string is a CSS length already. */
export const toIconSize = (size: IconProps['size']): string | undefined => {
  if (size === undefined || size === '') {
    return undefined;
  }
  return typeof size === 'number' || /^\d+(\.\d+)?$/.test(size)
    ? `${size}px`
    : size;
};
