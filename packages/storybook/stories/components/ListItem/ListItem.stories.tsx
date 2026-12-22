import { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import Avatar, { ObjectAvatar } from '@synerise/ds-avatar';
import Badge from '@synerise/ds-badge';
import Button from '@synerise/ds-button';
import { theme } from '@synerise/ds-core';
import Dropdown from '@synerise/ds-dropdown';
import DSFlag from '@synerise/ds-flag';
import Icon, { CopyClipboardM, TrashM } from '@synerise/ds-icon';
import ListItem, {
  HoverableSuffix,
  ItemData,
  ListItemProps,
  ListWrapper,
} from '@synerise/ds-list-item';
import { RawSwitch } from '@synerise/ds-switch';
import Tag, { TagShape } from '@synerise/ds-tag';

import { AVATAR_IMAGE } from '../../constants/images';
import { VISIBLE_TAG_SHAPES } from '../../constants/tagShapes';
import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  controlFromOptionsArray,
  fixedWrapper200,
  NUMBER_CONTROL,
  REACT_NODE_AS_STRING,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import {
  LIST_ITEMS,
  prefixArgTypes,
  prefixType,
  renderPrefix,
  renderSuffix,
  StarWithTooltip,
  suffixType,
} from './listItem.data';
import * as S from './styles';

type Story = StoryObj<ListItemProps>;
const renderListItem = (args: ListItemProps) => {
  return <S.StyledListItem {...args} />;
};
const renderWithPrefixAndSuffix = ({
  suffixType,
  prefixType,
  hoverSuffixType,
  ...args
}: ListItemProps & {
  prefixType?: string;
  suffixType?: string;
  hoverSuffixType?: string;
}) => {
  const [isChecked, setChecked] = useState(false);

  const suffixContent =
    suffixType && suffixType !== 'none' ? renderSuffix(suffixType) : undefined;
  const hoverSuffixContent =
    hoverSuffixType && hoverSuffixType !== 'none'
      ? renderSuffix(hoverSuffixType)
      : undefined;
  const prefixel =
    args.prefixel ||
    (prefixType && renderPrefix(prefixType, isChecked, setChecked));

  let suffixel: ListItemProps['suffixel'];
  if (suffixContent && hoverSuffixContent) {
    suffixel = (hovered: boolean) => (
      <HoverableSuffix
        hovered={hovered}
        defaultContent={suffixContent}
        hoverContent={hoverSuffixContent}
      />
    );
  } else if (hoverSuffixContent) {
    suffixel = (hovered: boolean) => (
      <HoverableSuffix hovered={hovered} hoverContent={hoverSuffixContent} />
    );
  } else {
    suffixel = suffixContent;
  }

  return renderListItem({
    ...args,
    suffixel,
    prefixel,
    onClick: (itemData) => {
      args.onClick && args.onClick(itemData);
      setChecked(!isChecked);
    },
  });
};

type NestedTreeNode = {
  key: string;
  text: string;
  children?: NestedTreeNode[];
};

// 5 levels deep, to show how nesting renders (20px indent per level, per-level
// collapse, and the recursive `subMenu`).
const NESTED_DROPDOWN_TREE: NestedTreeNode[] = [
  {
    key: 'l1-continents',
    text: 'Level 1 · Continents',
    children: [
      {
        key: 'l2-europe',
        text: 'Level 2 · Europe',
        children: [
          {
            key: 'l3-poland',
            text: 'Level 3 · Poland',
            children: [
              {
                key: 'l4-mazovia',
                text: 'Level 4 · Mazovia',
                children: [
                  { key: 'l5-warsaw', text: 'Level 5 · Warsaw' },
                  { key: 'l5-pruszkow', text: 'Level 5 · Pruszków' },
                ],
              },
              { key: 'l4-silesia', text: 'Level 4 · Silesia' },
            ],
          },
          { key: 'l3-germany', text: 'Level 3 · Germany' },
        ],
      },
      { key: 'l2-asia', text: 'Level 2 · Asia' },
    ],
  },
  { key: 'standalone', text: 'Standalone item (no children)' },
];

// Every parent key mapped to `true` — used to seed the controlled open state so the
// story opens fully expanded.
const collectParentKeys = (nodes: NestedTreeNode[]): Record<string, boolean> =>
  nodes.reduce<Record<string, boolean>>((acc, node) => {
    if (node.children?.length) {
      acc[node.key] = true;
      Object.assign(acc, collectParentKeys(node.children));
    }
    return acc;
  }, {});

export default {
  component: ListItem,
  title: 'Components/ListItem',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['nucleon-adapted'],
  render: renderListItem,
  decorators: [fixedWrapper200],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,

    timeToHideTooltip: {
      ...NUMBER_CONTROL,
      description: 'copyTooltip',
    },
    noHover: {
      ...BOOLEAN_CONTROL,
    },
    selectable: {
      ...BOOLEAN_CONTROL,
    },
    ordered: {
      ...BOOLEAN_CONTROL,
    },
    parent: {
      ...BOOLEAN_CONTROL,
    },
    disabled: {
      ...BOOLEAN_CONTROL,
    },
    featured: {
      ...BOOLEAN_CONTROL,
    },
    copyable: {
      ...BOOLEAN_CONTROL,
      description:
        'To enable `copyable` also `copyHint` and `copyValue` need to be defined',
    },
    checked: {
      ...BOOLEAN_CONTROL,
    },
    copyHint: {
      ...REACT_NODE_AS_STRING,
    },
    children: {
      ...REACT_NODE_AS_STRING,
    },
    copyTooltip: {
      ...REACT_NODE_AS_STRING,
    },
    description: {
      ...REACT_NODE_AS_STRING,
    },
    copyValue: {
      ...STRING_CONTROL,
    },

    title: {
      ...STRING_CONTROL,
    },
    highlight: {
      ...STRING_CONTROL,
    },
    prefixel: {
      ...REACT_NODE_AS_STRING,
      control: false,
    },
    suffixel: {
      ...REACT_NODE_AS_STRING,
      control: false,
    },
    direction: {
      table: {
        disable: true,
      },
    },
    type: {
      ...controlFromOptionsArray('inline-radio', [
        'default',
        'danger',
        'select',
        'divider',
      ]),
    },
    onClick: { action: 'onClick' },
  },
  args: {
    onItemHover: fn(),
    onSelect: fn(),
    onFocus: fn(),
    onBlur: fn(),
    onClick: fn(),
    children: 'List Item',
  },
} as Meta<ListItemProps>;

