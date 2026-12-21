import '@synerise/nucleon/Choice/styles';
import '@synerise/nucleon/Icon/styles';
import '@synerise/nucleon/Radio/styles';
import '@synerise/nucleon/Tooltip/styles';

import React, {
  type MouseEventHandler,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { designCompatWarning, tooltipTitle } from '@synerise/ds-core';
import { InfoFillM } from '@synerise/ds-icon';
import { Choice } from '@synerise/nucleon/Choice';
import { Icon } from '@synerise/nucleon/Icon';
import { Radio, RadioGroup } from '@synerise/nucleon/Radio';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@synerise/nucleon/Tooltip';

import type {
  RadioChangeEventTarget,
  RadioProps,
  RadioValueType,
} from '../Radio.types';
import { RadioGroupContext } from '../RadioContext';
import { toRadioKey } from './NucleonRadio.map';
import * as S from './NucleonRadio.styles';
import { NucleonRadioGroupContext } from './NucleonRadioContext';

const OWNER = 'ds-radio';

const cx = (...classes: (string | false | undefined)[]): string =>
  classes.filter(Boolean).join(' ');

/** The info glyph after the title; a span, since a button inside the row's <label> would take its clicks. */
const InfoTooltip = ({ title }: { title: ReactNode }) => (
  <Tooltip>
    <TooltipTrigger
      render={<S.InfoTrigger data-testid="label-tooltip-trigger" />}
    >
      <Icon glyph={InfoFillM} tone="muted" />
    </TooltipTrigger>
    <TooltipContent>{title}</TooltipContent>
  </Tooltip>
);

/** A DS radio as Nucleon's Choice row around a Nucleon Radio. */
export const NucleonRadio = ({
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
  ...rest
}: RadioProps) => {
  const group = useContext(RadioGroupContext);
  const nucleonGroup = useContext(NucleonRadioGroupContext);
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
  const radioName = name ?? group?.name;
  const key = toRadioKey(value);
  const radioRef = useRef<HTMLElement>(null);

  const tip = tooltipTitle({ title: tooltip, ...tooltipConfig });
  const droppedKey = tip.dropped.join('|');
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
  useEffect(() => {
    for (const prop of tip.dropped) {
      designCompatWarning(
        OWNER,
        `tooltipConfig.${prop}`,
        'The Nucleon tooltip shows the title only and places itself.',
      );
    }
  }, [droppedKey]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: autoFocus acts on mount only, as on an input
  useEffect(() => {
    if (autoFocus) {
      radioRef.current?.focus();
    }
  }, []);

  const select = (nativeEvent: Event): void => {
    if (isDisabled) {
      return;
    }
    if (!group && !isControlled) {
      setInternalChecked(true);
    }
    const target: RadioChangeEventTarget = {
      ...rest,
      value,
      checked: true,
      name: radioName,
      id,
      disabled: isDisabled,
      type: 'radio',
      autoFocus,
      tabIndex,
    };
    // The radio's own handler runs before the group's, so the group's write lands last.
    onChange?.({
      target,
      stopPropagation: () => nativeEvent.stopPropagation?.(),
      preventDefault: () => nativeEvent.preventDefault?.(),
      nativeEvent,
    });
    group?.onChange(value as RadioValueType, nativeEvent, target);
  };
  const selectRef = useRef(select);
  selectRef.current = select;

  useLayoutEffect(
    () =>
      nucleonGroup?.register(key, (nativeEvent) =>
        selectRef.current(nativeEvent),
      ),
    [nucleonGroup, key],
  );

  const { type: _inputType, ...radioAttributes } = rest as typeof rest & {
    type?: string;
  };
  // An explicit undefined would override Base UI's own id and roving tab stop.
  const ownAttributes = Object.fromEntries(
    Object.entries({ ...radioAttributes, id, tabIndex }).filter(
      ([, attribute]) => attribute !== undefined,
    ),
  );
  const circle = (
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
      <Radio
        {...ownAttributes}
        ref={radioRef}
        value={key}
        isDisabled={isDisabled}
        className="ant-radio-inner ds-radio-inner"
      />
    </S.RadioBox>
  );

  return (
    <Choice
      className={cx(
        'ds-radio-field',
        'ant-radio-wrapper',
        'ds-radio',
        isChecked && 'ant-radio-wrapper-checked',
        isChecked && 'ds-radio-checked',
        isDisabled && 'ant-radio-wrapper-disabled',
        isDisabled && 'ds-radio-disabled',
        className,
      )}
      style={style}
      onClick={onClick as MouseEventHandler<HTMLDivElement> | undefined}
      label={label || children}
      labelTrailing={tip.title ? <InfoTooltip title={tip.title} /> : undefined}
      description={description}
      isDisabled={isDisabled}
    >
      {nucleonGroup ? (
        circle
      ) : (
        // A Nucleon radio is only checkable inside a group: a stand-alone one gets a group of one.
        <RadioGroup
          render={<span />}
          value={isChecked ? key : null}
          onValueChange={(_next, details) => select(details.event)}
          name={radioName}
          isDisabled={isDisabled}
        >
          {circle}
        </RadioGroup>
      )}
    </Choice>
  );
};

export default NucleonRadio;
