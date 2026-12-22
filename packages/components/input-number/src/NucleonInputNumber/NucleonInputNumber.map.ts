import type { DataFormatNotationType } from '@synerise/ds-core';
import type { NumberFieldSize } from '@synerise/nucleon/NumberField';

import { MAXIMUM_FRACTION_DIGITS } from '../constants/inputNumber.constants';
import type { InputNumberProps } from '../InputNumber.types';

/**
 * Legacy prop → what the Nucleon adapter does with it. Ids are the rows on the batch-7 decision page
 * (https://claude.ai/artifact/UucLaCHCMWeGsmYEtWEtj2).
 */
export const MAPPING: Record<string, string> = {
  root: 'input-number-01: NumberField box (ds-input-number, InputNumberRoot hook, className, style, ref) in a container with the InputNumberContainer hook',
  input:
    'input-number-02: the number input keeps ds-input-number-input, role="spinbutton", aria-valuemin/max/now, id and the input attributes (data-testid, maxLength, inputMode…)',
  value:
    'input-number-03: value / defaultValue / onChange → a controlled NumberField the adapter keeps in step',
  onStep:
    'input-number-04: from onValueChange on a button press or an arrow key',
  step: 'input-number-05: min / max / step; Shift steps ten steps (largeStep)',
  valueFormatOptions:
    'input-number-06: formatOptions, locale from the DSProvider number notation',
  label:
    'input-number-07: label, description, tooltip, tooltipConfig, errorText, error and raw keep the ds-form-field frame; isInvalid',
  prefixel: 'input-number-08: prefix / suffix inside the box',
  size: 'input-number-09: small → sm, middle → md, large → md + warn',
  disabled: 'input-number-10: isDisabled / isReadOnly',
  autoResize: 'input-number-11: drop + warn',
  handlers:
    'input-number-12: input event handlers on the box, called for events on the number input',
  steppers:
    'input-number-13: Nucleon − and + named "Decrease Value" / "Increase Value"',
};

export type Note = { prop: string; message: string };

export const toNucleonSize = (
  size: InputNumberProps['size'],
): { size: NumberFieldSize; notes: Note[] } =>
  size === 'large'
    ? {
        size: 'md',
        notes: [
          {
            prop: 'size',
            message:
              'Nucleon has no large number field; it renders the default (md) size.',
          },
        ],
      }
    : { size: size === 'small' ? 'sm' : 'md', notes: [] };

/**
 * The legacy value as Nucleon's: a number, or null for an empty field. Forms hand an empty field over as
 * `''`, and some screens pass a numeric string.
 */
export const toNumberValue = (value: unknown): number | null | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value === 'number') {
    return Number.isNaN(value) ? null : value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
};

/** A positive step, or undefined for Nucleon's 1. */
export const toStep = (step: InputNumberProps['step']): number | undefined => {
  const parsed = Number(step);
  return step !== undefined && Number.isFinite(parsed) && parsed > 0
    ? parsed
    : undefined;
};

/** The locale whose separators the DSProvider's number notation names, as ds-core formats numbers. */
export const toLocale = (notation: DataFormatNotationType | undefined) =>
  notation === 'US' ? 'en-US' : 'pl';

/**
 * As legacy: every typed decimal shows (Intl's default would round to three), and thousands are grouped
 * from four digits on ('pl' groups from five by itself).
 */
export const toFormatOptions = (
  valueFormatOptions: InputNumberProps['valueFormatOptions'],
): Intl.NumberFormatOptions => ({
  maximumFractionDigits: MAXIMUM_FRACTION_DIGITS,
  useGrouping: 'always',
  ...(valueFormatOptions as Intl.NumberFormatOptions | undefined),
});

const STEP_REASONS = new Set([
  'increment-press',
  'decrement-press',
  'keyboard',
]);

/** onStep's info for a value change that stepped, or undefined for any other change. */
export const toStepInfo = (
  previous: number | null | undefined,
  next: number | null,
  reason: string,
): { offset: number; type: 'up' | 'down' } | undefined => {
  if (!STEP_REASONS.has(reason) || next === null) {
    return undefined;
  }
  const from = previous ?? 0;
  const type =
    reason === 'increment-press' || (reason === 'keyboard' && next >= from)
      ? 'up'
      : 'down';
  return { offset: Math.abs(next - from), type };
};

// The handlers legacy put on the input that Nucleon's box can take for it: they bubble from the input.
const INPUT_EVENT =
  /^on(Focus|Blur|Key(Down|Up|Press)|Paste|Copy|Cut|Input|Select|BeforeInput|Composition(Start|Update|End))(Capture)?$/;

// React prop names whose DOM attribute is not the lower-cased name.
const ATTRIBUTE_NAMES: Record<string, string> = {
  acceptCharset: 'accept-charset',
  htmlFor: 'for',
};

// Props the adapter owns or Nucleon takes itself; never copied onto the input.
const OWNED = new Set([
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'aria-invalid',
  'form',
  'required',
  'children',
  'dangerouslySetInnerHTML',
]);

export type SplitRest = {
  /** Handlers for the box, each called only for an event on the number input. */
  handlers: Record<string, (event: { target: EventTarget | null }) => void>;
  /** DOM attributes for the number input, as legacy forwarded them there. */
  attributes: Record<string, string>;
  /** Other handlers legacy put on the input: dropped with a warning. */
  dropped: string[];
};

/** Legacy's input attributes and handlers, split between the number input and the box. */
export const splitInputProps = (rest: Record<string, unknown>): SplitRest => {
  const handlers: SplitRest['handlers'] = {};
  const attributes: SplitRest['attributes'] = {};
  const dropped: string[] = [];
  for (const [key, value] of Object.entries(rest)) {
    if (OWNED.has(key) || value === undefined || value === null) {
      continue;
    }
    if (typeof value === 'function') {
      if (INPUT_EVENT.test(key)) {
        handlers[key] = value as SplitRest['handlers'][string];
      } else if (/^on[A-Z]/.test(key)) {
        dropped.push(key);
      }
      continue;
    }
    if (value === false) {
      continue;
    }
    const name =
      ATTRIBUTE_NAMES[key] ??
      (/^(data|aria)-/.test(key) ? key : key.toLowerCase());
    attributes[name] = value === true ? '' : String(value);
  }
  return { handlers, attributes, dropped };
};