export const LabelOnly: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem>List Item</ListItem>`,
      },
    },
  },
  args: {
    key: 'list-item-key-1',
    title: 'List Item Title',
  },
};
export const withFeatured: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem
  featured
  prefixel={<Icon component={<CopyClipboardM />} />}
  suffixel={<StarWithTooltip />}
>
  List Item
</ListItem>`,
      },
    },
  },
  args: {
    featured: true,
    prefixel: <Icon component={<CopyClipboardM />} />,
    suffixel: <StarWithTooltip />,
  },
};

export const WithoutHover: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    noHover: true,
    prefixel: <Icon component={<CopyClipboardM />} />,
    suffixel: <div>{'select'}</div>,
  },
};

export const WithHighlight: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem highlight="High">WithHighlight</ListItem>`,
      },
    },
  },
  args: {
    highlight: 'High',
    children: 'WithHighlight',
  },
};

export const Disabled: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem disabled>List Item</ListItem>`,
      },
    },
  },
  args: {
    disabled: true,
  },
};

export const WithParent: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem parent>List Item</ListItem>`,
      },
    },
  },
  args: {
    parent: true,
  },
};

export const WithOrderedList: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: (args) => {
    return (
      <S.ListWrapper>
        <S.StyledListItem {...args} />
        <S.StyledListItem {...args} />
        <S.StyledListItem {...args} />
        <S.StyledListItem {...args} />
      </S.ListWrapper>
    );
  },
  args: {
    ordered: true,
    children: 'Item',
  },
};

export const WithSelection: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `const [checked, setChecked] = useState(false);

