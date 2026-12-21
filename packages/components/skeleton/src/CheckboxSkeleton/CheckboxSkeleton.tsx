import React, { memo, useMemo } from 'react';

import Checkbox from '@synerise/ds-checkbox';
import { useDesign } from '@synerise/ds-core';
import { generateUuid } from '@synerise/ds-utils';

import { NucleonCheckboxSkeleton } from '../NucleonSkeleton/NucleonSkeleton';
import * as S from './CheckboxSkeleton.styles';
import type { CheckboxSkeletonProps } from './CheckboxSkeleton.types';

const LegacyCheckboxSkeleton = ({
  size = 'M',
  numberOfSkeletons = 2,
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
      <Checkbox />
      <S.SkeletonWrapper>
        {tiles.map((tile) => (
          <S.Wrapper key={tile.id} size={size}>
            <S.SkeletonBar size={size} />
          </S.Wrapper>
        ))}
      </S.SkeletonWrapper>
    </S.Container>
  );
};

/** Renders the legacy CheckboxSkeleton, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const CheckboxSkeleton = (props: CheckboxSkeletonProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonCheckboxSkeleton {...props} />
  ) : (
    <LegacyCheckboxSkeleton {...props} />
  );

export default memo(CheckboxSkeleton);
