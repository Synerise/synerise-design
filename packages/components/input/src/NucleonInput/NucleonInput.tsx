import '@synerise/nucleon/Field/styles';

import { useMergeRefs } from '@floating-ui/react';
import React, {
  type ChangeEvent,
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import FormField from '@synerise/ds-form-field';
import { generateUuid } from '@synerise/ds-utils';
import { Field, FieldAddon, FieldControl } from '@synerise/nucleon/Field';

import {
  SIZER_STYLE,
  useAutosizeWidth,
} from '../AutosizeInput/useAutosizeWidth';
import { useElementFocus } from '../hooks';
import * as Legacy from '../Input.styles';
import type { InputProps } from '../Input.types';
import { getCharCount } from '../utils';
import {
  classNames,
  definedProps,
  staticClasses,
  toAutoResizeBounds,
  toFieldSize,
} from './NucleonInput.map';
import * as S from './NucleonInput.styles';
import { ClearAddon, IconsAddon } from './NucleonInputAddons';
import { useNucleonCounter } from './useNucleonCounter';

const DEFAULT_EXTRA_WIDTH = 2;

export const ROOT_CLASS_NAME = classNames(
  'ds-input',
  staticClasses(Legacy.OuterWrapper),
);
const WRAPPER_CLASS_NAME = classNames(
  'ds-input-wrapper',
  staticClasses(Legacy.InputWrapper),
);
const CONTROL_CLASS_NAME = classNames(
  'ds-input-control',
  staticClasses(Legacy.NativeInput),
);

const warnSize = (size: InputProps['size']) => {
  if (size === 'large') {
    designCompatWarning(
      'ds-input',
      'size',
      'large has no Nucleon field size; it renders md (32 px)',
    );
  }
};

const hasText = (value: unknown) =>
  value !== undefined && value !== null && `${value}` !== '';

/**
 * Input under `design="nucleon"`: the ds-form-field frame around a Nucleon Field. The root div,
 * its margin and the legacy static classes stay, so refs, styled() overrides and selectors keep
 * landing; MAPPING in NucleonInput.map.ts lists where every prop goes.
 */
export const NucleonInput = forwardRef<HTMLDivElement, InputProps>(
  (
    {
      className,
      errorText,
      label,
      description,
      counterLimit,
      tooltip,
      tooltipConfig,
      icon1,
      icon1Tooltip,
      autoResize,
      icon2,
      icon2Tooltip,
      resetMargin,
      handleInputRef,
      prefixel,
      suffixel,
      error,
      expandable,
      expandableTooltip,
      renderCustomCounter,
      autoResizeProps,
      allowClear,
      size,
      innerPrefix,
      prefix: _prefix,
      suffix: _suffix,
      bordered: _bordered,
      onPressEnter,
      addonBefore,
      addonAfter,
      style,
      disabled,
      readOnly,
      ...inputProps
    },
    forwardedRef,
  ) => {
    warnSize(size);
    const id = useMemo(() => generateUuid(), []);
    const inputRef = useRef<HTMLInputElement>(null);
    const [expanded, setExpanded] = useState(false);
    const [overflown, setOverflown] = useState(false);
    const { value, placeholder, onChange, onKeyDown } = inputProps;
    const isInvalid = Boolean(errorText) || Boolean(error);
    const beforeAddon = prefixel ?? addonBefore;
    const afterAddon = suffixel ?? addonAfter;
    const handleIconsClick = useElementFocus(inputRef);

    useEffect(() => {
      handleInputRef?.(inputRef);
    }, [handleInputRef]);

    const measureOverflow = useCallback(() => {
      const input = inputRef.current;
      if (expandable && input) {
        setOverflown(input.scrollWidth > input.clientWidth);
      }
    }, [expandable]);

    // After every render: the text, the width and the expanded state all move the overflow.
    useLayoutEffect(() => {
      if (!autoResize) {
        measureOverflow();
      }
    });

    // With autoResize the box grows to its max width, then the text overflows the control.
    const handleAutosize = useCallback(() => {
      if (autoResize) {
        measureOverflow();
      }
    }, [autoResize, measureOverflow]);

    const { sizerRef, containerRef } = useAutosizeWidth<HTMLInputElement>({
      value:
        typeof value === 'string' || typeof value === 'number' ? value : '',
      placeholder,
      extraWidth: autoResizeProps?.extraWidth ?? DEFAULT_EXTRA_WIDTH,
      placeholderIsMinWidth: autoResizeProps?.placeholderIsMinWidth,
      inputRef,
      onAutosize: handleAutosize,
    });
    const mergedInputRef = useMergeRefs([inputRef, containerRef]);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (!autoResize) {
        measureOverflow();
      }
      if (counterLimit && event.currentTarget.value.length > counterLimit) {
        return;
      }
      onChange?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.key === 'Enter') {
        onPressEnter?.(event);
      }
    };

    const handleClear = () => {
      const input = inputRef.current;
      if (!input) {
        return;
      }
      // The native setter plus an input event, so a controlled onChange fires with a real event.
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      )?.set?.call(input, '');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
    };

    const handleExpand = (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      setExpanded(true);
    };

    const handleExpandedChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (counterLimit && event.currentTarget.value.length > counterLimit) {
        return;
      }
      onChange?.(event);
    };

    const handleExpandedBlur = (event: FocusEvent<HTMLInputElement>) => {
      setExpanded(false);
      const input = inputRef.current;
      if (input) {
        input.value = event.currentTarget.value;
        input.focus();
      }
    };

    const rightSide = useNucleonCounter({
      charCount: getCharCount(value, counterLimit),
      counterLimit,
      renderCustomCounter,
    });

    const fieldSize = toFieldSize(size);
    const showClear =
      Boolean(allowClear) && hasText(value) && !disabled && !readOnly;
    const isExpandable = Boolean(expandable) && overflown;
    const hasIcons = Boolean(icon1 || icon2 || isExpandable);

    return (
      <S.Root
        ref={forwardedRef}
        className={classNames(ROOT_CLASS_NAME, className)}
        $resetMargin={resetMargin}
      >
        <FormField
          label={label}
          rightSide={rightSide}
          id={id}
          tooltip={tooltip}
          tooltipConfig={tooltipConfig}
          description={description}
          errorText={errorText}
        >
          <S.BoxWrapper className={WRAPPER_CLASS_NAME}>
            <S.Box
              className="ds-input-field"
              size={fieldSize}
              isInvalid={isInvalid}
              isDisabled={Boolean(disabled)}
              isReadOnly={Boolean(readOnly)}
              style={style}
              $autoResize={toAutoResizeBounds(autoResize)}
            >
              {beforeAddon && (
                <FieldAddon side="leading" className="ds-input-prefix">
                  {beforeAddon}
                </FieldAddon>
              )}
              {innerPrefix && (
                <FieldAddon side="leading" className="ds-input-inner-prefix">
                  {innerPrefix}
                </FieldAddon>
              )}
              <FieldControl
                data-testid="input-autosize-input"
                autoComplete="off"
                {...definedProps(inputProps)}
                className={classNames(CONTROL_CLASS_NAME, isInvalid && 'error')}
                id={id}
                ref={mergedInputRef}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
              />
              {showClear && <ClearAddon onClear={handleClear} />}
              {hasIcons && (
                <IconsAddon
                  icon1={icon1}
                  icon1Tooltip={icon1Tooltip}
                  icon2={icon2}
                  icon2Tooltip={icon2Tooltip}
                  isExpandable={isExpandable}
                  expandableTooltip={expandableTooltip}
                  onExpand={handleExpand}
                  onClick={handleIconsClick}
                />
              )}
              {afterAddon && (
                <FieldAddon side="trailing" className="ds-input-suffix">
                  {afterAddon}
                </FieldAddon>
              )}
              {autoResize && (
                <span ref={sizerRef} style={SIZER_STYLE} aria-hidden />
              )}
            </S.Box>
            {expandable && expanded && (
              <S.ExpandOverlay className="ds-input-expanded">
                <Field size={fieldSize} isMultiline isInvalid={isInvalid}>
                  <FieldControl
                    data-testid="inputExpandTextarea"
                    autoFocus
                    {...(value === undefined
                      ? { defaultValue: inputRef.current?.value }
                      : { value })}
                    onChange={handleExpandedChange}
                    onBlur={handleExpandedBlur}
                  />
                </Field>
              </S.ExpandOverlay>
            )}
          </S.BoxWrapper>
        </FormField>
      </S.Root>
    );
  },
);

