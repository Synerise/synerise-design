import type { ReactNode } from 'react';

import type { TooltipProps } from '@synerise/ds-tooltip';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** Something worth rendering: not undefined, null, false or an empty string. */
export const isShown = (node: ReactNode) =>
  node !== undefined && node !== null && node !== false && node !== '';

export type LabelTooltip = {
  title: ReactNode;
  description: ReactNode;
  /** The other set `tooltipConfig` props, which a Nucleon tooltip has no use for. */
  dropped: string[];
};

/**
 * The words of the label's info tooltip: `tooltipConfig.title` wins over `tooltip`, as in the
 * legacy spread, and its `description` shows under the title. Without words there is no tooltip.
 */
export const labelTooltip = (
  tooltip: ReactNode,
  tooltipConfig?: TooltipProps,
): LabelTooltip | undefined => {
  const { title, description, ...rest } = tooltipConfig ?? {};
  const words = { title: title ?? tooltip, description };
  if (!isShown(words.title) && !isShown(words.description)) {
    return undefined;
  }
  return {
    ...words,
    dropped: Object.keys(rest).filter(
      (key) => rest[key as keyof typeof rest] !== undefined,
    ),
  };
};

/** A label row, a description or an error: with none of them there is nothing to frame. */
export const hasFrame = ({
  label,
  rightSide,
  description,
  errorText,
}: {
  label?: ReactNode;
  rightSide?: ReactNode;
  description?: ReactNode;
  errorText?: ReactNode;
}) => Boolean(label || rightSide || description || errorText);

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'FormField with a label, rightSide, description or errorText',
    now: 'Nucleon FormField (Field root, an 8 px column)',
    change: 'changed',
    note: 'The adapter renders the label row, control, description and error as its children.',
  },
  {
    was: 'FormField with children only',
    now: 'the same two plain divs',
    change: 'same',
    note: 'Nothing to frame, so the control it wraps keeps its box.',
  },
  {
    was: 'label, id',
    now: 'Nucleon Label with htmlFor = id (or a generated id)',
    change: 'changed',
    note: "Not FormField's own label: its for would point at a Base UI control id.",
  },
  {
    was: 'a truncated label shows the full name in a tooltip',
    now: 'a Nucleon Tooltip on the Label while its text overflows',
    change: 'same',
    note: '',
  },
  {
    was: 'tooltip, tooltipConfig',
    now: "an info glyph in the Label's trailing slot, opening a Nucleon Tooltip",
    change: 'changed',
    note: 'tooltipConfig.title wins over tooltip; its description shows under it; other tooltipConfig props are dropped with a warning.',
  },
  {
    was: 'rightSide',
    now: 'muted text at the far end of the label row',
    change: 'changed',
    note: 'Outside the <label>, so it does not join the control name.',
  },
  {
    was: 'description',
    now: 'Nucleon Description, rendered as a div',
    change: 'changed',
    note: '',
  },
  {
    was: 'errorText',
    now: 'Nucleon Description tone="destructive" as a div, in a polite live region; the field is invalid',
    change: 'changed',
    note: 'Under the description (4 px), no longer above it; both still show.',
  },
  {
    was: 'the styled-components classes (FormFieldWrapper, ContentAbove, ErrorText…)',
    now: 'the same static classes on the Nucleon parts, plus ds-form-field-* classes',
    change: 'same',
    note: 'Selector hooks only: no legacy CSS comes with them.',
  },
  {
    was: 'FormFieldLabel, ContentAboveElement, ContentBelowElement',
    now: 'the same Nucleon parts on their own',
    change: 'changed',
    note: 'className and label attributes stay on the <label>.',
  },
];
