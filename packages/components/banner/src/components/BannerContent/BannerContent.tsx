import React from 'react';

import * as S from '../../Banner.styles';
import type { BannerContentProps } from '../../Banner.types';

export const BannerContent = ({
  icon,
  image,
  heading,
  description,
  actions,
}: BannerContentProps) => (
  <>
    {image ? (
      <S.BannerMedia className="ds-banner-media">{image}</S.BannerMedia>
    ) : (
      icon && <S.BannerIcon className="ds-banner-icon">{icon}</S.BannerIcon>
    )}
    <S.BannerBody className="ds-banner-body">
      <S.BannerText>
        {heading}
        {description && (
          <S.BannerDescription className="ds-banner-description">
            {description}
          </S.BannerDescription>
        )}
      </S.BannerText>
      {actions && (
        <S.BannerActions className="ds-banner-actions">
          {actions}
        </S.BannerActions>
      )}
    </S.BannerBody>
  </>
);
