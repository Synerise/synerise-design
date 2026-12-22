import styled from 'styled-components';

/**
 * The call site's box. The legacy input filled it and kept its folded button at the end, so the
 * Nucleon search fills it too (`--nc-search-width: 100%`) and folds towards the end.
 */
export const InputRoot = styled.div.attrs({
  className: 'ds-search-input-root',
})`
  position: relative;
  display: flex;
  justify-content: flex-end;
  min-width: 0;
`;

/**
 * Nucleon renders its clear button with no way to wrap it, so the legacy clear tooltip anchors to
 * this box laid over the button; clicks pass through to the button.
 */
export const ClearTipAnchor = styled.span`
  position: absolute;
  pointer-events: none;
`;

/** Names the clear button when the caller's clearTooltip is a node rather than a string. */
export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;
