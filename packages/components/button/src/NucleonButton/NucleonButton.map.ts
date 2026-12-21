import { tooltipTitle } from '@synerise/ds-core';
import type { ButtonProps as NucleonButtonProps } from '@synerise/nucleon/Button';

import type { ButtonProps } from '../Button.types';

type Variant = NonNullable<NucleonButtonProps['variant']>;
type Size = NonNullable<NucleonButtonProps['size']>;

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

/** The legacy props that decide how the button looks; the rest passes through. */
export type LegacyLook = Pick<
  ButtonProps,
  'type' | 'mode' | 'size' | 'color' | 'iconColor' | 'error' | 'tooltipProps'
>;

export type MappedLook = {
  variant: Variant;
  size: Size;
  notes: Note[];
};

const VARIANTS: Record<
  string,
  { variant: Variant; note?: Omit<Note, 'prop'> }
> = {
  primary: { variant: 'primary' },
  secondary: { variant: 'secondary' },
  ghost: { variant: 'ghost' },
  tertiary: {
    variant: 'ghost',
    note: { change: 'renamed', message: 'tertiary is the Nucleon ghost.' },
  },
  'tertiary-white': {
    variant: 'ghost',
    note: {
      change: 'changed',
      message:
        'There is no white button: on a dark surface use the dark theme.',
    },
  },
  'ghost-white': {
    variant: 'ghost',
    note: {
      change: 'changed',
      message:
        'There is no white button: on a dark surface use the dark theme.',
    },
  },
  'ghost-primary': {
    variant: 'ghost',
    note: {
      change: 'changed',
      message:
        'There is no blue-text ghost; a ghost takes the foreground colour.',
    },
  },
  'custom-color': {
    variant: 'primary',
    note: {
      change: 'changed',
      message: 'A custom-colour button is a primary; its colour is dropped.',
    },
  },
  'custom-color-ghost': {
    variant: 'ghost',
    note: {
      change: 'changed',
      message: 'A custom-colour ghost is a ghost; its colour is dropped.',
    },
  },
  danger: {
    variant: 'destructive',
    note: { change: 'renamed', message: 'danger is destructive.' },
  },
  success: {
    variant: 'primary',
    note: {
      change: 'changed',
      message:
        'There is no green button; the message next to it carries the tone.',
    },
  },
  warning: {
    variant: 'primary',
    note: {
      change: 'changed',
      message:
        'There is no yellow button; the dialog around it carries the tone.',
    },
  },
};

const SIZES: Record<string, { text: Size; icon: Size }> = {
  small: { text: 'sm', icon: 'icon-sm' },
  middle: { text: 'md', icon: 'icon' },
  large: { text: 'lg', icon: 'icon-lg' },
};

const CUSTOM_COLOR_TYPES = ['custom-color', 'custom-color-ghost'];

