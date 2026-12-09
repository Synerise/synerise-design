import type { BannerVariant } from './Banner.types';

export const DEFAULT_VARIANT: BannerVariant = 'outlined';
export const ICON_SIZE_PX = 30;
export const DEFAULT_LABEL_COLOR = 'var(--ds-color-text-neutral-default)';

export const FADE_OUT_MS = 120;
export const FADE_IN_MS = 160;
// Finishes a fade phase when `animationend` never arrives (hidden tab, display: none).
export const FADE_FALLBACK_SLACK_MS = 50;
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
