import type { MessageTone } from '@synerise/nucleon/Message';

import type { BroadcastBarType } from '../BroadcastBar.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

const TONES: Record<BroadcastBarType, MessageTone> = {
  success: 'success',
  warning: 'warning',
  negative: 'destructive',
};

/** An unknown type keeps the legacy fallback: the warning icon, so the warning tone. */
export const mapBroadcastTone = (type: BroadcastBarType): MessageTone =>
  TONES[type] ?? 'warning';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'BroadcastBar',
    now: 'Message variant="banner"',
    change: 'changed',
    note: 'A soft tone fill with a line under it, content from the start edge.',
  },
  {
    was: 'type="success" | "warning" | "negative"',
    now: 'tone="success" | "warning" | "destructive"',
    change: 'renamed',
    note: 'warning and destructive are role="alert".',
  },
  {
    was: 'the icon per type, customIcon',
    now: 'icon (the glyph in the marker)',
    change: 'same',
    note: 'A customIcon that is not a glyph still shows, as it is, in the marker.',
  },
  {
    was: 'description',
    now: 'children',
    change: 'renamed',
    note: '',
  },
  {
    was: 'button',
    now: 'actions',
    change: 'renamed',
    note: '',
  },
  {
    was: 'withClose + onCloseClick',
    now: 'onDismiss, dismissLabel',
    change: 'changed',
    note: 'A real button named by DS.BROADCAST-BAR.DISMISS, shown only when both are set.',
  },
];
