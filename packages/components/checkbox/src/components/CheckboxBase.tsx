import React, {
  type ChangeEvent,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import * as S from '../Checkbox.styles';
import type {
  CheckboxBaseProps,
  CheckboxChangeEvent,
  CheckboxValueType,
} from '../Checkbox.types';
import { CheckboxGroupContext } from '../CheckboxContext';
import { cx } from '../utils';
import { CheckboxIndicator } from './CheckboxIndicator';

export const CheckboxBase = ({
  description,
  errorText,
  children,
  withoutPadding,
  hasError,
  checked,
  defaultChecked,
  indeterminate,
  disabled,
  onChange,
  // discriminant for the tristate union — consumed here so it never leaks onto the input via ...rest
  tristate,
  value,
  name,
  id,
  autoFocus,
  tabIndex,
  className,
  style,
  // forward data-*/aria-* (e.g. data-testid) to the input, as antd's rc-checkbox did
  ...rest
}: CheckboxBaseProps) => {
  const group = useContext(CheckboxGroupContext);
  const inputRef = useRef<HTMLInputElement>(null);
  const isControlled = checked !== undefined;
  const [internalChecked, setInternalChecked] = useState(
    Boolean(defaultChecked),
  );

  const isChecked = group
    ? group.value.includes(value as CheckboxValueType)
    : isControlled
      ? Boolean(checked)
      : internalChecked;
  const isDisabled = Boolean(disabled ?? group?.disabled);
  const hasErr = Boolean(hasError || errorText);
  const isSolo = !children && !errorText && !description;

  // Register with the group (in mount order) so its onChange keeps child order.
  // biome-ignore lint/correctness/useExhaustiveDependencies: dependencies intentionally omitted
  useEffect(() => {
    if (!group || value === undefined) {
      return undefined;
    }
    group.registerValue(value);
    return () => group.unregisterValue(value);
  }, [value]);

  // `indeterminate` is a DOM property, not an attribute.
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [indeterminate]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    if (isDisabled) {
      return;
    }
    const nextChecked = event.target.checked;
    if (!group && !isControlled) {
      setInternalChecked(nextChecked);
    }
    if (group && value !== undefined) {
      group.toggleOption(value);
    }
    const changeEvent: CheckboxChangeEvent = {
      // `type: 'checkbox'` mirrors antd/rc-checkbox's event target — consumers that read
      // `event.target.type` (e.g. react-final-form's getValue) need it to treat the value as a
      // boolean from `checked`; without it they fall back to `target.value` and the field never updates.
      target: {
        type: 'checkbox',
        value,
        name: name ?? group?.name,
        checked: nextChecked,
      },
      stopPropagation: () => event.stopPropagation(),
      preventDefault: () => event.preventDefault(),
      nativeEvent: event.nativeEvent,
    };
    onChange?.(changeEvent);
  };

  return (
    <S.CheckboxWrapper
      className={cx('ds-checkbox', className)}
      style={style}
      withoutPadding={Boolean(withoutPadding)}
    >
      <S.CheckboxLabel
        className={cx(
          'ant-checkbox-wrapper',
          'ds-checkbox-wrapper',
          hasErr && 'error',
          isDisabled && 'ant-checkbox-wrapper-disabled',
          isDisabled && 'ds-checkbox-disabled',
        )}
        $solo={isSolo}
        $checked={isChecked}
        $indeterminate={Boolean(indeterminate)}
        $disabled={isDisabled}
        $error={hasErr}
      >
        <S.CheckboxBox
          className={cx(
            'ant-checkbox',
            'ds-checkbox-box',
            isChecked && 'ant-checkbox-checked',
            isChecked && 'ds-checkbox-box-checked',
            indeterminate && 'ant-checkbox-indeterminate',
            indeterminate && 'ds-checkbox-box-indeterminate',
            isDisabled && 'ant-checkbox-disabled',
            isDisabled && 'ds-checkbox-box-disabled',
          )}
        >
          <S.CheckboxInput
            ref={inputRef}
            type="checkbox"
            className="ant-checkbox-input ds-checkbox-input"
            checked={isChecked}
            disabled={isDisabled}
            name={name ?? group?.name}
            id={id}
            autoFocus={autoFocus}
            tabIndex={tabIndex}
            onChange={handleChange}
            {...rest}
          />
          <CheckboxIndicator
            checked={isChecked}
            indeterminate={indeterminate}
            disabled={isDisabled}
            hasError={hasErr}
          />
        </S.CheckboxBox>
        {children !== undefined && children !== null && children !== false && (
          <S.CheckboxText $disabled={isDisabled}>{children}</S.CheckboxText>
        )}
      </S.CheckboxLabel>
      {(errorText || description) && (
        <S.AdditionalData>
          {errorText && <S.ErrorText>{errorText}</S.ErrorText>}
          {description && (
            <S.Description disabled={isDisabled}>{description}</S.Description>
          )}
        </S.AdditionalData>
      )}
    </S.CheckboxWrapper>
  );
};
