import '@synerise/nucleon/Field/styles';

import React, {
  type ChangeEvent,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';

import FormField from '@synerise/ds-form-field';
import { generateUuid } from '@synerise/ds-utils';
import { FieldControl, type FieldControlProps } from '@synerise/nucleon/Field';

import { useElementFocus } from '../hooks';
import { useTextareaAutosize } from '../hooks/useTextareaAutosize';
import * as Legacy from '../Input.styles';
import type { TextareaProps } from '../TextArea.types';
import { TextareaWrapper } from '../Textarea/Textarea.styles';
import { getCharCount } from '../utils';
import { ROOT_CLASS_NAME } from './NucleonInput';
import { classNames, definedProps, staticClasses } from './NucleonInput.map';
import * as S from './NucleonInput.styles';
import { IconsAddon } from './NucleonInputAddons';
import { useNucleonCounter } from './useNucleonCounter';

const WRAPPER_CLASS_NAME = classNames(
  'ds-input-wrapper',
  staticClasses(Legacy.InputWrapper),
);
const BOX_CLASS_NAME = classNames(
  'ds-textarea',
  staticClasses(TextareaWrapper),
);
const CONTROL_CLASS_NAME = classNames(
  'ds-textarea-control',
  staticClasses(Legacy.RawTextArea),
);

/**
 * TextArea under `design="nucleon"`: the ds-form-field frame around a multiline Nucleon Field.
 * MAPPING in NucleonInput.map.ts lists where every prop goes.
 */
export const NucleonTextArea = ({
  className,
  errorText,
  label,
  description,
  counterLimit,
  tooltip,
  tooltipConfig,
  icon1,
  icon1Tooltip,
  icon2,
  icon2Tooltip,
  resetMargin,
  handleInputRef,
  prefixel: _prefixel,
  suffixel: _suffixel,
  error,
  renderCustomCounter,
  wrapperStyle,
  resize,
  autoSize,
  rows = 4,
  style,
  disabled,
  readOnly,
  ...textareaProps
}: TextareaProps) => {
  const id = useMemo(() => generateUuid(), []);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const handleIconsClick = useElementFocus(textareaRef);
  const { value, onChange } = textareaProps;
  const isInvalid = Boolean(errorText) || Boolean(error);
  const rowsConfig = typeof autoSize === 'object' ? autoSize : undefined;

  useEffect(() => {
    handleInputRef?.(textareaRef);
  }, [handleInputRef]);

  // The textarea itself is the viewport: it stops at maxRows and scrolls from there.
  const handleViewportHeight = useCallback((height: number) => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = `${height}px`;
      textarea.style.overflowY =
        textarea.scrollHeight > textarea.clientHeight ? 'auto' : 'hidden';
    }
  }, []);

  const resizeToContent = useTextareaAutosize({
    ref: textareaRef,
    value,
    minRows: rowsConfig?.minRows,
    maxRows: rowsConfig?.maxRows,
    enabled: Boolean(autoSize),
    onViewportHeight: handleViewportHeight,
  });

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (autoSize) {
      resizeToContent();
    }
    if (counterLimit && event.currentTarget.value.length > counterLimit) {
      return;
    }
    onChange?.(event);
  };

  const rightSide = useNucleonCounter({
    charCount: getCharCount(value, counterLimit),
    counterLimit,
    renderCustomCounter,
  });

  // A multiline FieldControl renders a <textarea>, but is typed as an input.
  const controlProps = {
    autoComplete: 'off',
    ...definedProps(textareaProps),
    rows,
    className: classNames(CONTROL_CLASS_NAME, isInvalid && 'error'),
    id,
    style: resize ? { ...style, resize } : style,
    onChange: handleChange,
  } as unknown as FieldControlProps;

  return (
    <S.Root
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
            className={BOX_CLASS_NAME}
            isMultiline
            isInvalid={isInvalid}
            isDisabled={Boolean(disabled)}
            isReadOnly={Boolean(readOnly)}
            style={wrapperStyle}
          >
            <FieldControl
              {...controlProps}
              ref={textareaRef as unknown as Ref<HTMLInputElement>}
            />
            {(icon1 || icon2) && (
              <IconsAddon
                icon1={icon1}
                icon1Tooltip={icon1Tooltip}
                icon2={icon2}
                icon2Tooltip={icon2Tooltip}
                onClick={handleIconsClick}
              />
            )}
          </S.Box>
        </S.BoxWrapper>
      </FormField>
    </S.Root>
  );
};
