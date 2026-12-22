import '@synerise/nucleon/Select/styles';
import '@synerise/nucleon/Combobox/styles';
import '@synerise/nucleon/Spinner/styles';
import '@synerise/nucleon/Tag/styles';

import React, {
  type CSSProperties,
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  designCompatWarning,
  toNucleonPosition,
  useLayerContainer,
} from '@synerise/ds-core';
import FormField from '@synerise/ds-form-field';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxStatus,
  ComboboxTrigger,
} from '@synerise/nucleon/Combobox';
import {
  Select as NucleonSelectRoot,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@synerise/nucleon/Select';
import { Spinner } from '@synerise/nucleon/Spinner';

import { useSelectOptions } from '../hooks/useSelectOptions';
import * as Legacy from '../Select.styles';
import type {
  RawValueType,
  SelectOption,
  SelectProps,
  SelectValue,
} from '../Select.types';
import { findOption } from '../utils/getOptionsFromChildren';
import { cx, toArray } from '../utils/helpers';
import {
  compatNotes,
  contentStyle,
  definedProps,
  dropdownZIndex,
  labelText,
  optionPassthrough,
  rowContent,
  staticClasses,
  usesCombobox,
} from './NucleonSelect.map';
import * as S from './NucleonSelect.styles';
import { NucleonSelectTags } from './NucleonSelectTags';

const OWNER = 'Select';
const CLEAR_PRESS = 'clear-press';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Nucleon renders its clear button itself, and Base UI mounts it after the value changes, so the
 * legacy hooks on it are set whenever the trigger's subtree changes.
 */
const useTriggerHooks = (triggerRef: RefObject<HTMLElement | null>) => {
  useIsomorphicLayoutEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) {
      return undefined;
    }
    const apply = () => {
      for (const clear of trigger.querySelectorAll(
        "[data-slot='combobox-clear']",
      )) {
        clear.classList.add('ds-select-clear');
        clear.setAttribute('data-testid', 'select-clear');
      }
      for (const remove of trigger.querySelectorAll(
        "[data-slot='tag-remove']",
      )) {
        remove.classList.add('ds-select-selection-item-remove');
      }
    };
    apply();
    if (typeof MutationObserver === 'undefined') {
      return undefined;
    }
    const observer = new MutationObserver(apply);
    observer.observe(trigger, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
};

/**
 * Select under `design="nucleon"`: a plain list is Nucleon's Select; search, multiple values,
 * tags, clearing, loading and popup scrolling make it Nucleon's Combobox. The legacy shell (the
 * container with the ref, the form-field frame, the wrapper row) and its class hooks stay.
 */
export const NucleonSelect = forwardRef<HTMLDivElement, SelectProps>(
  (props, ref) => {
    const {
      value,
      defaultValue,
      onChange,
      onSelect,
      onDeselect,
      onBlur,
      onFocus,
      onDropdownVisibleChange,
      onSearch,
      onPopupScroll,
      onClear,
      onClick,
      onInputKeyDown,
      onKeyDown,
      mode,
      options,
      children,
      placeholder,
      disabled,
      readOnly,
      loading,
      allowClear,
      showSearch,
      searchValue,
      filterOption,
      optionFilterProp,
      optionLabelProp,
      tokenSeparators,
      maxTagCount,
      maxTagTextLength,
      maxTagPlaceholder,
      suffixIcon,
      tabIndex,
      autoFocus,
      open: openProp,
      defaultOpen,
      getPopupContainer,
      placement,
      dropdownClassName,
      popupClassName,
      dropdownStyle,
      dropdownMatchSelectWidth,
      listHeight,
      notFoundContent = 'No data',
      clearTooltip,
      prefixel,
      suffixel,
      raw,
      asFormElement,
      selectorStyle,
      error,
      label,
      description,
      errorText,
      tooltip,
      tooltipConfig,
      className,
      style,
      id,
      rowKey,
    } = props;

    const isTags = mode === 'tags';
    const isMultiple = mode === 'multiple' || isTags;
    const [isCombobox] = useState(() => usesCombobox(props));
    const hasSearch = Boolean(showSearch || isMultiple);
    const isInvalid = Boolean(error || errorText);

    const { position, dropped } = toNucleonPosition({ placement });
    useEffect(() => {
      for (const note of compatNotes(props)) {
        designCompatWarning(OWNER, note.prop, note.message);
      }
      if (dropped.includes('placement')) {
        designCompatWarning(
          OWNER,
          'placement',
          `"${placement}" has no Nucleon side; the list opens below.`,
        );
      }
    });

    const passthroughAttrs = Object.fromEntries(
      Object.entries(props as Record<string, unknown>).filter(
        ([key]) => key.startsWith('data-') || key.startsWith('aria-'),
      ),
    );

    const [internalValue, setInternalValue] =
      useState<SelectValue>(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;
    const selectedValues = useMemo(() => toArray(currentValue), [currentValue]);

    const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
    const isOpen = openProp !== undefined ? openProp : internalOpen;

    const [internalQuery, setInternalQuery] = useState('');
    const query = searchValue !== undefined ? searchValue : internalQuery;

    const { resolvedOptions, displayedOptions } = useSelectOptions({
      options,
      children,
      filterOption,
      optionFilterProp,
      effectiveQuery: hasSearch ? query : '',
      isTags,
      selectedValues,
    });

    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);
    const rowRef = (node: HTMLDivElement | null) => {
      wrapperRef.current = node;
      if (!raw) {
        return;
      }
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    };
    useTriggerHooks(triggerRef);

    const container = useLayerContainer({
      layer: isCombobox ? 'combobox' : 'select',
      zIndex: dropdownZIndex(dropdownStyle),
      getPopupContainer: getPopupContainer as
        | ((anchor: HTMLElement) => HTMLElement)
        | undefined,
      anchorRef: triggerRef,
    });

    // biome-ignore lint/correctness/useExhaustiveDependencies: legacy focused only on mount
    useEffect(() => {
      if (autoFocus) {
        triggerRef.current?.focus();
      }
    }, []);

    const labelFor = (chosen: RawValueType): ReactNode => {
      const option = findOption(resolvedOptions, chosen);
      if (!option) {
        return chosen;
      }
      if (optionLabelProp) {
        const custom = (option as Record<string, unknown>)[optionLabelProp];
        if (custom !== undefined) {
          return custom as ReactNode;
        }
      }
      return option.label ?? chosen;
    };
    const optionOf = (chosen: RawValueType): SelectOption =>
      findOption(resolvedOptions, chosen) ?? { value: chosen, key: chosen };
    const shownOptionOf = (chosen: RawValueType): SelectOption | undefined =>
      findOption(displayedOptions, chosen) ??
      findOption(resolvedOptions, chosen);

    const commit = (next: SelectValue) => {
      if (value === undefined) {
        setInternalValue(next);
      }
    };

    const changeQuery = (next: string) => {
      if (searchValue === undefined) {
        setInternalQuery(next);
      }
      onSearch?.(next);
    };
    const clearQuery = () => {
      if (query) {
        changeQuery('');
      }
    };

    const clearValue = () => {
      const cleared: SelectValue = isMultiple ? [] : undefined;
      commit(cleared);
      onChange?.(cleared, isMultiple ? [] : undefined);
      clearQuery();
      onClear?.();
    };

    const changeSingle = (next: RawValueType | null, reason?: string) => {
      if (next === null) {
        if (reason === CLEAR_PRESS || selectedValues.length > 0) {
          clearValue();
        }
        return;
      }
      const option = shownOptionOf(next);
      commit(next);
      onChange?.(next, option);
      onSelect?.(next, option);
      clearQuery();
    };

    const changeMultiple = (next: RawValueType[], reason?: string) => {
      if (reason === CLEAR_PRESS) {
        clearValue();
        return;
      }
      const added = next.filter((chosen) => !selectedValues.includes(chosen));
      const removed = selectedValues.filter((chosen) => !next.includes(chosen));
      commit(next);
      onChange?.(next, next.map(optionOf));
      for (const chosen of added) {
        onSelect?.(chosen, shownOptionOf(chosen));
      }
      for (const chosen of removed) {
        onDeselect?.(chosen, findOption(resolvedOptions, chosen));
      }
      if (added.length > 0) {
        clearQuery();
      }
    };

    // tags: a separator in the query (typed or pasted) adds what stands around it.
    const handleQueryChange = (next: string) => {
      const separators = isTags ? (tokenSeparators ?? []) : [];
      if (!separators.some((separator) => next.includes(separator))) {
        changeQuery(next);
        return;
      }
      const parts = separators
        .reduce<string[]>(
          (pieces, separator) =>
            pieces.flatMap((piece) => piece.split(separator)),
          [next],
        )
        .map((part) => part.trim())
        .filter(
          (part, index, all) =>
            part !== '' &&
            all.indexOf(part) === index &&
            !selectedValues.some((chosen) => String(chosen) === part),
        );
      changeQuery('');
      if (parts.length > 0) {
        changeMultiple([...selectedValues, ...parts]);
      }
    };

    const handleOpenChange = (open: boolean) => {
      if (openProp === undefined) {
        setInternalOpen(open);
      }
      onDropdownVisibleChange?.(open);
    };

    // The popup is portalled: its focus and key events still bubble here through React.
    const isInside = (node: EventTarget | null) =>
      node instanceof Node &&
      Boolean(
        wrapperRef.current?.contains(node) ||
          contentRef.current?.contains(node),
      );
    const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
      if (!isInside(event.relatedTarget)) {
        onFocus?.(event);
      }
    };
    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (!isInside(event.relatedTarget)) {
        onBlur?.(event);
      }
    };
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const target = event.target as Element;
      if (onInputKeyDown && target.matches?.("[data-slot='combobox-input']")) {
        onInputKeyDown(event as unknown as KeyboardEvent<HTMLInputElement>);
      }
      onKeyDown?.(event);
    };

    const setContentRef = (node: HTMLDivElement | null) => {
      contentRef.current = node;
      node
        ?.querySelector("[data-slot='combobox-input']")
        ?.classList.add('ds-select-search');
    };

    const placeholderNode = (
      <span className="ds-select-selection-placeholder">{placeholder}</span>
    );
    const renderValue = (chosen: unknown): ReactNode => {
      if (isMultiple) {
        const values = Array.isArray(chosen) ? (chosen as RawValueType[]) : [];
        return values.length > 0 ? (
          <NucleonSelectTags
            values={values}
            labelFor={labelFor}
            maxTagCount={maxTagCount}
            maxTagTextLength={maxTagTextLength}
            maxTagPlaceholder={maxTagPlaceholder}
            isDisabled={Boolean(disabled)}
            isReadOnly={Boolean(readOnly)}
            onRemove={(removed) => {
              changeMultiple(selectedValues.filter((kept) => kept !== removed));
              triggerRef.current?.focus();
            }}
          />
        ) : (
          placeholderNode
        );
      }
      return chosen === null || chosen === undefined ? (
        placeholderNode
      ) : (
        <span className="ds-select-selection-item">
          {labelFor(chosen as RawValueType)}
        </span>
      );
    };

    const triggerProps = {
      ref: triggerRef,
      className: cx(
        'ds-select',
        staticClasses(Legacy.Selector),
        isMultiple && 'ds-select-multiple',
        isOpen && 'ds-select-open',
        disabled && 'ds-select-disabled',
        isInvalid && 'error',
      ),
      size: 'md' as const,
      isInvalid,
      isDisabled: Boolean(disabled),
      leading: prefixel || undefined,
      ...definedProps({
        id,
        tabIndex,
        style: selectorStyle as CSSProperties | undefined,
      }),
    };

    const contentProps = {
      ref: setContentRef,
      className: cx('ds-select-dropdown', dropdownClassName, popupClassName),
      container,
      ...position,
      ...definedProps({
        style: contentStyle({ dropdownStyle, dropdownMatchSelectWidth }),
      }),
    };

    const rows = displayedOptions.map((option) => {
      const Item = isCombobox ? ComboboxItem : SelectItem;
      return (
        <Item
          key={rowKey ? rowKey(option) : String(option.value)}
          value={option.value}
          isDisabled={Boolean(option.disabled)}
          className={cx(
            'ds-select-item-option',
            selectedValues.includes(option.value) &&
              'ds-select-item-option-selected',
          )}
          data-testid="select-option"
          {...definedProps({
            title: typeof option.title === 'string' ? option.title : undefined,
            style: option.style,
          })}
          {...optionPassthrough(option)}
        >
          {rowContent(option)}
        </Item>
      );
    });

    const listHeightStyle =
      listHeight !== undefined ? { maxHeight: listHeight } : undefined;

    const control = isCombobox ? (
      <Combobox<RawValueType, boolean>
        isMultiple={isMultiple}
        value={isMultiple ? selectedValues : (selectedValues[0] ?? null)}
        onValueChange={(next, details) =>
          isMultiple
            ? changeMultiple((next ?? []) as RawValueType[], details.reason)
            : changeSingle(next as RawValueType | null, details.reason)
        }
        items={displayedOptions.map((option) => option.value)}
        filter={null}
        itemToStringLabel={(chosen) => labelText(labelFor(chosen), chosen)}
        query={query}
        onQueryChange={handleQueryChange}
        isOpen={openProp}
        isDefaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        isDisabled={Boolean(disabled)}
        isReadOnly={Boolean(readOnly)}
        {...definedProps({ autoHighlight: isTags || undefined })}
      >
        <ComboboxTrigger
          {...triggerProps}
          hasClearButton={Boolean(allowClear) && !disabled && !readOnly}
          {...definedProps({ clearLabel: clearTooltip })}
        >
          {renderValue}
        </ComboboxTrigger>
        <ComboboxContent {...contentProps} hasSearch={hasSearch}>
          {loading && (
            <ComboboxStatus className="ds-select-loading">
              <Spinner size="md" />
            </ComboboxStatus>
          )}
          <ComboboxList
            className="ds-select-option-list"
            {...definedProps({
              onScroll: onPopupScroll,
              style: listHeightStyle,
            })}
          >
            {loading ? null : rows}
          </ComboboxList>
          {!loading && (
            <ComboboxEmpty className="ds-select-empty">
              {notFoundContent}
            </ComboboxEmpty>
          )}
        </ComboboxContent>
      </Combobox>
    ) : (
      <NucleonSelectRoot<RawValueType | null>
        value={selectedValues[0] ?? null}
        onValueChange={(next, details) => changeSingle(next, details.reason)}
        isOpen={openProp}
        isDefaultOpen={defaultOpen}
        onOpenChange={handleOpenChange}
        isDisabled={Boolean(disabled)}
        isReadOnly={Boolean(readOnly)}
      >
        <SelectTrigger {...triggerProps}>{renderValue}</SelectTrigger>
        <SelectContent
          {...contentProps}
          {...definedProps({
            style:
              contentProps.style || listHeightStyle
                ? { ...contentProps.style, ...listHeightStyle }
                : undefined,
          })}
        >
          {rows}
          {rows.length === 0 && (
            <S.Empty className="ds-select-empty">{notFoundContent}</S.Empty>
          )}
        </SelectContent>
      </NucleonSelectRoot>
    );

    const row = (
      <S.Row
        ref={rowRef}
        className="ds-select-wrapper"
        style={style}
        onClick={onClick}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        {...passthroughAttrs}
      >
        {control}
        {suffixIcon && (
          <S.Suffix className="ds-select-arrow">{suffixIcon}</S.Suffix>
        )}
        {suffixel && (
          <S.Suffix className="ds-select-suffixel">{suffixel}</S.Suffix>
        )}
      </S.Row>
    );

    if (raw) {
      return row;
    }

    return (
      <Legacy.SelectContainer
        className={cx('ds-select-container', className)}
        hasBottomMargin={Boolean(asFormElement || errorText || description)}
        ref={ref}
      >
        <FormField
          errorText={errorText}
          description={description}
          label={label}
          tooltip={tooltip}
          tooltipConfig={tooltipConfig}
        >
          {row}
        </FormField>
      </Legacy.SelectContainer>
    );
  },
);

NucleonSelect.displayName = 'Select';
