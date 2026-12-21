import styled from 'styled-components';

import { ScrollArea } from '@synerise/nucleon/ScrollArea';

import type { OverscrollBehavior } from '../Scrollbar.types';

export const VIEWPORT_CLASS = 'ds-scrollbar-viewport';

/**
 * The ScrollArea box. It fills its parent as the legacy root did. The max-height goes on the box
 * and on the viewport: the box for a parent of definite height, the viewport for an auto one,
 * where its `height: 100%` resolves to auto. Rules reach only the box's own viewport (its direct
 * child), so a nested scrollbar keeps its own.
 */
export const Root = styled(ScrollArea)<{
  $maxHeight?: string;
  $overscrollBehavior: OverscrollBehavior;
}>`
  height: 100%;
  ${(props) => (props.$maxHeight ? `max-height: ${props.$maxHeight};` : '')}

  & > .${VIEWPORT_CLASS} {
    overscroll-behavior: ${(props) => props.$overscrollBehavior};
    ${(props) => (props.$maxHeight ? `max-height: ${props.$maxHeight};` : '')}
  }
`;

/** Centres the loading spinner over the box without blocking it. */
export const Loading = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
`;
