import type { PageHeaderProps } from '../PageHeader.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'MainContainer (80 px row, background, shadow, bottom border)',
    now: 'Header level="page" isBar',
    change: 'changed',
    note: 'Nucleon’s page bar: 16 px above and below, 24 px at the sides, a bottom line under the tabs and bar.',
  },
  {
    was: 'title / children',
    now: 'Header title',
    change: 'same',
    note: 'children over title, as before; one line, truncated.',
  },
  {
    was: 'inlineEdit',
    now: 'ds-inline-edit in the title',
    change: 'same',
    note: 'The editable name is the title; a title passed with it follows it.',
  },
  {
    was: 'onGoBack / goBackIcon',
    now: 'Header leading: a ghost icon button',
    change: 'changed',
    note: 'Named “Back” (DS.PAGE-HEADER.BACK); the separator line after it is gone.',
  },
  {
    was: 'avatar',
    now: 'Header leading, after the back button',
    change: 'same',
    note: 'The caller’s node, an ObjectAvatar included, as it is.',
  },
  {
    was: 'description',
    now: 'Header description',
    change: 'changed',
    note: 'One muted line under the title, in place of text beside it.',
  },
  {
    was: 'more',
    now: 'under the title (Header children)',
    change: 'changed',
    note: 'A status, a version, a menu: under the title instead of after it.',
  },
  {
    was: 'tooltip / tooltipIcon / handleTooltipClick',
    now: 'an icon button first in the actions',
    change: 'changed',
    note: 'The help icon becomes a button with its tooltip; the title truncates, so it cannot follow it.',
  },
  {
    was: 'rightSide',
    now: 'Header actions',
    change: 'same',
    note: 'The caller’s node, centred on the title and never shrinking.',
  },
  {
    was: 'onClose',
    now: 'a ghost icon button last in the actions',
    change: 'changed',
    note: 'Named “Close” (DS.PAGE-HEADER.CLOSE); the whole button closes, not only its icon.',
  },
  {
    was: 'tabs',
    now: 'under the row, over the bottom line',
    change: 'same',
    note: 'The caller’s Tabs, where Header puts its own tab strip.',
  },
  {
    was: 'bar',
    now: 'under the row, with a line above it',
    change: 'same',
    note: 'The caller’s toolbar as a band of the header.',
  },
  {
    was: 'isolated',
    now: '—',
    change: 'dropped',
    note: 'The bottom line is always drawn; a one-time warning says so.',
  },
  {
    was: 'className, classes and test hooks',
    now: 'the root and the parts',
    change: 'same',
    note: 'ds-page-header, page-header__back / __close and the legacy styled classes stay on the parts.',
  },
];

/** The title text: children over title, as the legacy clamp read it. */
export const titleText = ({
  children,
  title,
}: Pick<PageHeaderProps, 'children' | 'title'>) =>
  children || title || undefined;

/** The help button shows, as before, only with both tooltip and tooltipIcon. */
export const hasHelpButton = ({
  tooltip,
  tooltipIcon,
}: Pick<PageHeaderProps, 'tooltip' | 'tooltipIcon'>) =>
  tooltip !== undefined && Boolean(tooltipIcon);
