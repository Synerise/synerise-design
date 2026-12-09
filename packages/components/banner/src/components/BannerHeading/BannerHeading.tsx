import React from 'react';

import * as S from '../../Banner.styles';
import type { BannerHeadingProps } from '../../Banner.types';

export const BannerHeading = ({
  layout,
  label,
  labelColor,
  title,
}: BannerHeadingProps) => (
  <S.BannerHeading className="ds-banner-heading">
    {label && (
      <S.BannerLabel className="ds-banner-label" $color={labelColor}>
        {label}
      </S.BannerLabel>
    )}
    <S.BannerTitle className="ds-banner-title" $layout={layout}>
      {title}
    </S.BannerTitle>
  </S.BannerHeading>
);
