import { createGlobalStyle } from 'styled-components';

import {
  DESIGN_ATTRIBUTE,
  getBridgeCssText,
  getLayerCssText,
} from './designBridge.utils';

const bridgeCssText = getBridgeCssText();
const layerCssText = getLayerCssText();

// Outranks both selectors that set the DS tokens, :root and [data-ds-theme='dark']. No dark copy
// is needed: the Nucleon variables it points at switch with data-nucleon-theme. It also lifts the
// Nucleon layers over the legacy modal (NUCLEON_LAYER_Z_INDEX).
export const GlobalDesignBridgeStyles = createGlobalStyle`
  :root[${DESIGN_ATTRIBUTE}='nucleon'] {
    ${bridgeCssText}
    ${layerCssText}
  }

  /* Nucleon's toast viewport declares its own --nc-toast-layer, which a :root property cannot reach,
     so the lift is set on the viewport itself. */
  :root[${DESIGN_ATTRIBUTE}='nucleon'] [data-slot='toast-viewport'] {
    --nc-toast-layer: var(--nc-toast-z-index);
  }

  /* Nucleon's Icon fills its glyph with currentColor; a ds-icon glyph drawn in strokes declares
     fill="none" on its svg and would be filled in. */
  :root[${DESIGN_ATTRIBUTE}='nucleon'] [data-slot='icon'] > svg[fill='none'] {
    fill: none;
  }
`;
