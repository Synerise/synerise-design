const warnedKeys = new Set<string>();

/**
 * Tells a developer, once per component and prop, that a legacy prop has no Nucleon equivalent
 * and what the adapter did with it. Not gated on NODE_ENV: the library build inlines it, which
 * would make a development-only check dead code for consumers.
 */
export const designCompatWarning = (
  component: string,
  prop: string,
  message: string,
): void => {
  const key = `${component}.${prop}`;
  if (warnedKeys.has(key)) {
    return;
  }
  warnedKeys.add(key);
  // biome-ignore lint/suspicious/noConsole: migration diagnostic for a legacy prop Nucleon drops
  console.warn(`[nucleon-compat] ${component} ${prop}: ${message}`);
};
