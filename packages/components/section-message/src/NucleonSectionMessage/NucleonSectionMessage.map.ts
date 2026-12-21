import type { MessageTone } from '@synerise/nucleon/Message';

import type { SectionType } from '../SectionMessage.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

// supply, service and entity are categories, not feedback: they keep their own icon on the
// neutral fill.
const TONES: Record<SectionType, MessageTone> = {
  positive: 'success',
  notice: 'warning',
  negative: 'destructive',
  neutral: 'neutral',
  supply: 'neutral',
  service: 'neutral',
  entity: 'neutral',
};

/** An unknown type renders neutral, as the legacy message does. */
export const mapSectionTone = (type: SectionType): MessageTone =>
  TONES[type] ?? 'neutral';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'SectionMessage',
    now: 'Message variant="strip" size="md"',
    change: 'changed',
    note: 'A toned panel with a 40 px marker; the root keeps data-testid="ds-section-message-<type>".',
  },
  {
    was: 'type="positive" | "notice" | "negative" | "neutral"',
    now: 'tone="success" | "warning" | "destructive" | "neutral"',
    change: 'renamed',
    note: 'warning and destructive are role="alert", the others role="status".',
  },
  {
    was: 'type="supply" | "service" | "entity"',
    now: 'tone="neutral", with the type\'s own icon',
    change: 'changed',
    note: '',
  },
  {
    was: 'customIcon > icon > the icon per type',
    now: 'icon (the glyph in the marker)',
    change: 'same',
    note: 'A node that is not a glyph still shows, as it is; an Icon color is dropped.',
  },
  {
    was: 'customColor, customColorIcon',
    now: '—',
    change: 'dropped',
    note: 'The tone colours the fill, the edge and the marker.',
  },
  {
    was: 'message, description',
    now: 'title, children',
    change: 'renamed',
    note: '',
  },
  {
    was: 'withEmphasis',
    now: 'Text weight="medium" after the description',
    change: 'same',
    note: 'Still ignored when withLink is set.',
  },
  {
    was: 'moreButtons, unorderedList',
    now: 'under the text, in the text slot',
    change: 'same',
    note: 'The list still only shows without moreButtons.',
  },
  {
    was: 'withLink, showMoreLabel + onShowMore, suffixel',
    now: 'actions, in that order',
    change: 'changed',
    note: 'Show more is a Nucleon Button variant="link".',
  },
  {
    was: 'withClose + onClose',
    now: 'a Nucleon ghost icon Button, last in actions',
    change: 'changed',
    note: 'Named by DS.SECTION-MESSAGE.DISMISS; Message closes only banners.',
  },
  {
    was: 'color',
    now: '—',
    change: 'dropped',
    note: 'Deprecated and never read; no longer reaches the DOM.',
  },
];
