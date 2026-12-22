import React, { type ReactNode } from 'react';

import { isLegacyIcon, toNucleonGlyph } from '@synerise/ds-core';
import type { IconGlyph } from '@synerise/nucleon/Icon';
import type { ToastMessage, ToastTone } from '@synerise/nucleon/Toast';

import type {
  ShowToastProps,
  ToastCustomisationOptions,
  ToastProps,
  ToastType,
} from '../Toast.types';

/** A legacy prop or option the adapter cannot honour, for the `[nucleon-compat]` warning. */
export type ToastNote = { prop: string; message: string };

const TONE: Record<ToastType, ToastTone> = {
  success: 'success',
  negative: 'destructive',
  warning: 'warning',
  informative: 'info',
};

/** The Nucleon tone of a legacy type; an unknown type is `info`, as Nucleon's default. */
export const toNucleonTone = (type: ToastType): ToastTone =>
  TONE[type] ?? 'info';

/** A legacy duration as a Nucleon timeout: Infinity keeps the toast, as 0 does in Nucleon. */
export const toNucleonTimeout = (duration: number): number =>
  Number.isFinite(duration) ? duration : 0;

const NUCLEON_POSITION = 'bottom-left';

// The keys of ShowToastProps the adapter reads; any other key is an HTML attribute.
const TOAST_PROP_KEYS = new Set<string>([
  'type',
  'message',
  'description',
  'customIcon',
  'expander',
  'expandedContent',
  'withClose',
  'button',
  'expanded',
  'show',
  'onExpand',
  'onCloseClick',
  'onDismiss',
  'toastId',
]);

type ToastIcon = { icon?: IconGlyph; notes: ToastNote[] };

/** customIcon → Nucleon's glyph: a ds-icon or a bare component; anything else keeps the tone's. */
export const toToastIcon = (
  customIcon: ToastProps['customIcon'],
): ToastIcon => {
  if (!customIcon) {
    return { notes: [] };
  }
  const icon = toNucleonGlyph(customIcon);
  if (!icon) {
    return {
      notes: [
        {
          prop: 'customIcon',
          message:
            'Nucleon takes a glyph component; this node is replaced by the tone’s glyph.',
        },
      ],
    };
  }
  const { color, size } = isLegacyIcon(customIcon)
    ? (customIcon.props as { color?: unknown; size?: unknown })
    : {};
  const notes =
    color !== undefined || size !== undefined
      ? [
          {
            prop: 'customIcon color / size',
            message: 'The tone colours the glyph and the slot sizes it.',
          },
        ]
      : [];
  return { icon, notes };
};

/**
 * What the toast shows under its title: the description, then the expanded content while
 * `expanded`, then (live toasts only, which have no slot for a node) the button.
 */
export const toToastDescription = (
  parts: Array<ReactNode | false | undefined>,
): ReactNode | undefined => {
  const shown = parts.filter(
    (part) => part !== undefined && part !== null && part !== false,
  );
  if (shown.length === 0) {
    return undefined;
  }
  if (shown.length === 1) {
    return shown[0];
  }
  return (
    <>
      {shown.map((part, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of at most three slots
        <React.Fragment key={index}>{part}</React.Fragment>
      ))}
    </>
  );
};

const expanderNotes = ({ expander, onExpand }: ShowToastProps): ToastNote[] =>
  expander || onExpand
    ? [
        {
          prop: 'expander',
          message:
            'Nucleon toasts do not expand; expandedContent shows while expanded is true.',
        },
      ]
    : [];

type MappedShowToast = { message: ToastMessage; notes: ToastNote[] };

/** The legacy showToast call → Nucleon's `toast.show` message, with what it cannot keep. */
export const mapShowToast = (
  type: ToastType,
  props: ShowToastProps,
  options: ToastCustomisationOptions | undefined,
  id: string,
): MappedShowToast => {
  const {
    message,
    description,
    customIcon,
    expandedContent,
    expanded,
    withClose,
    button,
    onCloseClick,
    onDismiss,
  } = props;
  const { icon, notes } = toToastIcon(customIcon);
  notes.push(...expanderNotes(props));
  if (button) {
    notes.push({
      prop: 'button',
      message:
        'Shown under the description; Nucleon’s action slot takes { label, onClick }.',
    });
  }
  if (onCloseClick) {
    notes.push({
      prop: 'onCloseClick',
      message:
        'A live Nucleon toast tells no close-button click apart; use onDismiss.',
    });
  }
  const attributes = Object.keys(props).filter(
    (key) => !TOAST_PROP_KEYS.has(key),
  );
  if (attributes.length > 0) {
    notes.push({
      prop: 'HTML attributes',
      message: `${attributes.join(', ')}: a live Nucleon toast's card takes none.`,
    });
  }
  if (
    options?.position !== undefined &&
    options.position !== NUCLEON_POSITION
  ) {
    notes.push({
      prop: 'options.position',
      message: 'Nucleon shows every toast in one stack at the bottom left.',
    });
  }
  for (const key of ['className', 'style', 'removeDelay'] as const) {
    if (options?.[key] !== undefined) {
      notes.push({
        prop: `options.${key}`,
        message: 'Nucleon draws the toast itself; this option is ignored.',
      });
    }
  }

  const shownDescription = toToastDescription([
    description,
    expanded && expandedContent,
    button,
  ]);
  const duration = options?.duration;
  return {
    message: {
      id,
      tone: toNucleonTone(type),
      title: message ?? null,
      ...(shownDescription !== undefined && { description: shownDescription }),
      ...(icon && { icon }),
      ...(withClose && { isDismissable: true }),
      ...(duration !== undefined && { timeout: toNucleonTimeout(duration) }),
      ...(onDismiss && { onClose: onDismiss }),
    },
    notes,
  };
};

/** The legacy props, the Nucleon prop each becomes, and what happens to it: the adapter's mapping table. */
export const MAPPING = [
  [
    'type',
    'tone',
    'success → success, negative → destructive, warning, informative → info',
  ],
  ['message', 'title', 'map'],
  ['description', 'description', 'map'],
  [
    'expandedContent + expanded',
    'description',
    'shown under the description while expanded',
  ],
  [
    'button',
    'description (live) / action (card)',
    'a live toast shows it under the description',
  ],
  ['customIcon', 'icon', 'glyph via toNucleonGlyph; another node warns'],
  ['withClose', 'isDismissable / onClose', 'map'],
  ['onDismiss', 'onClose', 'live toast: every close'],
  ['onCloseClick', 'onClose (card)', 'live toast: warns'],
  ['expander, onExpand', '—', 'warn'],
  ['toastId', 'id', 'map; else toast-<uuid>'],
  ['options.duration', 'timeout', 'Infinity → 0'],
  ['options.position, className, style, removeDelay', '—', 'warn'],
  ['HTML attributes', 'card root (JSX) / — (live)', 'live toast: warn'],
] as const;
