import '@synerise/nucleon/Toggle/styles';

import React, { type MouseEvent, useContext } from 'react';

import type {
  RadioButtonProps,
  RadioChangeEvent,
  RadioChangeEventTarget,
  RadioValueType,
} from '../Radio.types';
import { RadioGroupContext } from '../RadioContext';
import { toRadioKey } from './NucleonRadio.map';
import * as S from './NucleonRadio.styles';

const cx = (...classes: (string | false | undefined)[]): string =>
  classes.filter(Boolean).join(' ');

/**
 * `Radio.Button` inside a Nucleon button group: a segment Toggle whose pressed state is the
 * group's value. A click selects it as the legacy radio's change did: its own onChange first, then
 * the group's.
 */
export const NucleonRadioToggle = ({
  value,
  disabled,
  children,
  className,
  checked: _checked,
  onChange,
  onClick,
  style,
  ...rest
}: RadioButtonProps) => {
  const group = useContext(RadioGroupContext);
  const isChecked = group?.value === value;
  const isDisabled = Boolean(disabled ?? group?.disabled);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (isDisabled || isChecked) {
      return;
    }
    const target: RadioChangeEventTarget = {
      ...rest,
      value,
      checked: true,
      name: group?.name,
      disabled: isDisabled,
      type: 'radio',
    };
    if (onChange) {
      const changeEvent: RadioChangeEvent = {
        target,
        stopPropagation: () => event.stopPropagation(),
        preventDefault: () => event.preventDefault(),
        nativeEvent: event.nativeEvent,
      };
      onChange(changeEvent);
    }
    group?.onChange(value as RadioValueType, event.nativeEvent, target);
  };

  return (
    <S.RadioToggle
      {...rest}
      value={toRadioKey(value)}
      isDisabled={isDisabled}
      className={cx(
        'ant-radio-button-wrapper',
        'ds-radio-button',
        isChecked && 'ant-radio-button-wrapper-checked',
        isChecked && 'ds-radio-button-checked',
        isDisabled && 'ant-radio-button-wrapper-disabled',
        isDisabled && 'ds-radio-button-disabled',
        className,
      )}
      style={style}
      onClick={handleClick}
    >
      {children}
    </S.RadioToggle>
  );
};

export default NucleonRadioToggle;
