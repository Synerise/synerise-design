import '@synerise/nucleon/NumberField/styles';

import React, {
  forwardRef,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { designCompatWarning, useDataFormatConfig } from '@synerise/ds-core';
import FormField from '@synerise/ds-form-field';
import { generateUuid } from '@synerise/ds-utils';
import {
  NumberField,
  type NumberFieldChangeDetails,
} from '@synerise/nucleon/NumberField';

import type { InputNumberProps } from '../InputNumber.types';
import {
  type Note,
  splitInputProps,
  toFormatOptions,
  toLocale,
  toNucleonSize,
  toNumberValue,
  toStep,
  toStepInfo,
} from './NucleonInputNumber.map';
import {
  BOX_HOOK,
  CONTAINER_HOOK,
  INPUT_HOOK,
} from './NucleonInputNumber.styles';

const INPUT_CLASSES = ['ds-input-number-input', INPUT_HOOK];

/**
 * Sets the attributes legacy put on its input onto Nucleon's number input, which NumberField does not
 * take props for, and removes the ones no longer passed. Runs after every render, after Nucleon's own.
 */
const useInputAttributes = (
  inputRef: RefObject<HTMLInputElement>,
  attributes: Record<string, string>,
) => {
  const applied = useRef<string[]>([]);
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    for (const name of applied.current) {
      if (!(name in attributes)) {
        input.removeAttribute(name);
      }
    }
    for (const [name, value] of Object.entries(attributes)) {
      if (input.getAttribute(name) !== value) {
        input.setAttribute(name, value);
      }
    }
    input.classList.add(...INPUT_CLASSES);
    applied.current = Object.keys(attributes);
  });
};

const NucleonInputNumber = forwardRef<HTMLDivElement, InputNumberProps>(
  (
    {
      label,
      description,
      errorText,
      raw,
      error,
      prefixel,
      suffixel,
      style,
      className,
      tooltip,
      tooltipConfig,
      value,
      defaultValue,
      valueFormatOptions,
      onChange,
      onStep,
      autoResize,
      autoResizeProps,
      min,
      max,
      step,
      disabled,
      readOnly,
      autoFocus,
      placeholder,
      size,
      name,
      id: idProp,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-invalid': ariaInvalid,
      required,
      form,
      ...rest
    },
    ref,
  ) => {
    const { numberFormatNotation } = useDataFormatConfig();
    const inputRef = useRef<HTMLInputElement>(null);
    const id = useMemo(() => idProp ?? generateUuid(), [idProp]);

    // As legacy: the adapter keeps the value, and a changed `value` prop resets it. A screen that
    // ignores onChange still lets the user type, as it always did.
    const [localValue, setLocalValue] = useState(() =>
      toNumberValue(value ?? defaultValue),
    );
    // biome-ignore lint/correctness/useExhaustiveDependencies: only a new `value` prop resets the number
    useEffect(() => {
      const next = toNumberValue(value);
      if (next !== undefined && next !== localValue) {
        setLocalValue(next);
      }
    }, [value]);

    const handleValueChange = useCallback(
      (next: number | null, details: NumberFieldChangeDetails) => {
        const stepInfo = toStepInfo(localValue, next, details.reason);
        setLocalValue(next);
        onChange?.(next);
        if (stepInfo && next !== null) {
          onStep?.(next, stepInfo);
        }
      },
      [localValue, onChange, onStep],
    );

    const { handlers, attributes, dropped } = splitInputProps(rest);
    const inputHandlers = Object.fromEntries(
      Object.entries(handlers).map(([key, handler]) => [
        key,
        (event: { target: EventTarget | null }) => {
          if (event.target === inputRef.current) {
            handler(event);
          }
        },
      ]),
    );
    useInputAttributes(inputRef, {
      ...attributes,
      role: 'spinbutton',
      ...(min !== undefined && { 'aria-valuemin': String(min) }),
      ...(max !== undefined && { 'aria-valuemax': String(max) }),
      ...(localValue !== null &&
        localValue !== undefined && { 'aria-valuenow': String(localValue) }),
    });

    // biome-ignore lint/correctness/useExhaustiveDependencies: legacy focused once, on mount
    useEffect(() => {
      if (autoFocus) {
        inputRef.current?.focus();
      }
    }, []);

    const { size: nucleonSize, notes } = toNucleonSize(size);
    const warnings: Note[] = [
      ...notes,
      ...(autoResize || autoResizeProps
        ? [
            {
              prop: 'autoResize',
              message:
                'Nucleon number fields take the width of their container; set it with `style` instead.',
            },
          ]
        : []),
      ...dropped.map((prop) => ({
        prop,
        message:
          'Nucleon calls focus, key, clipboard and input handlers only; this one is dropped.',
      })),
    ];
    const warningKeys = warnings.map((note) => note.prop).join();
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn when the dropped props change
    useEffect(() => {
      for (const { prop, message } of warnings) {
        designCompatWarning('ds-input-number', prop, message);
      }
    }, [warningKeys]);

    const stepValue = toStep(step);
    const showError = Boolean(error || errorText || ariaInvalid);

    const numberField = (
      <NumberField
        {...inputHandlers}
        ref={ref}
        inputRef={inputRef}
        id={id}
        name={name}
        form={form}
        value={localValue ?? null}
        onValueChange={handleValueChange}
        min={min}
        max={max}
        step={stepValue}
        largeStep={(stepValue ?? 1) * 10}
        locale={toLocale(numberFormatNotation)}
        formatOptions={toFormatOptions(valueFormatOptions)}
        placeholder={placeholder}
        size={nucleonSize}
        prefix={prefixel}
        suffix={suffixel}
        isInvalid={showError}
        isDisabled={disabled}
        isReadOnly={readOnly}
        isRequired={required}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        decrementLabel="Decrease Value"
        incrementLabel="Increase Value"
        className={['ds-input-number', BOX_HOOK, className]
          .filter(Boolean)
          .join(' ')}
        style={style}
      />
    );

    return (
      <div className={CONTAINER_HOOK}>
        {raw ? (
          numberField
        ) : (
          <FormField
            id={id}
            label={label}
            tooltip={tooltip}
            tooltipConfig={tooltipConfig}
            description={description}
            errorText={errorText}
          >
            {numberField}
          </FormField>
        )}
      </div>
    );
  },
);
NucleonInputNumber.displayName = 'NucleonInputNumber';

export default NucleonInputNumber;
