import { fireEvent, screen, within } from '@testing-library/react';
import React, { type ReactNode } from 'react';
import styled from 'styled-components';

import type { Design } from '@synerise/ds-core';
import { renderWithProvider } from '@synerise/ds-core/testing';
import { CheckS } from '@synerise/ds-icon';

import Card, { CardBadge, CardSummary } from '../../index';
import {
  MAPPING,
  STATIC_CLASSES,
  toFlushStyle,
  toSurfaceTone,
} from '../NucleonCard.map';

const renderIn = (design: Design, node: ReactNode) =>
  renderWithProvider(node, undefined, { design });
const renderNucleon = (node: ReactNode) => renderIn('nucleon', node);

const root = () => screen.getByTestId('card-wrapper');

describe('NucleonCard.map', () => {
  it('keeps the fill and drops the shadow', () => {
    expect(toSurfaceTone('white-shadow')).toBe('default');
    expect(toSurfaceTone('outline')).toBe('default');
    expect(toSurfaceTone('grey')).toBe('subtle');
    expect(toSurfaceTone('grey-shadow')).toBe('subtle');
  });

  it('pulls a flush body out to the card edge', () => {
    expect(
      toFlushStyle({ withoutPadding: false, withHeader: true, hasFooter: false }),
    ).toBeUndefined();
    expect(
      toFlushStyle({ withoutPadding: true, withHeader: true, hasFooter: true }),
    ).toEqual({ marginInline: 'calc(-1 * var(--nucleon-space-5))' });
    expect(
      toFlushStyle({ withoutPadding: true, withHeader: false, hasFooter: false }),
    ).toEqual({
      marginInline: 'calc(-1 * var(--nucleon-space-5))',
      marginBlockEnd: 'calc(-1 * var(--nucleon-space-5))',
      marginBlockStart: 'calc(-1 * var(--nucleon-space-5))',
    });
  });

  it('documents every card prop', () => {
    expect(Object.keys(MAPPING)).toEqual(
      expect.arrayContaining([
        'background',
        'raised',
        'lively',
        'disabled',
        'withHeader',
        'headerSideChildren',
        'hideContent',
        'staticContent',
        'withoutPadding',
        'compactHeader',
        'CardBadge',
      ]),
    );
  });
});

// checkDesignContract needs a ref on the root; Card takes none in either design, so the rest of
// the contract is checked here by hand.
describe('Card design contract', () => {
  const Styled = styled(Card)`
    outline-offset: 7px;
  `;

  it.each<Design>(['legacy', 'nucleon'])(
    'keeps the root contract under %s',
    (design) => {
      const { rerender } = renderIn(
        design,
        <Card
          className="custom"
          style={{ marginTop: 3 }}
          title="Title"
          withHeader
        >
          Body
        </Card>,
      );
      const node = root();
      expect(node).toHaveClass('ds-card', 'custom', STATIC_CLASSES.container);
      expect(node).toHaveStyle({ marginTop: '3px' });
      rerender(
        <Card className="custom" title="Renamed" withHeader>
          Body
        </Card>,
      );
      expect(root()).toBe(node);
    },
  );

  it('lets a consumer test id and a styled() override reach the root', () => {
    renderNucleon(<Styled data-testid="mine">Body</Styled>);
    const node = screen.getByTestId('mine');
    expect(node).toHaveClass('ds-card');
    expect(getComputedStyle(node).outlineOffset).toBe('7px');
  });
});

