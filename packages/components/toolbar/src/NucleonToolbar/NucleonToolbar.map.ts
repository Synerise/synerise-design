export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The root class of a Nucleon part, followed by the caller's own. */
export const withRootClass = (rootClass: string, className?: string) =>
  className ? `${rootClass} ${className}` : rootClass;

/** Every decision of the adapter, as the decision page records it. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Toolbar',
    now: 'Toolbar (unchanged)',
    change: 'same',
    note: 'A flex row of groups, 8 px apart, with no look of its own; Nucleon Toolbar is a 48 px band.',
  },
  {
    was: 'ToolbarGroup',
    now: 'FloatingBar',
    change: 'changed',
    note: 'The floating card becomes the popover-material bar: a role="toolbar" with one Tab stop.',
  },
  {
    was: 'ToolbarGroup isCompact',
    now: 'FloatingBar',
    change: 'dropped',
    note: "The bar's 2 px gap is its only spacing, so compact and default groups look the same.",
  },
  {
    was: 'ToolbarLabel',
    now: 'FloatingBarText',
    change: 'renamed',
    note: 'The words between two buttons, such as a zoom level; a span instead of a div.',
  },
  {
    was: 'ToolbarDivider',
    now: 'Separator orientation="vertical"',
    change: 'renamed',
    note: 'The bar draws a 16 px line when the separator is its direct child.',
  },
  {
    was: 'ToolbarButton',
    now: 'ds-button (unchanged)',
    change: 'same',
    note: 'A ghost ds-button, with ds-badge and ds-tooltip around it; each follows its own adapter.',
  },
];
