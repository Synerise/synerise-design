import type {
  AnimationEvent,
  HTMLAttributeAnchorTarget,
  MouseEvent,
  ReactNode,
} from 'react';

import type {
  CustomColorShade,
  CustomColorToken,
  WithHTMLAttributes,
} from '@synerise/ds-utils';

/** A categorical colour family, e.g. `'orange'` (resolves to its 600 shade). */
export type BannerLabelColorName =
  CustomColorToken extends `${infer Name}-${CustomColorShade}` ? Name : never;

/** `outlined` (1px border, default) or `elevated` (shadow, for banners on a grey page). */
export type BannerVariant = 'outlined' | 'elevated';

/** What sits in the bar's right slot: nothing, an expand toggle, or a read-more link. */
export type BannerBarAction = 'none' | 'expand' | 'readMore';

/** Which layout is on screen: the compact bar, or the full content. */
export type BannerLayout = 'bar' | 'content';

/**
 * A CSS `background` value (gradient and/or image) painted over the banner surface. A string
 * applies to both layouts; an object sets the bar (`collapsed`) and the content (`expanded`) apart.
 */
export type BannerBackground =
  | string
  | {
      collapsed?: string;
      expanded?: string;
    };

export type BannerReadMore = {
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Renders the control as a link. */
  href?: string;
  target?: HTMLAttributeAnchorTarget;
  /** @default texts.learnMore */
  label?: ReactNode;
};

type Texts = 'showMore' | 'showLess' | 'close' | 'learnMore' | 'opensInNewTab';
export type BannerTexts = {
  [key in Texts]: ReactNode;
};

export type BannerCommonProps = {
  /** Renders a close button when set. */
  onClose?: () => void;
  /** @default 'outlined' */
  variant?: BannerVariant;
  icon?: ReactNode;
  /** Small uppercase text above the title, e.g. "New feature". */
  label?: ReactNode;
  /**
   * Label colour as a custom-colour family (`'orange'`) or family and shade (`'orange-700'`).
   * Defaults to the neutral text colour.
   */
  labelColor?: BannerLabelColorName | CustomColorToken;
  title: ReactNode;
  /** Content layout only. */
  description?: ReactNode;
  /** Content layout only; always on the left, in place of the icon. */
  image?: ReactNode;
  /** Content layout only: buttons or links below the description. */
  actions?: ReactNode;
  background?: BannerBackground;
  texts?: Partial<BannerTexts>;
};

export type BannerStaticProps = {
  /**
   * No control in the bar. The banner shows the content layout when it has a description, an
   * image or actions, and the bar otherwise.
   * @default 'none'
   */
  barAction?: 'none';
};

export type BannerExpandableProps = {
  /** The bar collapses and expands the content. */
  barAction: 'expand';
  onExpandedChange?: (expanded: boolean) => void;
  /** Controlled expanded state. */
  expanded?: boolean;
  /** Initial expanded state when uncontrolled. */
  defaultExpanded?: boolean;
  /** Title of the expanded content. Defaults to `title`. */
  expandedTitle?: ReactNode;
};

export type BannerReadMoreProps = {
  /** The bar links on; description, image and actions are not shown. */
  barAction: 'readMore';
  readMore: BannerReadMore;
};

export type BannerProps = WithHTMLAttributes<
  HTMLDivElement,
  BannerCommonProps &
    (BannerStaticProps | BannerExpandableProps | BannerReadMoreProps)
>;

export type BannerHeadingProps = {
  layout: BannerLayout;
  label?: ReactNode;
  labelColor: string;
  title: ReactNode;
};

export type BannerBarProps = {
  icon?: ReactNode;
  heading: ReactNode;
};

export type BannerContentProps = {
  icon?: ReactNode;
  image?: ReactNode;
  heading: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};

export type BannerControlsProps = {
  onToggle?: () => void;
  onClose?: () => void;
  layout: BannerLayout;
  texts: BannerTexts;
  contentId: string;
  /** Present for `barAction="expand"`. */
  expanded?: boolean;
  /** Present for `barAction="readMore"`. */
  readMore?: BannerReadMore;
};

export type CrossFadePhase = 'idle' | 'out' | 'in';

export type CrossFade<Value> = {
  onAnimationEnd: (event: AnimationEvent<HTMLElement>) => void;
  displayed: Value;
  phase: CrossFadePhase;
};
