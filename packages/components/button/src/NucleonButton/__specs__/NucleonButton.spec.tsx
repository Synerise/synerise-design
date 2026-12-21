import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { AddM } from '@synerise/ds-icon';
import Tag from '@synerise/ds-tag';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@synerise/nucleon/Popover';

import Button from '../../index';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

describe('Button design contract', () => {
  it('keeps the legacy DOM contract in both designs', () => {
    expect(
      checkDesignContract({
        name: 'button',
        Component: Button,
        props: { children: 'Save' },
        builtInTestIds: ['ds-button-label'],
        statics: ['Creator', 'Expander', 'Star', 'Checkbox'],
      }),
    ).toEqual([]);
  });
});

describe('Button under design="nucleon"', () => {
  it('renders the Nucleon button with the legacy class hooks', () => {
    renderNucleon(
      <Button type="primary" size="large" block mode="icon-label">
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });

    expect(button).toHaveAttribute('data-slot', 'button');
    expect(button).toHaveAttribute('data-variant', 'primary');
    expect(button).toHaveAttribute('data-size', 'lg');
    expect(button).toHaveClass(
      'ds-button',
      'ds-button-primary',
      'ds-button-lg',
      'ds-button-block',
      'icon-label',
    );
  });

  it('defaults to the legacy secondary look', () => {
    renderNucleon(<Button>Save</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'secondary');
  });

  it('calls onClick, and not while disabled', () => {
    const onClick = vi.fn();
    const { rerender } = renderNucleon(<Button onClick={onClick}>Save</Button>);

    fireEvent.click(screen.getByRole('button'));
    rerender(
      <Button onClick={onClick} disabled>
        Save
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('blocks clicks while loading and shows the legacy spinner test id', () => {
    const onClick = vi.fn();
    renderNucleon(
      <Button onClick={onClick} loading>
        Save
      </Button>,
    );

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveClass('ds-button-loading');
  });

  it('passes htmlType as the native type', () => {
    renderNucleon(<Button htmlType="submit">Send</Button>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('renders a link for href', () => {
    renderNucleon(
      <Button href="/docs" target="_blank">
        Docs
      </Button>,
    );

    expect(screen.getByText('Docs').closest('a')).toHaveAttribute('href', '/docs');
  });

  it('turns a legacy Icon child into a Nucleon icon', () => {
    const { container } = renderNucleon(
      <Button mode="icon-label">
        <Icon component={<AddM />} />
        Add
      </Button>,
    );

    expect(container.querySelector('[data-slot="icon"] svg')).toBeInTheDocument();
    expect(container.querySelector('.ds-icon')).not.toBeInTheDocument();
  });

  // jsdom cannot match :has(), so the specs check the element order the padding rules read.
  describe('icon-side padding hooks', () => {
    const slotted = (container: HTMLElement) =>
      Array.from(
        container.querySelectorAll('.ds-button-label > [data-slot]'),
      ).map((node) => node.getAttribute('data-slot'));

    it('puts the icon first and the text in a label span for icon-label', () => {
      const { container } = renderNucleon(
        <Button mode="icon-label" icon={<AddM />}>
          Label
        </Button>,
      );
      const label = container.querySelector('.ds-button-label');

      expect(slotted(container)).toEqual(['icon', 'button-label']);
      expect(label?.firstElementChild).toHaveAttribute('data-slot', 'icon');
      expect(label?.lastElementChild).toHaveAttribute(
        'data-slot',
        'button-label',
      );
      expect(label?.lastElementChild).toHaveTextContent('Label');
    });

    it('puts the text first and the icon last for label-icon', () => {
      const { container } = renderNucleon(
        <Button mode="label-icon" icon={<AddM />}>
          Label
        </Button>,
      );
      const label = container.querySelector('.ds-button-label');

      expect(slotted(container)).toEqual(['button-label', 'icon']);
      expect(label?.firstElementChild).toHaveAttribute(
        'data-slot',
        'button-label',
      );
      expect(label?.lastElementChild).toHaveAttribute('data-slot', 'icon');
    });

    it('puts the tag and the loading marker in one trail after the icon', () => {
      const { container } = renderNucleon(
        <Button
          mode="label-icon"
          icon={<AddM />}
          loading
          tagProps={{ name: '3' }}
        >
          Label
        </Button>,
      );

      expect(slotted(container)).toEqual([
        'button-label',
        'icon',
        'button-trail',
      ]);
      const trail = container.querySelector('[data-slot="button-trail"]');
      expect(trail).toContainElement(screen.getByTestId('button-spinner'));
      expect(trail).toHaveTextContent('3');
    });

    it('keeps the legacy tag for tagProps under nucleon', () => {
      const { container } = renderNucleon(
        <Button tagProps={{ name: '3' }}>Label</Button>,
      );
      const tag = container.querySelector('[data-slot="button-trail"] .ds-tag');

      // ds-tag switches with the design: outside the legacy scope it would be Nucleon's span.
      expect(tag?.tagName).toBe('DIV');
      expect(container.querySelector('[data-slot="tag"]')).toBeNull();
      expect(tag).toHaveTextContent('3');
    });

    it('renders the nodes inside tagProps in the outer design', () => {
      const { container } = renderNucleon(
        <Button
          tagProps={{
            name: '3',
            prefixel: <Tag name="inner" data-testid="inner-tag" />,
          }}
        >
          Label
        </Button>,
      );
      const tag = container.querySelector('[data-slot="button-trail"] .ds-tag');

      expect(tag?.tagName).toBe('DIV');
      expect(screen.getByTestId('inner-tag')).toHaveAttribute('data-slot', 'tag');
      expect(tag).toContainElement(screen.getByTestId('inner-tag'));
    });

    it('groups text and elements between icons into one run each', () => {
      const { container } = renderNucleon(
        <Button>
          <Icon component={<AddM />} />
          One <b>two</b>
          <Icon component={<AddM />} />
        </Button>,
      );

      expect(slotted(container)).toEqual(['icon', 'button-label', 'icon']);
    });
  });

  it('reads icons and the split point through a Fragment', () => {
    const { container } = renderNucleon(
      <Button mode="split">
        <>
          Label <Icon component={<AddM />} />{' '}
        </>
      </Button>,
    );
    const label = container.querySelector('.ds-button-label');

    expect(label?.querySelector('[data-slot="icon"] svg')).toBeInTheDocument();
    expect(label?.lastElementChild?.previousElementSibling).toHaveAttribute(
      'data-orientation',
      'vertical',
    );
  });

  it('warns once about a dropped prop', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    renderNucleon(<Button error>Save</Button>);

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('[nucleon-compat] ds-button error'));
    warn.mockRestore();
  });

  // nwsapi unescapes the element's id inside :has(), so a Base UI id (`base-ui-:r1:`) broke every
  // jsdom style check (toBeVisible, getComputedStyle) on an icon button.
  describe('as an overlay trigger in jsdom', () => {
    const iconButton = (
      <Button mode="icon-label" icon={<AddM />}>
        Add
      </Button>
    );

    it('survives style checks with its own tooltip', () => {
      renderNucleon(
        <Button mode="icon-label" icon={<AddM />} tooltipProps={{ title: 'Hint' }}>
          Add
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Add' });

      expect(button.id).toContain(':');
      expect(button).toBeVisible();
      expect(() => window.getComputedStyle(button)).not.toThrow();
    });

    it('survives style checks as a Nucleon Popover trigger', () => {
      renderNucleon(
        <Popover>
          <PopoverTrigger render={iconButton} />
          <PopoverContent>Content</PopoverContent>
        </Popover>,
      );
      const button = screen.getByRole('button', { name: 'Add' });

      expect(button.id).toContain(':');
      expect(button).toBeVisible();
    });
  });
});
