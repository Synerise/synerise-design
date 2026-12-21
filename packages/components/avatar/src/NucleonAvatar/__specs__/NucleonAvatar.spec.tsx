import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import Badge from '@synerise/ds-badge';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { MailM, ObjectSegmentationM } from '@synerise/ds-icon';

import Avatar, { ObjectAvatar, UserAvatar } from '../../index';
import {
  avatarContent,
  avatarTone,
  definedProps,
  MAPPING,
  rootClassName,
  toNucleonSize,
} from '../NucleonAvatar.map';

const renderNucleon = (ui: React.ReactElement) =>
  renderWithProvider(ui, undefined, { design: 'nucleon' });

const root = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="avatar"]');

describe('NucleonAvatar.map', () => {
  it('documents every legacy prop', () => {
    const documented = MAPPING.map((row) => row.was).join(' ');
    for (const prop of [
      'size',
      'shape',
      'iconComponent',
      'iconScale',
      'hasTile',
      'src',
      'alt',
      'tooltip',
      'hasStatus',
      'disabled',
      'onClick',
      'className',
      'backgroundColor',
      'color',
    ]) {
      expect(documented).toContain(prop);
    }
  });

  it('maps the legacy sizes, an unknown one to the 24 px xs as legacy drew it', () => {
    expect(toNucleonSize('small')).toEqual({ size: 'xs', isDropped: false });
    expect(toNucleonSize('medium')).toEqual({ size: 'md', isDropped: false });
    expect(toNucleonSize(undefined)).toEqual({ size: 'md', isDropped: false });
    expect(toNucleonSize('large')).toEqual({ size: 'lg', isDropped: false });
    expect(toNucleonSize('extraLarge')).toEqual({ size: 'lg', isDropped: true });
    expect(toNucleonSize(24)).toEqual({ size: 'xs', isDropped: false });
  });

  it('picks the content, and the outline tone for the icon tile and a framed image', () => {
    expect(avatarContent({ src: 'a.png', iconComponent: 'x' })).toBe('image');
    expect(avatarContent({ iconComponent: <span /> })).toBe('icon');
    expect(avatarContent({ children: 'JD' })).toBe('text');
    expect(avatarContent({ children: ' ' })).toBe('custom');
    expect(avatarTone('icon', false)).toBe('outline');
    expect(avatarTone('image', true)).toBe('outline');
    expect(avatarTone('image', false)).toBe('neutral');
    expect(avatarTone('text', true)).toBe('neutral');
  });

  it('keeps the legacy root classes and drops undefined props', () => {
    expect(rootClassName('square', 'mine')).toBe(
      'ant-avatar ant-avatar-square ds-avatar-base ds-avatar-square ds-avatar mine',
    );
    expect(definedProps({ id: undefined, title: 'a' })).toEqual({ title: 'a' });
  });
});

