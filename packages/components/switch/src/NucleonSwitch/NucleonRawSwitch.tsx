import '@synerise/nucleon/Spinner/styles';
import '@synerise/nucleon/Switch/styles';

import classNames from 'classnames';
import React, {
  forwardRef,
  type MouseEvent,
  type Ref,
  useRef,
  useState,
} from 'react';

import { Spinner } from '@synerise/nucleon/Spinner';
import { Switch, type SwitchProps } from '@synerise/nucleon/Switch';

import type { RawSwitchProps } from '../Switch.types';
import * as S from './NucleonSwitch.styles';

type ButtonClick = MouseEvent<HTMLButtonElement>;

/**
 * The Nucleon switch as a native `<button role="switch">`, with the legacy class hooks. The adapter
 * keeps the checked state (Base UI runs controlled) so the state classes stay right, and hands
 * `onChange` / `onClick` the button's click event, as the legacy toggle did.
 */
const NucleonRawSwitch = forwardRef<HTMLButtonElement, RawSwitchProps>(
  (
    {
      checked,
      defaultChecked,
      disabled,
      loading,
      size: _size,
      className,
      onChange,
      onClick,
      ...rest
    },
    ref,
  ) => {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = useState(
      Boolean(defaultChecked),
    );
    const isChecked = isControlled ? Boolean(checked) : internalChecked;
    const isDisabled = Boolean(disabled || loading);
    const lastClick = useRef<ButtonClick | null>(null);
    // A final-form `{...input}` spread may carry a `type`; the element stays a type="button".
    // `name` and `value` stay on the button, as before: given to Base UI they would name its
    // hidden checkbox, which then submits with a form.
    const {
      type: _type,
      name,
      value,
      ...buttonProps
    } = rest as typeof rest & {
      type?: unknown;
      value?: string | number | readonly string[];
    };
    // The handlers are typed for Base UI's default <span>; the element is a <button>.
    const switchProps = buttonProps as unknown as SwitchProps;

    const toggle = (
      <Switch
        {...switchProps}
        ref={ref as Ref<HTMLElement>}
        render={<S.NativeButton type="button" name={name} value={value} />}
        isNativeButton
        isChecked={isChecked}
        isDisabled={isDisabled}
        aria-busy={loading || undefined}
        className={classNames(
          'ant-switch ds-switch-toggle',
          {
            'ant-switch-checked ds-switch-checked': isChecked,
            'ant-switch-disabled ds-switch-disabled': isDisabled,
            'ant-switch-loading ds-switch-loading': loading,
          },
          className,
        )}
        onClick={(event) => {
          // Runs before Base UI's own click handler, which toggles through onCheckedChange.
          lastClick.current = event as unknown as ButtonClick;
        }}
        onCheckedChange={(next, details) => {
          const event =
            lastClick.current ?? (details.event as unknown as ButtonClick);
          lastClick.current = null;
          if (!isControlled) {
            setInternalChecked(next);
          }
          onClick?.(next, event);
          onChange?.(next, event);
        }}
      />
    );

    if (!loading) {
      return toggle;
    }
    // The switch carries aria-busy, so the spinner itself stays silent.
    return (
      <S.Busy className="ds-switch-busy">
        {toggle}
        <Spinner size="sm" aria-hidden="true" />
      </S.Busy>
    );
  },
);

NucleonRawSwitch.displayName = 'NucleonRawSwitch';

export default NucleonRawSwitch;