<ListItem
  type={checked ? undefined : 'select'}
  checked={checked}
  suffixel={<div>{checked ? '' : 'select'}</div>}
  onClick={() => setChecked(!checked)}
>
  List Item
</ListItem>`,
      },
    },
  },
  render: (args) => {
    const [{ checked }, updateArgs] = useArgs();

    function onClick() {
      updateArgs({ checked: !checked });
    }

    const suffixel = <div>{checked ? '' : 'select'}</div>;
    const type = !checked ? 'select' : undefined;

    return renderListItem({
      ...args,
      suffixel,
      type,
      checked,
      onClick: (itemData) => {
        args.onClick && args.onClick(itemData);
        onClick();
      },
    });
  },
};

export const WithCopyable: Story = {
  render: renderListItem,
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem
  copyable={{ copyValue: 'Copy test value', copiedLabel: 'Copied' }}
  prefixel={<Icon component={<CopyClipboardM />} />}
>
  List Item
</ListItem>`,
      },
    },
  },
  args: {
    prefixel: <Icon component={<CopyClipboardM />} />,
    copyable: {
      copyValue: 'Copy test value',
      copiedLabel: 'Copied',
    },
  },
};

export const Divider: Story = {
  render: renderListItem,
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem type="divider" />`,
      },
    },
  },
  args: {
    type: 'divider',
  },
};

export const WithStar: StoryObj<ListItemProps & { suffixType?: string }> = {
  parameters: { ...NO_SNAPSHOT },
  render: renderWithPrefixAndSuffix,
  args: {
    suffixType: 'star',
    suffixVisibilityTrigger: 'hover',
    prefixel: (
      <Badge status="active">
        <Avatar size="small" src={AVATAR_IMAGE} shape="circle" />
      </Badge>
    ),
  },
};

export const WithTag: StoryObj<ListItemProps & { tagShape?: TagShape }> = {
  parameters: { ...NO_SNAPSHOT },
  render: (args) => {
    const tagName = args.tagShape?.includes('single') ? 'A' : 'Tag';
    const suffixel = <Tag name={tagName} shape={args.tagShape} />;
    return renderListItem({
      ...args,
      suffixel,
    });
  },
  argTypes: {
    tagShape: {
      ...controlFromOptionsArray('select', VISIBLE_TAG_SHAPES),
      table: {
        category: 'Tag props',
      },
    },
  },
  args: {
    tagShape: TagShape.SMALL_SQUARE,
    copyable: {
      copyValue: 'Copy test value',
      copiedLabel: 'Copied',
    },
  },
};

export const WithDeletePrefix: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem type="danger" prefixel={<Icon component={<TrashM />} />}>
  List Item
</ListItem>`,
      },
    },
  },
  args: {
    type: 'danger',
    prefixel: <Icon component={<TrashM />} />,
  },
};

export const WithFlagPrefix: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem prefixel={<DSFlag country="de" />}>List Item</ListItem>`,
      },
    },
  },
  args: {
    prefixel: <DSFlag country="de" />,
  },
};

export const WithHoverTooltip: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ListItem renderHoverTooltip={() => <div>Tooltip content</div>}>
  List Item
</ListItem>`,
      },
    },
  },
  args: {
    renderHoverTooltip: () => (
      <S.StyledTooltip>Tooltip content</S.StyledTooltip>
    ),
  },
};

export const WithSwitchPrefix: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: (args) => {
    const [isChecked, setChecked] = useState(false);
    const prefixel = (
      <RawSwitch
        id={'toggle'}
        checked={isChecked}
        onChange={() => setChecked(!isChecked)}
      />
    );
    return renderListItem({
      ...args,
      prefixel,
      onClick: (itemData) => {
        args.onClick && args.onClick(itemData);
        setChecked(!isChecked);
      },
    });
  },
};

