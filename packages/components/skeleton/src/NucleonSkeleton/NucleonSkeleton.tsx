import '@synerise/nucleon/Skeleton/styles';

import React, { useEffect } from 'react';

import Checkbox from '@synerise/ds-checkbox';
import { designCompatWarning } from '@synerise/ds-core';
import { Skeleton } from '@synerise/nucleon/Skeleton';

import type { CheckboxSkeletonProps } from '../CheckboxSkeleton/CheckboxSkeleton.types';
import type { DropdownSkeletonProps } from '../DropdownSkeleton/DropdownSkeleton.types';
import type { SkeletonProps } from '../Skeleton.types';
import type { SkeletonAvatarProps } from '../SkeletonAvatar/SkeletonAvatar.types';
import { NucleonBars } from './NucleonBars';
import { AVATAR_SIZE, mapSkeletonNotes } from './NucleonSkeleton.map';
import * as S from './NucleonSkeleton.styles';

const joinClasses = (...classes: (string | undefined)[]) =>
  classes.filter(Boolean).join(' ');

export const NucleonSkeleton = ({
  size,
  numberOfSkeletons = 2,
  width,
  height,
  className,
}: SkeletonProps) => {
  const notes = mapSkeletonNotes({ width });
  const droppedKey = notes.map((note) => note.prop).join('|');
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
  useEffect(() => {
    for (const note of notes) {
      designCompatWarning('ds-skeleton', note.prop, note.message);
    }
  }, [droppedKey]);

  return (
    <S.Lines
      data-testid="ds-skeleton"
      className={joinClasses('ds-skeleton-container', className)}
    >
      <NucleonBars
        count={numberOfSkeletons}
        size={size}
        height={height}
        shortLast
      />
    </S.Lines>
  );
};

export const NucleonSkeletonAvatar = ({
  size = 'M',
  shape,
  className,
}: SkeletonAvatarProps) => {
  const side = AVATAR_SIZE[size];
  return (
    <Skeleton
      shape={shape === 'square' ? 'rect' : 'circle'}
      className={joinClasses('ds-skeleton-avatar', className)}
      style={{ width: side, height: side, flexShrink: 0 }}
    />
  );
};

/** OrderedListSkeleton and DropdownSkeleton: one full-width text line per row. */
export const NucleonListSkeleton = ({
  size,
  numberOfSkeletons,
  defaultCount,
  className,
}: DropdownSkeletonProps & { defaultCount: number }) => (
  <S.Lines className={className}>
    <NucleonBars
      count={numberOfSkeletons ?? defaultCount}
      size={size}
      shortLast={false}
    />
  </S.Lines>
);

export const NucleonCheckboxSkeleton = ({
  size,
  numberOfSkeletons = 2,
  className,
}: CheckboxSkeletonProps) => (
  <S.CheckboxRow className={className}>
    <Checkbox />
    <S.Lines>
      <NucleonBars count={numberOfSkeletons} size={size} shortLast />
    </S.Lines>
  </S.CheckboxRow>
);
