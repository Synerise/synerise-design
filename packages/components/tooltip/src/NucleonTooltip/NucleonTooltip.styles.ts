import styled from 'styled-components';

import * as Legacy from '../Tooltip.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const hooks = (...components: object[]) =>
  components.map((component) => String(component).slice(1)).join(' ');

/**
 * The legacy parts' static styled-components classes. E2E suites select the title by
 * `TooltipTitleWrapper`, so each Nucleon part carries its legacy twin's; the legacy CSS sits on the
 * generated class and does not come with them.
 */
export const LEGACY_HOOKS = {
  bubble: hooks(Legacy.TooltipWrapper, Legacy.TooltipComponent),
  content: hooks(Legacy.TooltipContent),
  status: hooks(Legacy.TooltipStatus),
  title: hooks(Legacy.TooltipTitle),
  titleText: hooks(Legacy.TooltipTitleWrapper),
  keys: hooks(Legacy.TooltipHint),
  key: hooks(Legacy.TooltipKey),
  image: hooks(Legacy.TooltipImage),
  description: hooks(Legacy.TooltipDescription),
  button: hooks(Legacy.TooltipButton),
};

export const classNames = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(' ');

/** Status, title line, image, description and button, one under the other. */
export const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--nucleon-space-1);
  min-width: 0;
`;

export const TitleLine = styled.div`
  display: flex;
  align-items: center;
  gap: var(--nucleon-space-2);
  min-width: 0;
`;

export const TitleText = styled.div`
  min-width: 0;
  overflow-wrap: break-word;
`;

export const Image = styled.div`
  img,
  video {
    max-width: 100%;
  }
`;

export const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
`;

/**
 * A long description scrolls inside the bubble: the viewport, the element that scrolls, is capped
 * at 24 steps of the 4 px scale.
 */
export const DescriptionScroll = styled.div`
  [data-slot='scroll-area-viewport'] {
    max-height: calc(var(--nucleon-space-1) * 24);
  }
`;

/** A trigger that is not one element: a box that lays its children out as legacy's span did. */
export const TriggerBox = styled.span`
  display: flex;
  min-width: 0;
`;

/** Before an element trigger, as legacy's: finds the trigger node when the element drops refs. */
export const TriggerAnchor = styled.span`
  display: contents !important;
`;
