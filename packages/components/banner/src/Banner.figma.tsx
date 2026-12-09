// @ts-nocheck
import figma from '@figma/code-connect';

import Banner from './Banner';

// These DS-library component sets still draw the 2.1 banner; the 2.2 design has no published
// component yet. The examples below show the new API for the states those sets model.
const EXPANDABLE_URL =
  'https://www.figma.com/design/fsSZONXpVvtrDsCgtu01Jb/Synerise-Design-System?node-id=8530-1698&m=dev';

const STATIC_URL =
  'https://www.figma.com/design/fsSZONXpVvtrDsCgtu01Jb/Synerise-Design-System?node-id=8530-1704&m=dev';

figma.connect(Banner, EXPANDABLE_URL, {
  variant: { State: 'Collapsed' },
  props: {
    barText: figma.string('Bar Text'),
    onClose: figma.boolean('Close button', {
      true: () => {},
      false: undefined,
    }),
    icon: figma.instance('Bar Icon'),
  },
  example: ({ barText, onClose, icon }) => (
    <Banner
      barAction="expand"
      icon={icon}
      title={barText}
      description="Banner content"
      onClose={onClose}
    />
  ),
});

figma.connect(Banner, EXPANDABLE_URL, {
  variant: { State: 'Expanded' },
  props: {
    barText: figma.string('Bar Text'),
    onClose: figma.boolean('Close button', {
      true: () => {},
      false: undefined,
    }),
    icon: figma.instance('Bar Icon'),
  },
  example: ({ barText, onClose, icon }) => (
    <Banner
      barAction="expand"
      defaultExpanded
      icon={icon}
      title={barText}
      description="Banner content"
      onClose={onClose}
    />
  ),
});

figma.connect(Banner, STATIC_URL, {
  props: {
    onClose: figma.boolean('Close button', {
      true: () => {},
      false: undefined,
    }),
  },
  example: ({ onClose }) => (
    <Banner
      title="Banner title"
      description="Banner content"
      onClose={onClose}
    />
  ),
});
