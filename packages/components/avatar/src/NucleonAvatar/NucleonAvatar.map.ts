import type { AvatarSize, AvatarTone } from '@synerise/nucleon/Avatar';

import type { AvatarProps } from '../Avatar.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Avatar',
    now: 'Avatar (@synerise/nucleon/Avatar) inside ds-tooltip',
    change: 'changed',
    note: 'UserAvatar and ObjectAvatar keep their data logic and render through it.',
  },
  {
    was: 'size',
    now: 'size',
    change: 'renamed',
    note: 'small → xs, medium → md (default), large → lg; extraLarge → lg with a warning; a number or unknown value → xs (legacy drew it at 24 px).',
  },
  {
    was: 'shape',
    now: 'shape',
    change: 'same',
    note: 'circle (default) or square, with Nucleon’s radius.',
  },
  {
    was: 'children (initials)',
    now: 'children on tone neutral',
    change: 'changed',
    note: 'The letter-derived background colour is Nucleon’s neutral fill.',
  },
  {
    was: 'iconComponent / iconScale',
    now: 'children: a Nucleon Icon (toNucleonIcon), tone outline',
    change: 'changed',
    note: 'The icon tile is the outline tone; Nucleon sizes the icon (16 px at xs, 24 px otherwise), so iconScale has no effect. An icon colour or size warns (ds-core).',
  },
  {
    was: 'hasTile',
    now: 'tone outline on an image',
    change: 'renamed',
    note: 'Text and custom content ignore it, as before.',
  },
  {
    was: 'src / alt',
    now: 'src / alt',
    change: 'same',
    note: 'src="" is no image; the content shows while the image loads or if it fails.',
  },
  {
    was: 'tooltip',
    now: 'ds-tooltip around the avatar',
    change: 'same',
    note: 'The same props and name / email aliases.',
  },
  {
    was: 'hasStatus',
    now: 'shows the next .ds-badge-dot',
    change: 'same',
    note: 'ds-badge draws Nucleon’s overlay dot; without hasStatus the avatar hides it, as before.',
  },
  {
    was: 'disabled',
    now: 'data-disabled, Nucleon’s disabled opacity',
    change: 'changed',
    note: 'No pointer events, as before.',
  },
  {
    was: 'onClick',
    now: 'onClick + isInteractive',
    change: 'changed',
    note: 'Nucleon’s hover line replaces the dark overlay; a tooltip alone no longer darkens the avatar.',
  },
  {
    was: 'className / style / id / data-*',
    now: 'the avatar root, with the legacy root classes',
    change: 'same',
    note: 'ant-avatar ant-avatar-<shape> ds-avatar-base ds-avatar-<shape> ds-avatar; the content in span.ant-avatar-string.ds-avatar-string. ds-avatar-img is not kept.',
  },
  {
    was: 'backgroundColor / backgroundColorHue',
    now: '—',
    change: 'same',
    note: 'Deprecated no-ops in both designs.',
  },
  {
    was: 'ObjectAvatar color',
    now: '—',
    change: 'dropped',
    note: 'An icon takes the avatar’s foreground; the colour it got warns (ds-core’s icon colour warning).',
  },
];

/** What the avatar shows: it decides the tone. */
export type AvatarContent = 'image' | 'icon' | 'text' | 'custom';

const isText = (children: unknown): boolean =>
  (typeof children === 'string' && children.trim() !== '') ||
  typeof children === 'number';

export const avatarContent = ({
  src,
  iconComponent,
  children,
}: Pick<AvatarProps, 'src' | 'iconComponent' | 'children'>): AvatarContent => {
  if (src) {
    return 'image';
  }
  if (iconComponent) {
    return 'icon';
  }
  return isText(children) ? 'text' : 'custom';
};

/** The icon tile, and an image's tile, are the outline tone; everything else is neutral. */
export const avatarTone = (
  content: AvatarContent,
  hasTile: boolean,
): AvatarTone =>
  content === 'icon' || (content === 'image' && hasTile)
    ? 'outline'
    : 'neutral';

const SIZES: Record<string, AvatarSize> = {
  small: 'xs',
  medium: 'md',
  large: 'lg',
  extraLarge: 'lg',
};

/** Legacy draws an unknown size (a number passed past the types) at its 24 px base. */
export const toNucleonSize = (
  size: unknown = 'medium',
): { size: AvatarSize; isDropped: boolean } => ({
  size: (typeof size === 'string' && SIZES[size]) || 'xs',
  isDropped: size === 'extraLarge',
});

export const rootClassName = (
  shape: AvatarProps['shape'] = 'circle',
  className?: string,
) =>
  [
    'ant-avatar',
    `ant-avatar-${shape}`,
    'ds-avatar-base',
    `ds-avatar-${shape}`,
    'ds-avatar',
    className,
  ]
    .filter(Boolean)
    .join(' ');

/** Only the props that are set: an explicit undefined would replace a Base UI default. */
export const definedProps = <T extends Record<string, unknown>>(props: T) =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
