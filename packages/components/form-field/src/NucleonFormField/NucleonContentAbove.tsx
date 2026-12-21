import '@synerise/nucleon/Text/styles';

import React from 'react';

import { Text } from '@synerise/nucleon/Text';

import type { ContentAboveProps } from '../FormField.types';
import { isShown } from './NucleonFormField.map';
import * as S from './NucleonFormField.styles';
import { NucleonFormFieldLabel } from './NucleonFormFieldLabel';

/** The label row: the Label at the start, `rightSide` (a counter, a link) at the far end. */
export const NucleonContentAbove = ({
  label,
  id,
  tooltip,
  tooltipConfig,
  rightSide,
}: ContentAboveProps) => {
  if (!label && !rightSide) {
    return null;
  }
  return (
    <S.LabelRow
      className={S.classNames(
        'ds-form-field-label-row',
        S.LEGACY_HOOKS.labelRow,
      )}
    >
      <NucleonFormFieldLabel
        label={label}
        id={id}
        tooltip={tooltip}
        tooltipConfig={tooltipConfig}
      />
      {isShown(rightSide) && (
        <S.RightSide
          className={S.classNames(
            'ds-form-field-right-side',
            S.LEGACY_HOOKS.rightSide,
          )}
        >
          <Text size="sm" tone="muted">
            {rightSide}
          </Text>
        </S.RightSide>
      )}
    </S.LabelRow>
  );
};

export default NucleonContentAbove;
