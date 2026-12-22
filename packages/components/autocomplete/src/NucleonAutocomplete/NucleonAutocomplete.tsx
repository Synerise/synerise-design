import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Field/styles';
import '@synerise/nucleon/Icon/styles';

import React, {
  type ChangeEvent,
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type MutableRefObject,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  LegacyDesignScope,
  OuterDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';
import Dropdown from '@synerise/ds-dropdown';
import FormField from '@synerise/ds-form-field';
import { CloseS } from '@synerise/ds-icon';
import { SIZER_STYLE, useAutosizeWidth } from '@synerise/ds-input';
import Tooltip from '@synerise/ds-tooltip';
import { Button } from '@synerise/nucleon/Button';
import { FieldAddon, FieldControl } from '@synerise/nucleon/Field';
import { Icon } from '@synerise/nucleon/Icon';

import type {
  AutocompleteInputHandle,
  AutocompleteOption,
  AutocompleteProps,
} from '../Autocomplete.types';
import AutocompleteDropdown from '../AutocompleteDropdown/AutocompleteDropdown';
import { getOptionsFromChildren } from '../utils/getOptionsFromChildren';
import {
  dataAttributes,
  filterOptions,
  toAutoResizeBounds,
} from './NucleonAutocomplete.map';
import * as S from './NucleonAutocomplete.styles';

/** Room for the caret after the measured text. */
const AUTOSIZE_EXTRA_WIDTH = 2;

const withTooltip = (node: ReactNode, title: ReactNode) =>
  title ? <Tooltip title={title}>{node}</Tooltip> : node;

/**
 * Autocomplete under `design="nucleon"`: the ds-form-field frame around a Nucleon Field that holds
 * the typed text, over the legacy suggestion list (in `LegacyDesignScope`), since Nucleon has no
 * free-text combobox. The state and events follow LegacyAutocomplete one for one; MAPPING in
 * NucleonAutocomplete.map.ts lists where every prop goes.
 */
export const NucleonAutocomplete = forwardRef<
  HTMLDivElement,
  AutocompleteProps
>(
  (
    {
      className,
      style,
      label,
      description,
      errorText,
      disabled,
      error,
      handleInputRef,
      getPopupContainer,
      autoResize,
      readOnly,
      tooltip,
      tooltipConfig,
      icon1,
      icon1Tooltip,
      icon2,
      icon2Tooltip,
      options,
      children,
      value,
      defaultValue,
      placeholder,
      allowClear,
      autoFocus,
      maxLength,
      id,
      defaultActiveFirstOption = true,
      notFoundContent,
      placement = 'bottomLeft',
      open,
      defaultOpen,
      onDropdownVisibleChange,
      onChange,
      onSearch,
      filterOption,
      onSelect,
      onFocus,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const externalHandleRef = useRef<AutocompleteInputHandle | null>(null);
    // The refocus after a pick must not reopen the list.
    const skipOpenOnFocusRef = useRef(false);

    const isLocked = Boolean(readOnly || disabled);
    const isControlledOpen = open !== undefined;
    const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
    const isOpen = isControlledOpen ? Boolean(open) : internalOpen;

    const [internalValue, setInternalValue] = useState(
      typeof defaultValue === 'string' ? defaultValue : '',
    );
    const currentValue = value !== undefined ? value : internalValue;

    const displayedOptions = useMemo<AutocompleteOption[]>(() => {
      const resolved =
        options && options.length > 0
          ? options
          : getOptionsFromChildren(children);
      // An option's label is the caller's content: it keeps the outer design inside the scope.
      return filterOptions(resolved, currentValue, filterOption).map(
        (option) => ({ ...option, label: withOuterDesign(option.label) }),
      );
    }, [options, children, currentValue, filterOption]);

    const setOpen = useCallback(
      (nextOpen: boolean) => {
        if (isLocked) {
          return;
        }
        if (!isControlledOpen) {
          setInternalOpen(nextOpen);
        }
        onDropdownVisibleChange?.(nextOpen);
      },
      [isControlledOpen, isLocked, onDropdownVisibleChange],
    );

    const handleSelect = useCallback(
      (selectedValue: string) => {
        if (value === undefined) {
          setInternalValue(selectedValue);
        }
        onSelect?.(selectedValue);
        onChange?.(selectedValue);
        setOpen(false);
        skipOpenOnFocusRef.current = true;
        inputRef.current?.focus();
      },
      [onChange, onSelect, setOpen, value],
    );

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.currentTarget.value;
      if (value === undefined) {
        setInternalValue(nextValue);
      }
      onSearch?.(nextValue);
      onChange?.(nextValue);
      if (!isOpen) {
        setOpen(true);
      }
    };

    const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
      onFocus?.(event);
      if (skipOpenOnFocusRef.current) {
        skipOpenOnFocusRef.current = false;
        return;
      }
      setOpen(true);
    };

    const handleClick = () => {
      if (!isOpen) {
        setOpen(true);
      }
    };

    const handleClear = () => {
      if (value === undefined) {
        setInternalValue('');
      }
      onSearch?.('');
      onChange?.('');
      inputRef.current?.focus();
    };

    // Enter before arrowing into the list picks the first enabled option (defaultActiveFirstOption).
    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Enter' || !isOpen || !defaultActiveFirstOption) {
        return;
      }
      const firstEnabled = displayedOptions.find((option) => !option.disabled);
      if (firstEnabled) {
        event.preventDefault();
        handleSelect(firstEnabled.value);
      }
    };

    useEffect(() => {
      externalHandleRef.current = {
        focus: () => inputRef.current?.focus(),
        blur: () => inputRef.current?.blur(),
        input: inputRef.current,
      };
      handleInputRef?.(
        externalHandleRef as MutableRefObject<AutocompleteInputHandle | null>,
      );
    }, [handleInputRef]);

    const placeholderText =
      typeof placeholder === 'string' ? placeholder : undefined;
    const { sizerRef, containerRef } = useAutosizeWidth<HTMLInputElement>({
      value: currentValue,
      placeholder: placeholderText,
      extraWidth: AUTOSIZE_EXTRA_WIDTH,
      inputRef,
    });
    const controlRef = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (autoResize) {
          (containerRef as MutableRefObject<HTMLInputElement | null>).current =
            node;
        }
      },
      [autoResize, containerRef],
    );

    const getParentNode = useCallback(
      (triggerNode: HTMLElement) => triggerNode.parentNode as HTMLElement,
      [],
    );

    const hasDropdownContent =
      displayedOptions.length > 0 ||
      (notFoundContent !== undefined && notFoundContent !== null);
    const dropdownOpen = isOpen && hasDropdownContent;

    // The legacy dropdown echoes a controlled `open` back; only a real dismissal gets through.
    const handleDropdownOpenChange = useCallback(
      (nextOpen: boolean) => {
        if (nextOpen !== dropdownOpen) {
          setOpen(nextOpen);
        }
      },
      [dropdownOpen, setOpen],
    );

    const showClear = Boolean(allowClear) && !isLocked && currentValue !== '';
    const hasIcons = Boolean(icon1 || icon2);

    return (
      <S.Root
        ref={ref}
        style={style}
        className={
          className ? `ds-autocomplete ${className}` : 'ds-autocomplete'
        }
        $autoResize={Boolean(autoResize)}
        {...dataAttributes(rest)}
      >
        <FormField
          label={label}
          tooltip={tooltip}
          tooltipConfig={tooltipConfig}
          description={description}
          errorText={errorText}
          id={id}
        >
          <LegacyDesignScope>
            <Dropdown
              open={dropdownOpen}
              onOpenChange={handleDropdownOpenChange}
              disabled={isLocked}
              placement={placement}
              size="match-trigger"
              // The input's focus, click and change handlers own the open state.
              trigger={[]}
              getPopupContainer={getPopupContainer || getParentNode}
              overlayClassName="ds-autocomplete-dropdown ps__child--consume"
              asChild
              overlay={
                <AutocompleteDropdown
                  options={displayedOptions}
                  notFoundContent={withOuterDesign(notFoundContent)}
                  onSelect={handleSelect}
                />
              }
            >
              <S.Box
                className="ds-autocomplete-field"
                isInvalid={Boolean(errorText) || Boolean(error)}
                isDisabled={Boolean(disabled)}
                isReadOnly={Boolean(readOnly) && !disabled}
                $autoResize={Boolean(autoResize)}
                $bounds={toAutoResizeBounds(autoResize)}
              >
                <FieldControl
                  ref={controlRef}
                  role="combobox"
                  aria-expanded={isOpen}
                  aria-autocomplete="list"
                  autoComplete="off"
                  data-testid="autocomplete-autosize-input"
                  {...(id !== undefined && { id })}
                  // Always controlled, so a value set after mount does not switch the input's mode.
                  value={currentValue}
                  {...(placeholderText !== undefined && {
                    placeholder: placeholderText,
                  })}
                  {...(autoFocus && { autoFocus })}
                  {...(maxLength !== undefined && { maxLength })}
                  onChange={handleChange}
                  onClick={handleClick}
                  onKeyDown={handleKeyDown}
                  onFocus={handleFocus}
                  {...(onBlur && { onBlur })}
                />
                {showClear && (
                  <FieldAddon side="trailing" className="ds-autocomplete-clear">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="clear"
                      data-testid="autocomplete-clear"
                      onClick={handleClear}
                    >
                      <Icon glyph={CloseS} />
                    </Button>
                  </FieldAddon>
                )}
                {hasIcons && (
                  <FieldAddon
                    side="trailing"
                    className="ds-autocomplete-icons"
                    onClick={() => inputRef.current?.focus()}
                  >
                    <OuterDesignScope>
                      {icon1 && withTooltip(icon1, icon1Tooltip)}
                      {icon2 && withTooltip(icon2, icon2Tooltip)}
                    </OuterDesignScope>
                  </FieldAddon>
                )}
                {autoResize && (
                  <span ref={sizerRef} style={SIZER_STYLE} aria-hidden />
                )}
              </S.Box>
            </Dropdown>
          </LegacyDesignScope>
        </FormField>
      </S.Root>
    );
  },
);
NucleonAutocomplete.displayName = 'NucleonAutocomplete';
