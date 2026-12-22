import { TOASTER_DEFAULTS } from '../constants';
import type { ToasterProps } from '../Toaster.types';

type NucleonToasterOptions = {
  /** Nucleon's provider `timeout`; absent keeps Nucleon's default. */
  timeout?: number;
  /** The legacy `containerStyle.zIndex`, set as the viewport's `--nc-toast-z-index`. */
  zIndex?: string;
  /** The toaster options Nucleon has no place for, for the `[nucleon-compat]` warning. */
  dropped: string[];
};

const NUCLEON_POSITION = 'bottom-left';
const HANDLED_STYLE_KEYS = new Set(['zIndex']);
const HANDLED_TOAST_OPTIONS = new Set(['duration', 'removeDelay']);

const differsFromDefault = (key: string, value: unknown): boolean =>
  value !== (TOASTER_DEFAULTS.containerStyle as Record<string, unknown>)[key];

/** A legacy duration as a Nucleon timeout: Infinity keeps the toast, as 0 does in Nucleon. */
export const toNucleonTimeout = (duration: number): number =>
  Number.isFinite(duration) ? duration : 0;

/**
 * Reads the legacy react-hot-toast options for Nucleon's ToastProvider. TOASTER_DEFAULTS' own values
 * (bottom-left, its gutter, padding and removeDelay) describe what Nucleon draws anyway, so only a
 * value that departs from them is reported as dropped.
 */
export const toNucleonToasterOptions = (
  options: Partial<ToasterProps>,
): NucleonToasterOptions => {
  const dropped: string[] = [];
  if (options.position !== undefined && options.position !== NUCLEON_POSITION) {
    dropped.push('position');
  }
  if (
    options.gutter !== undefined &&
    options.gutter !== TOASTER_DEFAULTS.gutter
  ) {
    dropped.push('gutter');
  }
  if (options.reverseOrder) {
    dropped.push('reverseOrder');
  }
  for (const [key, value] of Object.entries(options.containerStyle ?? {})) {
    if (!HANDLED_STYLE_KEYS.has(key) && differsFromDefault(key, value)) {
      dropped.push(`containerStyle.${key}`);
    }
  }
  for (const key of Object.keys(options.toastOptions ?? {})) {
    if (!HANDLED_TOAST_OPTIONS.has(key)) {
      dropped.push(`toastOptions.${key}`);
    }
  }
  if (options.containerClassName !== undefined) {
    dropped.push('containerClassName');
  }
  if (options.toasterId !== undefined) {
    dropped.push('toasterId');
  }
  if (options.children !== undefined) {
    dropped.push('children');
  }

  const duration = options.toastOptions?.duration;
  const zIndex = options.containerStyle?.zIndex;
  return {
    ...(duration !== undefined && { timeout: toNucleonTimeout(duration) }),
    ...(zIndex !== undefined && { zIndex: String(zIndex) }),
    dropped,
  };
};
