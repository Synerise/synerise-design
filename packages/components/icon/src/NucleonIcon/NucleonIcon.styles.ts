import styled, { css } from 'styled-components';

import { IconContainer } from '../Icon.styles';

/**
 * The legacy container's static class, without its CSS: `${IconContainer}` selectors in other
 * packages and in apps, and E2E locators on `Iconstyles__IconContainer`, keep matching the root.
 */
export const LEGACY_HOOK = String(IconContainer).slice(1);

/** The legacy root element, kept as a box around Nucleon's Icon. */
export const Root = styled.div<{ $isClickable: boolean; $isStroked: boolean }>`
  display: inline-flex;
  vertical-align: middle;
  ${(props) => props.$isClickable && 'cursor: pointer;'}
  ${(props) =>
    props.$isStroked &&
    css`
      svg {
        stroke: currentColor;
      }
    `}
`;
