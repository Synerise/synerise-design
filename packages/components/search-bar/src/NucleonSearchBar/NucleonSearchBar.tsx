import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Field/styles';

import classnames from 'classnames';
import React, {
  forwardRef,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { designCompatWarning, toNucleonIcon } from '@synerise/ds-core';
import { CloseM } from '@synerise/ds-icon';
import Tooltip from '@synerise/ds-tooltip';
import Button from '@synerise/nucleon/Button';
import { Field, FieldAddon, FieldControl } from '@synerise/nucleon/Field';

import type { SearchBarProps } from '../SearchBar.types';
import { hasClearButton } from './NucleonSearchBar.map';
import {
  PLACEHOLDER_CLASS_NAME,
  Placeholder,
  ROOT_CLASS_NAME,
} from './NucleonSearchBar.styles';

const OWNER = 'ds-search-bar';
const CLEAR_MESSAGE = {
  id: 'DS.SEARCH-BAR.CLEAR-TOOLTIP',
  defaultMessage: 'Clear',
};

type TextBox = { left: number; width: number };

const sameBox = (a: TextBox | undefined, b: TextBox) =>
  a?.left === b.left && a?.width === b.width;

/** Where the input's text goes, inside the field: the place for a node placeholder. */
const useTextBox = (
  inputRef: RefObject<HTMLInputElement | null>,
  isActive: boolean,
) => {
  const [box, setBox] = useState<TextBox>();
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!isActive || !input) {
      return undefined;
    }
    const measure = () => {
      const style = getComputedStyle(input);
      const start = Number.parseFloat(style.paddingInlineStart) || 0;
      const end = Number.parseFloat(style.paddingInlineEnd) || 0;
      const next = {
        left: input.offsetLeft + start,
        width: Math.max(0, input.offsetWidth - start - end),
      };
      setBox((previous) => (sameBox(previous, next) ? previous : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(input);
    return () => observer.disconnect();
  }, [inputRef, isActive]);
  return box;
};

/** ds-search-bar on Nucleon's Field parts, the parts Nucleon's Search is made of. */
export const NucleonSearchBar = forwardRef<HTMLDivElement, SearchBarProps>(
  (
    {
      value,
      className,
      onSearchChange,
      onClearInput,
      placeholder,
      iconLeft,
      autofocus,
      clearTooltip,
      disabled,
      borderRadius,
      handleInputRef,
      autofocusDelay,
      clearTooltipProps,
      valuePrefix,
      ...htmlAttributes
    },
    forwardedRef,
  ) => {
    const intl = useIntl();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const placeholderId = useId();
    const clearNameId = useId();
    const [isFocused, setFocus] = useState(false);
    const isTextPlaceholder = typeof placeholder === 'string';
    const hasNodePlaceholder =
      !isTextPlaceholder &&
      placeholder !== null &&
      placeholder !== undefined &&
      placeholder !== false;
    const textBox = useTextBox(inputRef, hasNodePlaceholder);

    // Reported from an effect keyed on the callback, as the legacy Input did: callers hang side
    // effects off the report (a dropdown focuses its search field) and expect it once.
    useEffect(() => {
      handleInputRef?.(inputRef);
    }, [handleInputRef]);

    const hasBorderRadius = borderRadius !== undefined;
    useEffect(() => {
      if (hasBorderRadius) {
        designCompatWarning(
          OWNER,
          'borderRadius',
          'The Nucleon field is always rounded.',
        );
      }
    }, [hasBorderRadius]);

    useEffect(() => {
      const input = inputRef.current;
      if (!autofocus || !input) {
        return undefined;
      }
      if (!autofocusDelay) {
        input.focus({ preventScroll: true });
        return undefined;
      }
      const timeout = setTimeout(() => {
        input.focus({ preventScroll: true });
      }, autofocusDelay);
      return () => clearTimeout(timeout);
    }, [autofocus, autofocusDelay]);

    const clearTitle = clearTooltip ?? <FormattedMessage {...CLEAR_MESSAGE} />;
    const hasNodeClearTooltip =
      typeof clearTooltip !== 'string' && Boolean(clearTooltip);
    const clearName = hasNodeClearTooltip
      ? { 'aria-labelledby': clearNameId }
      : {
          'aria-label':
            (typeof clearTooltip === 'string' && clearTooltip) ||
            intl.formatMessage(CLEAR_MESSAGE),
        };

    const clear = () => {
      onClearInput?.();
      inputRef.current?.focus();
    };

    const inputName = (): {
      placeholder?: string;
      'aria-label'?: string;
      'aria-labelledby'?: string;
    } => {
      if (isTextPlaceholder) {
        return placeholder
          ? { placeholder, 'aria-label': placeholder }
          : { placeholder };
      }
      return hasNodePlaceholder ? { 'aria-labelledby': placeholderId } : {};
    };

    return (
      <Field
        data-testid="input-wrapper"
        {...htmlAttributes}
        ref={forwardedRef}
        className={classnames(ROOT_CLASS_NAME, className, {
          'is-focused': isFocused,
        })}
        isDisabled={Boolean(disabled)}
      >
        {(Boolean(iconLeft) || Boolean(valuePrefix)) && (
          <FieldAddon side="leading">
            {toNucleonIcon(iconLeft, OWNER)}
            {Boolean(valuePrefix) && <span>{valuePrefix}</span>}
          </FieldAddon>
        )}
        <FieldControl
          ref={inputRef}
          value={value}
          onChange={(event) => onSearchChange(event.currentTarget.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          autoComplete="off"
          {...inputName()}
        />
        {hasNodePlaceholder && (
          <Placeholder
            id={placeholderId}
            className={PLACEHOLDER_CLASS_NAME}
            aria-hidden
            hidden={Boolean(value)}
            style={textBox}
          >
            {placeholder}
          </Placeholder>
        )}
        {hasClearButton({ onClearInput, value, valuePrefix }) && (
          <FieldAddon side="trailing" data-testid="clear-btn" render={<div />}>
            {hasNodeClearTooltip && (
              <span id={clearNameId} hidden>
                {clearTooltip}
              </span>
            )}
            <Tooltip title={clearTitle} {...clearTooltipProps}>
              <Button
                variant="ghost"
                size="icon-sm"
                {...clearName}
                tooltip={false}
                onMouseDown={(event) => event.preventDefault()}
                onClick={clear}
              >
                {toNucleonIcon(<CloseM />, OWNER)}
              </Button>
            </Tooltip>
          </FieldAddon>
        )}
      </Field>
    );
  },
);
