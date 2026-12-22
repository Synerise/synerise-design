import type { FieldSize } from '@synerise/nucleon/Field';

import type { AutoResizeProp, InputSize } from '../Input.types';

const DEFAULT_AUTO_RESIZE = { minWidth: '150px', maxWidth: '400px' };

/** small → sm; middle, default and unset → md; large has no Nucleon size and renders md. */
export const toFieldSize = (size?: InputSize | 'default'): FieldSize =>
  size === 'small' ? 'sm' : 'md';

/** The box's width bounds for `autoResize`: `true` keeps the legacy 150-400 px. */
export const toAutoResizeBounds = (autoResize?: AutoResizeProp) => {
  if (!autoResize) {
    return undefined;
  }
  const bounds = autoResize === true ? DEFAULT_AUTO_RESIZE : autoResize;
  return {
    minWidth: bounds.minWidth,
    maxWidth:
      autoResize !== true && autoResize.stretchToFit ? '100%' : bounds.maxWidth,
  };
};

/**
 * Drops the keys whose value is `undefined`: Base UI reads an explicit `undefined` as a value, so
 * an unset `id` or `tabIndex` would override its own.
 */
export const definedProps = <T extends object>(props: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

/** A styled component stringifies to its static class selector, `.<componentId>`. */
export const staticClasses = (...components: object[]) =>
  components.map((component) => String(component).slice(1)).join(' ');

export const classNames = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(' ') || undefined;

/** Every legacy prop and where it lands under `design="nucleon"`. */
export const MAPPING = {
  Input: {
    ref: 'the root div (as before); handleInputRef gets the <input>',
    className: 'the root div, with ds-input and the OuterWrapper static class',
    resetMargin: 'the root keeps its 16 px bottom margin unless set',
    'label / description / errorText / tooltip / tooltipConfig':
      'the adapted ds-form-field frame',
    'counterLimit / renderCustomCounter':
      "the frame's right side (span[data-testid=counter|custom-counter]); the limit blocks onChange",
    size: 'small → sm, middle / default → md, large → md with a warning',
    'error / errorText': 'Field isInvalid; the control keeps the error class',
    disabled: 'Field isDisabled',
    readOnly: 'Field isReadOnly',
    style: 'the Field box',
    'prefixel / addonBefore': 'leading FieldAddon (ds-input-prefix)',
    innerPrefix: 'leading FieldAddon after the prefix (ds-input-inner-prefix)',
    allowClear:
      'trailing FieldAddon with a ghost icon Button, aria-label clear (ds-input-clear)',
    'icon1 / icon2 / icon1Tooltip / icon2Tooltip':
      'trailing FieldAddon (ds-input-icons), each icon in a ds-tooltip when set; a click focuses the input',
    'expandable / expandableTooltip':
      'an expand icon in the icons addon; a multiline Field laid over the input',
    'suffixel / addonAfter': 'trailing FieldAddon, last (ds-input-suffix)',
    'autoResize / autoResizeProps':
      'the box shrinks to its text between min and max width (stretchToFit → max 100 %)',
    id: 'the generated id, as before (a caller id is overridden)',
    'data-testid': 'the <input>; input-autosize-input by default',
    onPressEnter: 'kept',
    'prefix / suffix / bordered': 'ignored, as before',
    'other native props': 'the <input> (FieldControl)',
  },
  RawInput: {
    'className / style': 'the Field box',
    'size / error': 'as on Input',
    'other native props': 'the <input>',
    'Input-only props': 'ignored, as before',
  },
  TextArea: {
    className: 'the root div, with ds-input and the OuterWrapper static class',
    'frame props / counter / resetMargin': 'as on Input',
    wrapperStyle: 'the multiline Field box (ds-textarea)',
    'style / rows / resize': 'the <textarea>',
    autoSize: 'the textarea grows with its text up to maxRows, then scrolls',
    'icon1 / icon2': 'trailing FieldAddon, aligned to the first line',
    'prefixel / suffixel': 'ignored, as before',
  },
} as const;
