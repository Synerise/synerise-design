import type { Meta, StoryObj } from '@storybook/react-vite';
import isChromatic from 'chromatic/isChromatic';
import React from 'react';
import { action } from 'storybook/actions';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import { UserAvatar } from '@synerise/ds-avatar';
import Button from '@synerise/ds-button';
import FileUploader from '@synerise/ds-file-uploader';
import Icon, {
  InfoFillS,
  InfoM,
  KeyboardEnterM,
  ObjectSegmentationM,
} from '@synerise/ds-icon';
import InformationCard from '@synerise/ds-information-card';
import ShortCuts from '@synerise/ds-short-cuts';
import Tag, { TagShape } from '@synerise/ds-tag';
import { customColors } from '@synerise/ds-tokens/names';
import Tooltip, { TooltipProps } from '@synerise/ds-tooltip';

import { tooltipImage } from '../../constants/images';
import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  fixedWrapper400,
  NUMBER_CONTROL,
  PREFIXCLS_ARG_CONTROL,
  REACT_NODE_AS_STRING,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { TOOLTIP_TITLE } from './Tooltip.data';

export type StoryProps = TooltipProps & {};

export default {
  title: 'Components/Tooltip',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  component: Tooltip,
  decorators: [centeredPaddedWrapper],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    style: STYLE_ARG_CONTROL,
    activeIndex: { table: { category: 'Story options' } },
    steps: { table: { category: 'Story options' } },
    title: REACT_NODE_AS_STRING,
    description: REACT_NODE_AS_STRING,
    mouseEnterDelay: NUMBER_CONTROL,
    mouseLeaveDelay: NUMBER_CONTROL,
    prefixCls: PREFIXCLS_ARG_CONTROL,
    disabled: BOOLEAN_CONTROL,
    visible: BOOLEAN_CONTROL,
    defaultVisible: BOOLEAN_CONTROL,
    arrowPointAtCenter: BOOLEAN_CONTROL,
    autoAdjustOverflow: BOOLEAN_CONTROL,
    tutorialAutoplay: BOOLEAN_CONTROL,
    tutorialAutoplaySpeed: NUMBER_CONTROL,
    trigger: controlFromOptionsArray('inline-radio', [
      'hover',
      'focus',
      'click',
    ]),
  },
  render: ({ ...args }) => {
    return (
      <Tooltip {...args}>
        <span style={{ display: 'flex' }}>
          <Icon
            data-testid="tooltip-trigger"
            component={<InfoFillS />}
            color="var(--ds-color-icon-base-muted)"
          />
        </span>
      </Tooltip>
    );
  },
  args: {
    title: TOOLTIP_TITLE,
    description: 'Tooltip description',
    trigger: isChromatic() ? 'click' : 'hover',
    offset: 'small',
    type: 'default',
    onOpenChange: fn(),
    onVisibleChange: fn(),
    onPopupAlign: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement.parentElement!);
    const trigger = await canvas.findByTestId('tooltip-trigger');
    // Nucleon cancels a pending hover-open when the trigger is pressed, so hover a hover tooltip.
    if (args.trigger === 'click') {
      await userEvent.click(trigger);
    } else {
      await userEvent.hover(trigger);
    }
    let propToFind = args.title;
    if (args.type === 'largeSimple') {
      propToFind = args.description;
    }
    if (!args.render) {
      await waitFor(async () =>
        expect(
          await canvas.findByText(propToFind as string),
        ).toBeInTheDocument(),
      );
    }
  },
} as Meta<StoryProps>;

type Story = StoryObj<StoryProps>;

export const Simple: Story = { parameters: { ...NO_SNAPSHOT } };
export const WithShortcuts: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    shortCuts: [<KeyboardEnterM height={18} />, '⌘'],
  },
};

export const LargeType: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    type: 'largeSimple',
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras quis pellentesque felis, luctus vestibulum ligula. Vestibulum tristique vulputate nulla, sed tempor nisi rhoncus a.',
  },
};

export const LargeTypeWithImage: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    type: 'largeSimple',
    image: <img src={tooltipImage} />,
    button: (
      <Button type="ghost-white" mode="icon-label" onClick={action('click')}>
        <Icon component={<InfoM />} /> More info
      </Button>
    ),
    icon: (
      <Icon color="var(--ds-color-icon-base-onsolid)" component={<InfoM />} />
    ),
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  },
};

export const LargeScrollableType: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    type: 'largeScrollable',
    title: TOOLTIP_TITLE,
    icon: (
      <Icon color="var(--ds-color-icon-base-onsolid)" component={<InfoM />} />
    ),
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras quis pellentesque felis, luctus vestibulum ligula. Vestibulum tristique vulputate nulla, sed tempor nisi rhoncus a. Suspendisse sit amet vulputate dui, sit amet congue dolor. Ut sagittis ex sed turpis tristique, in hendrerit ligula venenatis. Aenean fringilla libero a rhoncus viverra. Sed non orci libero. Etiam venenatis ultrices odio, vel sodales massa facilisis ac. Vivamus ac fermentum elit. Aenean vel facilisis tortor, sit amet ornare erat. ',

    button: (
      <Button type="ghost-white" mode="icon-label" onClick={action('click')}>
        <Icon component={<InfoM />} /> More info
      </Button>
    ),
  },
};

export const TagWithTooltip: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: ({ title }) => (
    <Tooltip title={title}>
      <Tag
        name="A"
        shape={TagShape.SINGLE_CHARACTER_ROUND}
        color={customColors.grey['100']}
        textColor="var(--ds-color-text-neutral-default)"
        asPill
        data-testid="tooltip-trigger"
      />
    </Tooltip>
  ),
};

export const FileUploaderWithTooltip: Story = {
  parameters: { ...NO_SNAPSHOT },
  decorators: [fixedWrapper400],
  render: ({ title }) => (
    <Tooltip title={title}>
      <FileUploader data-testid="tooltip-trigger" mode="single" files={[]} />
    </Tooltip>
  ),
};

const firstName = 'Jan';
const lastName = 'Nowak';
export const AvatarWithTooltip: Story = {
  args: {
    title: `${firstName} ${lastName}`,
    description: 'jan.nowak@example.com',
  },
  render: (args) => {
    const user = { firstName, lastName };
    return (
      <UserAvatar data-testid="tooltip-trigger" user={user} tooltip={args} />
    );
  },
};

export const WithButtonInFooter: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    type: 'largeSimple',
    button: (
      <Button type="ghost-white" mode="icon-label" onClick={action('click')}>
        <Icon component={<InfoM />} /> More info
      </Button>
    ),
  },
};

export const WithCustomComponent: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    render: () => (
      <InformationCard
        asTooltip={true}
        title={TOOLTIP_TITLE}
        subtitle={'subtitle'}
        icon={<ObjectSegmentationM />}
        iconColor="red"
      />
    ),
  },
};
