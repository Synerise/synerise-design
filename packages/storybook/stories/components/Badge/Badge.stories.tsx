import { Meta, StoryObj } from '@storybook/react-vite';
import React, { CSSProperties } from 'react';

import type { AvatarProps } from '@synerise/ds-avatar';
import Avatar from '@synerise/ds-avatar';
import type { BadgeProps } from '@synerise/ds-badge';
import Badge, { BadgeWithLabel } from '@synerise/ds-badge';
import Icon, { FileM, IconProps } from '@synerise/ds-icon';
import { customColors } from '@synerise/ds-tokens/names';

import { AVATAR_IMAGE } from '../../constants';
import {
  BOOLEAN_CONTROL,
  COLOR_CONTROL,
  controlFromOptionsArray,
  fixedWrapper200,
  fixedWrapper400,
  NUMBER_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { AVATAR_ARG_TYPES, STATUSES, VARIANTS } from './constants';

export default {
  title: 'Components/Badge',
  component: Badge,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  decorators: [fixedWrapper400],
  argTypes: {
    count: { ...NUMBER_CONTROL },
    offset: {
      control: false,
    },
    variant: {
      ...controlFromOptionsArray('inline-radio', [...VARIANTS]),
    },
    outlined: {
      table: { disable: true },
    },
    overflowCount: {
      ...NUMBER_CONTROL,
    },
    status: {
      ...controlFromOptionsArray('select', [...STATUSES]),
    },
    pulsing: {
      ...BOOLEAN_CONTROL,
    },
  },
} as Meta<BadgeProps>;

const ROW: CSSProperties = {
  display: 'flex',
  gap: '16px',
  alignItems: 'center',
  justifyContent: 'center',
};

/**
 * Count badges. The default badge background is white; use `customColor` for an arbitrary colour.
 * (`status` turns a badge into a dot, so it is not used for count badges.)
 */
export const Standalone: StoryObj<BadgeProps> = {
  render: (args) => (
    <div
      style={{
        ...ROW,
        background:
          args.variant === 'solid-ring'
            ? customColors.grey['200']
            : 'transparent',
        padding: '8px',
      }}
    >
      <Badge {...args} customColor={customColors.red['600']} />
      <Badge {...args} customColor={customColors.yellow['600']} />
      <Badge {...args} customColor={customColors.green['600']} />
      <Badge {...args} customColor={customColors.grey['500']} />
      <div
        style={{
          ...ROW,
          padding: '0 8px',
          minHeight: '34px',
          background: customColors.grey['200'],
        }}
      >
        <Badge
          {...args}
          style={{
            backgroundColor: 'var(--ds-color-background-base-default)',
            color: 'var(--ds-color-text-base-disabled)',
          }}
        />
        <Badge
          {...args}
          style={{
            backgroundColor: 'transparent',
            color: 'var(--ds-color-text-base-onsolid)',
          }}
        />
      </div>
    </div>
  ),
  args: {
    count: 1,
    variant: 'solid',
    overflowCount: 99,
  },
};

const BADGE_TYPES: {
  key: string;
  props: Pick<BadgeProps, 'status' | 'customColor'>;
}[] = [
  ...STATUSES.map((status) => ({ key: status, props: { status } })),
  { key: 'custom', props: { customColor: customColors.violet['600'] } },
];

const CONTENT_BOX: CSSProperties = {
  width: '32px',
  height: '32px',
  background: customColors.grey['200'],
  borderRadius: '4px',
};

/**
 * Coloured border and text, no fill: one badge per status plus a `customColor`, standalone and
 * over content.
 */
export const Outline: StoryObj<BadgeProps> = {
  parameters: {
    controls: {
      include: ['count', 'overflowCount'],
    },
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div style={ROW}>
        {BADGE_TYPES.map(({ key, props }) => (
          <Badge key={key} {...args} {...props} variant="outline" />
        ))}
      </div>
      <div style={ROW}>
        {BADGE_TYPES.map(({ key, props }) => (
          <Badge key={key} {...args} {...props} variant="outline">
            <div style={CONTENT_BOX} />
          </Badge>
        ))}
      </div>
    </div>
  ),
  args: {
    count: 5,
    overflowCount: 99,
  },
};

/**
 * Every `variant` for every type, for visual regression.
 */
export const Variants: StoryObj<BadgeProps> = {
  parameters: {
    controls: {
      include: ['count'],
    },
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: '16px' }}>
      {VARIANTS.map((variant) => (
        <div key={variant} style={ROW}>
          {BADGE_TYPES.map(({ key, props }) => (
            <Badge key={key} {...args} {...props} variant={variant}>
              <div style={CONTENT_BOX} />
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
  args: {
    count: 12,
  },
};

export const Dot: StoryObj<
  BadgeProps & {
    iconSize: number;
    iconColor: string;
  }
> = {
  decorators: [fixedWrapper200],
  parameters: {
    controls: {
      include: ['iconColor', 'iconSize'],
    },
  },
  render: ({ iconColor, iconSize }) => (
    <div style={{ display: 'flex', justifyContent: 'space-around' }}>
      <Badge dot>
        <Icon color={iconColor} size={iconSize} component={<FileM />} />
      </Badge>

      <Badge dot>
        <a style={{ marginTop: '10px', display: 'block' }} href="#">
          Link something
        </a>
      </Badge>
    </div>
  ),
  argTypes: {
    iconColor: { ...COLOR_CONTROL },
    iconSize: { ...NUMBER_CONTROL },
  },
  args: {
    iconColor: '#fcc600',
    iconSize: 30,
  },
};

export const Count: StoryObj<BadgeProps> = {
  decorators: [fixedWrapper200],
  render: (args) => {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
        }}
      >
        <Badge {...args}>
          <div
            style={{
              width: '48px',
              height: '48px',
              background: 'grey',
              borderRadius: '5px',
            }}
          />
        </Badge>

        <Badge
          {...args}
          count={
            <Icon
              component={<FileM />}
              size={24}
              color={customColors.red['600']}
            />
          }
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              background: 'grey',
              borderRadius: '5px',
            }}
          />
        </Badge>
      </div>
    );
  },
  args: {
    count: 5,
    variant: 'solid',
    overflowCount: 99,
  },
};

export const StatusDot: StoryObj<BadgeProps> = {
  render: ({ status }) => <BadgeWithLabel status={status}>test</BadgeWithLabel>,
  args: {
    status: 'active',
  },
};

/**
 * The legacy `status` + `text` API: a dot with its label, one per status.
 */
export const WithText: StoryObj<BadgeProps> = {
  parameters: {
    controls: {
      include: [],
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: '8px' }}>
      {STATUSES.map((status) => (
        <Badge key={status} status={status} text={`Status ${status}`} />
      ))}
    </div>
  ),
};

