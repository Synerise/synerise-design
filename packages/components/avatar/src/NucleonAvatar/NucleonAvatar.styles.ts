import styled, { css } from 'styled-components';

import { Avatar } from '@synerise/nucleon/Avatar';

/**
 * The Nucleon avatar. A disabled one takes Nucleon's disabled opacity; the status dot ds-badge
 * places right after it shows only with hasStatus, as the legacy avatar did.
 */
export const Root = styled(Avatar)<{ $hasStatus: boolean }>`
  &[data-disabled] {
    opacity: var(--nucleon-opacity-disabled);
    pointer-events: none;
  }

  ${(props) =>
    !props.$hasStatus &&
    css`
      & ~ .ds-badge-dot {
        display: none;
      }
    `}
`;

/**
 * The legacy content element (ui-tests read the initials from it) inside Nucleon's fallback. It
 * lays out as the fallback would: an icon or illustration fills the shape, initials are trimmed to
 * their cap height so they centre as Nucleon's do.
 */
export const Content = styled.span<{ $isText: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;

  ${(props) =>
    props.$isText &&
    css`
      display: inline;
      width: auto;
      height: auto;
      text-box: trim-both cap alphabetic;
    `}
`;
