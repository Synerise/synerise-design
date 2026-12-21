import '@synerise/nucleon/Checkbox/styles';
import '@synerise/nucleon/Choice/styles';

import React, {
  forwardRef,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  Checkbox,
  type CheckboxProps as NucleonCheckboxProps,
} from '@synerise/nucleon/Checkbox';
import { Choice } from '@synerise/nucleon/Choice';

import type {
  CheckboxBaseProps,
  CheckboxChangeEvent,
  CheckboxProps,
  CheckboxTristateProps,
  CheckboxValueType,
} from '../Checkbox.types';
import { CheckboxGroupContext } from '../CheckboxContext';
import { useTristateState } from '../components/useTristateState';
import { isTristateCheckbox } from '../utils';
import {
  controlClassName,
  definedProps,
  errorLine,
  isSoloCheckbox,
  rootClassName,
  toNucleonValue,
} from './NucleonCheckbox.map';
import * as S from './NucleonCheckbox.styles';

type CheckedChange = NonNullable<NucleonCheckboxProps['onCheckedChange']>;

/** A Nucleon checkbox in a Choice row, or bare inside a plain label when it has no words. */
export const NucleonCheckboxBase = forwardRef<
  HTMLLabelElement,
  CheckboxBaseProps
>(
  (
    {
      description,
      errorText,
      children,
      withoutPadding: _withoutPadding,
      hasError,
      checked,
      defaultChecked,
      indeterminate,
      disabled,
      onChange,
      tristate: _tristate,
      value,
      name,
      id,
      autoFocus,
      tabIndex,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const group = useContext(CheckboxGroupContext);
    const controlRef = useRef<HTMLElement>(null);
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(
      Boolean(defaultChecked),
    );

    const isChecked = group
      ? group.value.includes(value as CheckboxValueType)
      : isControlled
        ? Boolean(checked)
        : internalChecked;
    const isIndeterminate = Boolean(indeterminate);
    const isDisabled = Boolean(disabled ?? group?.disabled);
    const isInvalid = Boolean(hasError || errorText);
    const fieldName = name ?? group?.name;

    // Register with the group (in mount order) so its onChange keeps child order.
    // biome-ignore lint/correctness/useExhaustiveDependencies: as in the legacy checkbox
    useEffect(() => {
      if (!group || value === undefined) {
        return undefined;
      }
      group.registerValue(value);
      return () => group.unregisterValue(value);
    }, [value]);

    // React auto-focuses form elements only; the control is a span.
    // biome-ignore lint/correctness/useExhaustiveDependencies: on mount only, as autoFocus
    useEffect(() => {
      if (autoFocus) {
        controlRef.current?.focus();
      }
    }, []);

    const handleCheckedChange: CheckedChange = (nextChecked, details) => {
      if (isDisabled) {
        return;
      }
      if (!group && !isControlled) {
        setInternalChecked(nextChecked);
      }
      if (group && value !== undefined) {
        group.toggleOption(value);
      }
      const nativeEvent = details.event;
      const changeEvent: CheckboxChangeEvent = {
        // final-form's getValue reads `checked` only when the target's type is 'checkbox'.
        target: {
          type: 'checkbox',
          value,
          name: fieldName,
          checked: nextChecked,
        },
        stopPropagation: () => nativeEvent.stopPropagation(),
        preventDefault: () => nativeEvent.preventDefault(),
        nativeEvent,
      };
      onChange?.(changeEvent);
    };

    const control = (
      <Checkbox
        {...definedProps({ ...rest, tabIndex })}
        ref={controlRef}
        className={controlClassName({
          isChecked,
          isIndeterminate,
          isDisabled,
        })}
        isChecked={isChecked}
        isIndeterminate={isIndeterminate}
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        name={fieldName}
        value={toNucleonValue(value)}
        id={id}
        onCheckedChange={handleCheckedChange}
      />
    );
    const rootClass = rootClassName({ isDisabled, className });

    if (isSoloCheckbox({ children, description, errorText })) {
      return (
        <S.SoloRoot
          ref={ref}
          className={rootClass}
          style={style}
          $disabled={isDisabled}
        >
          {control}
        </S.SoloRoot>
      );
    }
    return (
      <Choice
        ref={ref}
        className={rootClass}
        style={style}
        label={children}
        description={description}
        error={errorLine(errorText)}
        isInvalid={isInvalid}
        isDisabled={isDisabled}
      >
        {control}
      </Choice>
    );
  },
);

NucleonCheckboxBase.displayName = 'NucleonCheckboxBase';

const NucleonCheckboxTristate = forwardRef<
  HTMLLabelElement,
  CheckboxTristateProps
>((props, ref) => {
  const {
    checked: _checked,
    defaultChecked: _defaultChecked,
    onChange: _onChange,
    tristate: _tristate,
    ...restProps
  } = props;
  const { checked, indeterminate, handleChange } = useTristateState(props);

  return (
    <NucleonCheckboxBase
      ref={ref}
      checked={checked}
      indeterminate={indeterminate}
      onChange={handleChange}
      {...restProps}
    />
  );
});

NucleonCheckboxTristate.displayName = 'NucleonCheckboxTristate';

/** The Nucleon adapter of `Checkbox`: the tristate cycle or the plain checkbox. */
const NucleonCheckbox = forwardRef<HTMLLabelElement, CheckboxProps>(
  (props, ref) =>
    isTristateCheckbox(props) ? (
      <NucleonCheckboxTristate {...props} ref={ref} />
    ) : (
      <NucleonCheckboxBase {...props} ref={ref} />
    ),
);

NucleonCheckbox.displayName = 'NucleonCheckbox';

export default NucleonCheckbox;
