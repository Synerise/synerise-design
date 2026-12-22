type Props = Record<string, unknown>;
type Handler = (...args: unknown[]) => unknown;

const isHandlerKey = (key: string) => /^on[A-Z]/.test(key);

const isHandler = (value: unknown): value is Handler =>
  typeof value === 'function';

const chainHandlers =
  (first: Handler, second: Handler): Handler =>
  (...args) => {
    first(...args);
    second(...args);
  };

export const mergeTriggerProps = <TriggerProps extends Props>(
  triggerProps: TriggerProps,
  childProps: Props,
): TriggerProps => {
  const merged: Props = { ...triggerProps };

  for (const [key, childValue] of Object.entries(childProps)) {
    if (childValue === undefined) {
      continue;
    }
    const triggerValue = merged[key];
    merged[key] =
      isHandlerKey(key) && isHandler(triggerValue) && isHandler(childValue)
        ? chainHandlers(childValue, triggerValue)
        : childValue;
  }

  return merged as TriggerProps;
};
