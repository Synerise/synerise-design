import React, { useMemo } from 'react';

import { useDesign } from '@synerise/ds-core';
import { generateUuid } from '@synerise/ds-utils';

import { NucleonSkeleton } from './NucleonSkeleton/NucleonSkeleton';
import * as S from './Skeleton.styles';
import type { SkeletonProps } from './Skeleton.types';

const LegacySkeleton = ({
  size = 'M',
  numberOfSkeletons = 2,
  width,
  height,
  className,
}: SkeletonProps) => {
  const tiles = useMemo(
    () =>
      Array.from({ length: numberOfSkeletons }, () => ({
        id: generateUuid(),
      })),
    [numberOfSkeletons],
  );
  return (
    <S.Container data-testid="ds-skeleton" className={className}>
      {tiles.map((tile) => (
        <>
          <S.Wrapper
            key={tile.id}
            className="ds-skeleton"
            size={size}
            width={width}
            height={height}
          >
            <S.SkeletonBar width={width} size={size} />
          </S.Wrapper>
        </>
      ))}
    </S.Container>
  );
};

/** Renders the legacy Skeleton, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const Skeleton = (props: SkeletonProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonSkeleton {...props} />
  ) : (
    <LegacySkeleton {...props} />
  );

export default Skeleton;
