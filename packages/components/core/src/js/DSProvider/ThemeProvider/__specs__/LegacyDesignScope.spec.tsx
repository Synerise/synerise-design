import { render, screen } from '@testing-library/react';
import React from 'react';
import { useTheme } from 'styled-components';

import { useDesign } from '../DesignContext';
import {
  LegacyDesignScope,
  OuterDesignScope,
  withOuterDesign,
} from '../LegacyDesignScope';
import ThemeProvider from '../ThemeProvider';
import type { ThemePropsVars } from '../theme';

const Probe = ({ testId }: { testId: string }) => {
  const theme = useTheme() as ThemePropsVars;
  return (
    <div
      data-testid={testId}
      data-design={useDesign()}
      data-text={theme.tokens['--ds-color-text-base-default']}
      data-mode={document.documentElement.getAttribute('data-ds-theme')}
    />
  );
};

const DesignOnly = () => <div data-testid="bare" data-design={useDesign()} />;

const probe = (testId: string) => screen.getByTestId(testId);

describe('LegacyDesignScope', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-ds-theme');
  });

  it('gives its subtree the legacy design under a nucleon provider', () => {
    render(
      <ThemeProvider mode="dark" design="nucleon">
        <Probe testId="outside" />
        <LegacyDesignScope>
          <Probe testId="inside" />
        </LegacyDesignScope>
      </ThemeProvider>,
    );

    expect(probe('outside')).toHaveAttribute('data-design', 'nucleon');
    expect(probe('inside')).toHaveAttribute('data-design', 'legacy');
  });

  it('leaves the theme, its tokens and the document alone', () => {
    render(
      <ThemeProvider mode="dark" design="nucleon">
        <Probe testId="outside" />
        <LegacyDesignScope>
          <Probe testId="inside" />
        </LegacyDesignScope>
      </ThemeProvider>,
    );

    expect(probe('inside').dataset.text).toBe(probe('outside').dataset.text);
    expect(document.documentElement).toHaveAttribute(
      'data-ds-design',
      'nucleon',
    );
    expect(document.documentElement).toHaveAttribute('data-ds-theme', 'dark');
  });

  it('keeps a nested provider inside it on legacy', () => {
    render(
      <ThemeProvider mode="light" design="nucleon">
        <LegacyDesignScope>
          <ThemeProvider design="nucleon">
            <Probe testId="nested" />
          </ThemeProvider>
        </LegacyDesignScope>
      </ThemeProvider>,
    );

    expect(probe('nested')).toHaveAttribute('data-design', 'legacy');
  });

  it('is legacy without any provider', () => {
    render(
      <LegacyDesignScope>
        <DesignOnly />
      </LegacyDesignScope>,
    );

    expect(probe('bare')).toHaveAttribute('data-design', 'legacy');
  });

  describe('OuterDesignScope', () => {
    it('gives consumer content inside the scope back the outer design', () => {
      render(
        <ThemeProvider mode="light" design="nucleon">
          <LegacyDesignScope>
            <Probe testId="internals" />
            <OuterDesignScope>
              <Probe testId="content" />
            </OuterDesignScope>
          </LegacyDesignScope>
        </ThemeProvider>,
      );

      expect(probe('internals')).toHaveAttribute('data-design', 'legacy');
      expect(probe('content')).toHaveAttribute('data-design', 'nucleon');
    });

    it('restores the design from before the outermost scope', () => {
      render(
        <ThemeProvider mode="light" design="nucleon">
          <LegacyDesignScope>
            <LegacyDesignScope>
              <OuterDesignScope>
                <Probe testId="content" />
              </OuterDesignScope>
            </LegacyDesignScope>
          </LegacyDesignScope>
        </ThemeProvider>,
      );

      expect(probe('content')).toHaveAttribute('data-design', 'nucleon');
    });

    it('lets a fallback inside the restored content scope its own internals again', () => {
      render(
        <ThemeProvider mode="light" design="nucleon">
          <LegacyDesignScope>
            <OuterDesignScope>
              <LegacyDesignScope>
                <Probe testId="inner-internals" />
                <OuterDesignScope>
                  <Probe testId="inner-content" />
                </OuterDesignScope>
              </LegacyDesignScope>
            </OuterDesignScope>
          </LegacyDesignScope>
        </ThemeProvider>,
      );

      expect(probe('inner-internals')).toHaveAttribute('data-design', 'legacy');
      expect(probe('inner-content')).toHaveAttribute('data-design', 'nucleon');
    });

    it('changes nothing outside a scope', () => {
      render(
        <ThemeProvider mode="light" design="nucleon">
          <OuterDesignScope>
            <Probe testId="content" />
          </OuterDesignScope>
        </ThemeProvider>,
      );

      expect(probe('content')).toHaveAttribute('data-design', 'nucleon');
    });
  });

  describe('withOuterDesign', () => {
    it('wraps an element so it renders in the outer design', () => {
      render(
        <ThemeProvider mode="light" design="nucleon">
          <LegacyDesignScope>
            {withOuterDesign(<Probe testId="content" />)}
          </LegacyDesignScope>
        </ThemeProvider>,
      );

      expect(probe('content')).toHaveAttribute('data-design', 'nucleon');
    });

    it.each([
      ['a string', 'label'],
      ['a number', 3],
      ['null', null],
      ['undefined', undefined],
      ['false', false],
    ])('passes %s through unchanged', (_, value) => {
      expect(withOuterDesign(value)).toBe(value);
    });
  });
});
