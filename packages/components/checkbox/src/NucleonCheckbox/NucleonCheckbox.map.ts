import type { ReactNode } from 'react';

import type { CheckboxValueType } from '../Checkbox.types';
import { cx } from '../utils';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** What the adapter does with each legacy prop, export and DOM hook. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'children / description / errorText (a row)',
    now: 'Choice: label, description, error, with the Checkbox at the start',
    change: 'changed',
    note: 'Children become the Label title (one line, ellipsis). The description comes first and the error under it, as Nucleon orders them.',
  },
  {
    was: 'no children, description or errorText (solo)',
    now: 'the bare Checkbox inside a plain <label>',
    change: 'changed',
    note: 'The 4 px solo padding is not rebuilt.',
  },
  {
    was: 'withoutPadding',
    now: '(none needed)',
    change: 'dropped',
    note: 'Nucleon rows have no padding, so the legacy default padding is gone and the prop has nothing to remove. No warning.',
  },
  {
    was: 'hasError',
    now: 'isInvalid on the row and the Checkbox',
    change: 'renamed',
    note: 'errorText sets it too, as before.',
  },
  {
    was: 'checked / defaultChecked / indeterminate / disabled',
    now: 'isChecked / isDefaultChecked / isIndeterminate / isDisabled',
    change: 'renamed',
    note: 'The checkbox is always controlled by the adapter; a Checkbox.Group decides checked and disabled, as before.',
  },
  {
    was: 'onChange(event)',
    now: 'onCheckedChange, re-shaped into the legacy event',
    change: 'same',
    note: '{ target: { type: "checkbox", checked, value, name }, stopPropagation, preventDefault, nativeEvent }.',
  },
  {
    was: 'tristate',
    now: 'the same cycle, driving isChecked / isIndeterminate',
    change: 'same',
    note: 'unchecked → checked → indeterminate (target.checked undefined) → unchecked; aria-checked="mixed" when indeterminate.',
  },
  {
    was: 'value / name / id',
    now: 'value (as a string), name, id on the hidden input',
    change: 'changed',
    note: 'The group and onChange keep the original value; an external <label htmlFor> still reaches the checkbox.',
  },
  {
    was: 'autoFocus / tabIndex',
    now: 'focus and tabIndex on the span[role=checkbox] control',
    change: 'changed',
    note: "React auto-focuses only form elements, so the adapter focuses the control on mount. Without a tabIndex the control keeps Base UI's 0.",
  },
  {
    was: 'data-* / aria-* (on the <input>)',
    now: 'on the span[role=checkbox] control',
    change: 'changed',
    note: 'The control is what is clicked and what carries aria-checked. A selector that names the tag (input[data-…]) needs the tag dropped.',
  },
  {
    was: 'className / style (on div.ds-checkbox)',
    now: 'on the root <label>',
    change: 'same',
    note: 'The root also takes a ref (the legacy checkbox had none).',
  },
  {
    was: 'class hooks',
    now: 'root: ds-checkbox, ds-checkbox-wrapper, ant-checkbox-wrapper, ds-checkbox-disabled; control: ds-checkbox-box(-checked|-indeterminate|-disabled)',
    change: 'changed',
    note: 'ds-checkbox-input, ds-checkbox-inner and the other ant-* classes have no Nucleon node.',
  },
  {
    was: 'Checkbox.Group',
    now: 'the DS group context, its rows in a column with Nucleon plain-list spacing',
    change: 'changed',
    note: 'ChoiceGroup takes only string options inside a fieldset: the group keeps any value type, children and child order. options render the same rows.',
  },
  {
    was: 'CheckboxIndicator',
    now: 'the legacy box, in both designs',
    change: 'same',
    note: "Its only DS owner, ds-button's Checkbox, stays legacy; a Nucleon owner uses CheckboxMark.",
  },
];

const hasNode = (node: ReactNode) =>
  node !== undefined && node !== null && node !== false && node !== '';

/** As the legacy checkbox decides it: no title, description or error makes a bare box. */
export const isSoloCheckbox = ({
  children,
  description,
  errorText,
}: {
  children?: ReactNode;
  description?: ReactNode;
  errorText?: ReactNode;
}) => !children && !errorText && !description;

/** Only content reaches Choice's error line: `meta.touched && meta.error` can be `false` or `''`. */
export const errorLine = (errorText: ReactNode) =>
  hasNode(errorText) ? errorText : undefined;

/**
 * Nucleon spreads the rest props over its own, so an explicit `undefined`
 * (`tabIndex`, say) would wipe Base UI's default and drop the control from the tab order.
 */
export const definedProps = <T extends Record<string, unknown>>(props: T) =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

/** Nucleon's hidden input takes a string; the group and onChange keep the original value. */
export const toNucleonValue = (value: CheckboxValueType | undefined) =>
  value === undefined ? undefined : String(value);

export const rootClassName = ({
  isDisabled,
  className,
}: {
  isDisabled: boolean;
  className?: string;
}) =>
  cx(
    'ds-checkbox',
    'ant-checkbox-wrapper',
    'ds-checkbox-wrapper',
    isDisabled && 'ds-checkbox-disabled',
    className,
  );

export const controlClassName = ({
  isChecked,
  isIndeterminate,
  isDisabled,
}: {
  isChecked: boolean;
  isIndeterminate: boolean;
  isDisabled: boolean;
}) =>
  cx(
    'ds-checkbox-box',
    isChecked && 'ds-checkbox-box-checked',
    isIndeterminate && 'ds-checkbox-box-indeterminate',
    isDisabled && 'ds-checkbox-box-disabled',
  );
