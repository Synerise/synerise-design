import vars from '../variables';
import {
  type BridgeEntry,
  DESIGN_BRIDGE,
  type DsColorToken,
} from './designBridge';
import { NUCLEON_COLORS } from './nucleonColors';

type TokenMap = { [key: string]: string };
type BridgeMap = Readonly<Record<DsColorToken, BridgeEntry>>;

export const DESIGN_ATTRIBUTE = 'data-ds-design';

/** One declaration per bridged token, pointing at the Nucleon variable so it follows dark mode. */
export const getBridgeCssText = (bridge: BridgeMap = DESIGN_BRIDGE): string =>
  Object.entries(bridge)
    .map(([dsToken, [nucleon]]) => `${dsToken}: var(--nucleon-${nucleon});`)
    .join('\n');

/**
 * Nucleon's per-layer z-index properties and the legacy stacking value each takes during the
 * migration. Nucleon layers stack at 50 by default, under a legacy ds-modal (991000); these lift
 * them to where the legacy overlay of the same role sits, so a Nucleon popup, menu or tooltip opened
 * in a legacy modal or drawer stays on top. Nucleon reads them from :root, where its layers portal.
 */
export const NUCLEON_LAYER_Z_INDEX: Readonly<Record<string, string>> = {
  '--nc-popup-z-index': vars.variables['zindex-dropdown'],
  '--nc-dropdown-menu-z-index': vars.variables['zindex-dropdown'],
  '--nc-select-z-index': vars.variables['zindex-dropdown'],
  '--nc-combobox-z-index': vars.variables['zindex-dropdown'],
  '--nc-tooltip-z-index': vars.variables['zindex-tooltip'],
  '--nc-dialog-z-index': vars.variables['zindex-modal'],
  // Toasts stack above every legacy overlay: a modal, its dropdowns and its tooltips.
  '--nc-toast-z-index': vars.variables['zindex-tooltip'],
};

/** One declaration per Nucleon layer property in `NUCLEON_LAYER_Z_INDEX`. */
export const getLayerCssText = (
  layers: Readonly<Record<string, string>> = NUCLEON_LAYER_Z_INDEX,
): string =>
  Object.entries(layers)
    .map(([property, zIndex]) => `${property}: ${zIndex};`)
    .join('\n');

const VAR_REFERENCE = /^var\((--[a-z0-9-]+)\)$/;

/** `--x: var(--y);` pairs of the token CSS, so a module token can be re-resolved through its chain. */
export const parseTokenReferences = (cssText: string): TokenMap => {
  const references: TokenMap = {};
  for (const line of cssText.split(/[;\n]/)) {
    const separator = line.indexOf(':');
    if (separator === -1) {
      continue;
    }
    const name = line.slice(0, separator).trim();
    const target = VAR_REFERENCE.exec(line.slice(separator + 1).trim());
    if (name.startsWith('--') && target) {
      references[name] = target[1];
    }
  }
  return references;
};

/**
 * The resolved token map under `design="nucleon"`: a bridged token takes its Nucleon value, and
 * every token whose var() chain passes through a bridged one takes that value too, so
 * `theme.tokens` agrees with the CSS in effect.
 */
export const getBridgedTokens = (
  tokens: TokenMap,
  cssText: string,
  mode: 'light' | 'dark',
  bridge: BridgeMap = DESIGN_BRIDGE,
): TokenMap => {
  const references = parseTokenReferences(cssText);
  const nucleon = NUCLEON_COLORS[mode];
  const bridgedValue = (name: string): string | undefined => {
    const visited = new Set<string>();
    let current: string | undefined = name;
    while (current && !visited.has(current)) {
      visited.add(current);
      const entry = bridge[current as DsColorToken];
      if (entry) {
        return nucleon[entry[0]];
      }
      current = references[current];
    }
    return undefined;
  };

  const bridged: TokenMap = {};
  for (const [name, value] of Object.entries(tokens)) {
    bridged[name] = bridgedValue(name) ?? value;
  }
  return bridged;
};
