import React, {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { ThemeProvider as ThemeProviderBase } from 'styled-components';

import {
  cssText as darkCssText,
  tokens as darkTokens,
} from '@synerise/ds-tokens/dark';
import {
  cssText as lightCssText,
  tokens as lightTokens,
} from '@synerise/ds-tokens/light';
// The Nucleon theme comes with any styles entry; Icon's is the smallest, and every adapter
// loads it anyway. A bare `tokens.css` import would need the `exports` map, which some
// consumers' bundlers ignore.
import '@synerise/nucleon/Icon/styles';

import { type Design, DesignContext } from './DesignContext';
import {
  DESIGN_ATTRIBUTE,
  GlobalDesignBridgeStyles,
  getBridgedTokens,
} from './designBridge';
import { GlobalResetStyles } from './GlobalResetStyles';
import { GlobalTokenStyles } from './GlobalTokenStyles';
import dsTheme, { getColorsOrder, type ThemePropsVars } from './theme';

export type ThemeMode = 'light' | 'dark' | 'system';

export type ThemeProviderProps = {
  theme?: ThemePropsVars;
  /**
   * Colour scheme to apply. The provider is stateless — the consuming app owns the
   * preference (localStorage, user setting, OS default) and passes it here.
   * - `'light'` / `'dark'` — force that scheme.
   * - `'system'` — follow the OS `prefers-color-scheme` and react to changes.
   * - omitted — the provider does not touch `data-ds-theme`; the app may set the
   *   attribute itself (both themes are always present in the injected CSS), and
   *   `theme.tokens` follows it.
   *
   * Only the outermost provider applies it: a nested provider follows the document mode.
   */
  mode?: ThemeMode;
  /**
   * Which implementation the ds-* components render. `'nucleon'` switches every adapted
   * component to its Nucleon adapter and redirects the DS colour tokens to Nucleon's (the
   * design bridge); `theme.palette` and `theme.variable()` keep their legacy values.
   *
   * Only the outermost provider applies it: a nested provider follows the document design.
   * @default 'legacy'
   */
  design?: Design;
  children?: ReactNode;
};

type ResolvedMode = 'light' | 'dark';

const THEME_ATTRIBUTE = 'data-ds-theme';
const NUCLEON_THEME_ATTRIBUTE = 'data-nucleon-theme';

// The resolved mode of the outermost provider. Theming is document-level, so a nested
// provider neither injects the token CSS again nor touches the attribute: it follows this.
const DocumentModeContext = createContext<ResolvedMode | null>(null);

// Layout effect on the client so the attribute and theme.tokens settle before paint; plain
// effect on the server, where neither runs and useLayoutEffect would warn.
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

const readDocumentMode = (): ResolvedMode =>
  document.documentElement.getAttribute(THEME_ATTRIBUTE) === 'dark'
    ? 'dark'
    : 'light';

// Separate React roots (an app shell and each micro-frontend) are each outermost, so they
// share these attributes: counted per name and value, the last holder removes it.
const documentAttributeHolders = new Map<string, number>();

// Sets an attribute on <html> while `value` is given, and removes it only once no provider
// holds that value and the document still carries it.
const useDocumentAttribute = (name: string, value: string | null): void => {
  useIsomorphicLayoutEffect(() => {
    if (value === null) {
      return undefined;
    }
    const key = `${name}=${value}`;
    const root = document.documentElement;
    documentAttributeHolders.set(
      key,
      (documentAttributeHolders.get(key) ?? 0) + 1,
    );
    root.setAttribute(name, value);
    return () => {
      const holders = (documentAttributeHolders.get(key) ?? 1) - 1;
      if (holders > 0) {
        documentAttributeHolders.set(key, holders);
        return;
      }
      documentAttributeHolders.delete(key);
      if (root.getAttribute(name) === value) {
        root.removeAttribute(name);
      }
    };
  }, [name, value]);
};

const ThemeProvider = ({
  theme = dsTheme,
  mode,
  design,
  children,
}: ThemeProviderProps) => {
  const outerMode = useContext(DocumentModeContext);
  const outerDesign = useContext(DesignContext);
  const isRoot = outerMode === null;
  const resolvedDesign: Design = isRoot
    ? (design ?? 'legacy')
    : (outerDesign ?? 'legacy');
  const isNucleon = resolvedDesign === 'nucleon';
  // 'system' and an app-owned attribute start as light so server and client render the
  // same markup; the layout effect below corrects them before the first paint.
  const [rootMode, setRootMode] = useState<ResolvedMode>(
    mode === 'dark' ? 'dark' : 'light',
  );

  useIsomorphicLayoutEffect(() => {
    if (!isRoot) {
      return undefined;
    }
    if (mode === 'light' || mode === 'dark') {
      setRootMode(mode);
      return undefined;
    }
    if (mode === 'system') {
      if (typeof window.matchMedia !== 'function') {
        setRootMode('light');
        return undefined;
      }
      const query = window.matchMedia('(prefers-color-scheme: dark)');
      const sync = (): void => setRootMode(query.matches ? 'dark' : 'light');
      sync();
      query.addEventListener('change', sync);
      return () => query.removeEventListener('change', sync);
    }
    const sync = (): void => setRootMode(readDocumentMode());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [THEME_ATTRIBUTE],
    });
    return () => observer.disconnect();
  }, [isRoot, mode]);

  // Reflect the resolved scheme on <html> so the dark CSS block — and every portaled
  // overlay, which renders to document.body — picks it up. Only when mode is controlled:
  // an app that omits `mode` owns the attribute itself.
  useDocumentAttribute(THEME_ATTRIBUTE, isRoot && mode ? rootMode : null);

  const resolvedMode = outerMode ?? rootMode;

  useDocumentAttribute(
    DESIGN_ATTRIBUTE,
    isRoot && isNucleon ? 'nucleon' : null,
  );
  // Nucleon's dark theme has its own attribute; it follows the DS one under the bridge.
  useDocumentAttribute(
    NUCLEON_THEME_ATTRIBUTE,
    isRoot && isNucleon ? rootMode : null,
  );

  const mergedTheme = useMemo(() => {
    const modeTokens = resolvedMode === 'dark' ? darkTokens : lightTokens;
    // The dark CSS redefines only the semantic tier; module tokens keep their light chain.
    const modeCssText =
      resolvedMode === 'dark'
        ? `${lightCssText}\n${darkCssText}`
        : lightCssText;
    const activeTokens = isNucleon
      ? getBridgedTokens(modeTokens, modeCssText, resolvedMode)
      : modeTokens;
    const ownColorsOrder =
      theme?.colorsOrder && theme.colorsOrder !== dsTheme.colorsOrder
        ? theme.colorsOrder
        : undefined;
    return {
      ...dsTheme,
      ...theme,
      tokens: activeTokens,
      // Resolved from the active mode's tokens so chart palettes follow a dark-mode
      // switch. A caller-supplied colorsOrder still wins; the default one, which a
      // spread of `theme` carries along, does not count as caller-supplied.
      colorsOrder: ownColorsOrder ?? getColorsOrder(activeTokens),
    };
  }, [theme, resolvedMode, isNucleon]);

  return (
    <DocumentModeContext.Provider value={resolvedMode}>
      <DesignContext.Provider value={resolvedDesign}>
        <ThemeProviderBase theme={mergedTheme}>
          {isRoot && (
            <>
              <GlobalTokenStyles />
              {isNucleon && <GlobalDesignBridgeStyles />}
              <GlobalResetStyles />
            </>
          )}
          {children}
        </ThemeProviderBase>
      </DesignContext.Provider>
    </DocumentModeContext.Provider>
  );
};

export default ThemeProvider;
