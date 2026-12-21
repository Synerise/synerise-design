import React, { createContext, type ReactNode, useContext } from 'react';

import { type Design, DesignContext } from './DesignContext';

/** The design in effect where the outermost LegacyDesignScope was entered; undefined outside one. */
const OuterDesignContext = createContext<{ design: Design | null } | undefined>(
  undefined,
);

export type LegacyDesignScopeProps = {
  children?: ReactNode;
};

/**
 * Renders its subtree in the legacy design, whatever the document design. An adapter wraps its
 * legacy fallback in it, so the ds-* components the fallback renders stay legacy too. Content the
 * consumer passed in goes back to the outer design through `OuterDesignScope`.
 */
export const LegacyDesignScope = ({ children }: LegacyDesignScopeProps) => {
  const enclosingScope = useContext(OuterDesignContext);
  const design = useContext(DesignContext);
  return (
    <OuterDesignContext.Provider value={enclosingScope ?? { design }}>
      <DesignContext.Provider value="legacy">{children}</DesignContext.Provider>
    </OuterDesignContext.Provider>
  );
};

export type OuterDesignScopeProps = {
  children?: ReactNode;
};

/**
 * Gives consumer content inside a legacy fallback back the design that was in effect outside the
 * fallback's `LegacyDesignScope`. Outside a scope it changes nothing.
 */
export const OuterDesignScope = ({ children }: OuterDesignScopeProps) => {
  const scope = useContext(OuterDesignContext);
  if (!scope) {
    return <>{children}</>;
  }
  return (
    <OuterDesignContext.Provider value={undefined}>
      <DesignContext.Provider value={scope.design}>
        {children}
      </DesignContext.Provider>
    </OuterDesignContext.Provider>
  );
};

/**
 * Wraps consumer content rendered inside a legacy fallback in `OuterDesignScope`. Strings, numbers
 * and empty values pass through unchanged, so the legacy code's type checks still see them.
 */
export const withOuterDesign = (node: ReactNode): ReactNode =>
  typeof node === 'object' && node !== null ? (
    <OuterDesignScope>{node}</OuterDesignScope>
  ) : (
    node
  );
