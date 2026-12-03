import React, { createRef } from 'react';
import { act, fireEvent } from '@testing-library/react';

import { renderWithProvider } from '@synerise/ds-core/testing';

import Carousel from '../index';
import { type CarouselRef } from '../Carousel.types';

const activeText = (container: HTMLElement): string | null | undefined =>
  container.querySelector('.ds-carousel-slide-active')?.textContent;

const activeTexts = (container: HTMLElement): (string | null)[] =>
  Array.from(container.querySelectorAll('.ds-carousel-slide-active')).map(
    (el) => el.textContent,
  );

const realSlides = (container: HTMLElement): NodeListOf<Element> =>
  container.querySelectorAll('.ds-carousel-slide:not(.ds-carousel-slide-clone)');

const clones = (container: HTMLElement): NodeListOf<Element> =>
  container.querySelectorAll('.ds-carousel-slide-clone');

const allSlides = (container: HTMLElement): Element[] =>
  Array.from(container.querySelectorAll('.ds-carousel-slide'));

const trackStyle = (container: HTMLElement): CSSStyleDeclaration =>
  window.getComputedStyle(
    container.querySelector('.ds-carousel-track') as HTMLElement,
  );

const trackOffset = (container: HTMLElement): number => {
  const match = /translateX\((-?[\d.]+)%\)/.exec(trackStyle(container).transform);
  return match ? -Number(match[1]) : Number.NaN;
};

const settle = (): void => {
  act(() => {
    vi.advanceTimersByTime(500);
  });
};

