import '@synerise/nucleon/InlineEdit/styles';

import React, {
  type ChangeEvent,
  forwardRef,
  type KeyboardEvent,
  useRef,
} from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import Tooltip from '@synerise/ds-tooltip';
import { InlineEdit } from '@synerise/nucleon/InlineEdit';

import type { InlineEditProps } from '../InlineEdit.types';
import { mapInlineEdit, OWNER } from './NucleonInlineEdit.map';
import * as S from './NucleonInlineEdit.styles';

/**
 * Sets the input's text as typing would, so React raises the change event a legacy
 * `input.onChange` expects. Nucleon reports Escape's revert through `onValueChange` alone.
 */
const emitChange = (element: HTMLInputElement, text: string) => {
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set?.call(element, text);
  element.dispatchEvent(new Event('input', { bubbles: true }));
};

/** Legacy InlineEdit props in, Nucleon InlineEdit out, inside a root that keeps the legacy box. */
export const NucleonInlineEdit = forwardRef<HTMLDivElement, InlineEditProps>(
  (
    {
      className,
      style,
      size,
      disabled,
      autoFocus,
      hideIcon,
      customIcon,
      tooltipTitle,
      error,
      input,
      ...rest
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const { notes, inputAttributes, ...fieldProps } = mapInlineEdit({
      input,
      size,
      disabled,
      error,
      hideIcon,
      customIcon,
    });
    for (const note of notes) {
      designCompatWarning(OWNER, note.prop, note.message);
    }

    const handleValueChange = (text: string) => {
      const element = inputRef.current;
      if (element && element.value !== text) {
        emitChange(element, text);
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        input.onEnterPress?.(event);
      }
    };

    const field = (
      <S.Root
        {...rest}
        ref={ref}
        className={`ds-inline-edit ${className || ''}`.trim()}
        style={style}
      >
        <InlineEdit
          {...inputAttributes}
          {...fieldProps}
          {...(autoFocus && { autoFocus })}
          ref={inputRef}
          data-testid="inline-edit-autosize-input"
          inputClassName="autosize-input"
          onValueChange={handleValueChange}
          onChangeCapture={(event: ChangeEvent<HTMLInputElement>) =>
            input.onChange?.(event)
          }
          onKeyDown={handleKeyDown}
          {...(input.onBlur && { onBlur: input.onBlur })}
        />
      </S.Root>
    );

    return tooltipTitle ? (
      <Tooltip title={tooltipTitle}>{field}</Tooltip>
    ) : (
      field
    );
  },
);

NucleonInlineEdit.displayName = 'NucleonInlineEdit';

export default NucleonInlineEdit;
