import { createContext, useContext } from 'react';

/** Which implementation the ds-* components render: their own, or their Nucleon adapter. */
export type Design = 'legacy' | 'nucleon';

// Set by the outermost ThemeProvider only; a nested provider follows it, as it does for `mode`.
export const DesignContext = createContext<Design | null>(null);

export const useDesign = (): Design => useContext(DesignContext) ?? 'legacy';
