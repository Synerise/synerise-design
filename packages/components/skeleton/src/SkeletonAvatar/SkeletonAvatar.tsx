import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonSkeletonAvatar } from '../NucleonSkeleton/NucleonSkeleton';
import * as S from './SkeletonAvatar.styles';
import type { SkeletonAvatarProps } from './SkeletonAvatar.types';

const LegacySkeletonAvatar = ({
  size = 'M',
  shape,
  className,
}: SkeletonAvatarProps) => {
  return (
    <S.Container className={className} shape={shape} size={size}>
      <S.Wrapper shape={shape} size={size}>
        <S.SkeletonBar shape={shape} size={size} />
      </S.Wrapper>
    </S.Container>
  );
};

/** Renders the legacy SkeletonAvatar, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const SkeletonAvatar = (props: SkeletonAvatarProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonSkeletonAvatar {...props} />
  ) : (
    <LegacySkeletonAvatar {...props} />
  );

export default SkeletonAvatar;
