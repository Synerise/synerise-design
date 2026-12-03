import React, {
  Children,
  type FocusEvent,
  forwardRef,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import * as S from './Carousel.styles';
import type { CarouselProps, CarouselRef } from './Carousel.types';

const TRANSITION_MS = 500;
const DEFAULT_AUTOPLAY_SPEED = 3000;

const cx = (...classes: (string | false | undefined)[]): string =>
  classes.filter(Boolean).join(' ');

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

const mod = (value: number, divisor: number): number =>
  ((value % divisor) + divisor) % divisor;

/**
 * DS-native, antd-free carousel. Emits `ds-carousel-*` DOM class hooks (root `ds-carousel`, plus
 * `ds-carousel-list` / `-track` / `-slide` / `-slide-active` / `-slide-clone` / `-dots` / `-dot` /
 * `-dot-active`) for styling and tests. Supports `scrollx`/`fade`, multi-slide views
 * (`slidesToShow`/`slidesToScroll`), looping vs clamped (`infinite`), autoplay, built-in dots, and an
 * imperative `goTo/next/prev` ref — the surface antd's `CarouselRef` provided.
 */
const Carousel = forwardRef<CarouselRef, CarouselProps>(
  (
    {
      children,
      effect = 'scrollx',
      slidesToShow = 1,
      slidesToScroll = 1,
      infinite = true,
      autoplay = false,
      autoplaySpeed = DEFAULT_AUTOPLAY_SPEED,
      dots = true,
      beforeChange,
      afterChange,
      className,
      style,
    },
    ref,
  ) => {
    const slides = Children.toArray(children);
    const count = slides.length;
    // `fade` is inherently single-slide.
    const visible = effect === 'fade' ? 1 : Math.max(1, slidesToShow);
    const step = Math.max(1, slidesToScroll);
    const lastStart = infinite ? count - 1 : Math.max(0, count - visible);
    const loops = infinite && effect === 'scrollx' && count > visible;
    // Enough copies at each end for a step past either edge to land on a full view.
    const cloneCount = loops ? visible + step : 0;

    // Unwrapped start index: while a loop wraps it sits on a clone, outside [0, count - 1].
    const [position, setPosition] = useState(0);
    // Mirrors `position` synchronously, so two calls in one tick see each other's move.
    const positionRef = useRef(0);
    const [isRepositioning, setIsRepositioning] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);
    const transitionTimer = useRef<ReturnType<typeof setTimeout>>();
    const isWrapping = useRef(false);
    const previousCloneCount = useRef(cloneCount);
    const [isHovered, setIsHovered] = useState(false);
    const [hasFocusWithin, setHasFocusWithin] = useState(false);
    const isAutoplayPaused = isHovered || hasFocusWithin;

    const index = count === 0 ? 0 : mod(position, count);

    const place = useCallback((target: number): void => {
      positionRef.current = target;
      setPosition(target);
    }, []);

    const moveTo = useCallback(
      (target: number): void => {
        const from = positionRef.current;
        if (count === 0 || isWrapping.current || target === from) {
          return;
        }
        const targetIndex = mod(target, count);
        const wraps = target < 0 || target >= count;
        beforeChange?.(mod(from, count), targetIndex);
        place(target);
        isWrapping.current = wraps;
        if (transitionTimer.current) {
          clearTimeout(transitionTimer.current);
        }
        transitionTimer.current = setTimeout(() => {
          if (wraps) {
            isWrapping.current = false;
            setIsRepositioning(true);
            place(targetIndex);
          }
          afterChange?.(targetIndex);
        }, TRANSITION_MS);
      },
      [count, place, beforeChange, afterChange],
    );

    const goTo = useCallback(
      (target: number): void =>
        moveTo(infinite ? mod(target, count) : clamp(target, 0, lastStart)),
      [moveTo, infinite, count, lastStart],
    );

    const stepBy = useCallback(
      (delta: number): void => {
        const target = positionRef.current + delta;
        if (loops) {
          moveTo(target);
          return;
        }
        goTo(target);
      },
      [loops, moveTo, goTo],
    );

    const next = useCallback((): void => stepBy(step), [stepBy, step]);
    const prev = useCallback((): void => stepBy(-step), [stepBy, step]);

    useImperativeHandle(ref, () => ({ goTo, next, prev }), [goTo, next, prev]);

    // biome-ignore lint/correctness/useExhaustiveDependencies: `index` restarts the countdown after every move
    useEffect(() => {
      if (!autoplay || isAutoplayPaused || count <= visible) {
        return undefined;
      }
      const id = setInterval(next, autoplaySpeed);
      return () => clearInterval(id);
    }, [
      autoplay,
      isAutoplayPaused,
      autoplaySpeed,
      count,
      visible,
      next,
      index,
    ]);

    const handleBlur = (event: FocusEvent<HTMLDivElement>): void => {
      const isFocusStayingInside = event.currentTarget.contains(
        event.relatedTarget,
      );
      if (!isFocusStayingInside) {
        setHasFocusWithin(false);
      }
    };

    // Clamp the position if the slide count shrinks.
    useEffect(() => {
      if (isWrapping.current) {
        return;
      }
      const maxStart = Math.max(0, lastStart);
      if (position < 0 || position > maxStart) {
        place(
          infinite && count > 0
            ? mod(position, count)
            : clamp(position, 0, maxStart),
        );
      }
    }, [position, lastStart, infinite, count, place]);

    // A change in clones shifts the track offset; move there without animating.
    useLayoutEffect(() => {
      if (previousCloneCount.current !== cloneCount) {
        previousCloneCount.current = cloneCount;
        setIsRepositioning(true);
      }
    }, [cloneCount]);

    // The jump off a clone is committed with the transition off; flush that style before
    // turning the transition back on, or the browser animates the jump after all.
    useLayoutEffect(() => {
      if (isRepositioning) {
        trackRef.current?.getBoundingClientRect();
        setIsRepositioning(false);
      }
    }, [isRepositioning]);

    useEffect(
      () => (): void => {
        if (transitionTimer.current) {
          clearTimeout(transitionTimer.current);
        }
      },
      [],
    );

    const pageCount = Math.max(
      1,
      infinite
        ? Math.ceil(count / step)
        : Math.ceil(Math.max(0, count - visible) / step) + 1,
    );
    const activePage = clamp(Math.round(index / step), 0, pageCount - 1);
    const showDots = dots && count > visible;

    // Track slots: clones of the last slides, the real slides, clones of the first slides.
    const offset = position + cloneCount;
    const slotCount = count + 2 * cloneCount;
    const isSlotInView = (slot: number): boolean =>
      slot >= offset && slot < offset + visible;

    // Focus in an off-screen slot scrolls the clipped list out from under the track. Set as a
    // DOM attribute: React 18 has no `inert` prop and React 19 reads `inert=""` as false.
    useLayoutEffect(() => {
      Array.from(trackRef.current?.children ?? []).forEach((slot, i) => {
        slot.toggleAttribute('inert', !isSlotInView(i));
      });
    });

    const renderSlide = (slot: number): ReactNode => {
      const realIndex = slot - cloneCount;
      const isClone = realIndex < 0 || realIndex >= count;
      const inView = isSlotInView(slot);
      let key: string | number = realIndex;
      if (realIndex < 0) {
        key = `clone-before-${slot}`;
      } else if (realIndex >= count) {
        key = `clone-after-${realIndex - count}`;
      }
      return (
        <S.Slide
          key={key}
          className={cx(
            'ds-carousel-slide',
            isClone && 'ds-carousel-slide-clone',
            inView && 'ds-carousel-slide-active',
          )}
          $effect={effect}
          $active={!isClone && realIndex === index}
          $slidesToShow={visible}
          aria-hidden={!inView}
        >
          {slides[mod(realIndex, count)]}
        </S.Slide>
      );
    };

    return (
      <S.Root
        className={cx('ds-carousel', className)}
        style={style}
        onMouseEnter={(): void => setIsHovered(true)}
        onMouseLeave={(): void => setIsHovered(false)}
        onFocus={(): void => setHasFocusWithin(true)}
        onBlur={handleBlur}
      >
        <S.List className="ds-carousel-list">
          <S.Track
            ref={trackRef}
            className="ds-carousel-track"
            $effect={effect}
            $offset={offset}
            $slidesToShow={visible}
            $animate={!isRepositioning}
          >
            {Array.from({ length: slotCount }, (_, slot) => renderSlide(slot))}
          </S.Track>
        </S.List>
        {showDots && (
          <S.Dots className="ds-carousel-dots">
            {Array.from({ length: pageCount }, (_, page) => (
              <S.Dot
                key={page}
                className={cx(
                  'ds-carousel-dot',
                  page === activePage && 'ds-carousel-dot-active',
                )}
                $active={page === activePage}
              >
                <button
                  type="button"
                  aria-label={`Go to slide ${page * step + 1}`}
                  onClick={(): void => goTo(page * step)}
                />
              </S.Dot>
            ))}
          </S.Dots>
        )}
      </S.Root>
    );
  },
);

Carousel.displayName = 'Carousel';

export default Carousel;
