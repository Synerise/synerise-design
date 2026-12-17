---
id: item-picker
title: ItemPicker
---

ItemPicker UI Component

## Installation

```
npm i @synerise/ds-item-picker
or
yarn add @synerise/ds-item-picker
```

## Usage

The current API is `isNewVersion` — see `CLAUDE.md` in this package for every prop.

```tsx
import ItemPicker from '@synerise/ds-item-picker'

<ItemPicker
  isNewVersion
  items={items} // an array, { items, limitPerSection }, { loadItems } or { loadLevel }
  placeholder="Set customer"
  selectedItem={selected}
  onChange={setSelected}
  onClear={() => setSelected(undefined)}
/>
```

### Mixed list

Pass a `MixedLoaderConfig` as `items` for a mixed list: folders and items side by side on the same level,
one level at a time (folders first), and a folder opens the next level. `loadLevel` returns one page of a level (or of a search, which covers
the level and every level below it) and the level's path:

```tsx
<ItemPicker
  isNewVersion
  items={{
    loadLevel: async ({ folderId, searchQuery, searchKey, page, limit, abortController }) => ({
      entries: [
        { type: 'folder', folder: { id: 'f1', text: 'Folder 1' } },
        { type: 'item', item: { id: 'i1', text: 'Item 1' } },
      ],
      total: 2,
      path: [{ id: null, text: 'All' }],
    }),
  }}
  onChange={setSelected}
/>
```

Search in is not supported in this mode. Actions take `showInList: false` to be offered only under `/`.
Leave `total` out only if every page except the last one is full: without it, a page shorter than `limit`
(or an empty one) ends the list. `location` is drawn only on large rows (`rowSize: 'large'`); on default rows,
put where an entry lives in its `informationCardProps`.

### Mixed section

In a picker with `sections`, one section can carry its own `mixedLoader` (the same `MixedLoaderConfig`). Inside
that section folders and items share a level and the picker handles the folder navigation; every other section
works as before. A mixed section has no `folders` of its own. In folders mode (any section has `folders`) it has
to be one of a section's `folders`: the root lists only those, so a top-level section with `mixedLoader` draws
nothing.

```tsx
const sections = useMemo(
  () => [
    {
      id: 'documents',
      text: 'Documents',
      folders: [
        {
          id: 'files',
          text: 'Files',
          folders: [
            { id: 'templates', text: 'Templates' },
            { id: 'shared', text: 'Shared', mixedLoader: { loadLevel: loadSharedLevel } },
          ],
        },
      ],
    },
  ],
  [loadSharedLevel],
);

<ItemPicker isNewVersion items={itemLoader} sections={sections} onChange={setSelected} />
```

- `loadLevel` gets the section's `sectionId`; `folderId: null` is the top of the section. `path` lists only the
  folders below the section's top (`[]` at the top, e.g. `[Reports, 2024]` further down): the picker puts the
  section's own path in front of it.
- In its parent folder the section shows a preview of its top level, and a search from outside adds a group of
  hits from its whole subtree. A folder clicked there opens inside the section, and back returns to where it was
  clicked.
- If that preview or search group fails to load, it shows a "Loading error" row and "Show more", which still
  enters the section; the rest of the list is unaffected. With a fixed `items` list the other rows show at once
  and the group appears when it has loaded.
- Back and ⌘← go up one folder; at the level where the user entered the section they leave it. Plain ← / → and
  Backspace do not navigate inside a mixed section.
- To the consumer it behaves like one ordinary section: `onItemSelect` gets the section, `currentSection` on the
  ref is the section at every folder level, and `reloadActiveSection()` reloads the current folder.
- `onSectionChange` means "the user entered a section": it fires once on entering, not when moving between
  folders, going back or resetting.
- Memoise `sections`: the picker does not reload a level when only the `loadLevel` function changes, so a new
  function is used from the next load on.
- A picker with a mixed section never shows the "Search all folders" button.

### Legacy API (deprecated)

