import React from 'react';

import * as S from '../../Toolbar.styles';
import type { ToolbarDividerProps } from '../../Toolbar.types';

export const LegacyToolbarDivider = (props: ToolbarDividerProps) => {
  return <S.ToolbarDivider {...props} />;
};
