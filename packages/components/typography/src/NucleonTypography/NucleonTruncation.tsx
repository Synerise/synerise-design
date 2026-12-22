import debounce from 'lodash.debounce';
import React, {
  type ReactElement,
  type Ref,
  useEffect,
  useMemo,
  useState,
} from 'react';

import Tooltip from '@synerise/ds-tooltip';

import type { EllipsisProps } from '../Ellipsis';

const CHECK_DELAY = 100;

/**
 * ds-tooltip's way to force a tooltip shut, also one already open when the text came to fit; with
 * `open={false}` its own open state resets too, so it does not reopen once the text is cut again.
 */
const HELD_SHUT = { open: false };

/**
 * Whether the element's text is cut off, re-checked on resize as legacy's Ellipsis does. Only
 * measures while `isEnabled`. The returned ref goes on the truncated element; the measurement
 * follows the node it is given, so a remounted element is observed again.
 */
export const useIsTruncated = (isEnabled: boolean) => {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  useEffect(() => {
    if (!isEnabled || !element) {
      return undefined;
    }
    const check = debounce(
      () => setIsTruncated(element.offsetWidth < element.scrollWidth),
      CHECK_DELAY,
      { leading: true, trailing: true },
    );
    const observer = new ResizeObserver(check);
    observer.observe(element);
    observer.observe(document.body);
    check();
    return () => {
      observer.disconnect();
      check.cancel();
    };
  }, [isEnabled, element]);

  return { ref: setElement, isTruncated };
};

/** One callback ref that fills every ref it is given. */
export const useMergedRef = <T,>(...refs: Array<Ref<T> | undefined>) => {
  const merge = () => (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as { current: T | null }).current = node;
      }
    }
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs themselves are the dependencies
  return useMemo(merge, refs);
};

/**
 * What legacy's `ellipsis` put on its wrapper, for the truncated root itself: its class, style
 * and data attributes. The tooltip keys stay with `TruncationTooltip`.
 */
export const ellipsisRootProps = (ellipsis: EllipsisProps | undefined) => {
  if (!ellipsis) {
    return {};
  }
  const {
    tooltip: _tooltip,
    tooltipProps: _tooltipProps,
    children: _children,
    ...rootProps
  } = ellipsis;
  return rootProps;
};

type TruncationTooltipProps = {
  ellipsis: EllipsisProps | undefined;
  isTruncated: boolean;
  children: ReactElement;
};

/**
 * Legacy's Ellipsis tooltip: the full text, only while it is cut off. The tooltip stays mounted
 * with its title either way; while the text fits it takes no trigger and is forced shut (also when
 * it was open as the text came to fit), so the text element never
 * remounts when it starts or stops being cut off. `tooltipProps` apply only while cut off, as in
 * legacy, so a consumer's handlers never fire for a tooltip that cannot show.
 */
export const TruncationTooltip = ({
  ellipsis,
  isTruncated,
  children,
}: TruncationTooltipProps) => {
  if (!ellipsis) {
    return children;
  }
  const { tooltip, tooltipProps } = ellipsis;
  const title =
    tooltipProps?.title !== undefined ? tooltipProps.title : tooltip;
  if (isTruncated) {
    return (
      <Tooltip title={tooltip} {...tooltipProps}>
        {children}
      </Tooltip>
    );
  }
  return (
    <Tooltip title={title} open={false} trigger={[]} popoverProps={HELD_SHUT}>
      {children}
    </Tooltip>
  );
};