export const WithObjectAvatarPrefix: StoryObj<
  ListItemProps & { object?: Record<string, any> }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: ({ object, ...args }) => {
    const prefixel = (
      <ObjectAvatar object={object} size="small" tooltip={false} />
    );
    return renderListItem({
      ...args,
      prefixel,
    });
  },
  parameters: {
    controls: ['object', 'prefixVisibilityTrigger'],
  },
  argTypes: {
    object: {
      description: 'Object Avatar `object` prop',
      control: 'object',
    },
  },
  args: {
    object: {
      name: 'A',
    },
  },
};

export const WithSmallAvatarPrefix: StoryObj<
  ListItemProps & { prefixType?: string; suffixType?: string }
> = {
  render: renderWithPrefixAndSuffix,
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: [
        'children',
        'description',
        'size',
        'suffixType',
        'suffixVisibilityTrigger',
      ],
    },
  },
  argTypes: prefixArgTypes,
  args: {
    children: 'List Item',
    description: 'Description',
    size: 'large',
    prefixel: (
      <Badge status="active">
        <Avatar size="small" src={AVATAR_IMAGE} shape="circle" />
      </Badge>
    ),
  },
};

export const WithMediumAvatarPrefix: StoryObj<
  ListItemProps & { prefixType?: string; suffixType?: string }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: renderWithPrefixAndSuffix,
  parameters: {
    controls: {
      include: [
        'children',
        'description',
        'size',
        'suffixType',
        'suffixVisibilityTrigger',
      ],
    },
  },
  argTypes: prefixArgTypes,
  args: {
    children: 'List Item',
    description: 'Description',
    size: 'large',
    prefixel: (
      <Badge status="active">
        <Avatar size="medium" src={AVATAR_IMAGE} shape="circle" />
      </Badge>
    ),
  },
};

export const WithCheckboxPrefix: StoryObj<
  ListItemProps & { prefixType?: string; suffixType?: string }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: renderWithPrefixAndSuffix,
  args: {
    prefixType: 'checkbox',
  },
};

export const PrefixAndSuffixOnHover: StoryObj<
  ListItemProps & { prefixType?: string; suffixType?: string }
> = {
  render: renderWithPrefixAndSuffix,
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: [
        'suffixType',
        'prefixType',
        'prefixVisibilityTrigger',
        'suffixVisibilityTrigger',
      ],
    },
    docs: {
      source: {
        code: `<ListItem
  prefixel={<Avatar size="small" shape="circle" />}
  prefixVisibilityTrigger="hover"
  suffixel={<Icon component={<WarningFillM />} />}
  suffixVisibilityTrigger="hover"
>
  List Item
</ListItem>`,
      },
    },
  },
  argTypes: prefixArgTypes,
  args: {
    prefixType: 'avatar',
    suffixType: 'warning',
    prefixVisibilityTrigger: 'hover',
    suffixVisibilityTrigger: 'hover',
    children: 'List Item',
  },
};

export const AllSuffixes: StoryObj<
  ListItemProps & { suffixType?: string; hoverSuffixType?: string }
> = {
  render: renderWithPrefixAndSuffix,
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: [
        'suffixType',
        'suffixVisibilityTrigger',
        'hoverSuffixType',
        'disabled',
      ],
    },
    docs: {
      source: {
        code: `import ListItem, { HoverableSuffix } from '@synerise/ds-list-item';

<ListItem
  suffixel={(hovered) => (
    <HoverableSuffix
      hovered={hovered}
      defaultContent={<Icon component={<WarningFillM />} />}
      hoverContent={<>
        <Button type="ghost" mode="single-icon"><Icon component={<EditM />} /></Button>
        <Button type="ghost" mode="single-icon"><Icon component={<TrashM />} /></Button>
      </>}
    />
  )}
>
  List Item
</ListItem>`,
      },
    },
  },
  argTypes: {
    suffixType: controlFromOptionsArray('select', Object.values(suffixType)),
    hoverSuffixType: controlFromOptionsArray(
      'select',
      Object.values(suffixType),
    ),
  },
  args: {
    suffixType: 'warning',
    hoverSuffixType: 'rename,delete',
  },
};
export const AllPrefixes: StoryObj<ListItemProps & { prefixType?: string }> = {
  render: renderWithPrefixAndSuffix,
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: ['prefixType', 'prefixVisibilityTrigger', 'disabled'],
    },
  },
  argTypes: {
    prefixType: controlFromOptionsArray('select', Object.values(prefixType)),
  },
  args: {
    prefixType: 'singleIcon',
  },
};

