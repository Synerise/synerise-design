import { tokens as darkTokens } from '@synerise/ds-tokens/dark';
import { cssText as lightCssText, tokens as lightTokens } from '@synerise/ds-tokens/light';
import nucleonTokens from '@synerise/nucleon-tokens/tokens.json';
import nucleonVariables from '@synerise/nucleon-tokens/variables.json';

import { DESIGN_BRIDGE, type DsColorToken } from '../designBridge';
import {
  getBridgeCssText,
  getBridgedTokens,
  getLayerCssText,
  NUCLEON_LAYER_Z_INDEX,
  parseTokenReferences,
} from '../designBridge.utils';
import vars from '../../variables';
import { NUCLEON_COLORS } from '../nucleonColors';

type NucleonTokenFile = {
  tokens: Record<string, { type: string; light: string; dark: string }>;
};

describe('DESIGN_BRIDGE', () => {
  it.each(Object.keys(DESIGN_BRIDGE))('%s is a DS token in both themes', (dsToken) => {
    expect(lightTokens).toHaveProperty([dsToken]);
    expect(darkTokens).toHaveProperty([dsToken]);
  });

  it('points only at variables the Nucleon tokens package defines', () => {
    const missing = Object.values(DESIGN_BRIDGE)
      .map(([nucleon]) => `--nucleon-${nucleon}`)
      .filter((variable) => !nucleonVariables.includes(variable));

    expect(missing).toEqual([]);
  });
});

describe('NUCLEON_COLORS', () => {
  it('matches the installed @synerise/nucleon-tokens (run scripts/generate-nucleon-colors.mjs)', () => {
    const { tokens } = nucleonTokens as NucleonTokenFile;
    const colors = Object.entries(tokens).filter(([, token]) => token.type === 'color');

    expect(NUCLEON_COLORS).toEqual({
      light: Object.fromEntries(colors.map(([name, token]) => [name, token.light])),
      dark: Object.fromEntries(colors.map(([name, token]) => [name, token.dark])),
    });
  });
});

describe('getBridgeCssText', () => {
  it('redirects each bridged token to its Nucleon variable', () => {
    const cssText = getBridgeCssText({
      '--ds-color-text-base-default': ['foreground', 'role'],
    } as Record<DsColorToken, readonly ['foreground', 'role']>);

    expect(cssText).toBe('--ds-color-text-base-default: var(--nucleon-foreground);');
  });
});

describe('getLayerCssText', () => {
  it('sets each Nucleon layer property to its value', () => {
    expect(getLayerCssText({ '--nc-popup-z-index': '10' })).toBe(
      '--nc-popup-z-index: 10;',
    );
  });

  it('lifts every Nucleon layer over the legacy modal, tooltips over menus', () => {
    const modal = Number(vars.variables['zindex-modal']);
    const { '--nc-dialog-z-index': dialog, ...floating } = NUCLEON_LAYER_Z_INDEX;

    expect(Number(dialog)).toBe(modal);
    for (const zIndex of Object.values(floating)) {
      expect(Number(zIndex)).toBeGreaterThan(modal);
    }
    expect(Number(NUCLEON_LAYER_Z_INDEX['--nc-tooltip-z-index'])).toBeGreaterThan(
      Number(NUCLEON_LAYER_Z_INDEX['--nc-popup-z-index']),
    );
  });

  it('lifts toasts to the tooltip layer, above every legacy overlay of a modal', () => {
    expect(NUCLEON_LAYER_Z_INDEX['--nc-toast-z-index']).toBe(
      vars.variables['zindex-tooltip'],
    );
  });
});

describe('parseTokenReferences', () => {
  it('reads var() references and skips plain values', () => {
    expect(
      parseTokenReferences('--a: #fff;\n  --b: var(--a);\n--c: var(--b) ;'),
    ).toEqual({ '--b': '--a', '--c': '--b' });
  });
});

describe('getBridgedTokens', () => {
  const bridge = {
    '--ds-color-text-base-default': ['foreground', 'role'],
  } as const;
  const tokens = {
    '--ds-color-grey-800': '#384350',
    '--ds-color-text-base-default': '#384350',
    '--ds-card-header-title': '#384350',
    '--ds-color-custom-600': '#0b68ff',
  };
  const cssText = `--ds-color-text-base-default: var(--ds-color-grey-800);
    --ds-card-header-title: var(--ds-color-text-base-default);`;

  it('gives a bridged token and the module tokens that chain to it the Nucleon value', () => {
    const bridged = getBridgedTokens(tokens, cssText, 'light', bridge);

    expect(bridged['--ds-color-text-base-default']).toBe(NUCLEON_COLORS.light.foreground);
    expect(bridged['--ds-card-header-title']).toBe(NUCLEON_COLORS.light.foreground);
  });

  it('keeps tokens outside the bridge, primitives included', () => {
    const bridged = getBridgedTokens(tokens, cssText, 'light', bridge);

    expect(bridged['--ds-color-grey-800']).toBe('#384350');
    expect(bridged['--ds-color-custom-600']).toBe('#0b68ff');
  });

  it('takes the dark Nucleon value in dark mode', () => {
    const bridged = getBridgedTokens(tokens, cssText, 'dark', bridge);

    expect(bridged['--ds-card-header-title']).toBe(NUCLEON_COLORS.dark.foreground);
  });

  it('resolves the real module tokens through the shipped chain', () => {
    const bridged = getBridgedTokens(lightTokens, lightCssText, 'light');

    expect(bridged['--ds-card-header-title']).toBe(NUCLEON_COLORS.light.foreground);
  });
});