/** RawInput under `design="nucleon"`: a bare Field, no frame and no root. */
export const NucleonRawInput = ({
  error,
  size,
  className,
  style,
  disabled,
  readOnly,
  label: _label,
  description: _description,
  errorText: _errorText,
  tooltip: _tooltip,
  tooltipConfig: _tooltipConfig,
  counterLimit: _counterLimit,
  renderCustomCounter: _renderCustomCounter,
  icon1: _icon1,
  icon1Tooltip: _icon1Tooltip,
  icon2: _icon2,
  icon2Tooltip: _icon2Tooltip,
  resetMargin: _resetMargin,
  handleInputRef: _handleInputRef,
  prefixel: _prefixel,
  suffixel: _suffixel,
  autoResize: _autoResize,
  autoResizeProps: _autoResizeProps,
  expandable: _expandable,
  expandableTooltip: _expandableTooltip,
  allowClear: _allowClear,
  prefix: _prefix,
  suffix: _suffix,
  bordered: _bordered,
  onPressEnter: _onPressEnter,
  addonBefore: _addonBefore,
  addonAfter: _addonAfter,
  innerPrefix: _innerPrefix,
  ...rest
}: InputProps) => {
  warnSize(size);
  return (
    <Field
      className={className}
      style={style}
      size={toFieldSize(size)}
      isInvalid={Boolean(error)}
      isDisabled={Boolean(disabled)}
      isReadOnly={Boolean(readOnly)}
    >
      <FieldControl
        autoComplete="off"
        {...definedProps(rest)}
        className={classNames(CONTROL_CLASS_NAME, error && 'error')}
      />
    </Field>
  );
};
