import type { CSSProperties } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import type { IconTone } from '@synerise/nucleon/Icon';
import type { SurfaceTone } from '@synerise/nucleon/Surface';

import {
  ChildrenContainer,
  Container,
  Description,
  FooterContainer,
  Header,
  HeaderContent,
  HeaderSideChildren,
  IconContainer,
  PaddingWrapper,
  TitleTag,
  TitleWrapper,
} from '../Card/Card.styles';
import type { Backgrounds } from '../Card/Card.types';
import { CardBadge } from '../CardBadge/CardBadge.styles';
import type { BadgeStatus } from '../CardBadge/CardBadge.types';

export const OWNER = 'ds-card';

// A styled component stringifies to its static class selector, `.<componentId>`.
const staticClass = (component: object) => String(component).slice(1);

/** The static classes of the legacy styled parts, which app styles import and select by. */
export const STATIC_CLASSES = {
  container: staticClass(Container),
  header: staticClass(Header),
  headerContent: staticClass(HeaderContent),
  titleWrapper: staticClass(TitleWrapper),
  titleTag: staticClass(TitleTag),
  description: staticClass(Description),
  iconContainer: staticClass(IconContainer),
  headerSideChildren: staticClass(HeaderSideChildren),
  childrenContainer: staticClass(ChildrenContainer),
  paddingWrapper: staticClass(PaddingWrapper),
  footer: staticClass(FooterContainer),
  badge: staticClass(CardBadge),
} as const;

const SUBTLE_BACKGROUNDS: Backgrounds[] = ['grey', 'grey-shadow'];

/** The fill survives; the shadow of the `-shadow` values does not, since a Nucleon panel is flat. */
export const toSurfaceTone = (background: Backgrounds): SurfaceTone =>
  SUBTLE_BACKGROUNDS.includes(background) ? 'subtle' : 'default';

const CARD_EDGE = 'calc(-1 * var(--nucleon-space-5))';

/**
 * `withoutPadding` puts the content flush with the card's edges: the body pulls out by the card's
 * lg padding at the sides and the bottom, and at the top too when no header sits above it.
 */
export const toFlushStyle = ({
  withoutPadding,
  withHeader,
  hasFooter,
}: {
  withoutPadding?: boolean;
  withHeader?: boolean;
  hasFooter: boolean;
}): CSSProperties | undefined =>
  withoutPadding
    ? {
        marginInline: CARD_EDGE,
        ...(hasFooter ? {} : { marginBlockEnd: CARD_EDGE }),
        ...(withHeader ? {} : { marginBlockStart: CARD_EDGE }),
      }
    : undefined;

export const BADGE_TONE: Record<BadgeStatus, IconTone> = {
  success: 'success',
  warning: 'warning',
  error: 'destructive',
  default: 'muted',
  checked: 'muted',
};

export const warnDroppedProps = ({
  raised,
  lively,
  compactHeader,
  defaultHeaderBackgroundColor,
}: {
  raised?: boolean;
  lively?: boolean;
  compactHeader?: boolean;
  defaultHeaderBackgroundColor?: boolean;
}) => {
  if (raised) {
    designCompatWarning(OWNER, 'raised', 'A Nucleon panel has no elevation.');
  }
  if (lively) {
    designCompatWarning(
      OWNER,
      'lively',
      'A Nucleon panel has no hover shadow.',
    );
  }
  if (compactHeader) {
    designCompatWarning(
      OWNER,
      'compactHeader',
      'The description stays under the title in a Nucleon card header.',
    );
  }
  if (defaultHeaderBackgroundColor) {
    designCompatWarning(
      OWNER,
      'defaultHeaderBackgroundColor',
      'A Nucleon card header has no fill of its own.',
    );
  }
};

/** Every legacy prop of the card and where it lands under `design="nucleon"`. */
export const MAPPING = {
  root: 'Card (Surface kind panel), size lg, data-testid card-wrapper, class ds-card',
  background:
    'white / white-shadow / outline → tone default; grey / grey-shadow → tone subtle; no shadow',
  raised: 'dropped with a warning',
  lively: 'dropped with a warning',
  disabled: 'isDisabled (inert)',
  withHeader: 'CardHeader',
  'title / titleTag': 'the CardHeader title (data-testid card-title)',
  description: 'the CardHeader description (data-testid card-description)',
  'icon / avatar / renderBadge / iconColor':
    'the CardHeader leading; a bare glyph goes through ds-icon with iconColor',
  headerSideChildren: 'the CardHeader actions, clicks kept from the header',
  onHeaderClick: 'CardHeader onClick, pointer cursor',
  headerBorderBottom: 'CardHeader hasBorder',
  compactHeader: 'dropped with a warning',
  defaultHeaderBackgroundColor: 'dropped with a warning',
  children: 'CardBody (data-testid card-content), kept mounted',
  hideContent: 'isCollapsible, isOpen = !hideContent',
  staticContent: 'a body of its own, shown only while hideContent',
  withoutPadding: 'the bodies pull out to the card edge',
  showSideChildrenWhenHeaderHidden:
    'CardFooter with headerSideChildren while the header copy is out of view',
  CardBadge: 'a Nucleon Icon toned by status',
  'CardGroup / CardSummary': 'unchanged',
} as const;
