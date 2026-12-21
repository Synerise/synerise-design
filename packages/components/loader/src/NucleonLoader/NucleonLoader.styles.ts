import styled, { css } from 'styled-components';

import type { LoaderProps } from '../Loader.types';

export const Root = styled.div<{ $mode?: LoaderProps['mode'] }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--nucleon-space-2);

  ${(props) =>
    props.$mode === 'absolute' &&
    css`
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    `}
`;

/** The spinner and its words: a row like ItemPicker's status line, or a centred column. */
export const Body = styled.div<{
  $labelPosition: NonNullable<LoaderProps['labelPosition']>;
}>`
  display: flex;
  flex-direction: ${(props) =>
    props.$labelPosition === 'bottom' ? 'column' : 'row'};
  align-items: center;
  gap: var(--nucleon-space-2);
  text-align: ${(props) =>
    props.$labelPosition === 'bottom' ? 'center' : 'start'};
`;

export const SpinnerSlot = styled.span`
  display: inline-flex;
`;
