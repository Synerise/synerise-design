import React, { useState } from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import Icon from '@synerise/ds-icon';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Banner from '../index';

const TITLE = 'Search is the interface';
const EXPANDED_TITLE = 'Predictive categorization';
const LABEL = 'New feature';
const DESCRIPTION = 'The index is used by the search engine.';
const IMAGE_ALT = 'Feature illustration';
const GRADIENT =
  'linear-gradient(90deg, var(--ds-color-custom-orange-100) 0%, var(--ds-color-background-base-default) 37.5%)';
const OTHER_GRADIENT =
  'linear-gradient(90deg, var(--ds-color-custom-blue-100) 0%, var(--ds-color-background-base-default) 37.5%)';

const mockReducedMotion = (reduce: boolean) => {
  vi.mocked(window.matchMedia).mockImplementation(
    (query: string) =>
      ({
        matches: reduce,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }) as MediaQueryList,
  );
};

const getRoot = () => screen.getByTestId('banner');

describe('Banner', () => {
  beforeEach(() => {
    mockReducedMotion(true);
  });

  describe('static (barAction="none")', () => {
    it('renders the icon, label and title without a toggle or link', () => {
      renderWithProvider(
        <Banner
          data-testid="banner"
          icon={<span>icon</span>}
          label={LABEL}
          title={TITLE}
        />,
      );

      expect(screen.getByText('icon')).toBeInTheDocument();
      expect(screen.getByText(LABEL)).toBeInTheDocument();
      expect(screen.getByText(TITLE)).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('shows the bar layout when it has only a title', () => {
      renderWithProvider(<Banner data-testid="banner" title={TITLE} />);

      expect(getRoot()).toHaveAttribute('data-layout', 'bar');
    });

    it('shows the content layout when it has a description, image or actions', () => {
      renderWithProvider(
        <Banner
          data-testid="banner"
          title={TITLE}
          description={DESCRIPTION}
          image={<img alt={IMAGE_ALT} />}
          actions={<button type="button">Documentation</button>}
        />,
      );

      expect(getRoot()).toHaveAttribute('data-layout', 'content');
      expect(screen.getByText(DESCRIPTION)).toBeInTheDocument();
      expect(screen.getByAltText(IMAGE_ALT)).toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: 'Documentation' }),
      ).toBeInTheDocument();
    });
  });

  describe('icon', () => {
    it('renders a ds-icon at 30×30 instead of its default size', () => {
      renderWithProvider(
        <Banner
          icon={<Icon component={<svg data-testid="icon-svg" />} />}
          title={TITLE}
        />,
      );
      const svg = screen.getByTestId('icon-svg');

      expect(svg.parentElement).toHaveStyle({ width: '30px', height: '30px' });
      expect(svg).toHaveStyle({ width: '30px', height: '30px' });
    });
  });

  describe('label colour', () => {
    it('defaults to the neutral text colour', () => {
      renderWithProvider(<Banner label={LABEL} title={TITLE} />);

      expect(screen.getByText(LABEL)).toHaveStyle(
        'color: var(--ds-color-text-neutral-default)',
      );
    });

    it('resolves a custom-colour family to its 600 shade', () => {
      renderWithProvider(
        <Banner label={LABEL} labelColor="orange" title={TITLE} />,
      );

      expect(screen.getByText(LABEL)).toHaveStyle(
        'color: var(--ds-color-custom-orange-600)',
      );
    });
  });

  describe('variant', () => {
    it('is outlined by default', () => {
      renderWithProvider(<Banner data-testid="banner" title={TITLE} />);

      expect(getRoot()).toHaveStyle(
        'border: 1px solid var(--ds-color-border-base-strong)',
      );
    });

    it('uses the shadow when elevated', () => {
      renderWithProvider(
        <Banner data-testid="banner" variant="elevated" title={TITLE} />,
      );

      expect(getRoot()).toHaveStyle('box-shadow: var(--ds-shadows-shadow-1)');
    });
  });

  describe('expandable (barAction="expand")', () => {
    const renderExpandable = (
      props: Partial<React.ComponentProps<typeof Banner>> = {},
    ) =>
      renderWithProvider(
        <Banner
          data-testid="banner"
          barAction="expand"
          title={TITLE}
          expandedTitle={EXPANDED_TITLE}
          description={DESCRIPTION}
          {...(props as object)}
        />,
      );

    it('is collapsed by default, with a toggle that controls the content', () => {
      renderExpandable();
      const toggle = screen.getByRole('button', { name: 'Show more' });

      expect(toggle).toHaveAttribute('aria-expanded', 'false');
      const controlledId = toggle.getAttribute('aria-controls');
      expect(controlledId).toBeTruthy();
      expect(document.getElementById(controlledId as string)).toBeInTheDocument();
      expect(screen.queryByText(DESCRIPTION)).not.toBeInTheDocument();
      expect(getRoot()).toHaveAttribute('data-layout', 'bar');
    });

    it('expands to the content and collapses back', async () => {
      renderExpandable();

      await userEvent.click(screen.getByRole('button', { name: 'Show more' }));

      const toggle = screen.getByRole('button', { name: 'Show less' });
      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByText(DESCRIPTION)).toBeInTheDocument();
      expect(screen.getByText(EXPANDED_TITLE)).toBeInTheDocument();
      expect(screen.queryByText(TITLE)).not.toBeInTheDocument();

      await userEvent.click(toggle);

      expect(screen.getByRole('button', { name: 'Show more' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
      expect(screen.getByText(TITLE)).toBeInTheDocument();
      expect(screen.queryByText(DESCRIPTION)).not.toBeInTheDocument();
    });

    it('falls back to the title when no expandedTitle is given', async () => {
      renderExpandable({ expandedTitle: undefined });

      await userEvent.click(screen.getByRole('button', { name: 'Show more' }));

      expect(screen.getByText(TITLE)).toBeInTheDocument();
    });

    it('starts expanded with defaultExpanded', () => {
      renderExpandable({ defaultExpanded: true });

      expect(screen.getByRole('button', { name: 'Show less' })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      expect(screen.getByText(DESCRIPTION)).toBeInTheDocument();
    });

    it('only reports the change when controlled', async () => {
      const onExpandedChange = vi.fn();
      renderExpandable({ expanded: false, onExpandedChange });

      await userEvent.click(screen.getByRole('button', { name: 'Show more' }));

      expect(onExpandedChange).toHaveBeenCalledWith(true);
      expect(screen.getByRole('button', { name: 'Show more' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
      expect(screen.queryByText(DESCRIPTION)).not.toBeInTheDocument();
    });

    it('follows the controlled prop', async () => {
      const ControlledBanner = () => {
        const [expanded, setExpanded] = useState(false);
        return (
          <Banner
            barAction="expand"
            title={TITLE}
            description={DESCRIPTION}
            expanded={expanded}
            onExpandedChange={setExpanded}
          />
        );
      };
      renderWithProvider(<ControlledBanner />);

      await userEvent.click(screen.getByRole('button', { name: 'Show more' }));

      expect(screen.getByText(DESCRIPTION)).toBeInTheDocument();
    });

    it('keeps the same toggle node, and focus on it, across expand and collapse', async () => {
      renderExpandable();
      const toggle = screen.getByRole('button', { name: 'Show more' });

      await userEvent.click(toggle);
      expect(screen.getByRole('button', { name: 'Show less' })).toBe(toggle);
      expect(toggle).toHaveFocus();

      await userEvent.click(toggle);
      expect(screen.getByRole('button', { name: 'Show more' })).toBe(toggle);
      expect(toggle).toHaveFocus();
    });

    it('cross-fades: the old content stays until the fade-out ends', async () => {
      mockReducedMotion(false);
      renderExpandable();
      const toggle = screen.getByRole('button', { name: 'Show more' });

      await userEvent.click(toggle);

      expect(toggle).toHaveAttribute('aria-expanded', 'true');
      expect(screen.queryByText(DESCRIPTION)).not.toBeInTheDocument();

      const surface = document.getElementById(
        toggle.getAttribute('aria-controls') as string,
      ) as HTMLElement;
      fireEvent.animationEnd(surface);

      expect(screen.getByText(DESCRIPTION)).toBeInTheDocument();
    });
  });

  describe('read more (barAction="readMore")', () => {
    it('renders a link to the href', () => {
      renderWithProvider(
        <Banner
          barAction="readMore"
          title={TITLE}
          readMore={{ href: '/docs' }}
        />,
      );

      expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
        'href',
        '/docs',
      );
    });

    it('marks a new-tab link safe and says so', () => {
      renderWithProvider(
        <Banner
          barAction="readMore"
          title={TITLE}
          readMore={{ href: 'https://example.com', target: '_blank' }}
        />,
      );
      const link = screen.getByRole('link', { name: /learn more/i });

      expect(link).toHaveAttribute('target', '_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link).toHaveAccessibleName(/opens in a new tab/i);
    });

    it('renders a button that calls onClick when there is no href', async () => {
      const onClick = vi.fn();
      renderWithProvider(
        <Banner
          barAction="readMore"
          title={TITLE}
          readMore={{ onClick, label: 'See what is new' }}
        />,
      );

      await userEvent.click(
        screen.getByRole('button', { name: 'See what is new' }),
      );

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('does not show content-only parts', () => {
      renderWithProvider(
        <Banner
          data-testid="banner"
          barAction="readMore"
          title={TITLE}
          description={DESCRIPTION}
          readMore={{ href: '/docs' }}
        />,
      );

      expect(getRoot()).toHaveAttribute('data-layout', 'bar');
      expect(screen.queryByText(DESCRIPTION)).not.toBeInTheDocument();
    });
  });

  describe('close', () => {
    it('renders a close button that calls onClose', async () => {
      const onClose = vi.fn();
      renderWithProvider(<Banner title={TITLE} onClose={onClose} />);

      await userEvent.click(screen.getByRole('button', { name: 'Close' }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('takes its name from texts.close', () => {
      renderWithProvider(
        <Banner title={TITLE} onClose={vi.fn()} texts={{ close: 'Dismiss' }} />,
      );

      expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    });

    it('renders no close button without onClose', () => {
      renderWithProvider(<Banner title={TITLE} />);

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('background', () => {
    it('paints a string background in both layouts', async () => {
      renderWithProvider(
        <Banner
          data-testid="banner"
          barAction="expand"
          title={TITLE}
          description={DESCRIPTION}
          background={GRADIENT}
        />,
      );
      const backdrop = screen.getByTestId('banner-backdrop');

      expect(backdrop.style.background).toBe(GRADIENT);
      await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
      expect(screen.getByTestId('banner-backdrop').style.background).toBe(
        GRADIENT,
      );
    });

    it('swaps the collapsed and expanded backgrounds with the content', async () => {
      renderWithProvider(
        <Banner
          data-testid="banner"
          barAction="expand"
          title={TITLE}
          description={DESCRIPTION}
          background={{ collapsed: GRADIENT, expanded: OTHER_GRADIENT }}
        />,
      );

      expect(screen.getByTestId('banner-backdrop').style.background).toBe(
        GRADIENT,
      );
      await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
      expect(screen.getByTestId('banner-backdrop').style.background).toBe(
        OTHER_GRADIENT,
      );
    });

    it('renders no backdrop without a background', () => {
      renderWithProvider(<Banner data-testid="banner" title={TITLE} />);

      expect(screen.queryByTestId('banner-backdrop')).not.toBeInTheDocument();
    });
  });

  it('does not remount the title or toggle when the parent re-renders', () => {
    const renderBanner = () => (
      <Banner
        barAction="expand"
        title={<span>{TITLE}</span>}
        description={DESCRIPTION}
        texts={{}}
      />
    );
    const { rerender } = renderWithProvider(renderBanner());
    const title = screen.getByText(TITLE);
    const toggle = screen.getByRole('button', { name: 'Show more' });

    rerender(renderBanner());

    expect(screen.getByText(TITLE)).toBe(title);
    expect(screen.getByRole('button', { name: 'Show more' })).toBe(toggle);
  });

  it('spreads HTML attributes and the ds-banner class on the root', () => {
    renderWithProvider(
      <Banner data-testid="banner" className="custom" title={TITLE} />,
    );

    expect(getRoot()).toHaveClass('ds-banner', 'custom');
  });
});
