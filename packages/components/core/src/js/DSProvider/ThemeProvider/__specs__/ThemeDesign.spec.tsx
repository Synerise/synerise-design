import { render, screen } from '@testing-library/react';
import React from 'react';
import { useTheme } from 'styled-components';

import { useDesign } from '../DesignContext';
import { NUCLEON_COLORS } from '../designBridge';
import ThemeProvider from '../ThemeProvider';
import type { ThemePropsVars } from '../theme';

// jsdom's CSS parser drops the bridge rule, so count the injecting component instead.
vi.mock('../designBridge', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../designBridge')>()),
  GlobalDesignBridgeStyles: () => <meta data-testid="bridge-styles" />,
}));

const DesignProbe = () => {
  const theme = useTheme() as ThemePropsVars;
  return (
    <div
      data-testid="probe"
      data-design={useDesign()}
      data-text={theme.tokens['--ds-color-text-base-default']}
      data-palette={theme.palette['grey-800']}
    />
  );
};

const probe = () => screen.getByTestId('probe');
const attribute = (name: string) => document.documentElement.getAttribute(name);
const bridgeStyle = () => screen.queryByTestId('bridge-styles') !== null;

describe('ThemeProvider design', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-ds-theme');
  });

  it('defaults to legacy and leaves the document alone', () => {
    render(
      <ThemeProvider mode="light">
        <DesignProbe />
      </ThemeProvider>,
    );

    expect(probe()).toHaveAttribute('data-design', 'legacy');
    expect(attribute('data-ds-design')).toBeNull();
    expect(attribute('data-nucleon-theme')).toBeNull();
    expect(bridgeStyle()).toBe(false);
  });

  it('marks the document and injects the bridge under nucleon', () => {
    render(
      <ThemeProvider mode="dark" design="nucleon">
        <DesignProbe />
      </ThemeProvider>,
    );

    expect(probe()).toHaveAttribute('data-design', 'nucleon');
    expect(attribute('data-ds-design')).toBe('nucleon');
    expect(attribute('data-nucleon-theme')).toBe('dark');
    expect(bridgeStyle()).toBe(true);
  });

  it('resolves theme.tokens through the bridge and keeps the legacy palette', () => {
    render(
      <ThemeProvider mode="light" design="nucleon">
        <DesignProbe />
      </ThemeProvider>,
    );

    expect(probe()).toHaveAttribute('data-text', NUCLEON_COLORS.light.foreground);
    expect(probe()).toHaveAttribute('data-palette', '#384350');
  });

  it('lets a nested provider follow the outer design', () => {
    render(
      <ThemeProvider design="nucleon">
        <ThemeProvider design="legacy">
          <DesignProbe />
        </ThemeProvider>
      </ThemeProvider>,
    );

    expect(probe()).toHaveAttribute('data-design', 'nucleon');
  });

  it('removes its attributes when it unmounts', () => {
    const { unmount } = render(
      <ThemeProvider mode="light" design="nucleon">
        <DesignProbe />
      </ThemeProvider>,
    );

    unmount();

    expect(attribute('data-ds-design')).toBeNull();
    expect(attribute('data-nucleon-theme')).toBeNull();
  });

  it('keeps the attributes while another root still holds them', () => {
    const shell = render(
      <ThemeProvider mode="dark" design="nucleon">
        <DesignProbe />
      </ThemeProvider>,
    );
    const app = render(
      <ThemeProvider mode="dark" design="nucleon">
        <DesignProbe />
      </ThemeProvider>,
    );

    app.unmount();

    expect(attribute('data-ds-design')).toBe('nucleon');
    expect(attribute('data-nucleon-theme')).toBe('dark');
    expect(attribute('data-ds-theme')).toBe('dark');

    shell.unmount();

    expect(attribute('data-ds-design')).toBeNull();
    expect(attribute('data-ds-theme')).toBeNull();
  });
});
