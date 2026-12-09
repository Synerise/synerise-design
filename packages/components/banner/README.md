---
id: banner
title: Banner
---

Banner UI Component: one announcement per banner, shown as a compact bar or as full content
(image or icon, label, title, description, actions). The bar can expand into the content or link
on to a page.

## Installation

```
npm i @synerise/ds-banner
or
yarn add @synerise/ds-banner
```

## Usage

```tsx
import Banner from '@synerise/ds-banner';

// Static content (no control in the bar)
<Banner
  label="New feature"
  labelColor="orange"
  title="Search is the interface. The index is the infrastructure"
  description="The index is used by the search engine to look for results."
  image={<img src={illustration} alt="" width={163} />}
  actions={<Button type="ghost">Documentation</Button>}
/>

// Expandable bar
<Banner
  barAction="expand"
  icon={<Icon component={<NewsInformationM />} />}
  title="What is Predictive Categorization?"
  expandedTitle="Predictive Categorization"
  description="…"
  image={<img src={illustration} alt="" />}
  onClose={dismiss}
/>

// Read-more bar, elevated, with a gradient
<Banner
  variant="elevated"
  barAction="readMore"
  readMore={{ href: 'https://example.com', target: '_blank' }}
  label="What's new"
  labelColor="orange"
  title="Workflows - make your business seamless"
  background="linear-gradient(90deg, var(--ds-color-custom-orange-100) 0%, var(--ds-color-background-base-default) 37.5%)"
/>
```

To show several announcements, stack several banners.

## Demo

<iframe src="/storybook-static/iframe.html?id=components-banner--expandable"></iframe>

## API

| Property         | Description                                                                                                  | Type                                                            | Default      |
| ---------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- | ------------ |
| title            | Bar title, and content title unless `expandedTitle` is set                                                   | ReactNode                                                       | -            |
| variant          | `outlined` (1px border) or `elevated` (shadow, for banners on a grey page)                                   | `'outlined' \| 'elevated'`                                      | `'outlined'` |
| barAction        | Control in the bar: none, an expand toggle, or a read-more link                                              | `'none' \| 'expand' \| 'readMore'`                              | `'none'`     |
| icon             | Icon left of the label and title, sized to 30×30; in the content layout it is replaced by `image`            | ReactNode                                                       | -            |
| label            | Small uppercase text above the title                                                                         | ReactNode                                                       | -            |
| labelColor       | Custom-colour family (`'orange'`, 600 shade) or family and shade (`'orange-700'`)                            | `BannerLabelColorName \| CustomColorToken`                      | neutral text |
| description      | Content layout only                                                                                          | ReactNode                                                       | -            |
| image            | Content layout only, always on the left                                                                      | ReactNode                                                       | -            |
| actions          | Content layout only, below the description                                                                   | ReactNode                                                       | -            |
| background       | CSS `background` value painted over the surface; an object sets the bar and the content apart                | `string \| { collapsed?: string; expanded?: string }`           | -            |
| onClose          | Renders a close button                                                                                       | `() => void`                                                    | -            |
| texts            | Overrides for the built-in strings                                                                           | `Partial<BannerTexts>`                                          | -            |
| expanded         | `barAction="expand"`: controlled expanded state                                                              | boolean                                                         | -            |
| defaultExpanded  | `barAction="expand"`: initial expanded state when uncontrolled                                               | boolean                                                         | `false`      |
| onExpandedChange | `barAction="expand"`: called with the new state when the toggle is clicked                                   | `(expanded: boolean) => void`                                   | -            |
| expandedTitle    | `barAction="expand"`: title of the expanded content                                                          | ReactNode                                                       | `title`      |
| readMore         | `barAction="readMore"` (required): `href` renders a link, otherwise a button calling `onClick`               | `{ href?: string; target?: string; onClick?; label?: ReactNode }` | -          |

Also accepts any `HTMLDivElement` attribute, spread onto the root.

### Layout

- `barAction="expand"`: the bar when collapsed, the content when expanded. Expanding and collapsing
  cross-fade (instant with `prefers-reduced-motion: reduce`).
- `barAction="readMore"`: always the bar; `description`, `image` and `actions` are not shown.
- `barAction="none"`: the content when `description`, `image` or `actions` is set, the bar otherwise.

The bar paints `background.collapsed` and the content `background.expanded`.

### BannerTexts

| Key           | Default                | Translation key              |
| ------------- | ---------------------- | ---------------------------- |
| showMore      | `Show more`            | `DS.BANNER.SHOW-MORE`        |
| showLess      | `Show less`            | `DS.BANNER.SHOW-LESS`        |
| close         | `Close`                | `DS.BANNER.CLOSE-TOOLTIP`    |
| learnMore     | `Learn more`           | `DS.BANNER.LEARN-MORE`       |
| opensInNewTab | `(opens in a new tab)` | `DS.BANNER.OPENS-IN-NEW-TAB` |

### Class names

`ds-banner` (root, with `data-layout="bar" | "content"`), `ds-banner-backdrop`, `ds-banner-bar`,
`ds-banner-content`, `ds-banner-icon`, `ds-banner-media`, `ds-banner-heading`, `ds-banner-label`,
`ds-banner-title`, `ds-banner-body`, `ds-banner-description`, `ds-banner-actions`,
`ds-banner-controls`. Use these instead of importing styled components from `dist/`.

## Migrating from 2.1

| 2.1                                                         | 2.2                                                                          |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `slides`                                                    | One banner per slide; stack them                                             |
| `mainContent` / `leftSideContent` / `rightSideContent` text | `title`, `description`, `actions`                                            |
| `media`                                                     | `image` (left only)                                                          |
| `titlePrefix`                                               | `icon`                                                                       |
| `titleStatus { name, color }`                               | `label`, `labelColor` (custom-colour name)                                   |
| `buttons`                                                   | `actions`                                                                    |
| `expandable { title, icon, isExpanded }`                    | `barAction="expand"`, `title`, `icon`, `defaultExpanded`; slide title → `expandedTitle` |
| `autoPlay`, `autoPlaySpeed`, `transitionEffect`, `onBeforeChange`, `onAfterChange` | Removed                                               |
| `texts { expand, collapse, closeTooltip }`                  | `texts { showMore, showLess, close }`                                        |
| `@synerise/ds-banner/dist/Banner.styles` imports            | `ds-banner-*` class names                                                    |
