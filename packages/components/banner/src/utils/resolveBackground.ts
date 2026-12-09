import type { BannerBackground, BannerLayout } from '../Banner.types';

/** The bar paints the `collapsed` background and the content the `expanded` one. */
export const resolveBackground = (
  background: BannerBackground | undefined,
  layout: BannerLayout,
): string | undefined => {
  if (typeof background !== 'object') {
    return background;
  }
  return layout === 'bar' ? background.collapsed : background.expanded;
};
