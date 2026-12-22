import { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import type { CardTabProps, CardTabsPropsBase } from '@synerise/ds-card-tabs';
import CardTabs, {
  CardTab,
  CardTabsStyles,
  prefixType,
} from '@synerise/ds-card-tabs';
import Icon, {
  AppleFillM,
  Close3M,
  ErrorFillM,
  FacebookFillM,
  HelpFillM,
  OptionHorizontalM,
  ShowM,
} from '@synerise/ds-icon';
import { customColors } from '@synerise/ds-tokens/names';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  controlFromOptionsArray,
  fixedWrapper588,
  greyBackgroundDecorator,
  NUMBER_CONTROL,
  reactNodeAsSelect,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { CARD_TABS_ITEMS, createItemData } from './CardTabs.data';

const {
  CardTab: { CardDot },
} = CardTabsStyles;
type PrefixType = {
  prefix: 'DOT' | 'HANDLE' | 'ICON' | 'TAG';
};
type MetaType = Omit<CardTabsPropsBase<string>, 'children'> &
  Omit<CardTabProps<string>, 'prefix'> & {
    dataSource: CardTabProps<string>[];
  } & PrefixType;

const meta: Meta<MetaType> = {
  title: 'Components/CardTabs',
  component: CardTabs,
  render: ({ dataSource, prefix = 'DOT', ...args }) => {
    const [order, setOrder] = useState<CardTabProps<string>[]>(dataSource);
    const [activeTab, setActiveTab] = useState(dataSource[0].id);

    const {
      onChangeOrder,
      onAddTab,
      maxTabsCount,
      addTabLabel,
      ...cardTabItemArgs
    } = args;
    const handleChangeOrder = (newOrder: CardTabProps<string>[]) => {
      setOrder(newOrder);
      onChangeOrder?.(newOrder);
    };
    const item = createItemData(order.length);

    const handleAddTab = () => {
      setOrder([...order, createItemData(order.length)]);
    };
    const handleSelectTab = (id: string) => {
      setActiveTab(id);
      cardTabItemArgs.onSelectTab?.(id);
    };
    const handleRemove = (id: string) => {
      setOrder(order.filter((item) => item.id !== id));
      cardTabItemArgs.onRemoveTab?.(id);
    };

    const handleDuplicate = (id: string) => {
      const { name, ...newItem } = createItemData(order.length);
      const duplicatedItem = order.find((item) => item.id === id);

      setOrder([...order, { name, ...duplicatedItem, ...newItem }]);
      cardTabItemArgs.onDuplicateTab?.(id);
    };
    const handleChangeName = (id: string, name: string) => {
      const newOrder = order.map((item) => {
        return item.id === id
          ? {
              ...item,
              name: name,
            }
          : item;
      });
      setOrder(newOrder);
      cardTabItemArgs.onChangeName?.(id, name);
    };

    return (
      <CardTabs
        onAddTab={onAddTab ? handleAddTab : undefined}
        onChangeOrder={onChangeOrder ? handleChangeOrder : undefined}
        maxTabsCount={maxTabsCount}
        addTabLabel={addTabLabel}
      >
        {order.map((item) => (
          <CardTab
            {...item}
            {...cardTabItemArgs}
            prefix={prefixType[prefix]}
            onSelectTab={handleSelectTab}
            active={activeTab === item.id}
            onChangeName={handleChangeName}
            onRemoveTab={handleRemove}
            onDuplicateTab={handleDuplicate}
          />
        ))}
      </CardTabs>
    );
  },
  tags: ['autodocs', 'nucleon-adapted'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [fixedWrapper588, greyBackgroundDecorator],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    addTabLabel: {
      table: {
        category: 'Card Tabs Props',
      },
      ...STRING_CONTROL,
    },
    maxTabsCount: {
      table: {
        category: 'Card Tabs Props',
      },
      ...NUMBER_CONTROL,
    },
    invalid: {
      table: {
        category: 'Card Tab Props',
      },
      ...BOOLEAN_CONTROL,
    },
    greyBackground: {
      table: {
        category: 'Card Tab Props',
      },
      ...BOOLEAN_CONTROL,
    },
    onAddTab: {
      action: 'onAddTab',
      table: {
        category: 'Card Tabs Props',
      },
    },
    onChangeOrder: {
      action: 'onChangeOrder',
      table: {
        category: 'Card Tabs Props',
      },
    },
    tag: {
      table: {
        category: 'Card Tab Props',
      },
      ...controlFromOptionsArray('inline-radio', [
        'A',
        'B',
        'C',
        'D',
        'E',
        'F',
        'G',
        'H',
      ]),
    },
    prefix: {
      table: {
        category: 'Card Tab Props',
      },
      ...controlFromOptionsArray('inline-radio', [
        'DOT',
        'ICON',
        'TAG',
        'HANDLE',
      ]),
    },
    suffix: {
      ...reactNodeAsSelect(['icon', 'cruds', 'menu'], {
        icon: <OptionHorizontalM />,
        cruds: undefined,
        menu: undefined,
      }),
      table: {
        category: 'Card Tab Props',
      },
    },
    actionsAsDropdown: {
      ...BOOLEAN_CONTROL,
      table: {
        category: 'Card Tab Props',
      },
    },
    onChangeName: {
      action: 'onChangeName',
      table: {
        category: 'Card Tab Props',
      },
    },
    onRemoveTab: {
      action: 'onRemoveTab',
      table: {
        category: 'Card Tab Props',
      },
    },
    onDuplicateTab: {
      action: 'onDuplicateTab',
      table: {
        category: 'Card Tab Props',
      },
    },
    onPreviewTab: {
      action: 'onPreviewTab',
      table: {
        category: 'Card Tab Props',
      },
    },
    prefixIcon: {
      ...reactNodeAsSelect(
        ['AppleFillM', 'Close3M', 'ErrorFillM', 'FacebookFillM', 'HelpFillM'],
        {
          AppleFillM: (
            <Icon component={<AppleFillM />} color={customColors.fern['600']} />
          ),
          Close3M: (
            <Icon
              component={<Close3M />}
              color="var(--ds-color-icon-base-muted)"
            />
          ),
          ErrorFillM: (
            <Icon component={<ErrorFillM />} color={customColors.red['600']} />
          ),
          HelpFillM: (
            <Icon
              component={<HelpFillM />}
              color={customColors.orange['600']}
            />
          ),
          FacebookFillM: (
            <Icon
              component={<FacebookFillM />}
              color={customColors.blue['600']}
            />
          ),
        },
      ),
      table: {
        category: 'Card Tab Props',
      },
    },
    name: {
      table: {
        category: 'Card Tab Props',
      },
    },
    colorDot: {
      table: {
        category: 'Card Tab Props',
      },
      control: false,
    },
    children: {
      table: {
        category: 'Card Tabs Props',
      },
      control: false,
    },
    onSelectTab: {
      action: 'onSelectTab',

      table: {
        category: 'Card Tab Props',
      },
      control: false,
    },
  },
  args: {
    prefix: 'DOT',
    dataSource: CARD_TABS_ITEMS,
    actionsAsDropdown: true,
  },
};
export default meta;

type Story = StoryObj<
  CardTabsPropsBase<string> & Omit<CardTabProps<string>, 'prefix'> & PrefixType
>;

export const Default: Story = {
  parameters: { ...NO_SNAPSHOT },
};
export const InvalidTabs: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    invalid: true,
  },
};
export const GreyBackground: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    greyBackground: true,
  },
};
export const AddDisabled: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    maxTabsCount: CARD_TABS_ITEMS.length,
  },
};

export const DotPrefix: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    prefix: 'DOT',
    colorDot: <CardDot />,
  },
};
export const IconPrefix: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    prefix: 'ICON',
    prefixIcon: <ShowM />,
  },
};
export const HandlePrefix: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    prefix: 'HANDLE',
  },
};

export const WithCrudsOnHover: Story = {
  parameters: {
    ...NO_SNAPSHOT,
    pseudo: {
      hover: true,
    },
  },
  args: {
    actionsAsDropdown: false,
  },
};
