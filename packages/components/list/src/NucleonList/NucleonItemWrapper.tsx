import React, { type ReactNode } from 'react';

import * as S from './NucleonList.styles';

/** `List.ItemWrapper` under `design="nucleon"`: free content on the rows' inset. */
const NucleonItemWrapper = ({ children }: { children?: ReactNode }) => (
  <S.ItemWrapper className={S.HOOKS.itemWrapper}>{children}</S.ItemWrapper>
);

export default NucleonItemWrapper;
