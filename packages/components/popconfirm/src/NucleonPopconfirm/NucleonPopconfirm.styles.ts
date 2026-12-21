import styled from 'styled-components';

/** The legacy wrapper for asChild={false} or a non-element child: call-site layout, kept. */
export const Trigger = styled.span`
  display: flex;
  min-width: 0;
`;

export const Image = styled.img`
  display: block;
  width: 100%;
  height: auto;
`;
