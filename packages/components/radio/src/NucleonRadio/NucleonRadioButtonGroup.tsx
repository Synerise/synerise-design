import '@synerise/nucleon/Toggle/styles';

import React, { useCallback, useEffect, useMemo, useState } from 'react';

import { designCompatWarning } from '@synerise/ds-core';

import type {
  RadioChangeEvent,
  RadioChangeEventTarget,
  RadioGroupProps,
  RadioOptionType,
  RadioValueType,
} from '../Radio.types';
import {
  RadioGroupContext,
  type RadioGroupContextValue,
} from '../RadioContext';
import { mapButtonGroupLook, toRadioKey } from './NucleonRadio.map';
import * as S from './NucleonRadio.styles';
import { NucleonRadioButtonGroupContext } from './NucleonRadioContext';
import NucleonRadioToggle from './NucleonRadioToggle';

const OWNER = 'ds-radio';

const cx = (...classes: (string | false | undefined)[]): string =>
  classes.filter(Boolean).join(' ');

const NOOP = () => {};

/**
 * A `Radio.Group` of segmented buttons under `design="nucleon"`: Nucleon's segment ToggleGroup,
 * single choice. Each `Radio.Button` inside renders a Toggle and selects itself through the group
 * context, as the legacy radios did, so `onChange` still gets the radio change event.
 */
export const NucleonRadioButtonGroup = ({
  value,
  defaultValue,
  onChange,
  options,
  buttonStyle = 'outline',
  size,
  disabled,
  name,
  fullWidth,
  big,
  children,
  className,
  style,
  id,
  onFocus,
  onBlur,
  onMouseEnter,
  onMouseLeave,
  optionType: _optionType,
  ...rest
}: RadioGroupProps) => {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<
    RadioValueType | undefined
  >(defaultValue);
  const resolvedValue = isControlled ? value : internalValue;
  const look = mapButtonGroupLook({ size, big, fullWidth, name });

  const notesKey = look.notes.map((note) => note.prop).join('|');
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of noted props
  useEffect(() => {
    for (const note of look.notes) {
      designCompatWarning(OWNER, note.prop, note.message);
    }
  }, [notesKey]);

  const handleChange = useCallback(
    (
      newValue: RadioValueType,
      nativeEvent: Event,
      target: RadioChangeEventTarget,
    ) => {
      if (!isControlled) {
        setInternalValue(newValue);
      }
      if (newValue === resolvedValue) {
        return;
      }
      const event: RadioChangeEvent = {
        target: { ...target, name: target.name ?? name },
        stopPropagation: () => nativeEvent.stopPropagation?.(),
        preventDefault: () => nativeEvent.preventDefault?.(),
        nativeEvent,
      };
      onChange?.(event);
    },
    [isControlled, name, onChange, resolvedValue],
  );

  const contextValue = useMemo<RadioGroupContextValue>(
    () => ({
      value: resolvedValue,
      onChange: handleChange,
      disabled,
      name,
      optionType: 'button',
      buttonStyle,
      size,
    }),
    [resolvedValue, handleChange, disabled, name, buttonStyle, size],
  );

  const normalizedOptions: RadioOptionType[] | undefined = options?.map(
    (option) =>
      typeof option === 'object'
        ? option
        : { label: String(option), value: option },
  );

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <NucleonRadioButtonGroupContext.Provider value>
        <S.ToggleGroup
          {...rest}
          id={id}
          style={style}
          onFocus={onFocus}
          onBlur={onBlur}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          className={cx(
            'ant-radio-group',
            `ant-radio-group-${buttonStyle}`,
            'ds-radio-group',
            `ds-radio-group-${buttonStyle}`,
            className,
          )}
          variant="segment"
          size={look.size}
          isDisabled={disabled}
          value={resolvedValue === undefined ? [] : [toRadioKey(resolvedValue)]}
          onValueChange={NOOP}
          $fullWidth={fullWidth}
        >
          {normalizedOptions
            ? normalizedOptions.map((option) => (
                <NucleonRadioToggle
                  key={String(option.value)}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </NucleonRadioToggle>
              ))
            : children}
        </S.ToggleGroup>
      </NucleonRadioButtonGroupContext.Provider>
    </RadioGroupContext.Provider>
  );
};

export default NucleonRadioButtonGroup;
