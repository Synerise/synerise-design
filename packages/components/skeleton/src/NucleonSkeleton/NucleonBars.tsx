import '@synerise/nucleon/Skeleton/styles';

import React from 'react';

import { Skeleton } from '@synerise/nucleon/Skeleton';

import type { SkeletonProps } from '../Skeleton.types';
import { mapBar } from './NucleonSkeleton.map';

type NucleonBarsProps = Pick<SkeletonProps, 'size' | 'height'> & {
  count: number;
  /** A paragraph's short last line: on for a block of text, off for list rows. */
  shortLast: boolean;
};

/**
 * One single-line Nucleon Skeleton per legacy bar, each with the `ds-skeleton` class that code
 * counts and polls. Laid out by the parent: Nucleon's `lines` would put them all in one element.
 */
export const NucleonBars = ({
  count,
  size,
  height,
  shortLast,
}: NucleonBarsProps) => {
  const bar = mapBar({ size, height });
  const barIds = Array.from(
    { length: count },
    (_, position) => `bar-${position}`,
  );
  return (
    <>
      {barIds.map((barId, index) => (
        <Skeleton
          key={barId}
          shape={bar.shape}
          className="ds-skeleton"
          style={{
            height: bar.height,
            width:
              shortLast &&
              bar.shape === 'text' &&
              count > 1 &&
              index === count - 1
                ? '60%'
                : undefined,
          }}
        />
      ))}
    </>
  );
};
