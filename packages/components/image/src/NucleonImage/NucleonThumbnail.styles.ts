import styled from 'styled-components';

import { Image } from '@synerise/nucleon/Image';

/** The root: owns the size and the focus ring, and does not clip, so delete can overhang. */
export const Tile = styled.div<{
  $height: number;
  $aspectRatio?: string;
  $interactive: boolean;
  $radius: string;
}>`
  position: relative;
  display: inline-flex;
  height: ${(props) => props.$height}px;
  ${(props) =>
    props.$aspectRatio
      ? `aspect-ratio: ${props.$aspectRatio};`
      : 'width: auto;'}
  border-radius: ${(props) => props.$radius};
  cursor: ${(props) => (props.$interactive ? 'pointer' : 'default')};

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 2px var(--nucleon-ring);
  }
`;

export const Picture = styled(Image)<{ $source: boolean }>`
  height: 100%;
  ${(props) =>
    props.$source
      ? `
    width: auto;

    & > img {
      width: auto;
    }
  `
      : 'width: 100%;'}
`;

/** The caller's fallback, in the place and shape of the picture. */
export const Fallback = styled.span<{ $radius: string }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: ${(props) => props.$radius};
  background-color: var(--nucleon-muted);
`;

export const HoverOverlay = styled.span<{ $radius: string }>`
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: ${(props) => props.$radius};
  color: var(--nucleon-background);
  background-color: var(--nucleon-scrim);
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--nucleon-duration-fast) var(--nucleon-ease-standard);

  ${Tile}:hover & {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/** Centres the delete button on the tile's top-right corner; shown on hover and keyboard focus. */
export const DeleteSlot = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  z-index: 2;
  display: flex;
  transform: translate(50%, -50%);
  opacity: 0;
  transition: opacity var(--nucleon-duration-fast) var(--nucleon-ease-standard);

  ${Tile}:hover &,
  ${Tile}:focus-within & {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;
