import styled from 'styled-components';

/** The legacy wrapper for asChild={false} or a non-element child: call-site layout, kept. */
export const Trigger = styled.span`
  display: flex;
  min-width: 0;
`;

/** The caller's overlay box: its class, style, width and attributes. */
export const Overlay = styled.div`
  min-width: 0;
`;

/** A split footer: the left part as the section's note, laid out on the start side. */
export const FooterNote = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
`;
