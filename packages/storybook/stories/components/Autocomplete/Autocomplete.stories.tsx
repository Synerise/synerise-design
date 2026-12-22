import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { fn, userEvent, within } from 'storybook/test';

import type { AutocompleteProps } from '@synerise/ds-autocomplete';
import Autocomplete from '@synerise/ds-autocomplete';
import Icon, { EmoticonsM, SnippetM } from '@synerise/ds-icon';
import Loader from '@synerise/ds-loader';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  fixedWrapper400,
  NUMBER_CONTROL,
  PREFIXCLS_ARG_CONTROL,
  REACT_NODE_AS_STRING,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';
import { AutocompleteWithState } from './Autocomplete.data';

const meta: Meta<AutocompleteProps> = {
  title: 'Components/InputElements/Autocomplete',
  component: Autocomplete,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['nucleon-adapted'],
  decorators: [fixedWrapper400],
  argTypes: {
    allowClear: {
      control: 'boolean',
    },
    autoClearSearchValue: {
      control: 'boolean',
    },
    dataSource: { control: false },
    defaultValue: { control: false },
    dropdownAlign: { control: false },
    inputValue: { control: false },
    dropdownRender: { control: false },
    dropdownMatchSelectWidth: BOOLEAN_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
    dropdownStyle: { control: false },
    dropdownClassName: { control: false },
    autoResize: {
      control: 'select',
      options: ['false', 'min & max width', 'stretch to fit'],
      mapping: {
        false: false,
        'min & max width': { minWidth: '150px', maxWidth: '300px' },
        'stretch to fit': { minWidth: '150px', stretchToFit: true },
      },
    },

    listHeight: NUMBER_CONTROL,
    notFoundContent: REACT_NODE_AS_STRING,
    removeIcon: REACT_NODE_AS_STRING,
    maxLength: NUMBER_CONTROL,
    id: STRING_CONTROL,
    label: REACT_NODE_AS_STRING,
    description: REACT_NODE_AS_STRING,
    errorText: REACT_NODE_AS_STRING,
    disabled: BOOLEAN_CONTROL,
    error: BOOLEAN_CONTROL,
    defaultActiveFirstOption: BOOLEAN_CONTROL,
    defaultOpen: BOOLEAN_CONTROL,
    readOnly: BOOLEAN_CONTROL,
    autoFocus: BOOLEAN_CONTROL,

    tooltip: REACT_NODE_AS_STRING,
    prefixCls: PREFIXCLS_ARG_CONTROL,
    popupClassName: { control: false },

    options: { control: false },
    showAction: { control: false },
    onChange: { control: false },
    onClick: { control: false },
    onInputKeyDown: { control: false },
    onSearch: { control: false },
    onSelect: { control: false },
    onMouseEnter: { control: false },
    onMouseLeave: { control: false },
    onMouseDown: { control: false },
    onKeyDown: { control: false },
    onKeyUp: { control: false },
    onDropdownVisibleChange: { control: false },
    onFocus: { control: false },
    onPopupScroll: { control: false },
  },
  args: {
    label: 'Select option',
    description: 'Description',
    placeholder: 'Placeholder',
    autoResize: false,
    onChange: fn(),
    onClick: fn(),
    onInputKeyDown: fn(),
    onSearch: fn(),
    onSelect: fn(),
    onMouseEnter: fn(),
    onMouseDown: fn(),
    onKeyDown: fn(),
    onKeyUp: fn(),
    onDropdownVisibleChange: fn(),
    onFocus: fn(),
  },
  render: (args) => <AutocompleteWithState {...args} />,
};

export default meta;

export const Primary: StoryObj<AutocompleteProps> = {
  parameters: {
    // AutocompleteMatrix shows this story in both designs.
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `
  const [value, setValue] = useState(props.value);
  const [results, setResults] = useState<string[]>([]);

  const handleSearch = (value: string) => {
    let result: Array<string>;
    if (!value || value.indexOf('@') >= 0) {
      result = [];
    } else {
      result = dataSource.filter(item => item.toLowerCase().includes(value.toLowerCase()));
    }
    setResults(result);
  };

  return (
    <Autocomplete
      {...props}
      value={value}
      onSearch={handleSearch}
      onChange={setValue}
    >
      {results.map(result => (
        <Autocomplete.Option value={result} key={result}>
          <span style={{ fontWeight: 400 }}>{renderWithHighlightedText(value, result)}</span>
        </Autocomplete.Option>
      ))}
    </Autocomplete>
  )`,
      },
    },
  },
};

export const Suggestions: StoryObj<AutocompleteProps> = {
  parameters: {
    // Ends with the list open: snapshotted in both designs.
    ...NUCLEON_MODE,
    docs: {
      source: {
        code: `const [value, setValue] = useState('');
const [results, setResults] = useState<string[]>([]);

const handleSearch = (query: string) => {
  setResults(
    dataSource.filter((item) =>
      item.toLowerCase().includes(query.toLowerCase()),
    ),
  );
};

return (
  <Autocomplete
    label="Select option"
    placeholder="Placeholder"
    value={value}
    onSearch={handleSearch}
    onChange={setValue}
  >
    {results.map((result) => (
      <Autocomplete.Option key={result} value={result}>
        {result}
      </Autocomplete.Option>
    ))}
  </Autocomplete>
);`,
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.type(canvas.getByRole('combobox'), 'pos');
  },
};

export const Loading: StoryObj<AutocompleteProps> = {
  parameters: {
    // Ends with the list open: snapshotted in both designs.
    ...NUCLEON_MODE,
    docs: {
      source: {
        code: `<Autocomplete
  label="Select option"
  description="Description"
  placeholder="Placeholder"
  notFoundContent={<Loader label="Loading..." />}
/>`,
      },
    },
  },
  args: {
    notFoundContent: <Loader label="Loading..." />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox'));
  },
};

export const Disabled: StoryObj<AutocompleteProps> = {
  parameters: {
    // AutocompleteMatrix shows this story in both designs.
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<Autocomplete
  label="Select option"
  description="Description"
  placeholder="Placeholder"
  disabled
/>`,
      },
    },
  },
  args: {
    label: 'Select option',
    description: 'Description',
    placeholder: 'Placeholder',
    autoResize: false,
    disabled: true,
  },
};

export const WithError: StoryObj<AutocompleteProps> = {
  parameters: {
    // AutocompleteMatrix shows this story in both designs.
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<Autocomplete
  label="Select option"
  description="Description"
  placeholder="Placeholder"
  errorText="Error message"
/>`,
      },
    },
  },
  args: {
    label: 'Select option',
    description: 'Description',
    placeholder: 'Placeholder',
    autoResize: false,
    errorText: 'Error message',
  },
};

export const WithIcons: StoryObj<AutocompleteProps> = {
  parameters: {
    // AutocompleteMatrix shows this story in both designs.
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<Autocomplete
  label="Select option"
  description="Description"
  placeholder="Placeholder"
  icon1={<Icon component={<SnippetM />} />}
  icon1Tooltip="Open snippets"
  icon2={<Icon component={<EmoticonsM />} />}
  icon2Tooltip="Emoji picker"
/>`,
      },
    },
  },
  args: {
    ...Primary.args,
    icon1: (
      <Icon
        color="var(--ds-color-icon-base-default)"
        component={<SnippetM />}
      />
    ),
    icon1Tooltip: 'Open snippets',
    icon2: (
      <Icon
        color="var(--ds-color-icon-base-default)"
        component={<EmoticonsM />}
      />
    ),
    icon2Tooltip: 'Emoji picker',
  },
};
