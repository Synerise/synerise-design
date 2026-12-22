import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';
import { action } from 'storybook/actions';

import Button from '@synerise/ds-button';
import Drawer from '@synerise/ds-drawer';
import Icon, { SearchM } from '@synerise/ds-icon';
import SearchBar from '@synerise/ds-search-bar';
import Tabs from '@synerise/ds-tabs';
import { Title } from '@synerise/ds-typography';

import { CLASSNAME_ARG_CONTROL, centeredPaddedWrapper } from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';
import {
  closeActionTypes,
  headerTypes,
  renderActionButtons,
  renderBackIcon,
  renderDrawerContent,
  TABS,
} from './Drawer.data';

export default {
  title: 'Components/Drawer',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  component: Drawer,
  decorators: [centeredPaddedWrapper],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
  },
} as Meta<typeof Drawer>;

type Story = StoryObj<typeof Drawer>;

export const Default: Story = {
  // Closed until clicked; Open and InPlace snapshot the drawer itself.
  parameters: { ...NO_SNAPSHOT },
  render: () => {
    const [drawerVisible, setDrawerVisible] = useState(false);
    return (
      <div>
        <Button onClick={() => setDrawerVisible(!drawerVisible)} type="primary">
          Show drawer
        </Button>
        <Drawer
          visible={drawerVisible}
          placement="right"
          width={676}
          onClose={() => setDrawerVisible(false)}
        >
          <Drawer.DrawerHeader>
            <Drawer.DrawerHeaderBar>
              {renderBackIcon(headerTypes.singleTitle, () =>
                setDrawerVisible(false),
              )}
              <Title style={{ flex: 1, margin: 0 }} level={4}>
                Title
              </Title>
              {renderActionButtons(closeActionTypes.singleCloseIcon, () =>
                setDrawerVisible(false),
              )}
            </Drawer.DrawerHeaderBar>
          </Drawer.DrawerHeader>
          <Drawer.DrawerBody>
            <Drawer.DrawerContent>{renderDrawerContent()}</Drawer.DrawerContent>
          </Drawer.DrawerBody>
        </Drawer>
      </div>
    );
  },
};

export const WithTabs: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: () => {
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [activeTab, setActiveTab] = useState(0);
    return (
      <div>
        <Button onClick={() => setDrawerVisible(!drawerVisible)} type="primary">
          Show drawer
        </Button>
        <Drawer
          visible={drawerVisible}
          placement="right"
          width={676}
          onClose={() => setDrawerVisible(false)}
        >
          <Drawer.DrawerHeaderWithoutPadding>
            <Drawer.DrawerHeader>
              <Drawer.DrawerHeaderBar>
                {renderBackIcon(headerTypes.singleTitleWithBackIcon, () =>
                  setDrawerVisible(false),
                )}
                <Title style={{ flex: 1, margin: 0 }} level={4}>
                  Title
                </Title>
                {renderActionButtons(closeActionTypes.twoButtons, () =>
                  setDrawerVisible(false),
                )}
              </Drawer.DrawerHeaderBar>
              <Tabs
                activeTab={activeTab}
                tabs={TABS}
                handleTabClick={setActiveTab}
                configuration={{
                  label: 'Configure',
                  action: action('onConfigurationClick'),
                }}
              />
            </Drawer.DrawerHeader>
          </Drawer.DrawerHeaderWithoutPadding>
          <Drawer.DrawerBody>
            <Drawer.DrawerContent>{renderDrawerContent()}</Drawer.DrawerContent>
          </Drawer.DrawerBody>
        </Drawer>
      </div>
    );
  },
};

