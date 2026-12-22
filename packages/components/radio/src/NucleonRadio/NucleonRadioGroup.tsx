import '@synerise/nucleon/Radio/styles';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  designCompatWarning,
  LegacyDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';

import { RadioButton } from '../components';
import LegacyRadioGroup from '../LegacyRadioGroup';
import type {
  RadioChangeEvent,
  RadioChangeEventTarget,
  RadioGroupProps,
  RadioOptionType,
  RadioValueType,
} from '../Radio.types';
import { RadioButtonSwitch } from '../RadioButtonSwitch';
import {
  RadioGroupContext,
  type RadioGroupContextValue,
} from '../RadioContext';
import NucleonRadio from './NucleonRadio';
import {
  hasButtonChild,
  hasOnlyButtonChildren,
  mapGroupLayout,
  toRadioKey,
} from './NucleonRadio.map';
import * as S from './NucleonRadio.styles';
import NucleonRadioButton from './NucleonRadioButton';
import NucleonRadioButtonGroup from './NucleonRadioButtonGroup';
import {
  NucleonRadioGroupContext,
  type NucleonRadioGroupContextValue,
  type SelectRadio,
} from './NucleonRadioContext';
import NucleonRadioToggle from './NucleonRadioToggle';

const OWNER = 'ds-radio';
const BUTTON_TYPES = [
  RadioButtonSwitch,
  NucleonRadioButton,
  NucleonRadioToggle,
  RadioButton,
];

const cx = (...classes: (string | false | undefined)[]): string =>
  classes.filter(Boolean).join(' ');

/** As on the legacy group: only data-* / aria-* / role reach the wrapper, not a form field bag. */
const passthroughAttributes = (
  props: Record<string, unknown>,
): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(props).filter(
      ([key]) =>
        key.startsWith('data-') || key.startsWith('aria-') || key === 'role',
    ),
  );

/** An explicit undefined would override what Base UI sets itself (its id, its handlers). */
const definedOnly = (props: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  );

const NucleonDefaultRadioGroup = ({
  value,
  defaultValue,
  onChange,
  options,
  optionType = 'default',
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
  ...rest
}: RadioGroupProps) => {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<
    RadioValueType | undefined
  >(defaultValue);
  const resolvedValue = isControlled ? value : internalValue;
  const layout = mapGroupLayout({ fullWidth, big });

  const notesKey = layout.notes.map((note) => note.prop).join('|');
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of noted props
  useEffect(() => {
    for (const note of layout.notes) {
      designCompatWarning(OWNER, note.prop, note.message);
    }
  }, [notesKey]);

  const handleChange = useCallback(
    (
      newValue: RadioValueType,
      nativeEvent: Event,
      target: RadioChangeEventTarget,
    ) => {
      const lastValue = resolvedValue;
      if (!isControlled) {
        setInternalValue(newValue);
      }
      if (newValue === lastValue) {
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
      optionType,
      buttonStyle,
      size,
    }),
    [
      resolvedValue,
      handleChange,
      disabled,
      name,
      optionType,
      buttonStyle,
      size,
    ],
  );

  // Each radio selects itself, so its own onChange still runs before the group's.
  const radios = useRef(new Map<string, SelectRadio>());
  const register = useCallback((key: string, select: SelectRadio) => {
    radios.current.set(key, select);
    return () => {
      if (radios.current.get(key) === select) {
        radios.current.delete(key);
      }
    };
  }, []);
  const nucleonContext = useMemo<NucleonRadioGroupContextValue>(
    () => ({ register }),
    [register],
  );

  const normalizedOptions: RadioOptionType[] | undefined = options?.map(
    (option) =>
      typeof option === 'object'
        ? option
        : { label: String(option), value: option },
  );

  return (
    <RadioGroupContext.Provider value={contextValue}>
      <NucleonRadioGroupContext.Provider value={nucleonContext}>
        <S.Group
          {...definedOnly({
            ...passthroughAttributes(rest),
            style,
            id,
            onFocus,
            onBlur,
            onMouseEnter,
            onMouseLeave,
            name,
          })}
          className={cx(
            'ant-radio-group',
            `ant-radio-group-${buttonStyle}`,
            'ds-radio-group',
            `ds-radio-group-${buttonStyle}`,
            className,
          )}
          isDisabled={disabled}
          value={resolvedValue === undefined ? null : toRadioKey(resolvedValue)}
          onValueChange={(next, details) =>
            radios.current.get(toRadioKey(next ?? undefined))?.(details.event)
          }
          $isRow={layout.isRow}
        >
          {normalizedOptions
            ? normalizedOptions.map((option) => (
                <NucleonRadio
                  key={String(option.value)}
                  value={option.value}
                  disabled={option.disabled}
                  label={option.label}
                />
              ))
            : children}
        </S.Group>
      </NucleonRadioGroupContext.Provider>
    </RadioGroupContext.Provider>
  );
};

/** Options as buttons, or children that are all `Radio.Button`s: a Nucleon toggle group. */
const isToggleGroup = ({ optionType, options, children }: RadioGroupProps) =>
  optionType === 'button'
    ? Boolean(options) || hasOnlyButtonChildren(children, BUTTON_TYPES)
    : !options && hasOnlyButtonChildren(children, BUTTON_TYPES);

const rendersButtons = ({ optionType, children }: RadioGroupProps) =>
  optionType === 'button' || hasButtonChild(children, BUTTON_TYPES);

/**
 * `Radio.Group` under `design="nucleon"`: Nucleon's RadioGroup around Choice rows, or a segment
 * ToggleGroup for a group of buttons. A group mixing buttons with other children stays legacy.
 */
export const NucleonRadioGroup = (props: RadioGroupProps) => {
  if (isToggleGroup(props)) {
    return <NucleonRadioButtonGroup {...props} />;
  }
  if (rendersButtons(props)) {
    return (
      <LegacyDesignScope>
        <LegacyRadioGroup {...props}>
          {withOuterDesign(props.children)}
        </LegacyRadioGroup>
      </LegacyDesignScope>
    );
  }
  return <NucleonDefaultRadioGroup {...props} />;
};

export default NucleonRadioGroup;
