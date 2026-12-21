import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import styled from 'styled-components';

import Button from '@synerise/ds-button';
import Icon, {
  InfoFillS,
  InfoM,
  KeyboardEnterM,
  ObjectSegmentationM,
} from '@synerise/ds-icon';
import InformationCard from '@synerise/ds-information-card';
import Tooltip, { type TooltipProps } from '@synerise/ds-tooltip';

import { tooltipImage } from '../../constants/images';
import { NUCLEON_MODE } from '../../utils/chromatic';
import { TOOLTIP_TITLE } from './Tooltip.data';

const DESCRIPTION = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
const LONG_DESCRIPTION = `${DESCRIPTION} Cras quis pellentesque felis, luctus vestibulum ligula. Vestibulum tristique vulputate nulla, sed tempor nisi rhoncus a. Suspendisse sit amet vulputate dui, sit amet congue dolor. Ut sagittis ex sed turpis tristique.`;
const LONG_TITLE =
  'Unnamed segmentation Unnamed segmentation Unnamed segmentation Unnamed segmentation';
const NO_SPACES_TITLE =
  'Unnamed_segmentation_Unnamed_segmentation_Unnamed_segmentation_Unnamed_segmentation';

const footerButton = (
  <Button type="ghost-white" mode="icon-label">
    <Icon component={<InfoM />} /> More info
  </Button>
);

/** Each cell is one tooltip, held open, under its variant name. */
const VARIANTS: Record<string, TooltipProps> = {
  Simple: { title: TOOLTIP_TITLE },
  TextShortcuts: { title: TOOLTIP_TITLE, shortCuts: ['⌘', 'K'] },
  IconShortcuts: {
    title: TOOLTIP_TITLE,
    shortCuts: [<KeyboardEnterM key="enter" height={18} />, '⌘'],
  },
  LargeType: {
    type: 'largeSimple',
    title: TOOLTIP_TITLE,
    description: DESCRIPTION,
  },
  LargeTypeWithImage: {
    type: 'largeSimple',
    title: TOOLTIP_TITLE,
    icon: <Icon component={<InfoM />} />,
    image: <img src={tooltipImage} alt="" />,
    description: DESCRIPTION,
    button: footerButton,
  },
  LargeScrollableType: {
    type: 'largeScrollable',
    title: TOOLTIP_TITLE,
    description: LONG_DESCRIPTION,
  },
  TextWrapping: { title: LONG_TITLE },
  TextWrappingNoSpaces: { title: NO_SPACES_TITLE },
  OverlayStyle: { title: TOOLTIP_TITLE, overlayStyle: { minWidth: 200 } },
  PlacementBottomLeft: { title: TOOLTIP_TITLE, placement: 'bottomLeft' },
  PlacementRight: { title: TOOLTIP_TITLE, placement: 'right' },
  PlacementLeft: { title: TOOLTIP_TITLE, placement: 'left' },
  CustomRender: {
    render: () => (
      <InformationCard
        asTooltip
        title={TOOLTIP_TITLE}
        subtitle="subtitle"
        icon={<ObjectSegmentationM />}
      />
    ),
  },
};

/** Cells whose open bubble is taller than the default row; their whole row grows with them. */
const STAGE_HEIGHT: Record<string, number> = {
  LargeTypeWithImage: 460,
  LargeScrollableType: 220,
  CustomRender: 220,
};

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 320px);
  gap: 16px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

/** Room above the trigger for a bubble on top; a placement cell centres it instead. */
const Stage = styled.div<{ $height: number; $centred: boolean }>`
  height: ${(props) => props.$height}px;
  display: flex;
  align-items: ${(props) => (props.$centred ? 'center' : 'flex-end')};
  justify-content: center;
  padding-bottom: 24px;
`;

const meta: Meta = {
  title: 'Components/Tooltip/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/**
 * Every Tooltip variant, open, in both designs, so the single stories need no snapshot of their
 * own. `popoverProps.open` holds each one open: Nucleon shows one tooltip at a time otherwise.
 */
export const TooltipMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <Grid>
      {Object.entries(VARIANTS).map(([name, props]) => (
        <Cell key={name}>
          <span>{name}</span>
          <Stage
            $height={STAGE_HEIGHT[name] ?? 140}
            $centred={name.startsWith('Placement')}
          >
            <Tooltip {...props} popoverProps={{ open: true }}>
              <span style={{ display: 'flex' }}>
                <Icon
                  component={<InfoFillS />}
                  color="var(--ds-color-icon-base-muted)"
                />
              </span>
            </Tooltip>
          </Stage>
        </Cell>
      ))}
    </Grid>
  ),
};
