type Props = Record<string, unknown>;
type Handler = (...args: unknown[]) => unknown;

const isHandler = (key: string, value: unknown): value is Handler =>
  /^on[A-Z]/.test(key) && typeof value === 'function';

/**
 * ds-popover's rule for an `asChild` trigger, applied where the legacy fallback hands the popover's
 * trigger props on to the caller's element: the element's props win, its handlers run first and
 * the popover's still run, and an explicit `undefined` keeps the popover's value.
 */
export const mergeTriggerProps = (trigger: Props, own: Props): Props => {
  const merged: Props = { ...trigger };
  for (const [key, ownValue] of Object.entries(own)) {
    if (ownValue === undefined) {
      continue;
    }
    const triggerValue = merged[key];
    merged[key] =
      isHandler(key, ownValue) && isHandler(key, triggerValue)
        ? (...args: unknown[]) => {
            ownValue(...args);
            triggerValue(...args);
          }
        : ownValue;
  }
  return merged;
};
