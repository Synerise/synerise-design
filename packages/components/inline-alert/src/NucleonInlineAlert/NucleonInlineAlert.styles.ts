import styled, { css } from 'styled-components';

export const Root = styled.span<{
  $hoverButton?: boolean;
  $disabled?: boolean;
}>`
  display: flex;
  min-width: 0;

  /* The Message fills the root, so the root's own display decides its width, as before. */
  & > [data-slot='message'] {
    flex: 1 1 auto;
    min-width: 0;
  }

  ${(props) =>
    props.$hoverButton &&
    css`
      cursor: pointer;
    `}

  ${(props) =>
    props.$disabled &&
    css`
      pointer-events: none;
      opacity: var(--nucleon-opacity-disabled);
    `}
`;
