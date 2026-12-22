import React, { useMemo } from 'react';

import type { InputProps } from '../Input.types';

type UseNucleonCounterOptions = Pick<
  InputProps,
  'counterLimit' | 'renderCustomCounter'
> & { charCount?: number };

/**
 * The counter for the frame's right side, which styles it: plain spans with the legacy test ids,
 * without the legacy Counter styles.
 */
export const useNucleonCounter = ({
  charCount,
  counterLimit,
  renderCustomCounter,
}: UseNucleonCounterOptions) =>
  useMemo(() => {
    if (renderCustomCounter) {
      return (
        <span data-testid="custom-counter">
          {renderCustomCounter(charCount)}
        </span>
      );
    }
    return counterLimit ? (
      <span data-testid="counter">
        {charCount}/{counterLimit}
      </span>
    ) : undefined;
  }, [charCount, counterLimit, renderCustomCounter]);
