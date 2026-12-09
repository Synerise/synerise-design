import React from 'react';

import * as S from '../../Banner.styles';
import type { BannerBarProps } from '../../Banner.types';

export const BannerBar = ({ icon, heading }: BannerBarProps) => (
  <>
    {icon && <S.BannerIcon className="ds-banner-icon">{icon}</S.BannerIcon>}
    {heading}
  </>
);
