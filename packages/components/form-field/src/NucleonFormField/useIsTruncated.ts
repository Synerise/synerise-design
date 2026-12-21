import { useLayoutEffect, useState } from 'react';

const TEXT_SELECTOR = '[data-slot="label-text"]';

/**
 * Whether the Label's name overflows its box. Returns a ref callback for the label and the
 * answer, measured again when `content` changes or the name's box resizes.
 */
export const useIsTruncated = (content: unknown) => {
  const [label, setLabel] = useState<HTMLElement | null>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: content changes what overflows
  useLayoutEffect(() => {
    const text = label?.querySelector<HTMLElement>(TEXT_SELECTOR);
    if (!text) {
      return undefined;
    }
    const measure = () => setIsTruncated(text.scrollWidth > text.clientWidth);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    return () => observer.disconnect();
  }, [label, content]);

  return [setLabel, isTruncated] as const;
};
