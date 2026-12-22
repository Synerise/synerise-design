import styled from 'styled-components';

/**
 * The legacy root's box (a flex row capped at its container), so call-site layout stays; the
 * Nucleon field inside it keeps its own look.
 */
export const Root = styled.div`
  display: flex;
  max-width: 100%;
`;