describe('Carousel', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render every slide with the ds-carousel class hooks', () => {
    const { container } = renderWithProvider(
      <Carousel>
        <div>A</div>
        <div>B</div>
      </Carousel>,
    );

    expect(container.querySelector('.ds-carousel')).toBeTruthy();
    expect(realSlides(container)).toHaveLength(2);
    expect(activeText(container)).toBe('A');
  });

  it('should navigate via the imperative ref (goTo / next / prev, wrapping)', () => {
    vi.useFakeTimers();
    const ref = createRef<CarouselRef>();
    const { container } = renderWithProvider(
      <Carousel ref={ref} dots={false}>
        <div>A</div>
        <div>B</div>
        <div>C</div>
      </Carousel>,
    );

    act(() => ref.current?.goTo(2));
    settle();
    expect(activeText(container)).toBe('C');

    act(() => ref.current?.next());
    settle();
    expect(activeText(container)).toBe('A');

    act(() => ref.current?.prev());
    settle();
    expect(activeText(container)).toBe('C');
  });

  it('should render dots and change slide on dot click', () => {
    const { container } = renderWithProvider(
      <Carousel>
        <div>A</div>
        <div>B</div>
      </Carousel>,
    );

    const dotButtons = container.querySelectorAll('.ds-carousel-dots button');
    expect(dotButtons).toHaveLength(2);

    fireEvent.click(dotButtons[1]);
    expect(activeText(container)).toBe('B');
  });

  it('should call beforeChange and afterChange around a transition', () => {
    vi.useFakeTimers();
    const beforeChange = vi.fn();
    const afterChange = vi.fn();
    const ref = createRef<CarouselRef>();

    renderWithProvider(
      <Carousel
        ref={ref}
        dots={false}
        beforeChange={beforeChange}
        afterChange={afterChange}
      >
        <div>A</div>
        <div>B</div>
      </Carousel>,
    );

    act(() => ref.current?.goTo(1));
    expect(beforeChange).toHaveBeenCalledWith(0, 1);
    expect(afterChange).not.toHaveBeenCalled();

    settle();
    expect(afterChange).toHaveBeenCalledWith(1);
  });

  it('should support a multi-slide, non-infinite view (the CardWithSlider case)', () => {
    vi.useFakeTimers();
    const afterChange = vi.fn();
    const ref = createRef<CarouselRef>();
    const { container } = renderWithProvider(
      <Carousel
        ref={ref}
        effect="scrollx"
        slidesToShow={4}
        slidesToScroll={1}
        infinite={false}
        dots={false}
        afterChange={afterChange}
      >
        <div>1</div>
        <div>2</div>
        <div>3</div>
        <div>4</div>
        <div>5</div>
        <div>6</div>
      </Carousel>,
    );

    // 4 slides visible from the start
    expect(activeTexts(container)).toEqual(['1', '2', '3', '4']);

    // prev() at the start clamps — no transition
    act(() => ref.current?.prev());
    settle();
    expect(afterChange).not.toHaveBeenCalled();

    // next() advances one slide
    act(() => ref.current?.next());
    settle();
    expect(afterChange).toHaveBeenLastCalledWith(1);

    // max start index = count(6) - slidesToShow(4) = 2; further next() clamps
    act(() => ref.current?.next());
    settle();
    expect(afterChange).toHaveBeenLastCalledWith(2);
    expect(activeTexts(container)).toEqual(['3', '4', '5', '6']);

    afterChange.mockClear();
    act(() => ref.current?.next());
    settle();
    expect(afterChange).not.toHaveBeenCalled();
  });

  it('should not render dots for a single slide', () => {
    const { container } = renderWithProvider(
      <Carousel>
        <div>Only</div>
      </Carousel>,
    );

    expect(container.querySelector('.ds-carousel-dots')).toBeNull();
  });

  describe('infinite scrollx loop', () => {
    const renderLoop = (
      props: Partial<React.ComponentProps<typeof Carousel>> = {},
    ) => {
      const ref = createRef<CarouselRef>();
      const utils = renderWithProvider(
        <Carousel ref={ref} dots={false} {...props}>
          <div>A</div>
          <div>B</div>
          <div>C</div>
        </Carousel>,
      );
      return { ref, ...utils };
    };

    it('should surround the real slides with hidden clones', () => {
      const { container } = renderLoop();

      // slidesToShow(1) + slidesToScroll(1) clones on each side
      expect(clones(container)).toHaveLength(4);
      expect(realSlides(container)).toHaveLength(3);
      clones(container).forEach((clone) => {
        expect(clone.getAttribute('aria-hidden')).toBe('true');
        expect(clone.hasAttribute('inert')).toBe(true);
        expect(clone.classList.contains('ds-carousel-slide-active')).toBe(false);
      });
      expect(allSlides(container).map((el) => el.textContent)).toEqual([
        'B',
        'C',
        'A',
        'B',
        'C',
        'A',
        'B',
      ]);
    });

    it('should keep sliding forward from the last slide onto the first', () => {
      vi.useFakeTimers();
      const beforeChange = vi.fn();
      const afterChange = vi.fn();
      const { ref, container } = renderLoop({ beforeChange, afterChange });

      act(() => ref.current?.goTo(2));
      settle();
      const lastOffset = trackOffset(container);

      act(() => ref.current?.next());
      expect(beforeChange).toHaveBeenLastCalledWith(2, 0);
      expect(trackOffset(container)).toBeGreaterThan(lastOffset);
      expect(activeText(container)).toBe('A');
      expect(afterChange).not.toHaveBeenCalledWith(0);

      settle();
      expect(afterChange).toHaveBeenLastCalledWith(0);
      // Back on the real first slide, with the transition re-enabled.
      expect(trackOffset(container)).toBeLessThan(lastOffset);
      expect(trackStyle(container).transition).not.toBe('none');
    });

    it('should keep sliding backward from the first slide onto the last', () => {
      vi.useFakeTimers();
      const afterChange = vi.fn();
      const { ref, container } = renderLoop({ afterChange });
      const firstOffset = trackOffset(container);

      act(() => ref.current?.prev());
      expect(trackOffset(container)).toBeLessThan(firstOffset);
      expect(activeText(container)).toBe('C');

      settle();
      expect(afterChange).toHaveBeenLastCalledWith(2);
      expect(trackOffset(container)).toBeGreaterThan(firstOffset);
    });

    it('should ignore navigation while a wrap is in flight', () => {
      vi.useFakeTimers();
      const beforeChange = vi.fn();
      const { ref, container } = renderLoop({ beforeChange });

      act(() => ref.current?.prev());
      act(() => ref.current?.prev());
      act(() => ref.current?.goTo(1));
      expect(beforeChange).toHaveBeenCalledTimes(1);

      settle();
      expect(activeText(container)).toBe('C');

      act(() => ref.current?.prev());
      expect(beforeChange).toHaveBeenCalledTimes(2);
      expect(activeText(container)).toBe('B');
    });

    it('should jump straight to the target on goTo instead of looping', () => {
      vi.useFakeTimers();
      const { ref, container } = renderLoop();
      const firstOffset = trackOffset(container);

      act(() => ref.current?.goTo(2));
      expect(trackOffset(container)).toBeGreaterThan(firstOffset);
      settle();

      act(() => ref.current?.goTo(0));
      expect(trackOffset(container)).toBe(firstOffset);
    });

    const renderMultiLoop = () => {
      const ref = createRef<CarouselRef>();
      const utils = renderWithProvider(
        <Carousel ref={ref} dots={false} slidesToShow={3}>
          <div>1</div>
          <div>2</div>
          <div>3</div>
          <div>4</div>
          <div>5</div>
        </Carousel>,
      );
      return { ref, ...utils };
    };

    it('should fill a multi-slide view across the wrap with clones', () => {
      vi.useFakeTimers();
      const { ref, container } = renderMultiLoop();

      expect(clones(container)).toHaveLength(8);

      act(() => ref.current?.goTo(4));
      settle();
      const active = Array.from(
        container.querySelectorAll('.ds-carousel-slide-active'),
      );
      expect(active.map((el) => el.textContent)).toEqual(['5', '1', '2']);
      expect(
        active.map((el) => el.classList.contains('ds-carousel-slide-clone')),
      ).toEqual([false, true, true]);
    });

    it('should mark only the slides in the visible slots as in view', () => {
      vi.useFakeTimers();
      const { ref, container } = renderMultiLoop();

      act(() => ref.current?.goTo(3));
      settle();

      const slides = allSlides(container);
      const inView = slides.filter((el) => !el.hasAttribute('inert'));
      expect(inView.map((el) => el.textContent)).toEqual(['4', '5', '1']);
      inView.forEach((el) => {
        expect(el.classList.contains('ds-carousel-slide-active')).toBe(true);
        expect(el.getAttribute('aria-hidden')).toBe('false');
      });
      slides
        .filter((el) => el.hasAttribute('inert'))
        .forEach((el) => {
          expect(el.classList.contains('ds-carousel-slide-active')).toBe(false);
          expect(el.getAttribute('aria-hidden')).toBe('true');
        });

      // The real first slide is off-screen to the left while its clone is shown.
      const realFirst = realSlides(container)[0];
      expect(realFirst.hasAttribute('inert')).toBe(true);
    });

    it('should autoplay forward through the wrap', () => {
      vi.useFakeTimers();
      const { container } = renderLoop({ autoplay: true, autoplaySpeed: 3000 });

      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(activeText(container)).toBe('B');

      act(() => {
        vi.advanceTimersByTime(6000);
      });
      expect(activeText(container)).toBe('A');
      settle();
      expect(activeTexts(container)).toEqual(['A']);
    });

    it('should restart the autoplay countdown after a manual move', () => {
      vi.useFakeTimers();
      const { ref, container } = renderLoop({
        autoplay: true,
        autoplaySpeed: 3000,
      });

      act(() => {
        vi.advanceTimersByTime(2900);
      });
      act(() => ref.current?.goTo(2));
      settle();
      expect(activeText(container)).toBe('C');

      act(() => {
        vi.advanceTimersByTime(2499);
      });
      expect(activeText(container)).toBe('C');

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(activeText(container)).toBe('A');
    });

    it('should apply two next() calls made in the same tick', () => {
      vi.useFakeTimers();
      const beforeChange = vi.fn();
      const { ref, container } = renderLoop({ beforeChange });

      act(() => {
        ref.current?.next();
        ref.current?.next();
      });
      expect(beforeChange.mock.calls).toEqual([
        [0, 1],
        [1, 2],
      ]);

      settle();
      expect(activeText(container)).toBe('C');
    });
  });

  it('should make the inactive slides inert when not looping', () => {
    const { container } = renderWithProvider(
      <Carousel effect="fade">
        <div>A</div>
        <div>B</div>
      </Carousel>,
    );

    expect(
      allSlides(container).map((el) => el.hasAttribute('inert')),
    ).toEqual([false, true]);
  });

  it('should render no clones when not looping', () => {
    const { container } = renderWithProvider(
      <>
        <Carousel infinite={false}>
          <div>A</div>
          <div>B</div>
        </Carousel>
        <Carousel effect="fade">
          <div>A</div>
          <div>B</div>
        </Carousel>
        <Carousel slidesToShow={3}>
          <div>A</div>
          <div>B</div>
        </Carousel>
      </>,
    );

    expect(clones(container)).toHaveLength(0);
  });

  describe('autoplay pause', () => {
    const AUTOPLAY_SPEED = 1000;

    const renderAutoplay = () => {
      const beforeChange = vi.fn();
      const utils = renderWithProvider(
        <>
          <Carousel
            autoplay
            autoplaySpeed={AUTOPLAY_SPEED}
            dots={false}
            beforeChange={beforeChange}
          >
            <button type="button">A</button>
            <button type="button">B</button>
            <button type="button">C</button>
          </Carousel>
          <button type="button">Outside</button>
        </>,
      );
      const root = utils.container.querySelector('.ds-carousel') as HTMLElement;
      const focusSlide = (text: string): void =>
        act(() => {
          utils
            .getByText(text, {
              selector: '.ds-carousel-slide:not(.ds-carousel-slide-clone) button',
            })
            .focus();
        });
      return { root, beforeChange, focusSlide, ...utils };
    };

    const tick = (ms: number): void => {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
    };

    it('should advance on its own when nothing is over or inside it', () => {
      vi.useFakeTimers();
      const { beforeChange } = renderAutoplay();

      tick(AUTOPLAY_SPEED);
      expect(beforeChange).toHaveBeenCalledTimes(1);
      expect(beforeChange).toHaveBeenCalledWith(0, 1);
    });

    it('should pause while the pointer is over the carousel', () => {
      vi.useFakeTimers();
      const { root, beforeChange } = renderAutoplay();

      fireEvent.mouseEnter(root);
      tick(AUTOPLAY_SPEED * 5);
      expect(beforeChange).not.toHaveBeenCalled();
    });

    it('should resume with a full countdown when the pointer leaves', () => {
      vi.useFakeTimers();
      const { root, beforeChange } = renderAutoplay();

      tick(AUTOPLAY_SPEED - 100);
      fireEvent.mouseEnter(root);
      tick(AUTOPLAY_SPEED);
      fireEvent.mouseLeave(root);

      tick(AUTOPLAY_SPEED - 1);
      expect(beforeChange).not.toHaveBeenCalled();

      tick(1);
      expect(beforeChange).toHaveBeenCalledTimes(1);
    });

    it('should pause while focus is inside, also when it moves between slides', () => {
      vi.useFakeTimers();
      const { beforeChange, focusSlide } = renderAutoplay();

      focusSlide('A');
      tick(AUTOPLAY_SPEED * 2);
      focusSlide('B');
      tick(AUTOPLAY_SPEED * 2);
      expect(beforeChange).not.toHaveBeenCalled();
    });

    it('should resume when focus leaves the carousel', () => {
      vi.useFakeTimers();
      const { beforeChange, focusSlide, getByText } = renderAutoplay();

      focusSlide('A');
      tick(AUTOPLAY_SPEED * 2);
      act(() => getByText('Outside').focus());
      expect(beforeChange).not.toHaveBeenCalled();

      tick(AUTOPLAY_SPEED);
      expect(beforeChange).toHaveBeenCalledTimes(1);
    });

    it('should stay paused while focus is inside after the pointer leaves', () => {
      vi.useFakeTimers();
      const { root, beforeChange, focusSlide } = renderAutoplay();

      fireEvent.mouseEnter(root);
      focusSlide('A');
      fireEvent.mouseLeave(root);
      tick(AUTOPLAY_SPEED * 2);
      expect(beforeChange).not.toHaveBeenCalled();
    });
  });
});
