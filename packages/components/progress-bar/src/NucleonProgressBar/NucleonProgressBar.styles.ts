import styled from 'styled-components';

export const Root = styled.div<{ $inline: boolean }>`
  display: flex;
  flex-direction: ${(props) => (props.$inline ? 'row' : 'column')};
  align-items: ${(props) => (props.$inline ? 'center' : 'stretch')};
  gap: var(--nucleon-space-2);
  width: 100%;
  min-width: 0;
`;

/** The label and the percent on one line, as Nucleon's FileUpload pairs a name and a figure. */
export const Header = styled.div`
  display: flex;
  align-items: center;
  gap: var(--nucleon-space-2);
  min-width: 0;
`;

/** The bar, or one bar per step, 2 px apart like Nucleon's segments (that gap has no token). */
export const Bars = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1 1 auto;
  min-width: 0;
`;
