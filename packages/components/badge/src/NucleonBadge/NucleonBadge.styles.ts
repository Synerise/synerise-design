import styled, { css } from 'styled-components';

/** The positioned parent `isOverlay` needs around the children; inline when it wraps nothing. */
export const Wrapper = styled.span<{ $standalone: boolean }>`
  position: relative;
  display: inline-block;
  line-height: 1;

  ${(props) =>
    props.$standalone &&
    css`
      display: inline-flex;
      vertical-align: middle;
    `}
`;

/** A dot and its label in one row, as the legacy BadgeWithLabel. */
export const LabelRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: var(--nucleon-space-2);
`;
