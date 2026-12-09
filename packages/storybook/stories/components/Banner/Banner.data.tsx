import React from 'react';

import type {
  BannerBarAction,
  BannerCommonProps,
  BannerExpandableProps,
  BannerProps,
  BannerReadMore,
} from '@synerise/ds-banner';
import Button from '@synerise/ds-button';
import Icon, {
  ExternalLinkM,
  NewsFeatureM,
  NewsInformationM,
  NewsSecurityM,
  NewsWarningM,
} from '@synerise/ds-icon';

export const TITLE = 'Search is the interface. The index is the infrastructure';
export const DESCRIPTION =
  'The index is used by the search engine to look for results that match a query. In order to configure AI Search, you need a catalog that contains a feed, so the search returns items after a customer types in a query.';

/** Deterministic inline illustration (no network image), sized like the Figma one. */
export const ILLUSTRATION = (
  <svg width="163" height="156" viewBox="0 0 163 156" aria-hidden="true">
    <rect
      x="24"
      y="20"
      width="72"
      height="72"
      rx="8"
      fill="var(--ds-color-custom-violet-500)"
    />
    <circle cx="112" cy="104" r="36" fill="var(--ds-color-custom-orange-400)" />
    <rect
      x="56"
      y="96"
      width="40"
      height="40"
      rx="20"
      fill="var(--ds-color-custom-fern-500)"
    />
  </svg>
);

export const SMALL_ILLUSTRATION = (
  <svg width="96" height="96" viewBox="0 0 163 156" aria-hidden="true">
    <rect
      x="24"
      y="20"
      width="72"
      height="72"
      rx="8"
      fill="var(--ds-color-custom-violet-500)"
    />
    <circle cx="112" cy="104" r="36" fill="var(--ds-color-custom-orange-400)" />
  </svg>
);

export const ACTIONS = (
  <>
    <Button
      type="ghost"
      mode="label-icon"
      icon={<Icon component={<ExternalLinkM />} />}
    >
      Documentation
    </Button>
    <Button
      type="ghost"
      mode="label-icon"
      icon={<Icon component={<ExternalLinkM />} />}
    >
      Use cases
    </Button>
  </>
);

export const ORANGE_GRADIENT =
  'linear-gradient(90deg, var(--ds-color-custom-orange-100) 0%, var(--ds-color-background-base-default) 37.5%)';
export const VIOLET_GRADIENT =
  'linear-gradient(135deg, var(--ds-color-custom-violet-100) 0%, var(--ds-color-background-base-default) 50%)';

/**
 * One preset per news icon: its label names the icon, and the label colour is the token closest to
 * the icon's main colour (`#A8B2B9` in the information and warning icons has no token; `grey-500`
 * is the nearest).
 */
export const NEWS = {
  feature: {
    icon: <Icon component={<NewsFeatureM />} />,
    label: 'New feature',
    labelColor: 'orange',
  },
  information: {
    icon: <Icon component={<NewsInformationM />} />,
    label: 'Information',
    labelColor: 'grey-500',
  },
  security: {
    icon: <Icon component={<NewsSecurityM />} />,
    label: 'Security',
    labelColor: 'grey',
  },
  warning: {
    icon: <Icon component={<NewsWarningM />} />,
    label: 'Warning',
    labelColor: 'grey-500',
  },
} as const;

/** Grey page background, so the elevated variant's shadow is visible. */
export const PAGE_BACKGROUND = 'var(--ds-color-background-base-muted)';

/**
 * Flat story args: Storybook's decorator types cannot take the `barAction` union, so stories use
 * this shape and `renderBanner` hands it to the component as `BannerProps`.
 */
export type BannerStoryArgs = BannerCommonProps &
  Partial<Omit<BannerExpandableProps, 'barAction'>> & {
    barAction?: BannerBarAction;
    readMore?: BannerReadMore;
    'data-testid'?: string;
  };

export const toBannerProps = (args: BannerStoryArgs) => args as BannerProps;
