import React, { useEffect } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import Divider from '@synerise/ds-divider';

import type { DividerProps } from '../Elements/Divider/LegacyDivider';
import * as S from './NucleonList.styles';

/**
 * `List.Divider` under `design="nucleon"`: ds-divider (Nucleon Separator) on the rows' inset. Nucleon
 * lines are solid, so `dashed` is not passed on; only a caller's explicit `dashed` is reported.
 */
const NucleonListDivider = ({ dashed }: DividerProps) => {
  useEffect(() => {
    if (dashed) {
      designCompatWarning(
        'ds-list',
        'dashed',
        'Nucleon lines are solid; the divider draws a solid line.',
      );
    }
  }, [dashed]);

  return (
    <S.DividerInset className={S.HOOKS.divider}>
      <Divider marginTop={8} marginBottom={8} />
    </S.DividerInset>
  );
};

export default NucleonListDivider;
