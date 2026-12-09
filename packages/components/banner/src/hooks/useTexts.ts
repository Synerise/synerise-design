import { useMemo } from 'react';
import { useIntl } from 'react-intl';

import type { BannerTexts } from '../Banner.types';

export const useTexts = (texts?: Partial<BannerTexts>): BannerTexts => {
  const intl = useIntl();

  return useMemo(
    () => ({
      showMore: intl.formatMessage({
        id: 'DS.BANNER.SHOW-MORE',
        defaultMessage: 'Show more',
      }),
      showLess: intl.formatMessage({
        id: 'DS.BANNER.SHOW-LESS',
        defaultMessage: 'Show less',
      }),
      close: intl.formatMessage({
        id: 'DS.BANNER.CLOSE-TOOLTIP',
        defaultMessage: 'Close',
      }),
      learnMore: intl.formatMessage({
        id: 'DS.BANNER.LEARN-MORE',
        defaultMessage: 'Learn more',
      }),
      opensInNewTab: intl.formatMessage({
        id: 'DS.BANNER.OPENS-IN-NEW-TAB',
        defaultMessage: '(opens in a new tab)',
      }),
      ...texts,
    }),
    [intl, texts],
  );
};