export const AllCombinations: StoryObj<
  ListItemProps & { items: ListItemProps[] }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: ({ items, ...args }) => {
    return (
      <div>
        {items.map((props) => (
          <ListItem {...args} {...props} />
        ))}
      </div>
    );
  },
  args: {
    items: LIST_ITEMS,
  },
};

/**
 * `size="auto"` lets a row grow with its content: the label and the `description` wrap
 * instead of being ellipsized onto one line. A single-line auto row is the same 32px as a
 * `default` row — the 32px is a floor, not a fixed height. Shown in a 200px wrapper so the
 * text is forced to wrap the way it would inside a real dropdown.
 */
export const AutoSize: StoryObj<
  ListItemProps & { prefixType?: string; suffixType?: string }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: renderWithPrefixAndSuffix,
  decorators: [fixedWrapper200],
  parameters: {
    controls: {
      include: ['children', 'description', 'size', 'prefixType', 'suffixType'],
    },
  },
  args: {
    children: 'Count as percentage',
    description:
      "Shows each metric's share of the total number of event occurrences, grouped by the selected dimensions.",
    size: 'auto',
  },
};

/**
 * The same auto row with an avatar prefix. The prefix sits beside the *first line* of the
 * label rather than against the middle of the wrapped block, and the negative vertical
 * margins that keep an avatar from growing a 32px row are dropped here — the row is
 * allowed to grow instead.
 */
export const AutoSizeWithAvatarPrefix: StoryObj<
  ListItemProps & { prefixType?: string; suffixType?: string }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: renderWithPrefixAndSuffix,
  decorators: [fixedWrapper200],
  parameters: {
    controls: {
      include: [
        'children',
        'description',
        'size',
        'suffixType',
        'suffixVisibilityTrigger',
      ],
    },
  },
  argTypes: prefixArgTypes,
  args: {
    children: 'List Item',
    description:
      "Shows each metric's share of the total number of event occurrences, grouped by the selected dimensions.",
    size: 'auto',
    prefixel: (
      <Badge status="active">
        <Avatar size="medium" src={AVATAR_IMAGE} shape="circle" />
      </Badge>
    ),
  },
};

/**
 * Every prefix/suffix combination at `size="auto"` with a wrapping description — the matrix
 * that catches check/arrow/suffix alignment regressions on tall rows.
 */
export const AllCombinationsAuto: StoryObj<
  ListItemProps & { items: ListItemProps[] }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: ({ items, ...args }) => {
    return (
      <div style={{ width: '260px' }}>
        {items.map((props) => (
          <ListItem {...args} {...props} />
        ))}
      </div>
    );
  },
  args: {
    size: 'auto',
    description:
      "Shows each metric's share of the total number of event occurrences, grouped by the selected dimensions.",
    items: LIST_ITEMS,
  },
};

export const AllCombinationsLarge: StoryObj<
  ListItemProps & { items: ListItemProps[] }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: ({ items, ...args }) => {
    return (
      <div>
        {items.map((props) => (
          <ListItem {...args} {...props} />
        ))}
      </div>
    );
  },
  args: {
    size: 'large',
    description: 'Description',
    items: LIST_ITEMS,
  },
};

