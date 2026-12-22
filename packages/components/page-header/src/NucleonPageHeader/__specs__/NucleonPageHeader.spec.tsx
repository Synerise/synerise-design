import React, { type ReactNode } from 'react';
import styled from 'styled-components';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import { HelpM } from '@synerise/ds-icon';

import PageHeader from '../../PageHeader';
import {
  MainContainer,
  PageHeaderBack,
  PageHeaderContainer,
  PageHeaderRightSide,
  PageHeaderTitle,
} from '../../PageHeader.styles';
import { hasHelpButton, MAPPING, titleText } from '../NucleonPageHeader.map';

const renderNucleon = (ui: ReactNode) =>
  renderWithProvider(ui, undefined, { design: 'nucleon' });

const staticClass = (component: object) => String(component).slice(1);
const root = () => document.querySelector('.ds-page-header');
const header = () => document.querySelector('[data-slot="header"]');
const slot = (name: string) =>
  document.querySelector(`[data-slot="header-${name}"]`);
const noop = () => {};

describe('NucleonPageHeader map', () => {
  it('names every legacy prop once', () => {
    const was = MAPPING.map((row) => row.was);
    expect(new Set(was).size).toBe(was.length);
  });

  it('reads the title as the legacy clamp did', () => {
    expect(titleText({ children: 'Child', title: 'Title' })).toBe('Child');
    expect(titleText({ title: 'Title' })).toBe('Title');
    expect(titleText({ title: '' })).toBeUndefined();
  });

  it('shows the help button only with both tooltip and tooltipIcon', () => {
    expect(hasHelpButton({ tooltip: { title: 'Help' } })).toBe(false);
    expect(hasHelpButton({ tooltipIcon: <HelpM /> })).toBe(false);
    expect(
      hasHelpButton({ tooltip: { title: 'Help' }, tooltipIcon: <HelpM /> }),
    ).toBe(true);
  });
});

