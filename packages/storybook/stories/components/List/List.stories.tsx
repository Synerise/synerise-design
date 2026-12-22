import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';
import { action } from 'storybook/actions';

import Checkbox from '@synerise/ds-checkbox';
import Icon, { FileM } from '@synerise/ds-icon';
import List, { ListPropsType, TextProps } from '@synerise/ds-list';
import Radio from '@synerise/ds-radio';
import Switch from '@synerise/ds-switch';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  fixedWrapper588,
  REACT_NODE_AS_STRING,
  STRING_CONTROL,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';
import { actions, dataCheckboxes, dataMultiple, dataSingle } from './List.data';

type ItemProps = TextProps & { text: string };
type Story = StoryObj<ListPropsType<ItemProps>>;

export default {
  title: 'Components/List',
  tags: ['autodocs', 'nucleon-adapted'],
  component: List,
  decorators: [fixedWrapper588],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    style: STYLE_ARG_CONTROL,
    bordered: BOOLEAN_CONTROL,
    dashed: BOOLEAN_CONTROL,
    radio: BOOLEAN_CONTROL,
    split: BOOLEAN_CONTROL,
    id: STRING_CONTROL,
    loadMore: REACT_NODE_AS_STRING,
  },
  args: {},
} as Meta<ListPropsType<ItemProps>>;

export const Default: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    header: 'Folders',
    dataSource: dataSingle,
    renderItem: (item: ItemProps) => (
      <List.Item
        onSelect={action('onSelect')}
        icon={<Icon component={<FileM />} />}
        disabled={item.disabled}
        danger={item.danger}
        size={'medium'}
      >
        {item.text}
      </List.Item>
    ),
  },
};
export const ComplexList: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    header: 'Folders',
    dataSource: dataMultiple,
    dashed: false,
    renderItem: (item: ItemProps) => (
      <List.Item
        onSelect={action('onSelect')}
        icon={<Icon component={<FileM />} />}
        disabled={item.disabled}
        danger={item.danger}
        actions={actions()}
        size={'medium'}
      >
        {item.text}
      </List.Item>
    ),
  },
};

type CheckboxProps = { value: string; label: string };
type CheckboxStory = StoryObj<ListPropsType<CheckboxProps>>;

export const withCheckboxes: CheckboxStory = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    header: 'Select option',
    dataSource: dataCheckboxes,
    renderItem: (item: CheckboxProps) => (
      <List.ItemWrapper>
        <Checkbox value={item.value}>{item.label}</Checkbox>
      </List.ItemWrapper>
    ),
  },
};

export const Mixed: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: (args) => (
    <>
      <List
        dataSource={dataCheckboxes}
        renderItem={(item: CheckboxProps) => (
          <List.ItemWrapper>
            <Checkbox value={item.value}>{item.label}</Checkbox>
          </List.ItemWrapper>
        )}
      />
      <List.Divider />
      <List
        dataSource={dataSingle}
        renderItem={(item: ItemProps) => (
          <List.Item
            onSelect={action('onSelect')}
            icon={<Icon component={<FileM />} />}
            disabled={item.disabled}
            danger={item.danger}
            actions={actions}
            size={'medium'}
          >
            {item.text}
          </List.Item>
        )}
      />
    </>
  ),
};

export const EithRadios: CheckboxStory = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    header: 'Select option',
    dataSource: dataCheckboxes,
    radio: true,
    options: { defaultValue: 'A' },
    renderItem: (item: CheckboxProps) => (
      <List.ItemWrapper>
        <Radio value={item.value}>{item.label}</Radio>
      </List.ItemWrapper>
    ),
  },
};
export const WithSwitches: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: (args) => {
    const [state, setState] = useState([
      [
        { label: 'Option A', checked: false },
        { label: 'Option B', checked: true },
        { label: 'Option C', checked: false },
        {
          label: 'Option D',
          checked: false,
          errorText: 'This option in recommended',
        },
      ],
    ]);

    const handleChange = (label: string) => {
      setState(
        state.map((innerArray) => {
          return innerArray.map((item) => {
            const newCheckedValue = !item.checked;

            if (item.label === 'Option D' && item.label === label) {
              return {
                ...item,
                checked: newCheckedValue,
                ...(newCheckedValue
                  ? { errorText: '' }
                  : { errorText: 'This option in recommended' }),
              };
            }

            if (item.label === label) {
              return { ...item, checked: !item.checked };
            }
            return item;
          });
        }),
      );
    };

    return (
      <List
        dataSource={state}
        renderItem={(item: {
          label: string;
          errorText?: string;
          checked: boolean;
        }) => {
          return (
            <List.ItemWrapper>
              <Switch
                label={item.label}
                errorText={item.errorText}
                checked={item.checked}
                onChange={() => handleChange(item.label)}
              />
            </List.ItemWrapper>
          );
        }}
      />
    );
  },
};

const renderFileItem = (item: ItemProps) => (
  <List.Item
    onSelect={action('onSelect')}
    icon={<Icon component={<FileM />} />}
    disabled={item.disabled}
    danger={item.danger}
    size="medium"
  >
    {item.text}
  </List.Item>
);

const MATRIX_ROWS: {
  name: string;
  list: React.ReactNode;
}[] = [
  {
    name: 'Header, icons, disabled and danger rows, actions',
    list: (
      <List
        header="Folders"
        dataSource={dataSingle}
        renderItem={(item: ItemProps) => (
          <List.Item
            onSelect={action('onSelect')}
            icon={<Icon component={<FileM />} />}
            disabled={item.disabled}
            danger={item.danger}
            actions={actions()}
          >
            {item.text}
          </List.Item>
        )}
      />
    ),
  },
  {
    name: 'Bordered, static rows',
    list: (
      <List
        bordered
        dataSource={['Country', 'City', 'Address']}
        renderItem={(item: string) => <List.Item>{item}</List.Item>}
      />
    ),
  },
  {
    name: 'Nested groups, dashed divider',
    list: (
      <List
        header="Folders"
        dashed
        dataSource={dataMultiple}
        renderItem={renderFileItem}
      />
    ),
  },
  {
    name: 'Radio group in item wrappers, then List.Divider',
    list: (
      <>
        <List
          radio
          options={{ defaultValue: 'city' }}
          dataSource={dataCheckboxes}
          renderItem={(item: CheckboxProps) => (
            <List.ItemWrapper>
              <Radio value={item.value}>{item.label}</Radio>
            </List.ItemWrapper>
          )}
        />
        <List.Divider dashed={false} />
      </>
    ),
  },
  {
    name: 'Loading',
    list: <List loading dataSource={[]} />,
  },
];

export const ListMatrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, width: '100%' }}>
      {MATRIX_ROWS.map(({ name, list }) => (
        <div key={name}>
          <div style={{ marginBottom: 4 }}>{name}</div>
          {list}
        </div>
      ))}
    </div>
  ),
  parameters: { ...NUCLEON_MODE },
};