describe('NucleonCard', () => {
  it('renders Nucleon Card parts with the legacy hooks', () => {
    renderNucleon(
      <Card
        withHeader
        title="Title"
        titleTag={<span>Tag</span>}
        description="Description"
        icon={<CheckS />}
        headerSideChildren={<button type="button">Act</button>}
      >
        Body
      </Card>,
    );
    expect(root()).toHaveAttribute('data-slot', 'card');
    const header = root().querySelector('[data-slot="card-header"]');
    expect(header).toHaveClass(STATIC_CLASSES.header);
    expect(screen.getByTestId('card-title')).toHaveTextContent('TitleTag');
    expect(screen.getByTestId('card-title')).toHaveClass(
      STATIC_CLASSES.headerContent,
    );
    expect(screen.getByText('Tag').parentElement).toHaveClass(
      STATIC_CLASSES.titleTag,
    );
    expect(screen.getByTestId('card-description')).toHaveClass(
      STATIC_CLASSES.description,
    );
    expect(
      header?.querySelector(`.${STATIC_CLASSES.iconContainer} .ds-icon`),
    ).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Act' }).parentElement).toHaveClass(
      STATIC_CLASSES.headerSideChildren,
    );
    const body = screen.getByTestId('card-content');
    expect(body).toHaveAttribute('data-slot', 'card-body');
    expect(body).toHaveClass(
      'card-animation',
      STATIC_CLASSES.childrenContainer,
      STATIC_CLASSES.paddingWrapper,
    );
  });

  it('renders no header without withHeader', () => {
    renderNucleon(<Card title="Title">Body</Card>);
    expect(root().querySelector('[data-slot="card-header"]')).toBeNull();
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('maps a grey background to the subtle tone', () => {
    renderNucleon(<Card background="grey-shadow">Body</Card>);
    expect(root()).toHaveAttribute('data-tone', 'subtle');
  });

  it('disables the card', () => {
    renderNucleon(<Card disabled>Body</Card>);
    expect(root()).toHaveAttribute('data-disabled');
    expect(root()).toHaveAttribute('inert');
  });

  it('folds the body, keeps it mounted and shows the static content', () => {
    const { rerender } = renderNucleon(
      <Card withHeader title="T" staticContent={<span>Summary</span>}>
        <input aria-label="field" />
      </Card>,
    );
    const field = screen.getByLabelText('field');
    expect(screen.getByTestId('card-static-content')).not.toBeVisible();
    rerender(
      <Card hideContent withHeader title="T" staticContent={<span>Summary</span>}>
        <input aria-label="field" />
      </Card>,
    );
    expect(screen.getByTestId('card-static-content')).toBeVisible();
    expect(screen.getByTestId('card-content')).not.toBeVisible();
    expect(screen.getByLabelText('field', { selector: 'input' })).toBe(field);
  });

  it('calls onHeaderClick, but not from the actions', () => {
    const onHeaderClick = vi.fn();
    renderNucleon(
      <Card
        withHeader
        title="Title"
        onHeaderClick={onHeaderClick}
        headerSideChildren={<button type="button">Act</button>}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Act' }));
    expect(onHeaderClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Title'));
    expect(onHeaderClick).toHaveBeenCalledTimes(1);
  });

  it('draws the header border', () => {
    renderNucleon(<Card withHeader title="T" headerBorderBottom />);
    expect(root().querySelector('[data-slot="card-header"]')).toHaveAttribute(
      'data-border',
    );
  });

  it('puts a flush body against the card edge', () => {
    renderNucleon(<Card withoutPadding>Body</Card>);
    expect(screen.getByTestId('card-content').style.marginInline).toBe(
      'calc(-1 * var(--nucleon-space-5))',
    );
  });

  it('shows the side children in the footer while the header copy is hidden', () => {
    renderNucleon(
      <Card
        showSideChildrenWhenHeaderHidden
        headerSideChildren={<span>Side</span>}
      >
        Body
      </Card>,
    );
    const footer = root().querySelector('[data-slot="card-footer"]');
    expect(footer).toHaveClass('card-animation-footer', STATIC_CLASSES.footer);
    expect(within(footer as HTMLElement).getByText('Side')).toBeInTheDocument();
  });

  it('keeps avatar and renderBadge in the leading slot', () => {
    renderNucleon(
      <Card withHeader title="T" renderBadge={() => <span>Badge</span>} />,
    );
    expect(screen.getByText('Badge')).toBeInTheDocument();
  });

  it('warns about the props Nucleon drops', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <Card raised lively compactHeader defaultHeaderBackgroundColor>
        Body
      </Card>,
    );
    for (const prop of [
      'raised',
      'lively',
      'compactHeader',
      'defaultHeaderBackgroundColor',
    ]) {
      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining(`[nucleon-compat] ds-card ${prop}`),
      );
    }
    warn.mockRestore();
  });
});

describe('NucleonCardBadge', () => {
  it.each([
    ['success', 'success'],
    ['error', 'destructive'],
    ['checked', 'muted'],
  ] as const)('tones a %s badge %s', (status, tone) => {
    renderNucleon(<CardBadge icon={<CheckS />} status={status} />);
    const badge = document.querySelector(`.${STATIC_CLASSES.badge}`);
    expect(badge).toHaveAttribute('data-status', status);
    expect(badge?.querySelector('[data-slot="icon"]')).toHaveAttribute(
      'data-tone',
      tone,
    );
  });

  it('renders the legacy badge by default', () => {
    renderIn('legacy', <CardBadge icon={<CheckS />} status="success" />);
    expect(document.querySelector('[data-slot="icon"]')).toBeNull();
  });
});

describe('CardSummary under nucleon', () => {
  it('keeps its rows', () => {
    renderNucleon(
      <CardSummary
        title="Summary"
        items={[{ key: 'a', label: 'Label', value: 'Value' }]}
      />,
    );
    expect(screen.getByText('Value')).toBeInTheDocument();
  });
});
