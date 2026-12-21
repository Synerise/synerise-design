import type { MessageTone } from '@synerise/nucleon/Message';

import type { InlineAlertType } from '../InlineAlert.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The four tones an inline alert takes: each is a Message tone and an Icon tone. */
export type InlineAlertTone = Extract<
  MessageTone,
  'success' | 'destructive' | 'warning' | 'info'
>;

const TONES: Record<InlineAlertType, InlineAlertTone> = {
  success: 'success',
  alert: 'destructive',
  warning: 'warning',
  info: 'info',
};

/** An unknown type keeps the legacy default, warning. */
export const mapInlineAlertTone = (type: InlineAlertType): InlineAlertTone =>
  TONES[type] ?? 'warning';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'InlineAlert (an icon and text, no box)',
    now: 'Message size="sm" in the span.ds-inline-alert root',
    change: 'changed',
    note: 'A toned strip with a 24 px marker; it fills the root, which keeps its legacy display.',
  },
  {
    was: 'type="success" | "alert" | "warning" | "info"',
    now: 'tone="success" | "destructive" | "warning" | "info"',
    change: 'renamed',
    note: 'info turns from grey to the info tone; warning and destructive are role="alert".',
  },
  {
    was: 'the icon per type, customIcon',
    now: 'icon (the glyph in the marker)',
    change: 'same',
    note: 'A customIcon that is not a glyph still shows, as it is; an Icon color is dropped.',
  },
  {
    was: 'no message (an icon on its own)',
    now: 'a Nucleon Icon in the tone, no box',
    change: 'changed',
    note: '',
  },
  {
    was: 'message',
    now: 'children',
    change: 'renamed',
    note: '',
  },
  {
    was: 'withLink',
    now: 'actions',
    change: 'changed',
    note: 'At the end of the line.',
  },
  {
    was: 'withEmphasis',
    now: 'Text weight="medium" after the message',
    change: 'same',
    note: 'Still ignored when withLink is set.',
  },
  {
    was: 'hoverButton',
    now: 'cursor: pointer on the root',
    change: 'changed',
    note: 'The hover recolour is dropped: Message has no hover state.',
  },
  {
    was: 'disabled',
    now: 'aria-disabled, --nucleon-opacity-disabled, no pointer events',
    change: 'same',
    note: '',
  },
  {
    was: 'iconAlert',
    now: '—',
    change: 'dropped',
    note: 'Deprecated and never read; no longer reaches the DOM.',
  },
];