describe('NucleonAvatar', () => {
  it('keeps the legacy DOM contract (no new violation)', () => {
    const check = (design: 'legacy' | 'nucleon') =>
      checkDesignContract({
        name: 'avatar',
        Component: Avatar,
        props: { children: 'JD' },
        designs: [design],
      }).map((violation) => violation.replace(`[${design}] `, ''));

    expect(check('nucleon')).toEqual(check('legacy'));
  });

  it('renders the Nucleon avatar with the legacy hooks on its root', () => {
    const { container } = renderNucleon(
      <Avatar
        shape="square"
        size="small"
        className="mine"
        style={{ marginLeft: 8 }}
        id="avatar-id"
        data-testid="avatar"
      >
        JD
      </Avatar>,
    );
    const node = root(container);

    expect(node).toBe(screen.getByTestId('avatar'));
    expect(node?.tagName).toBe('SPAN');
    expect(node).toHaveClass(
      'ant-avatar',
      'ant-avatar-square',
      'ds-avatar-base',
      'ds-avatar-square',
      'ds-avatar',
      'mine',
    );
    expect(node).toHaveAttribute('id', 'avatar-id');
    expect(node?.style.marginLeft).toBe('8px');
    expect(node).toHaveAttribute('data-size', 'xs');
    expect(node).toHaveAttribute('data-shape', 'square');
    expect(node).toHaveAttribute('data-tone', 'neutral');
    expect(node?.querySelector('.ant-avatar-string.ds-avatar-string')).toHaveTextContent(
      'JD',
    );
  });

  it('renders a legacy Icon as a Nucleon icon on the outline tone', () => {
    const { container } = renderNucleon(
      <Avatar iconComponent={<Icon component={<MailM />} />} />,
    );

    expect(root(container)).toHaveAttribute('data-tone', 'outline');
    expect(
      root(container)?.querySelector('.ds-avatar-string [data-slot="icon"] svg'),
    ).not.toBeNull();
  });

  it('treats src="" as no image and frames an image with hasTile', () => {
    const { container, rerender } = renderNucleon(<Avatar src="">AB</Avatar>);
    expect(root(container)).toHaveAttribute('data-tone', 'neutral');
    expect(root(container)).toHaveTextContent('AB');

    rerender(<Avatar src="https://example.com/a.png" hasTile />);
    expect(root(container)).toHaveAttribute('data-tone', 'outline');
  });

  it('dims a disabled avatar and makes a clickable one interactive', () => {
    const onClick = vi.fn();
    const { container } = renderNucleon(
      <Avatar disabled onClick={onClick}>
        JD
      </Avatar>,
    );
    const node = root(container) as HTMLElement;

    expect(node).toHaveAttribute('data-disabled');
    expect(node).toHaveAttribute('data-interactive');
    fireEvent.click(node);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders extraLarge as lg with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { container } = renderNucleon(<Avatar size="extraLarge">JD</Avatar>);

    expect(root(container)).toHaveAttribute('data-size', 'lg');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('extraLarge'));
    warn.mockRestore();
  });

  it('keeps the tooltip on the avatar', () => {
    const { container } = renderNucleon(
      <Avatar tooltip={{ name: 'John Doe' }}>JD</Avatar>,
    );

    expect(root(container)).toHaveAttribute(
      'data-testid',
      'popover-tooltip-trigger',
    );
  });

  it('shows the badge dot only with hasStatus', () => {
    const { container, rerender } = renderNucleon(
      <Badge status="active">
        <Avatar hasStatus>JD</Avatar>
      </Badge>,
    );
    const dot = () => container.querySelector<HTMLElement>('.ds-badge-dot');
    expect(dot()).not.toBeNull();
    expect(getComputedStyle(dot() as HTMLElement).display).not.toBe('none');

    rerender(
      <Badge status="active">
        <Avatar>JD</Avatar>
      </Badge>,
    );
    expect(getComputedStyle(dot() as HTMLElement).display).toBe('none');
  });

  it('renders UserAvatar initials, illustration and fallback icon through it', () => {
    const { container, rerender } = renderNucleon(
      <UserAvatar user={{ firstName: 'John', lastName: 'Doe' }} tooltip={false} />,
    );
    expect(root(container)).toHaveAttribute('data-shape', 'circle');
    expect(root(container)).toHaveTextContent('JD');

    rerender(<UserAvatar user={{ avatarId: 7 }} tooltip={false} />);
    expect(root(container)).toHaveAttribute('data-tone', 'neutral');
    expect(root(container)?.querySelector('.ds-avatar-string > svg')).not.toBeNull();

    rerender(<UserAvatar user={{}} size="small" tooltip={false} />);
    expect(root(container)).toHaveAttribute('data-tone', 'outline');
    expect(root(container)?.querySelector('[data-slot="icon"]')).not.toBeNull();
  });

  it('renders ObjectAvatar square with its object icon, and keeps its badge', () => {
    const { container } = renderNucleon(
      <ObjectAvatar
        iconComponent={<Icon component={<ObjectSegmentationM />} />}
        badgeStatus="active"
        tooltip={false}
      />,
    );

    expect(root(container)).toHaveAttribute('data-shape', 'square');
    expect(root(container)).toHaveAttribute('data-tone', 'outline');
    expect(container.querySelector('.ds-badge-dot')).not.toBeNull();
  });
});
