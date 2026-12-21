import '@synerise/nucleon/ScrollArea/styles';
import '@synerise/nucleon/Spinner/styles';

import classNames from 'classnames';
import React, {
  forwardRef,
  type HTMLAttributes,
  type UIEvent,
  useCallback,
  useEffect,
  useRef,
  type WheelEvent,
} from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { Spinner } from '@synerise/nucleon/Spinner';

import type { VirtualScrollbarProps } from '../Scrollbar.types';
import { isAtYEnd, scrollbarAxes, toCssLength } from './NucleonScrollbar.map';
import * as S from './NucleonScrollbar.styles';

const OWNER = 'ds-scrollbar';

/**
 * The scroll node: the adapter's own class, plus the legacy ones E2E helpers and DS consumers
 * select on.
 */
const VIEWPORT_CLASS_NAME = classNames(
  S.VIEWPORT_CLASS,
  'scrollbar-container',
  'perfect-scrollbar-wrapper',
);

/**
 * ds-scrollbar on a Nucleon ScrollArea. The ref, `onScroll` and the legacy scroll-node classes are
 * on the viewport, the element that scrolls, as they were on the perfect-scrollbar container.
 */
const NucleonScrollbar = forwardRef<HTMLElement, VirtualScrollbarProps>(
  (
    {
      children,
      className,
      classes,
      style,
      maxHeight,
      loading,
      hasMore,
      fetchData,
      onScroll,
      onYReachEnd,
      withDnd,
      confineScroll,
      overscrollBehavior = 'contain',
      scrollbarOptions,
      largeSize,
      // Nucleon bars overlay the content, so there is no gutter left for `absolute` to remove.
      absolute: _absolute,
      ...rest
    },
    forwardedRef,
  ) => {
    const { bars, dropped } = scrollbarAxes(scrollbarOptions);
    const droppedOptions = dropped.join(', ');
    const lastEndScrollTop = useRef(0);

    useEffect(() => {
      if (largeSize) {
        designCompatWarning(
          OWNER,
          'largeSize',
          'Nucleon scroll bars have one size; largeSize is ignored.',
        );
      }
    }, [largeSize]);

    useEffect(() => {
      if (droppedOptions) {
        designCompatWarning(
          OWNER,
          'scrollbarOptions',
          `${droppedOptions} configured perfect-scrollbar, which Nucleon does not use; ignored.`,
        );
      }
    }, [droppedOptions]);

    const setViewport = useCallback(
      (node: HTMLDivElement | null) => {
        if (typeof forwardedRef === 'function') {
          forwardedRef(node);
        } else if (forwardedRef) {
          forwardedRef.current = node;
        }
      },
      [forwardedRef],
    );

    const handleScroll = useCallback(
      (event: UIEvent<HTMLDivElement>) => {
        onScroll?.(event);
        const viewport = event.currentTarget;
        if (!isAtYEnd(viewport)) {
          lastEndScrollTop.current = 0;
          return;
        }
        if (withDnd) {
          if (hasMore) {
            onYReachEnd?.();
            fetchData?.();
          }
          return;
        }
        if (viewport.scrollTop === lastEndScrollTop.current) {
          return;
        }
        lastEndScrollTop.current = viewport.scrollTop;
        onYReachEnd?.();
        if (!loading && hasMore) {
          fetchData?.();
        }
      },
      [onScroll, withDnd, hasMore, onYReachEnd, fetchData, loading],
    );

    const handleWheel = useCallback(
      (event: WheelEvent<HTMLDivElement>) => {
        if (confineScroll) {
          event.stopPropagation();
        }
      },
      [confineScroll],
    );

    // ScrollArea renders its children inside the viewport, where the spinner would scroll away with
    // the content, so the root renders it through Base UI's render prop. The root always goes
    // through it: switching it on only while loading would re-nest the parts and remount the
    // viewport, losing the scroll position on every page load.
    const renderRoot = useCallback(
      ({ children: parts, ...props }: HTMLAttributes<HTMLDivElement>) => (
        <div {...props}>
          {parts}
          {loading && (
            <S.Loading>
              <Spinner aria-hidden="true" />
            </S.Loading>
          )}
        </div>
      ),
      [loading],
    );

    return (
      <S.Root
        {...rest}
        className={classNames('ds-scrollbar', className)}
        bars={bars}
        viewportClassName={VIEWPORT_CLASS_NAME}
        viewportRef={setViewport}
        onScroll={handleScroll}
        onWheel={handleWheel}
        render={renderRoot}
        aria-busy={loading || undefined}
        $maxHeight={toCssLength(maxHeight)}
        $overscrollBehavior={confineScroll ? 'contain' : overscrollBehavior}
      >
        <div
          className={classes}
          style={style}
          data-testid={withDnd ? 'dnd-scrollbar' : 'virtual-scrollbar'}
        >
          {children}
        </div>
      </S.Root>
    );
  },
);

NucleonScrollbar.displayName = 'NucleonScrollbar';

export default NucleonScrollbar;
