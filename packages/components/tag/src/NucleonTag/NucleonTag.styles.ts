import styled, { css } from 'styled-components';

import { Tag as NucleonTagBase } from '@synerise/nucleon/Tag';

const ADDON_SIZE = 16;

export const Tag = styled(NucleonTagBase)<{ $hasAddons: boolean }>`
  /* Rows of tags space themselves with it, and call sites reset it: layout, not look. */
  margin: 4px;
  /* Nucleon's small-icon step: a 24 px icon would overflow the 20 px tag. */
  --nc-icon-size: ${ADDON_SIZE}px;

  ${(props) =>
    props.$hasAddons &&
    css`
      [data-slot='tag-label'] {
        display: inline-flex;
        align-items: center;
        gap: var(--nucleon-space-1);
      }
    `}
`;

/** With a prefixel or suffixel only the name gives way. */
export const Name = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Addon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;

  > img {
    display: block;
    width: ${ADDON_SIZE}px;
    height: ${ADDON_SIZE}px;
    object-fit: cover;
  }
`;
