import React, { type PropsWithChildren } from 'react';

import {
  DataFormatConfigProvider,
  type DataFormatConfigProviderProps,
} from '../data-format';
import PortalRenderer from '../portal/PortalRenderer';
import Toaster, {
  TOASTER_DEFAULTS,
  type ToasterProps,
  ToasterProvider,
} from '../toaster';
import LocaleProvider from './LocaleProvider';
import type { LocaleProviderProps } from './LocaleProvider/LocaleProvider.types';
import ThemeProvider from './ThemeProvider';
import type { ThemeProviderProps } from './ThemeProvider/ThemeProvider';

export type DSProviderProps = PropsWithChildren<
  LocaleProviderProps &
    ThemeProviderProps &
    DataFormatConfigProviderProps & {
      toasterProps?: false | Partial<ToasterProps>;
    }
>;

const DSProvider = ({
  locale,
  defaultLocale,
  messages,
  timeZone,
  children,
  theme,
  mode,
  design,
  dataFormatConfig,
  onErrorIntl,
  toasterProps = false,
}: DSProviderProps) => {
  return (
    <LocaleProvider
      locale={locale}
      messages={messages}
      timeZone={timeZone}
      defaultLocale={defaultLocale}
      onErrorIntl={onErrorIntl}
    >
      <ThemeProvider theme={theme} mode={mode} design={design}>
        <DataFormatConfigProvider dataFormatConfig={dataFormatConfig}>
          <ToasterProvider toasterProps={toasterProps || TOASTER_DEFAULTS}>
            {children}
            <PortalRenderer />
            {toasterProps !== false && <Toaster />}
          </ToasterProvider>
        </DataFormatConfigProvider>
      </ThemeProvider>
    </LocaleProvider>
  );
};

export default DSProvider;
