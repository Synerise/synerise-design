import { useEffect, useState } from 'react';

import type { BaseButtonProps } from './BaseButton.types';

const sizeModifierMap: Record<string, string> = {
  large: 'lg',
  small: 'sm',
};

type ClassHookOptions = Pick<BaseButtonProps, 'type' | 'size' | 'block'> & {
  isLoading: boolean;
};

/**
 * The root class hooks ds-button-{type} [ds-button-sm|lg] [ds-button-block]
 * [ds-button-loading], each with its deprecated ant-btn-* twin, kept only until consumers
 * have migrated. Both designs render them, so selectors keep matching.
 */
export const getButtonClassHooks = ({
  type,
  size,
  block,
  isLoading,
}: ClassHookOptions): string[] => {
  const modifiers = [
    type,
    size && sizeModifierMap[size],
    block && 'block',
    isLoading && 'loading',
  ].filter((modifier): modifier is string => Boolean(modifier));
  return [
    'ant-btn',
    ...modifiers.flatMap((modifier) => [
      `ant-btn-${modifier}`,
      `ds-button-${modifier}`,
    ]),
  ];
};

/** `loading`, with `{ delay }` holding the loading state back for that many ms. */
export const useDelayedLoading = (
  loading: BaseButtonProps['loading'] = false,
): boolean => {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let delayTimer: ReturnType<typeof setTimeout> | null = null;

    if (typeof loading === 'object' && loading.delay) {
      delayTimer = setTimeout(() => {
        delayTimer = null;
        setIsLoading(true);
      }, loading.delay);
    } else {
      setIsLoading(!!loading);
    }

    return () => {
      if (delayTimer) {
        clearTimeout(delayTimer);
      }
    };
  }, [loading]);

  return isLoading;
};
