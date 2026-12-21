import React, { useMemo } from 'react';

import { useDesign } from '@synerise/ds-core';
import { generateUuid } from '@synerise/ds-utils';

import type { CheckboxSkeletonProps } from '../CheckboxSkeleton/CheckboxSkeleton.types';
import { NucleonListSkeleton } from '../NucleonSkeleton/NucleonSkeleton';
import * as S from './OrderedListSkeleton.styles';

const LegacyOrderedListSkeleton = ({
  size = 'M',
  numberOfSkeletons = 4,
  className,
}: CheckboxSkeletonProps) => {
  const tiles = useMemo(
    () =>
      Array.from({ length: numberOfSkeletons }, () => ({
        id: generateUuid(),
      })),
    [numberOfSkeletons],
  );
  return (
    <S.Container className={className}>
      <div>
        {tiles.map((tile) => (
          <S.Wrapper key={tile.id} size={size}>
            <S.SkeletonBar size={size} />
          </S.Wrapper>
        ))}
      </div>
    </S.Container>
  );
};

/** Renders the legacy OrderedListSkeleton, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const OrderedListSkeleton = (props: CheckboxSkeletonProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonListSkeleton {...props} defaultCount={4} />
  ) : (
    <LegacyOrderedListSkeleton {...props} />
  );

export default OrderedListSkeleton;