export const WithSearch: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: () => {
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    return (
      <div>
        <Button onClick={() => setDrawerVisible(!drawerVisible)} type="primary">
          Show drawer
        </Button>
        <Drawer
          visible={drawerVisible}
          placement="right"
          width={676}
          onClose={() => setDrawerVisible(false)}
        >
          <Drawer.DrawerHeaderWithoutPadding>
            <Drawer.DrawerHeader>
              <Drawer.DrawerHeaderBar>
                {renderBackIcon(headerTypes.singleTitleWithBackIcon, () =>
                  setDrawerVisible(false),
                )}
                <Title style={{ flex: 1, margin: 0 }} level={4}>
                  Title
                </Title>
                {renderActionButtons(closeActionTypes.twoButtons, () =>
                  setDrawerVisible(false),
                )}
              </Drawer.DrawerHeaderBar>
            </Drawer.DrawerHeader>
            <SearchBar
              disabled={false}
              borderRadius={false}
              autofocus={false}
              iconLeft={<Icon component={<SearchM />} />}
              value={searchQuery}
              onSearchChange={(targetValue) => setSearchQuery(targetValue)}
              placeholder={'Search'}
              onClearInput={() => setSearchQuery('')}
              clearTooltip={'Clear'}
            />
          </Drawer.DrawerHeaderWithoutPadding>
          <Drawer.DrawerBody>
            <Drawer.DrawerContent>
              {renderDrawerContent(searchQuery)}
            </Drawer.DrawerContent>
          </Drawer.DrawerBody>
        </Drawer>
      </div>
    );
  },
};

export const WithSearchAndTabs: Story = {
  parameters: { ...NO_SNAPSHOT },
  render: () => {
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState(0);
    return (
      <div>
        <Button onClick={() => setDrawerVisible(!drawerVisible)} type="primary">
          Show drawer
        </Button>
        <Drawer
          visible={drawerVisible}
          placement="right"
          width={676}
          onClose={() => setDrawerVisible(false)}
        >
          <Drawer.DrawerHeaderWithoutPadding>
            <Drawer.DrawerHeader>
              <Drawer.DrawerHeaderBar>
                {renderBackIcon(headerTypes.singleTitleWithBackIcon, () =>
                  setDrawerVisible(false),
                )}
                <Title style={{ flex: 1, margin: 0 }} level={4}>
                  Title
                </Title>
                {renderActionButtons(closeActionTypes.twoButtons, () =>
                  setDrawerVisible(false),
                )}
              </Drawer.DrawerHeaderBar>
              <Tabs
                activeTab={activeTab}
                tabs={TABS}
                handleTabClick={setActiveTab}
                configuration={{ label: 'Configure', action: () => {} }}
              />
            </Drawer.DrawerHeader>
            <SearchBar
              disabled={false}
              borderRadius={false}
              autofocus={false}
              iconLeft={<Icon component={<SearchM />} />}
              value={searchQuery}
              onSearchChange={(targetValue) => setSearchQuery(targetValue)}
              placeholder={'Search'}
              onClearInput={() => setSearchQuery('')}
              clearTooltip={'Clear'}
            />
          </Drawer.DrawerHeaderWithoutPadding>
          <Drawer.DrawerBody>
            <Drawer.DrawerContent>
              {renderDrawerContent(searchQuery)}
            </Drawer.DrawerContent>
          </Drawer.DrawerBody>
        </Drawer>
      </div>
    );
  },
};

const DrawerSections = () => (
  <>
    <Drawer.DrawerHeader>
      <Drawer.DrawerHeaderBar>
        {renderBackIcon(headerTypes.singleTitleWithBackIcon, action('back'))}
        <Title style={{ flex: 1, margin: 0 }} level={4}>
          Title
        </Title>
        {renderActionButtons(closeActionTypes.singleCloseIcon, action('close'))}
      </Drawer.DrawerHeaderBar>
    </Drawer.DrawerHeader>
    <Drawer.DrawerBody>
      <Drawer.DrawerContent>{renderDrawerContent()}</Drawer.DrawerContent>
    </Drawer.DrawerBody>
  </>
);

/** The drawer open over the page, with its mask, in both designs. */
export const Open: Story = {
  parameters: { ...NUCLEON_MODE },
  args: { width: 480, 'aria-label': 'Title' },
  render: (args) => (
    <Drawer {...args} open onClose={action('onClose')}>
      <DrawerSections />
    </Drawer>
  ),
};

/** A drawer rendered in place without a mask: a panel over its positioned parent, in both designs. */
export const InPlace: Story = {
  parameters: { ...NUCLEON_MODE },
  args: { width: 320, 'aria-label': 'Title' },
  render: (args) => (
    <div style={{ position: 'relative', width: 640, height: 480 }}>
      <Drawer
        {...args}
        open
        mask={false}
        getContainer={false}
        onClose={action('onClose')}
      >
        <DrawerSections />
      </Drawer>
    </div>
  ),
};