/**
 * A dropdown of nested, selectable list items, opened fully expanded (5 levels).
 * `selectableParent` makes a parent row select (fire `onClick`) while its suffix arrow
 * owns expand/collapse. Open state is *controlled* per item via `subMenuOpen` +
 * `onSubMenuToggle`, seeded from an `expandedKeys` map that starts all-true. Selection
 * shows the `selected` ("active") highlight rather than a check icon, and a single
 * shared `ListWrapper` `onClick` handles parents and children at any depth via `item.key`.
 */
export const NestedInDropdown: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    controls: { disable: true },
    docs: {
      source: {
        code: `const [selectedKey, setSelectedKey] = useState<string | null>(null);
// Start with every parent expanded.
const [expandedKeys, setExpandedKeys] = useState(() => collectParentKeys(tree));

// Each parent's open state is controlled via subMenuOpen + onSubMenuToggle; nested
// subMenu arrays render recursively. Selection uses the 'selected' (active) state.
const buildItems = (nodes) =>
  nodes.map((node) => ({
    itemKey: node.key,
    text: node.text,
    selected: selectedKey === node.key,
    selectableParent: !!node.children?.length,
    subMenuOpen: node.children ? !!expandedKeys[node.key] : undefined,
    onSubMenuToggle: node.children
      ? (open) => setExpandedKeys((prev) => ({ ...prev, [node.key]: open }))
      : undefined,
    subMenu: node.children ? buildItems(node.children) : undefined,
  }));

<Dropdown
  overlay={
    <Dropdown.Wrapper>
      <ListWrapper onClick={(item) => setSelectedKey(String(item.key))}>
        {buildItems(tree).map((item) => (
          <ListItem key={item.itemKey} {...item} />
        ))}
      </ListWrapper>
    </Dropdown.Wrapper>
  }
>
  <Button>Open dropdown</Button>
</Dropdown>;`,
      },
    },
  },
  render: () => {
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>(
      () => collectParentKeys(NESTED_DROPDOWN_TREE),
    );
    const handleSelect = (item: ItemData) => setSelectedKey(String(item.key));

    const buildItems = (nodes: NestedTreeNode[]): ListItemProps[] =>
      nodes.map((node) => ({
        itemKey: node.key,
        text: node.text,
        selected: selectedKey === node.key,
        selectableParent: !!node.children?.length,
        subMenuOpen: node.children ? !!expandedKeys[node.key] : undefined,
        onSubMenuToggle: node.children
          ? (open: boolean) =>
              setExpandedKeys((prev) => ({ ...prev, [node.key]: open }))
          : undefined,
        subMenu: node.children ? buildItems(node.children) : undefined,
      }));

    return (
      <Dropdown
        overlay={
          <Dropdown.Wrapper>
            <ListWrapper onClick={handleSelect}>
              {buildItems(NESTED_DROPDOWN_TREE).map((item) => (
                <ListItem key={item.itemKey} {...item} />
              ))}
            </ListWrapper>
          </Dropdown.Wrapper>
        }
      >
        <Button>Open dropdown</Button>
      </Dropdown>
    );
  },
};

/**
 * A sub-menu long enough to exceed any fixed height cap — every item must stay visible.
 * The expanded `SubMenuContainer` animates its grid track to `1fr`, so it settles at the
 * sub-menu's own height instead of a hardcoded ceiling that would clip the tail.
 */
export const WithLongSubMenu: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      source: {
        code: `<ListWrapper>
  <ListItem
    defaultSubMenuOpen
    subMenu={Array.from({ length: 40 }, (_, index) => ({
      itemKey: \`sub-\${index}\`,
      text: \`Sub item \${index + 1}\`,
    }))}
  >
    Parent with 40 children
  </ListItem>
</ListWrapper>;`,
      },
    },
  },
  render: () => (
    <ListWrapper>
      <ListItem
        defaultSubMenuOpen
        subMenu={Array.from({ length: 40 }, (_, index) => ({
          itemKey: `sub-${index}`,
          text: `Sub item ${index + 1}`,
        }))}
      >
        Parent with 40 children
      </ListItem>
    </ListWrapper>
  ),
};
