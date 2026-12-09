import {
  type AnimationEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  FADE_FALLBACK_SLACK_MS,
  FADE_IN_MS,
  FADE_OUT_MS,
  REDUCED_MOTION_QUERY,
} from '../Banner.const';
import type { CrossFade, CrossFadePhase } from '../Banner.types';

const PHASE_DURATION_MS: Record<Exclude<CrossFadePhase, 'idle'>, number> = {
  out: FADE_OUT_MS,
  in: FADE_IN_MS,
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches);

/**
 * Cross-fades between values of `target`: the displayed value fades out, is swapped for the
 * latest target, then fades in. With reduced motion the swap is immediate.
 */
export const useCrossFade = <Value>(target: Value): CrossFade<Value> => {
  const [displayed, setDisplayed] = useState(target);
  const [phase, setPhase] = useState<CrossFadePhase>('idle');
  const phaseRef = useRef(phase);
  const targetRef = useRef(target);
  targetRef.current = target;

  const goTo = useCallback((nextPhase: CrossFadePhase) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  // Completes `from` only if it is still the current phase, so the fallback timer and
  // `animationend` cannot both advance the same phase.
  const completePhase = useCallback(
    (from: CrossFadePhase) => {
      if (phaseRef.current !== from) {
        return;
      }
      if (from === 'out') {
        setDisplayed(targetRef.current);
        goTo('in');
        return;
      }
      goTo('idle');
    },
    [goTo],
  );

  const onAnimationEnd = (event: AnimationEvent<HTMLElement>) => {
    if (event.target === event.currentTarget) {
      completePhase(phase);
    }
  };

  useEffect(() => {
    if (phase !== 'idle' || Object.is(target, displayed)) {
      return;
    }
    if (prefersReducedMotion()) {
      setDisplayed(target);
      return;
    }
    goTo('out');
  }, [target, displayed, phase, goTo]);

  useEffect(() => {
    if (phase === 'idle') {
      return undefined;
    }
    const timer = setTimeout(
      () => completePhase(phase),
      PHASE_DURATION_MS[phase] + FADE_FALLBACK_SLACK_MS,
    );
    return () => clearTimeout(timer);
  }, [phase, completePhase]);

  return { displayed, phase, onAnimationEnd };
};
