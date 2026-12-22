import styled from 'styled-components';

/** A blank modal's ×, where Nucleon's prompt puts its own: the dialog's top end corner. */
export const CornerClose = styled.span`
  position: absolute;
  z-index: 2;
  display: flex;
  inset-block-start: var(--nucleon-space-2);
  inset-inline-end: var(--nucleon-space-2);
`;
