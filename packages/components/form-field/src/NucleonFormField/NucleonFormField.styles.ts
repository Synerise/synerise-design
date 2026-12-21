import styled from 'styled-components';

import {
  Description as BaseDescription,
  ErrorText as BaseErrorText,
  Label as BaseLabel,
} from '@synerise/ds-typography';

import * as Legacy from '../FormField.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const hooks = (...components: object[]) =>
  components.map((component) => String(component).slice(1)).join(' ');

/**
 * The legacy parts' static styled-components classes. E2E suites select the parts by them
 * (FormFieldstyles__FormFieldWrapper, ContentAbove, ErrorText) and apps target them in their own
 * styles, so each Nucleon part carries its legacy twin's; the legacy CSS sits on the generated
 * class and does not come with them.
 */
export const LEGACY_HOOKS = {
  root: hooks(Legacy.FormFieldWrapper),
  control: hooks(Legacy.FormFieldComponent),
  labelRow: hooks(Legacy.ContentAbove),
  label: hooks(BaseLabel, Legacy.FormFieldLabelWrapper),
  tooltip: hooks(Legacy.IconWrapper),
  rightSide: hooks(Legacy.RightSide),
  below: hooks(Legacy.ContentBelow),
  description: hooks(BaseDescription, Legacy.Description),
  error: hooks(BaseErrorText, Legacy.ErrorText),
};

export const classNames = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(' ');

/** The label and the info glyph at the start, the right side at the far end. */
export const LabelRow = styled.div`
  display: flex;
  align-items: center;
  gap: var(--nucleon-space-2);
  min-width: 0;

  & > [data-slot='label'] {
    min-width: 0;
  }
`;

export const RightSide = styled.div`
  flex-shrink: 0;
  margin-inline-start: auto;
`;

/** The info glyph: a span, since a button can't sit inside the <label>. */
export const TooltipTrigger = styled.span`
  display: inline-flex;
`;

/** ContentBelowElement on its own: the hint, then the error 4 px under it, as in FormField. */
export const Below = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--nucleon-space-1);
`;

/**
 * The error line's polite live region, always there so an error added later is read out. Nucleon
 * FormField's own rules: under the hint the error is its second line, and empty the region gives
 * the column's gap back.
 */
export const ErrorRegion = styled.div`
  [data-slot='description'] + & {
    margin-top: calc(var(--nucleon-space-1) * -1);
  }

  &:empty {
    margin-top: calc(var(--nucleon-space-2) * -1);
  }
`;
