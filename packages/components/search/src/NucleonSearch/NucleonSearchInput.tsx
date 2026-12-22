import '@synerise/nucleon/Search/styles';

import React, {
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import Tooltip from '@synerise/ds-tooltip';
import { usePrevious } from '@synerise/ds-utils';
import { Search as SearchPrimitive } from '@synerise/nucleon/Search';

import type { SearchInputProps } from '../Elements/SearchInput/SearchInput.types';
import NucleonLegacySearchInput from './NucleonLegacySearchInput';
import { rootStyle, splitInputProps, toClearName } from './NucleonSearch.map';
import * as S from './NucleonSearch.styles';

const OWNER = 'SearchInput';
const CLEAR_TEST_ID = 'clear';
const POINTER_END_EVENTS = ['mouseup', 'touchend'] as const;

const inputIn = (root: HTMLElement | null) =>
  root?.querySelector('input') ?? null;

const clearButtonOf = (target: EventTarget | null) =>
  target instanceof Element
    ? target.closest<HTMLElement>(`[data-testid="${CLEAR_TEST_ID}"]`)
    : null;

const isInClearButton = (target: EventTarget | null) =>
  clearButtonOf(target) !== null;

type Box = { top: number; left: number; width: number; height: number };

const NucleonSearchBox = ({
  alwaysExpanded,
  alwaysHighlight,
  clearTooltip,
  closeOnClickOutside,
  disableInput,
  disabled,
  focusTrigger,
  inputProps,
  moveCursorToEnd,
  onButtonClick,
  onChange,
  onClear,
  onClick,
  onKeyDown,
  onToggle,
  placeholder,
  searchTooltipProps,
  toggleTrigger,
  value,
}: SearchInputProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const clearNameId = useId();
  const isField = Boolean(alwaysExpanded);
  const split = splitInputProps(inputProps);
  const clearName = toClearName(clearTooltip);
  const root = rootStyle(isField, split.sizeStyle);

  const [isOpen, setIsOpen] = useState(isField || Boolean(value));
  // Where the clear tooltip's anchor sits over Nucleon's clear button, while it is hovered or focused.
  const [clearTipBox, setClearTipBox] = useState<Box | null>(null);
  const hasClearTip = Boolean(clearName.label ?? clearName.node);
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  // Set in the capture phase, read by Nucleon's handlers, cleared once the event bubbles back.
  const escapeRef = useRef(false);
  const clearClickRef = useRef(false);
  const pointerDownRef = useRef(false);
  const pendingFoldRef = useRef<(() => void) | null>(null);

  const setOpen = (next: boolean) => {
    if (isOpenRef.current === next) {
      return;
    }
    isOpenRef.current = next;
    setIsOpen(next);
    onToggle?.(next);
  };

  const focusInput = () => inputIn(rootRef.current)?.focus();

  useEffect(() => {
    const down = () => {
      pointerDownRef.current = true;
    };
    const up = () => {
      pointerDownRef.current = false;
    };
    document.addEventListener('mousedown', down, true);
    document.addEventListener('touchstart', down, true);
    document.addEventListener('mouseup', up, true);
    document.addEventListener('touchend', up, true);
    return () => {
      document.removeEventListener('mousedown', down, true);
      document.removeEventListener('touchstart', down, true);
      document.removeEventListener('mouseup', up, true);
      document.removeEventListener('touchend', up, true);
      pendingFoldRef.current?.();
    };
  }, []);

  // A blur that starts a click elsewhere folds at the click's end: folding at mousedown shifts the
  // layout under the pointer and the neighbour never gets its click.
  const foldAfterPointer = () => {
    pendingFoldRef.current?.();
    const fold = () => {
      pendingFoldRef.current?.();
      setOpen(false);
    };
    for (const name of POINTER_END_EVENTS) {
      document.addEventListener(name, fold);
    }
    pendingFoldRef.current = () => {
      pendingFoldRef.current = null;
      for (const name of POINTER_END_EVENTS) {
        document.removeEventListener(name, fold);
      }
    };
  };

  const handleExpandedChange = (next: boolean) => {
    if (next) {
      pendingFoldRef.current?.();
      setOpen(true);
      onButtonClick?.();
      return;
    }
    if (escapeRef.current) {
      setOpen(false);
      return;
    }
    if (!closeOnClickOutside) {
      return;
    }
    if (pointerDownRef.current) {
      foldAfterPointer();
      return;
    }
    setOpen(false);
  };

  const handleValueChange = (next: string) => {
    if (next === '' && (clearClickRef.current || escapeRef.current)) {
      onClear();
      return;
    }
    onChange(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    escapeRef.current = false;
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    const inputEvent = event as unknown as KeyboardEvent<HTMLInputElement>;
    (split.onKeyDown ?? onKeyDown)?.(inputEvent);
    if (event.key === 'Enter') {
      split.onPressEnter?.(inputEvent);
    }
  };

  const showClearTip = (target: EventTarget | null) => {
    const button = clearButtonOf(target);
    const host = rootRef.current;
    if (!button || !host || !hasClearTip) {
      return;
    }
    const at = button.getBoundingClientRect();
    const origin = host.getBoundingClientRect();
    setClearTipBox({
      top: at.top - origin.top,
      left: at.left - origin.left,
      width: at.width,
      height: at.height,
    });
  };

  const hideClearTip = (next: EventTarget | null) => {
    if (!isInClearButton(next)) {
      setClearTipBox(null);
    }
  };

  // The clear button leaves with the query, taking no pointerout with it.
  useEffect(() => {
    if (!value) {
      setClearTipBox(null);
    }
  }, [value]);

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    clearClickRef.current = false;
    const target = event.target;
    if (target instanceof Element && target.closest('button') === null) {
      onClick?.();
    }
  };

  // Nucleon gives its input and buttons no props of the caller's; the legacy hooks are set here.
  useLayoutEffect(() => {
    const search = rootRef.current?.querySelector('[data-slot="search"]');
    const first = search?.firstElementChild;
    if (!first) {
      return;
    }
    if (first instanceof HTMLButtonElement) {
      first.classList.add('btn-search');
      first.setAttribute('data-testid', 'btn');
      return;
    }
    search
      ?.querySelector('input')
      ?.classList.add('ds-search-input', ...split.classNames);
    const clear = first.querySelector('button');
    if (clear) {
      clear.setAttribute('data-testid', CLEAR_TEST_ID);
      if (clearName.node) {
        clear.setAttribute('aria-labelledby', clearNameId);
      }
    }
  });

  const prevFocusTrigger = usePrevious(focusTrigger);
  const prevToggleTrigger = usePrevious(toggleTrigger);
  useLayoutEffect(() => {
    if (prevFocusTrigger !== undefined && prevFocusTrigger !== focusTrigger) {
      focusInput();
    }
    if (
      prevToggleTrigger !== undefined &&
      prevToggleTrigger !== toggleTrigger &&
      !isField
    ) {
      setOpen(!isOpenRef.current);
    }
  });

  useEffect(() => {
    const input = inputIn(rootRef.current);
    if (moveCursorToEnd && input) {
      input.selectionStart = value.length;
      input.selectionEnd = value.length;
    }
  }, [moveCursorToEnd, value.length]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: legacy's autoFocus acts once, on mount
  useEffect(() => {
    if (split.autoFocus) {
      focusInput();
    }
  }, []);

  const dropped = [...split.dropped, ...root.dropped].join(', ');
  useEffect(() => {
    if (dropped) {
      designCompatWarning(
        OWNER,
        'inputProps',
        `${dropped}: Nucleon Search takes no such input prop; dropped`,
      );
    }
  }, [dropped]);
  useEffect(() => {
    if (alwaysHighlight) {
      designCompatWarning(
        OWNER,
        'alwaysHighlight',
        'Nucleon Search draws its own focus edge; dropped',
      );
    }
  }, [alwaysHighlight]);
  useEffect(() => {
    if (disableInput) {
      designCompatWarning(
        OWNER,
        'disableInput',
        'Nucleon Search has one isDisabled; the button is disabled too',
      );
    }
  }, [disableInput]);

  const search = (
    <SearchPrimitive
      variant={isField ? 'field' : 'collapsed'}
      value={value}
      onValueChange={handleValueChange}
      isExpanded={isField || isOpen || Boolean(value)}
      onExpandedChange={handleExpandedChange}
      isDisabled={Boolean(disabled || disableInput)}
      style={root.style}
      {...(placeholder !== undefined && { placeholder })}
      {...(clearName.label !== undefined && { clearLabel: clearName.label })}
      {...split.labels}
    />
  );

  return (
    <S.InputRoot
      ref={rootRef}
      onKeyDownCapture={(event) => {
        escapeRef.current = event.key === 'Escape';
      }}
      onKeyDown={handleKeyDown}
      onClickCapture={(event) => {
        clearClickRef.current = isInClearButton(event.target);
      }}
      onClick={handleClick}
      onMouseOver={(event) => showClearTip(event.target)}
      onMouseOut={(event) => hideClearTip(event.relatedTarget)}
      onFocus={(event) => showClearTip(event.target)}
      onBlur={(event) => hideClearTip(event.relatedTarget)}
    >
      {searchTooltipProps?.title ? (
        <Tooltip {...searchTooltipProps}>{search}</Tooltip>
      ) : (
        search
      )}
      {clearTipBox && (
        <Tooltip title={clearTooltip} open>
          <S.ClearTipAnchor style={clearTipBox} />
        </Tooltip>
      )}
      {clearName.node && (
        <S.VisuallyHidden id={clearNameId}>{clearName.node}</S.VisuallyHidden>
      )}
    </S.InputRoot>
  );
};

/**
 * SearchInput under `design="nucleon"`: Nucleon Search, or, with a filter label (which Nucleon has
 * no slot for), the legacy input in a legacy scope.
 */
export const NucleonSearchInput = (props: SearchInputProps) =>
  props.filterLabel ? (
    <NucleonLegacySearchInput {...props} />
  ) : (
    <NucleonSearchBox {...props} />
  );

export default NucleonSearchInput;
