import React, { memo, useMemo } from 'react';

import { useDesign } from '@synerise/ds-core';
import { generateUuid } from '@synerise/ds-utils';

import { NucleonListSkeleton } from '../NucleonSkeleton/NucleonSkeleton';
import * as S from './DropdownSkeleton.styles';
import type { DropdownSkeletonProps } from './DropdownSkeleton.types';

const LegacyDropdownSkeleton = ({
  size = 'M',
  numberOfSkeletons = 3,
  className,
}: DropdownSkeletonProps) => {
  const tiles = useMemo(
    () =>
      Array.from({ length: numberOfSkeletons }, () => ({
        id: generateUuid(),
      })),
    [numberOfSkeletons],
  );
  return (
    <S.Container className={className}>
      {tiles.map((tile) => (
        <S.Wrapper key={tile.id} size={size}>
          <S.SkeletonBar size={size} />
        </S.Wrapper>
      ))}
    </S.Container>
  );
};

/** Renders the legacy DropdownSkeleton, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const DropdownSkeleton = (props: DropdownSkeletonProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonListSkeleton {...props} defaultCount={3} />
  ) : (
    <LegacyDropdownSkeleton {...props} />
  );

export default memo(DropdownSkeleton);
