import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { type ReactNode } from 'react';

import Banner, { type BannerVariant } from '@synerise/ds-banner';

import {
  ACTIONS,
  DESCRIPTION,
  ILLUSTRATION,
  NEWS,
  ORANGE_GRADIENT,
  PAGE_BACKGROUND,
  SMALL_ILLUSTRATION,
  TITLE,
  VIOLET_GRADIENT,
} from './Banner.data';

const VARIANTS: BannerVariant[] = ['outlined', 'elevated'];
const READ_MORE = { href: 'https://design.synerise.com', target: '_blank' };
const noop = () => {};

const ROWS: Array<{
  name: string;
  render: (variant: BannerVariant) => ReactNode;
}> = [
  {
    name: 'Expandable, collapsed',
    render: (variant) => (
      <Banner
        variant={variant}
        barAction="expand"
        {...NEWS.feature}
        title={TITLE}
        description={DESCRIPTION}
        onClose={noop}
      />
    ),
  },
  {
    name: 'Expandable, expanded',
    render: (variant) => (
      <Banner
        variant={variant}
        barAction="expand"
        defaultExpanded
        {...NEWS.feature}
        title={TITLE}
        description={DESCRIPTION}
        actions={ACTIONS}
        onClose={noop}
      />
    ),
  },
  {
    name: 'Expanded with image',
    render: (variant) => (
      <Banner
        variant={variant}
        barAction="expand"
        defaultExpanded
        {...NEWS.feature}
        title={TITLE}
        description={DESCRIPTION}
        image={ILLUSTRATION}
        actions={ACTIONS}
        onClose={noop}
      />
    ),
  },
  {
    name: 'Read more',
    render: (variant) => (
      <Banner
        variant={variant}
        barAction="readMore"
        readMore={READ_MORE}
        {...NEWS.feature}
        title={TITLE}
        onClose={noop}
      />
    ),
  },
  {
    name: 'Static content, no close',
    render: (variant) => (
      <Banner
        variant={variant}
        title="Grouping feed attributes"
        description={DESCRIPTION}
        image={SMALL_ILLUSTRATION}
        actions={ACTIONS}
      />
    ),
  },
  {
    name: 'Static bar',
    render: (variant) => (
      <Banner
        variant={variant}
        {...NEWS.information}
        title={TITLE}
        onClose={noop}
      />
    ),
  },
  {
    name: 'Label colours',
    render: (variant) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Banner variant={variant} {...NEWS.security} title={TITLE} />
        <Banner variant={variant} {...NEWS.warning} title={TITLE} />
      </div>
    ),
  },
  {
    name: 'Gradient, collapsed',
    render: (variant) => (
      <Banner
        variant={variant}
        barAction="expand"
        {...NEWS.feature}
        title={TITLE}
        description={DESCRIPTION}
        background={{ collapsed: ORANGE_GRADIENT, expanded: VIOLET_GRADIENT }}
        onClose={noop}
      />
    ),
  },
  {
    name: 'Gradient, expanded',
    render: (variant) => (
      <Banner
        variant={variant}
        barAction="expand"
        defaultExpanded
        {...NEWS.feature}
        title={TITLE}
        description={DESCRIPTION}
        image={ILLUSTRATION}
        background={{ collapsed: ORANGE_GRADIENT, expanded: VIOLET_GRADIENT }}
        onClose={noop}
      />
    ),
  },
];

const cellLabelStyle = {
  font: '500 12px/1.5 Graphik, sans-serif',
  color: 'var(--ds-color-text-base-muted)',
};

/** Every banner state in both variants, on a grey page so the elevated shadow shows. */
const BannerMatrixGrid = () => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '160px repeat(2, 640px)',
      gap: 24,
      padding: 24,
      alignItems: 'start',
      background: PAGE_BACKGROUND,
    }}
  >
    <span />
    {VARIANTS.map((variant) => (
      <span key={variant} style={cellLabelStyle}>
        {variant}
      </span>
    ))}
    {ROWS.map((row) => (
      <React.Fragment key={row.name}>
        <span style={cellLabelStyle}>{row.name}</span>
        {VARIANTS.map((variant) => (
          <div key={variant}>{row.render(variant)}</div>
        ))}
      </React.Fragment>
    ))}
  </div>
);

const meta: Meta = {
  title: 'Components/Banner/Matrix',
  parameters: { layout: 'fullscreen' },
};

export default meta;

/** Every Banner story's state, so the single variants need no snapshot of their own. */
export const BannerMatrix: StoryObj = {
  render: () => <BannerMatrixGrid />,
};