export const mapButtonLook = ({
  type = 'secondary',
  mode,
  size = 'middle',
  color,
  iconColor,
  error,
  tooltipProps,
}: LegacyLook): MappedLook => {
  const notes: Note[] = [];

  const known = VARIANTS[type];
  if (known?.note) {
    notes.push({ prop: `type="${type}"`, ...known.note });
  }
  if (!known) {
    notes.push({
      prop: `type="${type}"`,
      change: 'dropped',
      message: 'Unknown type: rendered as secondary.',
    });
  }

  const sizes = SIZES[size] ?? SIZES.middle;
  if (size !== 'middle') {
    notes.push({
      prop: `size="${size}"`,
      change: 'changed',
      message: 'Nucleon heights are 28 / 32 / 40 px, not 24 / 32 / 48.',
    });
  }

  if (color && CUSTOM_COLOR_TYPES.includes(type)) {
    notes.push({
      prop: 'color',
      change: 'dropped',
      message:
        'Palette colours on buttons are gone; a button has one of five variants.',
    });
  }
  if (iconColor) {
    notes.push({
      prop: 'iconColor',
      change: 'dropped',
      message: 'An icon in a button takes the button colour.',
    });
  }
  if (error) {
    notes.push({
      prop: 'error',
      change: 'dropped',
      message:
        'A button has no error look; the form field message carries the error.',
    });
  }
  const { dropped: droppedTooltipProps } = tooltipTitle(tooltipProps);
  if (droppedTooltipProps.length > 0) {
    notes.push({
      prop: 'tooltipProps',
      change: 'dropped',
      message: `Only the title is shown; ${droppedTooltipProps.join(', ')} are dropped.`,
    });
  }

  return {
    variant: known?.variant ?? 'secondary',
    size: mode === 'single-icon' ? sizes.icon : sizes.text,
    notes,
  };
};

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'type (default secondary)',
    now: 'variant',
    change: 'renamed',
    note: 'The adapter keeps secondary as the default.',
  },
  {
    was: 'type="primary" | "secondary" | "ghost"',
    now: 'the same variant',
    change: 'same',
    note: 'Primary turns from blue to charcoal.',
  },
  {
    was: 'type="tertiary"',
    now: 'variant="ghost"',
    change: 'renamed',
    note: '',
  },
  {
    was: 'type="danger"',
    now: 'variant="destructive"',
    change: 'renamed',
    note: '',
  },
  {
    was: 'type="ghost-primary"',
    now: 'variant="ghost"',
    change: 'changed',
    note: 'One foreground colour.',
  },
  {
    was: 'type="tertiary-white" | "ghost-white"',
    now: 'variant="ghost"',
    change: 'changed',
    note: 'On-dark buttons come from the dark theme.',
  },
  {
    was: 'type="custom-color" | "custom-color-ghost", color',
    now: 'primary / ghost',
    change: 'changed',
    note: 'Palette colours are dropped.',
  },
  {
    was: 'type="success" | "warning"',
    now: 'variant="primary"',
    change: 'changed',
    note: 'The context carries the tone.',
  },
  {
    was: 'mode="single-icon"',
    now: 'size="icon-sm" | "icon" | "icon-lg"',
    change: 'renamed',
    note: 'Icon-only is a size.',
  },
  {
    was: 'mode="icon-label" | "label-icon" | "two-icons"',
    now: 'children in order',
    change: 'same',
    note: '',
  },
  {
    was: 'mode="split"',
    now: 'a vertical Separator before the last child',
    change: 'changed',
    note: '',
  },
  {
    was: 'size="small" | "middle" | "large"',
    now: 'size="sm" | "md" | "lg"',
    change: 'changed',
    note: '24 / 32 / 48 px become 28 / 32 / 40 px.',
  },
  {
    was: 'loading, loading={{ delay }}',
    now: 'isLoading',
    change: 'same',
    note: 'The adapter keeps the delay.',
  },
  { was: 'disabled', now: 'isDisabled', change: 'renamed', note: '' },
  { was: 'htmlType', now: 'type', change: 'renamed', note: '' },
  {
    was: 'href, target, download',
    now: 'render={<a />} with isCustomElement',
    change: 'changed',
    note: '',
  },
  {
    was: '<Icon component={<Glyph />} /> as a child or icon',
    now: '<Icon glyph={Glyph} />',
    change: 'renamed',
    note: 'The adapter converts it; colour and size props are dropped.',
  },
  {
    was: 'block, groupVariant, readOnly, justifyContent, fluidMinWidth',
    now: 'styles on the adapter',
    change: 'same',
    note: '',
  },
  {
    was: 'tooltipProps',
    now: 'tooltip',
    change: 'changed',
    note: 'Only the title.',
  },
  {
    was: 'tagProps',
    now: 'the legacy Tag inside the label',
    change: 'same',
    note: '',
  },
  { was: 'error, iconColor', now: '—', change: 'dropped', note: '' },
  {
    was: 'ripple, pressed class',
    now: '—',
    change: 'dropped',
    note: 'Pressed is a darker fill.',
  },
];