```
import ItemPicker from '@synerise/ds-item-picker'

<ItemPicker
  dataSource={[]}
  searchPlaceholder={'Search'}
  label={'Label'}
  description={'Description'}
  tooltip={'Tooltip'}
  placeholder={'Set customer'}
  placeholderIcon={<Icon component={<UserM/>}/>}
  selectedItem={null}
  onChange={() => {})}
  clear={'Remove selection'}
  onClear={() => {}}
  disabled={false}
  error={false}
  errorMessage={''}
  size={'small'}
  changeButtonLabel={'Change'}
/>

```

## Demo

<iframe src="/storybook-static/iframe.html?id=components-item-picker--default"></iframe>

## API

| Property                    | Description                                              | Type                                                                                            | Default                                  |
| --------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------- |
| dataSource                  | Array of items to display in menu                        | [ListItemProps[]](https://design.synerise.com/docs/components/list-item#listitemprops)          | -                                        |
| dropdownVisibleRows         | Visible rows count displayed in the dropdown             | number                                                                                          | 10                                       |
| dropdownProps               | Antd dropdown props                                      | [DropdownProps](https://design.synerise.com/docs/components/dropdown#dropdown)                  | {}                                       |
| dropdownRowHeight           | Height of the row displayed in the dropdown              | number                                                                                          | 32                                       |
| dropdownBottomAction?       | Dropdown bottom action                                   | React.ReactNode                                                                                 | -                                        |
| closeOnBottomAction?        | Close dropdown when bottom action has been clicked       | boolean                                                                                         | false                                    |
| placeholder                 | Placeholder text                                         | string, React.ReactNode                                                                         | -                                        |
| clear                       | Clear button tooltip                                     | string, React.ReactNode                                                                         | 'Clear'                                  |
| searchPlaceholder           | Placeholder of SearchBar in dropdown                     | string                                                                                          | 'Search'                                 |
| onClear                     | Callback executed when clear icon is clicked             | () => void                                                                                      | -                                        |
| onChange                    | Callback executed when item from dropdown is clicked     | (item: [ListItemProps](https://design.synerise.com/docs/components/list-item#listitemprops)) => void | -                                   |
| selectedItem?               | Selected item data                                       | [ListItemProps](https://design.synerise.com/docs/components/list-item#listitemprops)            | -                                        |
| searchBarProps?             | Additional props passed to the SearchBar component       | [SearchBarProps](https://design.synerise.com/docs/components/search-bar#api)                    | -                                        |
| hideSearchBar?              | Hides searchBar                                          | boolean                                                                                         | -                                        |
| size?                       | Size of ItemPicker component                             | 'small', 'large'                                                                                | -                                        |
| label?                      | Label of component                                       | string, React.ReactNode                                                                         | -                                        |
| description?                | Description of component                                 | string, React.ReactNode                                                                         | -                                        |
| placeholderIcon?            | Icon visible with placeholder                            | React.ReactNode                                                                                 | -                                        |
| error?                      | Whether the component has error state                    | boolean                                                                                         | -                                        |
| errorMessage?               | Error message                                            | string, React.ReactNode                                                                         | -                                        |
| isObjectDeleted?            | Styles the selected value as deleted (red text)          | boolean                                                                                         | -                                        |
| tooltip?                    | Tooltip text                                             | string, React.ReactNode                                                                         | -                                        |
| disabled?                   | Whether the component is disabled                        | boolean                                                                                         | -                                        |
| changeButtonLabel?          | Label of change button, available only when size='large' | string, React.ReactNode                                                                         | 'Change'                                 |
| withClearConfirmation       | Shows Popconfirm on the clear icon click                 | boolean                                                                                         | -                                        |
| clearConfirmTitle           | Title of Popconfirm                                      | string                                                                                          | 'Please confirm'                         |
| yesText                     | Label of confirm button                                  | string                                                                                          | 'Yes'                                    |
| noText                      | Label of cancel button                                   | string                                                                                          | 'No'                                     |
| noResults                   | No search results info                                   | string                                                                                          | 'No results'                             |
| scrollbarProps              | Object with scrollbar configturaion                      | ScrollbarAdditionalProps                                                                        | -                                        |
| informationCardTooltipProps | Trigger info card config                                 | InformationCardTooltipProps see ds-information-card                                             |                                          |
