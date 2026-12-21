import React, { type ChangeEvent, useContext, useState } from 'react';

import * as S from '../Radio.styles';
import type {
  RadioChangeEvent,
  RadioChangeEventTarget,
  RadioProps,
  RadioValueType,
} from '../Radio.types';
import { RadioGroupContext } from '../RadioContext';

const cx = (...classes: (string | false | undefined)[]): string =>
  classes.filter(Boolean).join(' ');

export const RadioBase = ({
  value,
  checked,
  defaultChecked,
  disabled,
  name,
  id,
  autoFocus,
  tabIndex,
  onChange,
  onClick,
  label,
  tooltip,
  tooltipConfig,
  description,
  children,
  className,
  style,
  // forward data-*/aria-* (e.g. data-testid) to the input, as antd's rc-checkbox did
  ...rest
}: RadioProps) => {
  const group = useContext(RadioGroupContext);
  const isControlled = checked !== undefined;
  const [internalChecked, setInternalChecked] = useState(
    Boolean(defaultChecked),
  );

  const isChecked = group
    ? group.value === value
    : isControlled
      ? Boolean(checked)
      : internalChecked;
  const isDisabled = Boolean(disabled ?? group?.disabled);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    if (isDisabled) {
      return;
    }
    // Inside a group the group's value drives `checked`, so there is no internal state to advance.
    if (!group && !isControlled) {
      setInternalChecked(true);
    }
    // antd's rc-checkbox exposed the radio's own props on `target`, so consumers can read more than
    // the value — `...rest` carries the data-*/aria-* it was given.
    const target: RadioChangeEventTarget = {
      ...rest,
      value,
      checked: event.target.checked,
      name: name ?? group?.name,
      id,
      disabled: isDisabled,
      type: 'radio',
      autoFocus,
      tabIndex,
    };
    const changeEvent: RadioChangeEvent = {
      target,
      stopPropagation: () => event.stopPropagation(),
      preventDefault: () => event.preventDefault(),
      nativeEvent: event.nativeEvent,
    };
    // antd order: the consumer's own handler runs before the group's, so when both write the same
    // state the group wins. Reversing it silently flips last-writer-wins for such consumers.
    onChange?.(changeEvent);
    group?.onChange(value as RadioValueType, event.nativeEvent, target);
  };

  return (
    <S.RadioWrapper className={cx('ds-radio-field', className)} style={style}>
      <S.RadioLabel
        className={cx(
          'ant-radio-wrapper',
          'ds-radio',
          isChecked && 'ant-radio-wrapper-checked',
          isChecked && 'ds-radio-checked',
          isDisabled && 'ant-radio-wrapper-disabled',
          isDisabled && 'ds-radio-disabled',
        )}
        $checked={isChecked}
        $disabled={isDisabled}
        onClick={onClick}
      >
        <S.RadioBox
          className={cx(
            'ant-radio',
            'ds-radio-box',
            isChecked && 'ant-radio-checked',
            isChecked && 'ds-radio-box-checked',
            isDisabled && 'ant-radio-disabled',
            isDisabled && 'ds-radio-box-disabled',
          )}
        >
          <S.RadioInput
            type="radio"
            className="ant-radio-input ds-radio-input"
            checked={isChecked}
            disabled={isDisabled}
            name={name ?? group?.name}
            id={id}
            autoFocus={autoFocus}
            tabIndex={tabIndex}
            value={value === undefined ? undefined : String(value)}
            onChange={handleChange}
            {...rest}
          />
          <S.RadioInner
            className="ant-radio-inner ds-radio-inner"
            $checked={isChecked}
            $disabled={isDisabled}
          />
        </S.RadioBox>
        <S.RadioText $disabled={isDisabled}>
          {label ? (
            <S.Label
              forwardedAs="span"
              tooltip={tooltip}
              tooltipConfig={tooltipConfig}
            >
              {label}
            </S.Label>
          ) : (
            children
          )}
        </S.RadioText>
      </S.RadioLabel>
      {description && (
        <S.AdditionalData>
          <S.Description disabled={isDisabled}>{description}</S.Description>
        </S.AdditionalData>
      )}
    </S.RadioWrapper>
  );
};
