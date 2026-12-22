import styled, { css, keyframes } from 'styled-components';

import { macro } from '@synerise/ds-typography';

import {
  FADE_IN_MS,
  FADE_OUT_MS,
  ICON_SIZE_PX,
  REDUCED_MOTION_QUERY,
} from './Banner.const';
import type {
  BannerLayout,
  BannerVariant,
  CrossFadePhase,
} from './Banner.types';

const RADIUS = 8;

const VARIANT_STYLES: Record<BannerVariant, string> = {
  outlined: 'border: 1px solid var(--ds-color-border-base-strong);',
  elevated: 'box-shadow: var(--ds-shadows-shadow-1);',
};

const fadeOut = keyframes`
  from { opacity: 1; }
  to { opacity: 0; }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const FADE_ANIMATIONS: Record<CrossFadePhase, ReturnType<typeof css>> = {
  idle: css``,
  out: css`
    animation: ${fadeOut} ${FADE_OUT_MS}ms ease-in forwards;
  `,
  in: css`
    animation: ${fadeIn} ${FADE_IN_MS}ms ease-out;
  `,
};

const fade = ({ $phase }: { $phase: CrossFadePhase }) => css`
  ${FADE_ANIMATIONS[$phase]}

  @media ${REDUCED_MOTION_QUERY} {
    animation: none;
  }
`;

export const BannerWrapper = styled.div<{ $variant: BannerVariant }>`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  width: 100%;
  border-radius: ${RADIUS}px;
  background-color: var(--ds-color-background-base-default);
  ${(props) => VARIANT_STYLES[props.$variant]}
`;

export const BannerBackdrop = styled.div<{ $phase: CrossFadePhase }>`
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  ${fade}
`;

export const BannerSurface = styled.div<{
  $layout: BannerLayout;
  $phase: CrossFadePhase;
}>`
  position: relative;
  grid-column: 1;
  min-width: 0;
  display: flex;
  ${(props) =>
    props.$layout === 'bar'
      ? css`
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
        `
      : css`
          align-items: flex-start;
          gap: 24px;
          padding: 24px;
        `}
  ${fade}
`;

export const BannerIcon = styled.div`
  display: flex;
  flex: 0 0 auto;

  /* Under Nucleon, ds-icon wraps the svg in Nucleon's own 24 px icon span, so it is sized too. */
  & > .ds-icon,
  & > .ds-icon [data-slot='icon'],
  & > .ds-icon svg,
  & > svg {
    width: ${ICON_SIZE_PX}px;
    height: ${ICON_SIZE_PX}px;
  }
`;

export const BannerMedia = styled.div`
  display: flex;
  flex: 0 0 auto;

  img,
  video {
    display: block;
  }
`;

export const BannerBody = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
`;

export const BannerText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const BannerHeading = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

export const BannerLabel = styled.div<{ $color: string }>`
  ${macro.h100};
  color: ${(props) => props.$color};
  text-transform: uppercase;
`;

export const BannerTitle = styled.div<{ $layout: BannerLayout }>`
  ${(props) => (props.$layout === 'bar' ? macro.h300 : macro.h500)};
`;

export const BannerDescription = styled.div`
  ${macro.small};
  color: var(--ds-color-text-base-muted);
`;

export const BannerActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

export const BannerControls = styled.div<{ $layout: BannerLayout }>`
  position: relative;
  grid-column: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  padding-right: 12px;
  ${(props) =>
    props.$layout === 'bar'
      ? css`
          align-self: center;
        `
      : css`
          align-self: start;
          padding-top: 12px;
        `}
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
`;
