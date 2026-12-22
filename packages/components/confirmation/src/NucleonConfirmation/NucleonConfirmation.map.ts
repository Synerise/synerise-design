import type { IconTone } from '@synerise/nucleon/Icon';

import type { ConfirmationType } from '../Confirmation.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'ds-modal size="small" centered (blank on the question)',
    now: 'ds-modal, which renders a Nucleon prompt',
    change: 'changed',
    note: 'ds-modal owns the dialog: placement, width, the ×, Escape, the scrim and the stacking.',
  },
  {
    was: 'icon (96 px, coloured by type), Title level 3, Paragraph',
    now: 'a 72 px icon toned by type, DialogTitle, DialogDescription, centred',
    change: 'changed',
    note: 'Nucleon’s prompt anatomy; the title and the description name and describe the dialog.',
  },
  {
    was: 'type',
    now: 'the icon’s tone and the main button’s type',
    change: 'same',
    note: 'negative → destructive, success, warning, informative → muted; the buttons as before.',
  },
  {
    was: 'additionalInfo, batchActionItems, decisionOptions',
    now: 'the same blocks under the text, full width',
    change: 'same',
    note: 'ds-panel, ds-list-item and ds-radio draw them; the panels take 16 px, a Nucleon padding step.',
  },
  {
    was: 'footer: related objects / customFooterComponent left, Cancel and the main button right',
    now: 'one row of buttons at the end of Nucleon’s DialogFooter, the main button last',
    change: 'changed',
    note: 'Related objects and customFooterComponent come first in the row; Cancel and the main button keep their texts, types and props.',
  },
  {
    was: 'relatedObjects face: an arrow icon with onClick before the title',
    now: 'a ghost icon button named DS.CONFIRMATION.BACK before the title',
    change: 'changed',
    note: 'The way back is a button with a name and a keyboard.',
  },
  {
    was: 'Prompt (content in 36 / 48 px padding)',
    now: 'Prompt (content in the dialog body’s own padding)',
    change: 'changed',
    note: 'The buttons go straight into DialogFooter.',
  },
];

export const ICON_TONE: Record<ConfirmationType, IconTone> = {
  negative: 'destructive',
  success: 'success',
  warning: 'warning',
  informative: 'muted',
};
