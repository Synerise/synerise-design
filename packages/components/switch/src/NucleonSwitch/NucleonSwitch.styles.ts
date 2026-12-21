import styled from 'styled-components';

export const Root = styled.div<{ $formElementMargin: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  ${(props) => (props.$formElementMargin ? 'margin: 0 0 16px 0;' : '')}
`;

/**
 * The element the Nucleon switch renders as. Nucleon's styles assume its default <span>, so the
 * native button's own border is cleared.
 */
export const NativeButton = styled.button`
  border: 0;
`;

/** The switch and its loading spinner, side by side. */
export const Busy = styled.span`
  display: inline-flex;
  align-items: center;
  gap: var(--nucleon-space-2);
`;

/** The info glyph after the label: the tooltip's trigger. */
export const TooltipTrigger = styled.span`
  display: inline-flex;
`;
