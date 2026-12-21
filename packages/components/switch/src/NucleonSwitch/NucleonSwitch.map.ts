import type { ReactNode } from 'react';

import type { TooltipProps as DsTooltipProps } from '@synerise/ds-tooltip';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** Anything a caller would see: not nothing, not an empty or blank string. */
export const isShown = (node: ReactNode): boolean =>
  node !== undefined &&
  node !== null &&
  node !== false &&
  !(typeof node === 'string' && node.trim() === '');

export type LabelTooltip = {
  title: ReactNode;
  description: ReactNode;
  /** The other `tooltipConfig` keys, which a Nucleon tooltip has no place for. */
  dropped: string[];
};

/**
 * The words of the label's info tooltip. As before, `tooltipConfig` overrides `tooltip`, and
 * `tooltip={null}` hides it. `undefined` when there is nothing to show.
 */
export const labelTooltip = (
  tooltip: ReactNode,
  tooltipConfig?: DsTooltipProps,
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

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Switch (toggle + FormFieldLabel row, error and description under it)',
    now: 'Nucleon Choice (control at the start) in the div.ds-switch root',
    change: 'changed',
    note: 'The label wraps instead of ellipsing; the whole row toggles the switch and hovers it.',
  },
  {
    was: 'RawSwitch / the toggle: <button role="switch">',
    now: 'Nucleon Switch rendered as a native <button type="button" role="switch">',
    change: 'same',
    note: 'Keeps ant-switch, ds-switch-toggle and the -checked / -disabled / -loading classes.',
  },
  {
    was: 'checked, defaultChecked',
    now: 'isChecked (the adapter keeps the uncontrolled state)',
    change: 'renamed',
    note: 'Controlled when checked !== undefined, as before.',
  },
  {
    was: 'onChange(checked, event), onClick(checked, event)',
    now: 'onCheckedChange, called with the button click event',
    change: 'same',
    note: 'event.stopPropagation() still stops the click.',
  },
  {
    was: 'loading (a spinner in the thumb)',
    now: 'Nucleon Spinner sm after the switch; the switch is disabled and aria-busy',
    change: 'changed',
    note: '',
  },
  {
    was: 'errorText',
    now: 'Choice error (a destructive line under the description, aria-invalid)',
    change: 'changed',
    note: 'The red track is dropped: a Nucleon switch has no invalid look. The error class stays.',
  },
  {
    was: 'tooltip, tooltipConfig',
    now: 'Choice labelTrailing: an info glyph with a Nucleon Tooltip',
    change: 'changed',
    note: 'Only tooltipConfig title and description are kept; other keys warn once.',
  },
  {
    was: 'tooltipIcon',
    now: '—',
    change: 'same',
    note: 'Never rendered, still ignored.',
  },
  {
    was: 'label="" (no label, description, error or tooltip)',
    now: 'the bare Nucleon switch in the root',
    change: 'changed',
    note: 'Named by the caller aria-label.',
  },
  {
    was: 'description, disabled / loading fade',
    now: 'Choice description; isDisabled fades the label and the description',
    change: 'same',
    note: '',
  },
  {
    was: 'withFormElementMargin',
    now: '16 px bottom margin on the root',
    change: 'same',
    note: '',
  },
  {
    was: 'blur 300 ms after a change',
    now: '—',
    change: 'dropped',
    note: 'Focus stays on the switch, as Nucleon does.',
  },
  {
    was: 'size',
    now: '—',
    change: 'same',
    note: 'Ignored in both designs: one 28×16 size.',
  },
  {
    was: 'style, data-testid, aria-*, id, native button attributes',
    now: 'on the switch button',
    change: 'same',
    note: 'name and value too, so the hidden Base UI checkbox stays unnamed and never submits. className and ref stay on the root. A caller id now reaches the button.',
  },
  {
    was: '.switch-label, .switch-description',
    now: 'span.switch-label / span.switch-description around the label and the description',
    change: 'same',
    note: '.switch-texts and the styled parts (SwitchWrapper, Texts, …) do not exist under Nucleon.',
  },
];
