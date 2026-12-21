import {
  Description,
  Primary,
  Stories,
  Subtitle,
  Title,
} from '@storybook/addon-docs/blocks';
import { Preview } from '@storybook/react-vite';
import React from 'react';
import { configure } from 'storybook/test';

import {
  DEFAULT_DATA_FORMAT_NOTATION,
  DSProvider,
  TOASTER_DEFAULTS,
} from '@synerise/ds-core';

configure({ asyncUtilTimeout: 3000 });

const preview: Preview = {
  globalTypes: {
    dataFormat: {
      description: 'Data Format',
      defaultValue: DEFAULT_DATA_FORMAT_NOTATION,
      toolbar: {
        title: 'Data Format',
        icon: 'calendar',
        items: ['EU', 'US'],
      },
    },
    locale: {
      description: 'Language',
      defaultValue: 'en',
      toolbar: {
        title: 'Language',
        icon: 'globe',
        items: ['pl', 'en', 'es', 'pt'],
      },
    },
    timeZone: {
      description: 'Timezone',
      toolbar: {
        title: 'Timezone',
        icon: 'time',
        items: [
          'Europe/Warsaw',
          'UTC',
          'America/New_York',
          'Asia/Tokyo',
          'Australia/Darwin',
          'US/Samoa',
        ],
      },
    },
    dsTheme: {
      description: 'Design token theme',
      defaultValue: 'light',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
    dsDesign: {
      description: 'Which implementation the ds-* components render',
      toolbar: {
        title: 'Design',
        icon: 'component',
        items: [
          { value: 'legacy', title: 'Legacy' },
          { value: 'nucleon', title: 'Nucleon' },
        ],
      },
    },
  },
  initialGlobals: {
    dsDesign: 'legacy',
  },
  decorators: [
    (Story, storyContext) => {
      const selectedTheme = storyContext.globals.dsTheme || 'light';

      const DSProviderProps = {
        dataFormatConfig: {
          startWeekDayNotation: storyContext.globals.dataFormat,
          dateFormatNotation: storyContext.globals.dataFormat,
          timeFormatNotation: storyContext.globals.dataFormat,
          numberFormatNotation: storyContext.globals.dataFormat,
        },
        locale: storyContext.globals.locale,
        timeZone: storyContext.globals.timeZone,
        toasterProps: TOASTER_DEFAULTS,
        // DSProvider injects both themes and toggles data-ds-theme on <html> from `mode`,
        // keeping the CSS vars and useTheme().tokens in sync with the Theme toolbar.
        mode: selectedTheme,
        design: storyContext.globals.dsDesign,
      };
      return <DSProvider {...DSProviderProps}>{Story()}</DSProvider>;
    },
  ],

  parameters: {
    layout: 'centered',
    actions: { argTypesRegex: '^on[A-Z].*' },

    backgrounds: {
      options: {
        dark: {
          name: 'Dark',
          value: 'var(--ds-color-background-neutral-solid)',
        },
        grey: {
          name: 'Grey',
          value: 'var(--ds-color-background-base-mutedactive)',
        },
        yellow: {
          name: 'Yellow',
          value: 'var(--ds-color-background-warning-subtlehover)',
        },
        light: {
          name: 'Light',
          value: 'var(--ds-color-background-base-default)',
        },
      },
    },
    initialGlobals: {
      backgrounds: { value: 'light' },
    },
    controls: {
      sort: 'requiredFirst',
      expanded: true,
      matchers: {
        date: /Date$/i,
      },
    },
    options: {
      storySort: (a, b) => globalThis.deeperSort(a, b),
    },
    docs: {
      source: { type: 'code' },
      page: () => (
        <>
          <Title />
          <Subtitle />
          <Description />
          <Primary />
          <Stories />
        </>
      ),
    },
  },
};

export default preview;
