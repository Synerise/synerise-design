import '@synerise/nucleon/FormField/styles';

import React, { type ComponentPropsWithoutRef, useId } from 'react';

import { FormField } from '@synerise/nucleon/FormField';

import type { FormFieldProps } from '../FormField.types';
import { NucleonContentAbove } from './NucleonContentAbove';
import { NucleonDescription, NucleonErrorText } from './NucleonContentBelow';
import { hasFrame } from './NucleonFormField.map';
import * as S from './NucleonFormField.styles';

/**
 * A Nucleon FormField around the control: the label row, the control, the hint and the error. The
 * adapter renders each part itself, so the label keeps pointing at `id` (legacy controls never
 * register with Base UI's Field) and the lines stay divs. With nothing to frame, the control keeps
 * the two plain divs it had.
 */
const NucleonFormField = ({
  label,
  tooltip,
  id,
  rightSide,
  tooltipConfig,
  description,
  errorText,
  children,
  className,
  ...rest
}: FormFieldProps) => {
  const uniqueId = useId();
  const rootClassName = S.classNames(
    'ds-form-field',
    S.LEGACY_HOOKS.root,
    className,
  );
  const control = (
    <div
      className={S.classNames('ds-form-field-control', S.LEGACY_HOOKS.control)}
    >
      {children}
    </div>
  );

  if (!hasFrame({ label, rightSide, description, errorText })) {
    return (
      <div {...rest} className={rootClassName}>
        {control}
      </div>
    );
  }
  return (
    <FormField
      {...(rest as ComponentPropsWithoutRef<'div'>)}
      className={rootClassName}
      isInvalid={Boolean(errorText)}
    >
      <NucleonContentAbove
        label={label}
        rightSide={rightSide}
        id={id || uniqueId}
        tooltip={tooltip}
        tooltipConfig={tooltipConfig}
      />
      {control}
      {description && <NucleonDescription>{description}</NucleonDescription>}
      <S.ErrorRegion aria-live="polite" className="ds-form-field-error-region">
        {errorText && <NucleonErrorText>{errorText}</NucleonErrorText>}
      </S.ErrorRegion>
    </FormField>
  );
};

export default NucleonFormField;
