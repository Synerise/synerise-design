import { createGlobalStyle } from 'styled-components';

import { DESIGN_ATTRIBUTE, getBridgeCssText } from './designBridge.utils';

const bridgeCssText = getBridgeCssText();

// Outranks both selectors that set the DS tokens, :root and [data-ds-theme='dark']. No dark copy
// is needed: the Nucleon variables it points at switch with data-nucleon-theme.
export const GlobalDesignBridgeStyles = createGlobalStyle`
  :root[${DESIGN_ATTRIBUTE}='nucleon'] {
    ${bridgeCssText}
  }
`;
