import styled from 'styled-components';

import { PlaceholderWrapper, SearchBarWrapper } from '../SearchBar.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const staticClass = (component: object) => String(component).slice(1);

/**
 * The root's classes: `ds-search-bar`, and the legacy SearchBarWrapper's static styled-components
 * class without its CSS, so a consumer selector on the deep-imported SearchBarWrapper still reaches it.
 */
export const ROOT_CLASS_NAME = `ds-search-bar ${staticClass(SearchBarWrapper)}`;

/** The same for a node placeholder and the deep-imported PlaceholderWrapper. */
export const PLACEHOLDER_CLASS_NAME = `ds-search-bar-placeholder ${staticClass(PlaceholderWrapper)}`;

/**
 * A placeholder that is not a string cannot be the input's own: it lies over the input's text box,
 * in Nucleon's placeholder colour, at the place the adapter measures.
 */
export const Placeholder = styled.span`
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  overflow: hidden;
  white-space: nowrap;
  pointer-events: none;
  color: var(--nucleon-foreground-placeholder);

  &[hidden] {
    display: none;
  }
`;