describe('NucleonPageHeader', () => {
  it('keeps the same contract as the legacy header', () => {
    const props = { title: 'Campaigns' };
    const legacy = checkDesignContract({
      name: 'page-header',
      Component: PageHeader,
      props,
      designs: ['legacy'],
    });
    const nucleon = checkDesignContract({
      name: 'page-header',
      Component: PageHeader,
      props,
      designs: ['nucleon'],
    });
    expect(nucleon).toEqual(
      legacy.map((violation) => violation.replace('[legacy]', '[nucleon]')),
    );
  });

  it('renders a Nucleon page bar that keeps the legacy hooks', () => {
    renderNucleon(<PageHeader className="mine" title="Campaigns" />);
    expect(root()).toHaveClass('mine', staticClass(MainContainer));
    expect(header()).toHaveAttribute('data-level', 'page');
    expect(header()).toHaveAttribute('data-bar');
    expect(header()).toHaveClass(staticClass(PageHeaderContainer));
    expect(slot('title')).toHaveTextContent('Campaigns');
    expect(
      slot('title')?.querySelector(`.${staticClass(PageHeaderTitle)}`),
    ).toHaveTextContent('Campaigns');
  });

  it('keeps the root node and a styled() override on it', () => {
    const Styled = styled(PageHeader)`
      outline-offset: 5px;
    `;
    const view = renderNucleon(<Styled title="A" />);
    const before = root();
    expect(declarationsFor(before)).toContain('outline-offset:5px');
    view.rerender(<Styled title="B" />);
    expect(root()).toBe(before);
  });

  it('puts children over title', () => {
    renderNucleon(<PageHeader title="Title">Child</PageHeader>);
    expect(slot('title')).toHaveTextContent('Child');
    expect(slot('title')).not.toHaveTextContent('Title');
  });

  it('renders a named back button and the avatar in the leading slot', async () => {
    const onGoBack = vi.fn();
    renderNucleon(
      <PageHeader
        title="Newsletter"
        onGoBack={onGoBack}
        avatar={<span data-testid="avatar" />}
      />,
    );
    const leading = slot('leading');
    const back = screen.getByRole('button', { name: 'Back' });
    expect(leading).toContainElement(back);
    expect(leading).toContainElement(screen.getByTestId('avatar'));
    expect(back.querySelector('.page-header__back')).not.toBeNull();
    expect(back.closest(`.${staticClass(PageHeaderBack)}`)).not.toBeNull();
    await userEvent.click(back);
    expect(onGoBack).toHaveBeenCalledTimes(1);
  });

  it('puts goBackIcon in the back button', () => {
    renderNucleon(
      <PageHeader
        title="Newsletter"
        onGoBack={noop}
        goBackIcon={<span data-testid="custom-back" />}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Back' }),
    ).toContainElement(screen.getByTestId('custom-back'));
  });

  it('has no leading slot without a back button or an avatar', () => {
    renderNucleon(<PageHeader title="Campaigns" />);
    expect(slot('leading')).toBeNull();
    expect(slot('actions')).toBeNull();
  });

  it('renders rightSide and a named close button in the actions', async () => {
    const onClose = vi.fn();
    renderNucleon(
      <PageHeader
        title="Newsletter"
        rightSide={<button type="button">Save</button>}
        onClose={onClose}
      />,
    );
    const actions = slot('actions');
    const close = screen.getByRole('button', { name: 'Close' });
    expect(actions).toContainElement(screen.getByRole('button', { name: 'Save' }));
    expect(actions).toContainElement(close);
    expect(
      actions?.querySelector(`div.${staticClass(PageHeaderRightSide)}`),
    ).not.toBeNull();
    expect(close.querySelector('.page-header__close')).not.toBeNull();
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders the description and more under the title', () => {
    renderNucleon(
      <PageHeader
        title="Newsletter"
        description="Edited today"
        more={<span data-testid="more" />}
      />,
    );
    expect(slot('description')).toHaveTextContent('Edited today');
    expect(slot('content')).toContainElement(screen.getByTestId('more'));
  });

  it('turns the help icon into a named button in the actions', async () => {
    const onHelp = vi.fn();
    renderNucleon(
      <PageHeader
        title="Reports"
        tooltip={{ title: 'Open the docs' }}
        tooltipIcon={<HelpM data-testid="docs-toggle-icon" />}
        handleTooltipClick={onHelp}
      />,
    );
    const help = screen.getByRole('button', { name: 'Open the docs' });
    expect(slot('actions')).toContainElement(help);
    expect(help).toContainElement(screen.getByTestId('docs-toggle-icon'));
    await userEvent.click(help);
    expect(onHelp).toHaveBeenCalledTimes(1);
  });

  it('names the help button from a node tooltip title', () => {
    renderNucleon(
      <PageHeader
        title="Reports"
        tooltip={{ title: <b>Docs</b> }}
        tooltipIcon={<HelpM />}
      />,
    );
    expect(screen.getByRole('button', { name: 'Docs' })).toBeInTheDocument();
  });

  it('shows no help button without a tooltipIcon', () => {
    renderNucleon(<PageHeader title="Reports" tooltip={{ title: 'Docs' }} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('puts the inline edit in the title', () => {
    renderNucleon(
      <PageHeader
        inlineEdit={{
          value: 'Spring newsletter',
          size: 'normal',
          handleOnChange: noop,
        }}
      />,
    );
    expect(slot('title')).toContainElement(screen.getByRole('textbox'));
    expect(screen.getByRole('textbox')).toHaveValue('Spring newsletter');
  });

  it('renders tabs and bar under the header row, inside the root', () => {
    renderNucleon(
      <PageHeader
        title="Reports"
        tabs={<div data-testid="tabs" />}
        bar={<div data-testid="bar" />}
      />,
    );
    const tabs = screen.getByTestId('tabs');
    const bar = screen.getByTestId('bar');
    expect(header()).not.toContainElement(tabs);
    expect(root()).toContainElement(tabs);
    expect(root()).toContainElement(bar);
    expect(
      tabs.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('warns that isolated is dropped', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(<PageHeader title="Reports" isolated />);
    expect(
      warn.mock.calls.some(([message]) =>
        String(message).includes('ds-page-header isolated'),
      ),
    ).toBe(true);
    warn.mockRestore();
  });
});
