import React from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import {
  FADE_FALLBACK_SLACK_MS,
  FADE_IN_MS,
  FADE_OUT_MS,
} from '../Banner.const';
import { useCrossFade } from '../hooks';

const mockReducedMotion = (reduce: boolean) => {
  vi.mocked(window.matchMedia).mockImplementation(
    (query: string) =>
      ({
        matches: reduce,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as MediaQueryList,
  );
};

const Probe = ({ target }: { target: boolean }) => {
  const { displayed, phase, onAnimationEnd } = useCrossFade(target);
  return (
    <div data-testid="surface" onAnimationEnd={onAnimationEnd}>
      <span data-testid="child">{`${displayed}:${phase}`}</span>
    </div>
  );
};

const state = () => screen.getByTestId('child').textContent;
const endAnimation = () => fireEvent.animationEnd(screen.getByTestId('surface'));

describe('useCrossFade', () => {
  beforeEach(() => {
    mockReducedMotion(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts idle with the target displayed', () => {
    render(<Probe target={false} />);

    expect(state()).toBe('false:idle');
  });

  it('fades out, swaps, fades in, then rests', () => {
    const { rerender } = render(<Probe target={false} />);

    rerender(<Probe target />);
    expect(state()).toBe('false:out');

    endAnimation();
    expect(state()).toBe('true:in');

    endAnimation();
    expect(state()).toBe('true:idle');
  });

  it('ignores animationend bubbling from a child', () => {
    const { rerender } = render(<Probe target={false} />);

    rerender(<Probe target />);
    fireEvent.animationEnd(screen.getByTestId('child'));

    expect(state()).toBe('false:out');
  });

  it('finishes each phase on a timer when animationend never fires', () => {
    vi.useFakeTimers();
    const { rerender } = render(<Probe target={false} />);

    rerender(<Probe target />);
    act(() => {
      vi.advanceTimersByTime(FADE_OUT_MS + 100);
    });
    expect(state()).toBe('true:in');

    act(() => {
      vi.advanceTimersByTime(FADE_IN_MS + 100);
    });
    expect(state()).toBe('true:idle');
  });

  it('does not double-complete when the timer and animationend both fire', () => {
    vi.useFakeTimers();
    const { rerender } = render(<Probe target={false} />);

    rerender(<Probe target />);
    endAnimation();
    // Past the cancelled fade-out timer, short of the fade-in's own fallback.
    act(() => {
      vi.advanceTimersByTime(FADE_OUT_MS + FADE_FALLBACK_SLACK_MS);
    });

    expect(state()).toBe('true:in');
  });

  it('settles on the latest target after a toggle back mid-fade', () => {
    const { rerender } = render(<Probe target={false} />);

    rerender(<Probe target />);
    rerender(<Probe target={false} />);
    endAnimation();
    expect(state()).toBe('false:in');

    endAnimation();
    expect(state()).toBe('false:idle');
  });

  it('fades again when the target changes during the fade-in', () => {
    const { rerender } = render(<Probe target={false} />);

    rerender(<Probe target />);
    endAnimation();
    rerender(<Probe target={false} />);
    endAnimation();

    expect(state()).toBe('true:out');
    endAnimation();
    expect(state()).toBe('false:in');
  });

  it('swaps at once with reduced motion', () => {
    mockReducedMotion(true);
    const { rerender } = render(<Probe target={false} />);

    rerender(<Probe target />);

    expect(state()).toBe('true:idle');
  });
});