/**
 * `offset` moves an overlay badge from its corner, as call sites hand-tune it per anchor.
 */
export const Offset: StoryObj<BadgeProps> = {
  parameters: {
    controls: {
      include: ['status'],
    },
  },
  render: (args) => (
    <div style={ROW}>
      <Badge {...args}>
        <div style={CONTENT_BOX} />
      </Badge>
      <Badge {...args} offset={[-5, 5]}>
        <div style={CONTENT_BOX} />
      </Badge>
      <Badge {...args} offset={[-8, 8]}>
        <div style={CONTENT_BOX} />
      </Badge>
    </div>
  ),
  args: {
    status: 'active',
  },
};

export const StatusDotWithAvatar: StoryObj<
  Omit<BadgeProps, 'size'> & AvatarProps
> = {
  render: ({ status, size, shape }) => (
    <Badge status={status}>
      <Avatar size={size} shape={shape} src={AVATAR_IMAGE} hasStatus />
    </Badge>
  ),
  parameters: {
    controls: {
      include: ['size', 'shape', 'status'],
    },
  },
  argTypes: {
    size: {
      defaultValue: 'default',
      ...controlFromOptionsArray('select', [
        'extraLarge',
        'large',
        'default',
        'small',
      ]),
    },
    shape: {
      defaultValue: 'circle',
      ...controlFromOptionsArray('select', ['circle', 'square']),
    },
  },
  args: {
    status: 'active',
    shape: 'circle',
    size: 'medium',
  },
};

export const StatusDotPulsing: StoryObj<BadgeProps> = {
  parameters: {
    controls: {
      include: ['status'],
    },
  },
  render: (args) => <Badge {...args} pulsing={true} flag={true} />,
  args: {
    status: 'active',
  },
};

/**
 * `text` was removed from the Badge API — use `BadgeWithLabel` to render a dot + label.
 */
export const StatusDotPulsingWithLabel: StoryObj<BadgeProps> = {
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: ['status'],
    },
  },
  render: ({ status }) => (
    <BadgeWithLabel status={status} pulsing flag>
      Success
    </BadgeWithLabel>
  ),
  args: {
    status: 'active',
  },
};

export const StatusDotPulsingWithElement: StoryObj<BadgeProps> = {
  parameters: {
    controls: {
      include: ['status'],
    },
  },
  render: (args) => (
    <Badge {...args} pulsing={true} flag={true}>
      <div
        style={{
          width: '48px',
          height: '48px',
          background: 'grey',
          borderRadius: '5px',
        }}
      />
    </Badge>
  ),
  args: {
    status: 'active',
  },
};

export const StatusDotPulsingWithIcon: StoryObj<
  Pick<BadgeProps, 'status' | 'pulsing'> & Pick<IconProps, 'color' | 'size'>
> = {
  parameters: {
    controls: {
      include: ['status', 'color', 'size'],
    },
  },
  render: (args) => {
    const { color, size, ...badgeProps } = args;
    return (
      <Badge {...badgeProps} flag={true}>
        <Icon color={color} size={size} component={<FileM />} />
      </Badge>
    );
  },
  argTypes: {
    size: {
      description: 'Icon size',
      ...NUMBER_CONTROL,
    },
    color: {
      ...COLOR_CONTROL,
    },
  },
  args: {
    status: 'active',
    pulsing: true,
    color: '#6a7580',
    size: 24,
  },
};

export const StatusDotPulsingWithAvatar: StoryObj<
  Pick<BadgeProps, 'status' | 'pulsing'> & AvatarProps
> = {
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: ['status', 'size', 'shape', 'pulsing'],
    },
  },
  render: ({ status, pulsing, size, shape }) => {
    return (
      <Badge status={status} pulsing={pulsing} flag={true}>
        <Avatar
          size={size}
          shape={'circle' || shape}
          src={AVATAR_IMAGE}
          hasStatus
        />
      </Badge>
    );
  },
  argTypes: {
    ...AVATAR_ARG_TYPES,
  },
  args: {
    status: 'active',
    shape: 'circle',
    size: 'medium',
    pulsing: true,
  },
};
