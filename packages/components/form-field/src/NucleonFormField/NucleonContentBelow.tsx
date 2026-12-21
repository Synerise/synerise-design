import '@synerise/nucleon/Description/styles';

import React, { type ReactNode } from 'react';

import { Description } from '@synerise/nucleon/Description';

import type { ContentBelowProps } from '../FormField.types';
import * as S from './NucleonFormField.styles';

/** The hint under the control: a Nucleon Description, as a div so it can hold blocks. */
export const NucleonDescription = ({ children }: { children: ReactNode }) => (
  <Description
    render={<div />}
    className={S.classNames(
      'ds-form-field-description',
      S.LEGACY_HOOKS.description,
    )}
  >
    {children}
  </Description>
);

/** The error under the control: a destructive Nucleon Description, as a div. */
export const NucleonErrorText = ({ children }: { children: ReactNode }) => (
  <Description
    tone="destructive"
    render={<div />}
    className={S.classNames('ds-form-field-error', S.LEGACY_HOOKS.error)}
  >
    {children}
  </Description>
);

/** The hint, then the error 4 px under it; nothing without either. */
export const NucleonContentBelow = ({
  description,
  errorText,
}: ContentBelowProps) => {
  if (!errorText && !description) {
    return null;
  }
  return (
    <S.Below
      className={S.classNames('ds-form-field-below', S.LEGACY_HOOKS.below)}
    >
      {description && <NucleonDescription>{description}</NucleonDescription>}
      {errorText && <NucleonErrorText>{errorText}</NucleonErrorText>}
    </S.Below>
  );
};

export default NucleonContentBelow;
