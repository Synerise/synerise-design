# ItemPicker (`@synerise/ds-item-picker`)

> A dropdown-based single-item selector with search, sections, folder navigation, async infinite loading, and action items, available in a current ("new") API and a deprecated legacy API.

## Package structure

```
src/
 ItemPicker.tsx — default export; router that dispatches to ItemPickerNew or ItemPickerLegacy based on `isNewVersion` prop
 ItemPicker.styles.ts — minimal wrapper styled-component
 index.ts — public exports
 hooks/
 useDefaultTexts.tsx — resolves all i18n text defaults via react-intl
 modules.d.ts — ambient module declarations
 components/
 ItemPickerNew/
 ItemPickerNew.tsx — current picker: FormField + Dropdown + Trigger + ItemPickerList
 ItemPickerNew.types.ts — ItemPickerProps (new), ItemPickerListProps, ItemLoaderConfig, etc.
 types/
 actions.types.ts — Action union type (redirect | custom | searchBy | searchIn)
 baseItemType.types.ts — BaseItemType, InheritedFromListItem, SectionId (own file so the mixed loader types and sections do not import each other)
 baseItemSectionType.types.ts — BaseSectionType (incl. `mixedLoader`), BaseSectionTypeWithFolders; re-exports BaseItemType
 itemPickerListTexts.types.ts — ItemPickerListTexts (23 list text keys)
 mixedLoader.types.ts — MixedLoaderConfig, LoadLevelParams/Result, LevelEntry, FolderNode, PathStep
 ItemPickerList/
 ItemPickerList.tsx — virtualised list (react-window VariableSizeList), search, sections, keyboard nav
 ItemPickerList.types.ts — ItemPickerListAPI, ItemSelectHandler, ItemPickerListRef
 ItemPickerList.styles.ts
 constants.ts — ITEM_SIZE, ITEMS_PER_PAGE (150), ITEMS_PER_SECTION (4), DEFAULT_HEIGHT (420)
 types/renderMode.ts — RENDER_MODES enum
 hooks/
 useItemsInSections.tsx — core state machine: section/folder navigation, async loading, infinite scroll, search
 useItemsInSections.utils.tsx
 useFlattenFolders.ts — resolves nested folder structure
 useFolderLevel.ts — mixed levels: current folderId and path; openFolder / goUp / reset (whole list) / enter (mixed section top or a folder)
 useListHeight.ts — calculates outer/list/offset heights from containerHeight config
 utils/
 actionItemsUtils.tsx — builds action rows in the list
 createTitleFromTitlePath.ts
 formatFolderPath.ts — mixed level back header: " / " join, middle collapsed past 4 steps
 mixedSection.utils.ts — isMixedSection, hasMixedSection, getSectionMixedLoader
 findSectionById.ts — exported utility
 getContextAwareActions.ts
 getSearchByActionItems.tsx
 isNavKey.ts
 resolveSectionId.ts
 typeguards.utils.ts
 components/
 EmptyListMessage.tsx — empty state with optional "search all folders" CTA
 ErrorItem.tsx / ErrorMessage.tsx — error state
 InfiniteLoaderItem.tsx — loading-more / all-loaded / error-more row
 ItemPickerListFooter.tsx — optional refresh button footer
 ItemPickerListRow.tsx — react-window row renderer
 ItemPickerListSkeleton.tsx — initial loading skeleton
 ListSearchInput.tsx — search bar with searchBy param chip
 LoadingItem.tsx / NoMoreItem.tsx
 ItemPickerLegacy/
 ItemPickerLegacy.tsx — @deprecated; uses ItemPickerDropdown + Trigger
 ItemPickerLegacy.types.ts — ItemPickerProps (legacy)
 ItemPicker.spec.tsx — Vitest tests
 ItemPickerDropdown/
 ItemPickerDropdown.tsx — @deprecated internal dropdown for legacy picker
 ItemPickerDropdown.types.ts
 ItemPickerDropdown.style.ts
 ItemPickerTrigger/
 Trigger.tsx — shared trigger button (selected value / placeholder, clear icon, change button)
 Trigger.types.ts — ItemPickerTriggerProps
 Trigger.styles.ts
```

## Public exports

### Default export — `ItemPicker`

A polymorphic `forwardRef` component. Renders `ItemPickerNew` when `isNewVersion: true`, otherwise renders `ItemPickerLegacy`.

```ts
type ItemPickerType = <ItemType extends BaseItemType, SectionType extends BaseSectionType>(
 p: ItemPickerProps | (ItemPickerPropsNew<ItemType, SectionType> & { ref?: ItemPickerListRef })
) => JSX.Element;
```

---

### `ItemPickerNew` (named export)

Current API. Generic over `ItemType extends BaseItemType` and `SectionType extends BaseSectionType | undefined`.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `isNewVersion` | `true` | — | **Required** discriminant to select this branch via `ItemPicker` default export |
| `items` | `ItemType[] \| ItemsConfig<ItemType> \| ItemLoaderConfig<ItemType> \| MixedLoaderConfig<ItemType>` | — | Fixed array, array-with-limit config, async loader config, or a mixed loader (mixed list: folders and items side by side) |
| `selectedItem?` | `ItemType` | — | Currently selected item; a new item key set via this prop closes the dropdown, a refreshed label of the same item keeps it open |
| `onChange?` | `(item: ItemType) => void` | — | Called when an item is selected; dropdown closes automatically |
| `onClear?` | `() => void` | — | Called when the trigger clear icon is clicked |
| `sections?` | `BaseSectionTypeWithFolders<SectionType>[]` | — | Section/folder tree; enables section-navigation mode. A leaf section with `mixedLoader` is a mixed section (see "Mixed section"). Memoise it |
| `recents?` | `ItemType[]` | — | Recent items shown at top |
| `actions?` | `Action[]` | — | Action rows (redirect / custom / searchBy / searchIn); shown on `/` keystroke. `showInList: false` on an action keeps it out of the list, offered only under `/` |
| `isLoading?` | `boolean` | — | External loading state (shows skeleton) |
| `onRefresh?` | `() => void` | — | Enables footer refresh button (async items also get an auto refresh) |
| `onSectionChange?` | `(section?) => void` | — | Fired when the user enters a section: its row, "Show more", or a folder in a mixed section's preview. Not on back, reset, or moving between folders inside a mixed section — it means "entered a section", not "the current section changed" |
| `containerHeight?` | `'fitContent' \| 'fillSpace' \| HeightConfig` | preset (420px) | List height strategy |
| `showItemsSectionLabel?` | `boolean` | `true` | Show "Items" section title row |
| `noResultsIcon?` / `emptyListIcon?` | `ReactNode` | — | Custom empty-state icons |
| `getItemHeight?` | `(item) => number` | — | Override per-item height |
| `scrollbarProps?` | `ScrollbarAdditionalProps` | — | Passed to `@synerise/ds-scrollbar` |
| `searchBarProps?` | `Omit<SearchBarProps, 'value' \| 'onSearchChange' \| 'placeholder'>` | — | Extra props for the search bar |
| `includeFooter?` | `boolean` | `true` | Show refresh footer |
| `includeSearchBar?` | `boolean` | `true` | Show search bar |
| `texts?` | `Partial<ItemPickerTexts>` | (react-intl defaults) | Override any localised text (23 list + 5 trigger keys) |
| `triggerProps?` | `{ size?, allowClear?, withChangeButton?, withClearConfirmation?, informationCardTooltipProps? }` | — | Props forwarded to the default `Trigger`; its information card stays closed while the dropdown is open |
| `renderTrigger?` | `(props) => ReactNode` | — | Completely replace the trigger; receives `{ selected, opened, openDropdown, closeDropdown, error, disabled }` — wrap it in an `InformationCardTooltip` with `disabled={opened}` so the card never covers the open list |
| `placeholder?` | `ReactNode` | — | Trigger placeholder text |
| `placeholderIcon?` | `ReactNode` | — | Icon shown in placeholder state |
| `label?` | `ReactNode` | — | `FormField` label |
| `description?` | `ReactNode` | — | `FormField` description |
| `tooltip?` | `ReactNode` | — | `FormField` tooltip |
| `tooltipConfig?` | `FormFieldCommonProps['tooltipConfig']` | — | `FormField` tooltip config |
| `error?` | `boolean` | — | Error state on trigger and FormField |
| `isObjectDeleted?` | `boolean` | — | Marks the selected item as deleted; renders its value text in `--ds-form-error-text-color` and drops the prefix-icon colour override |
| `errorText?` | `FormFieldCommonProps['errorText']` | — | Preferred error message |
| `errorMessage?` | `FormFieldCommonProps['errorText']` | — | **@deprecated** — use `errorText` |
| `disabled?` | `boolean` | — | Disables trigger and dropdown |
| `onFocus?` / `onBlur?` | `() => void` | — | Fired on dropdown open/close |
| `onLoadedData?` | `OnLoadedData` | — | Callback after each async page loads |
| `dropdownProps?` | `Partial<Omit<DropdownSharedProps, 'children' \| 'overlay' \| 'disabled'>>` | — | Extra props for `@synerise/ds-dropdown` |

`ref` (via `forwardRef`) exposes `ItemPickerListAPI`:

| Method / Property | Description |
|-------------------|-------------|
| `reloadActiveSection()` | Re-fetches the currently active section from page 0; inside a mixed section, the current folder (query kept) |
| `currentSection` | The currently active section object; a mixed section at every folder level inside it |
| `activeSectionId` | `string \| undefined` |

---

### `ItemPickerList` (named export)

Standalone list panel without the trigger/dropdown shell. Accepts `ItemPickerListProps<ItemType, SectionType>` — a superset of the props above plus:

| Prop | Type | Notes |
|------|------|-------|
| `onItemSelect` | `ItemSelectHandler<ItemType, SectionType>` | **Required** |
| `isVisible?` | `boolean` | Controls reset-on-open behaviour |
| `isDropdown?` | `boolean` | Suppresses scroll-end events when not visible |
| `containerRef?` | `Ref<HTMLDivElement>` | Additional ref combined with internal ref |

---

### `ItemPickerLegacy` (named export) — **@deprecated**

Use `ItemPicker` (default) with `isNewVersion` instead.

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `dataSource` | `ListItemProps[]` | — | Items array |
| `onChange` | `(item: ListItemProps) => void` | — | Selection callback |
| `onClear?` | `() => void` | — | Clear callback |
| `placeholder` | `ReactNode` | — | Trigger placeholder |
| `selectedItem?` | `ListItemProps` | — | Selected item |
| `size?` | `'small' \| 'large'` | `'small'` | Trigger size |
| `dropdownVisibleRows?` | `number` | `10` | Max visible rows in dropdown |
| `dropdownRowHeight?` | `number` | `32` | Row height (px) |
| `dropdownBottomAction?` | `ReactNode` | — | Bottom slot |
| `closeOnBottomAction?` | `boolean` | `false` | Close on bottom action click |
| `searchPlaceholder?` | `string` | `'Search'` | Search bar placeholder |
| `noResults?` | `string` | `'No results'` | No-results message |
| `clear?` | `ReactNode` | `'Clear'` | Clear tooltip |
| `changeButtonLabel?` | `ReactNode` | `'Change'` | Change button label (large size) |
| `withClearConfirmation?` | `boolean` | — | Show Popconfirm before clearing |
| `clearConfirmTitle?` | `string` | `'Please confirm'` | Popconfirm title |
| `yesText?` / `noText?` | `string` | `'Yes'` / `'No'` | Popconfirm buttons |
| `error?` | `boolean` | — | Error state |
| `isObjectDeleted?` | `boolean` | — | Marks the selected item as deleted; renders its value text in `--ds-form-error-text-color` |
| `errorMessage?` | `ReactNode` | — | Error text |
| `disabled?` | `boolean` | — | Disabled state |
| `hideSearchBar?` | `boolean` | — | Hide search bar |
| `searchBarProps?` | `Partial<SearchBarProps>` | — | Extra search bar props |
| `scrollbarProps?` | `ScrollbarAdditionalProps` | — | Scrollbar config |
| `informationCardTooltipProps?` | `Omit<InformationCardTooltipProps, 'children'>` | — | Info card tooltip on trigger |
| `label?`, `description?`, `tooltip?`, `tooltipConfig?` | `FormFieldCommonProps` fields | — | FormField meta |
| `onBlur?` / `onFocus?` | `() => void` | — | Open/close side-effects |

---

### `ItemPickerTrigger` (named export)

The standalone trigger button, exported for custom dropdown implementations.

---

### Type exports

| Symbol | Source |
|--------|--------|
| `ItemPickerProps` | Legacy props (re-exported from `ItemPickerLegacy.types`) |
| `ItemPickerPropsNew` | New picker props |
| `ItemPickerListProps` | Standalone list props |
| `ItemLoaderConfig<ItemType>` | Async loader configuration |
| `ItemLoaderResponse<ItemType>` | Return type of `loadItems` |
| `LoaderProps` | Argument to `loadItems` |
| `OnLoadedData` | Callback type for `onLoadedData` |
| `ItemSelectHandler` | `onItemSelect` callback type |
| `ItemPickerListAPI` | Ref handle type |
| `BaseItemType` | Minimum item shape |
| `BaseSectionType` | Minimum section shape; optional `tooltip` puts an info icon with that tooltip on the section's title row; optional `mixedLoader` makes it a mixed section |
| `BaseSectionTypeWithFolders` | Section with optional `folders` tree |
| `ItemPickerListTexts` | The 23 list text keys |
| `MixedLoaderConfig`, `LoadLevelParams`, `LoadLevelResult`, `LevelEntry`, `FolderNode`, `PathStep` | Mixed list mode and mixed sections |
| `Action` | Union of action types |
| `SearchByAction` | The search-by action: a basic action with its search-by config |
| `findSectionById` | Utility: finds a section by id in a nested section tree |

---

## Usage patterns

### Minimal — flat list

```tsx
import ItemPicker from '@synerise/ds-item-picker';

const [selected, setSelected] = useState<MyItem | undefined>();

<ItemPicker
 isNewVersion
 placeholder="Select an item"
 items={myItems}
 selectedItem={selected}
 onChange={setSelected}
 onClear={() => setSelected(undefined)}
/>
```

### Async infinite scroll

```tsx
import ItemPicker, { type ItemLoaderConfig } from '@synerise/ds-item-picker';

const loaderConfig: ItemLoaderConfig<MyItem> = {
 limitPerPage: 50,
 loadItems: async ({ page, limit, searchQuery, sectionId, abortController }) => {
 const data = await fetchItems({ page, limit, searchQuery, sectionId });
 return { items: data.results, total: data.total };
 },
};

<ItemPicker isNewVersion items={loaderConfig} placeholder="Pick…" onChange={handleChange} />
```

### With sections and folders

```tsx
<ItemPicker
 isNewVersion
 items={loaderConfig}
 sections={[
 { id: 'seg', text: 'Segmentations', folders: [{ id: 'f1', text: 'Folder A', tooltip: 'What Folder A holds' }] },
 ]}
 onSectionChange={(section) => console.log('navigated to', section)}
 onChange={handleChange}
 placeholder="Pick segmentation"
/>
```

### Mixed list

Folders and items side by side on the same level, one level at a time (folders first). Unlike the
section and folder modes, a level can hold both. A folder opens the next level instead of being picked.

```tsx
import ItemPicker, { type MixedLoaderConfig } from '@synerise/ds-item-picker';

const folders: MixedLoaderConfig<MyItem> = {
 rowSize: 'default', // 'large' for image-only pickers
 loadLevel: async ({ folderId, searchQuery, searchKey, page, limit, abortController }) => {
 const data = await fetchLevel({ folderId, searchQuery, searchKey, page, limit, signal: abortController?.signal });
 return {
 entries: [
 ...data.folders.map((folder) => ({ type: 'folder', folder: { id: folder.id, text: folder.name } })),
 ...data.items.map((item) => ({ type: 'item', item, location: item.path })),
 ],
 total: data.total,
 path: data.path, // [{ id: null, text: 'All' }, …, the current folder]
 };
 },
};

<ItemPicker isNewVersion items={folders} onChange={handleChange} placeholder="Choose a file" />
```

**The `loadLevel` contract**
- No `searchQuery`: the contents of `folderId` (`null` = root), one page, **folders first**. `total`
 counts the whole level. It is optional: without it a page shorter than `limit`, or an empty one, is the
 last, so leave it out only if every page but the last is full.
- With `searchQuery`: matches from `folderId` **and every level below it**. Give each entry a
 `location` (its path); large rows show it as the second line.
- `searchKey`: the active Search-by parameter. A parameter folders do not have → return items only.
- `path`: from the root to `folderId`; the back header shows it and the root's `text` titles the top level.
 In a mixed section it is relative to the section (see below).
- A folder with nothing the field can take: `disabled: true` with a `disabledReason` ("Empty") — the
 row stays, greyed, and does not open.
- Respect `abortController`: the list cancels a level's load when the level or the query changes.

**Behaviour**
- Back header: the folder path joined with " / ", the middle collapsed past four steps (full path in
 the tooltip). Placeholder inside a folder: `searchInFolderPlaceholder`.
- Recent and the "Actions" list only at the top level; while searching, matching actions are listed
 (except `showInList: false`). **Search in is not supported** in this mode — `searchIn` actions are
 left out.
- Keyboard: → opens a focused folder, ← on a row and Backspace in an empty search go one level up
 (Backspace drops a Search-by parameter first), ⌘← as in the other modes.
- Search results are a flat list under "Results"; the location is in the object's card
 (`informationCardProps`), shown on hover and keyboard focus. `location` is drawn only on large rows.
- `rowSize: 'large'`: 50px rows with a 40px folder tile, large skeleton rows; items without their own
 `size` follow it. The card height is the DS preset (a taller card for large rows is a follow-up).
- Paging: `limitPerPage` (default 30); the next page loads at the end of the list.

### Mixed section

One section of a folders/sections picker carries its own mixed loader; the rest of the picker keeps its mode.
`items` stays whatever it is (loader or fixed list), and a whole-list `MixedLoaderConfig` ignores `sections`.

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
 { id: 'shared', text: 'Shared', mixedLoader: { loadLevel: loadSharedLevel, rowSize: 'default' } },
 ],
 },
 ],
 },
 ],
 [loadSharedLevel],
);
```

**Contract** — as the mixed list, plus:
- `sectionId` is set on every call made for the section (inside it, its preview, its outside-search group);
 it is left out in whole-list mode. `folderId: null` is the section's top.
- `path` lists only the folders below the section's top, ending with `folderId`: `[]` at the top,
 `[{ id: 'reports', … }, { id: '2024', … }]` further down. No root step; the picker prepends the section's
 own title path.
- A mixed section is a leaf: it has no `folders`.
- In folders mode (any section has `folders`) it has to be one of a section's `folders`: the root lists only those,
 so a top-level section with `mixedLoader` draws nothing.
- Memoise `sections`: a new `loadLevel` identity does not reload the level.

**Behaviour**
- In the parent folder (e.g. inside "Files"): a preview of the section's top under its title, loaded with
 `limitPerSection + 1`, folders first, then "Show more". An empty section draws nothing. A search from the
 root or the parent adds the section's group of whole-subtree hits the same way.
- A preview or outside-search load that fails draws the group's title, a disabled `infiniteScrollLoadingError` row
 and "Show more", which still enters the section; the rest of the view stays. With a fixed `items` list the other
 rows show at once and the group appears when its load settles; with an item loader the skeleton waits for both.
- Preview and outside-search rows use the root list's row size; `mixedLoader.rowSize` applies inside.
- "Show more" enters the section at its top (query kept). A folder clicked in the preview or in an outside
 search group enters the section at that folder in one step; back from that folder returns to where it was
 clicked (the query of an outside search comes back).
- Back header inside: `formatFolderPath([...section title path, ...path])`, " / " throughout ("Files / Shared /
 Reports"); plain sections keep " - ".
- Back and ⌘← go up one folder (query cleared); at the entry level they do what any section does. Plain ← / →
 and Backspace never navigate inside a mixed section — those keys stay whole-list only.
- Entering the section always starts at its top (or the clicked folder): the folder level resets on every
 section change.
- Search inside: the current level and below, flat under "Results"; opening a folder hit clears the query.
 Search-by works; Search-in is hidden only while inside the section.
- Recents only at the picker root. Actions at the section's top or while searching.
- Empty states inside: an empty folder → `emptyFolder`; an empty top → `emptyStateComponent` / `emptyStateLabel`;
 a search without hits → the section's `noResultsInSection`. A picker with a mixed section never shows the
 "Search all folders" button, in plain sections too.
- `onItemSelect(item, section)` gets the mixed section for its rows; `item.sectionId` is never rewritten.
 `onLoadedData` reports `{ sectionId: <section id>, meta: undefined, renderMode }`.

### Imperative reload via ref

```tsx
import ItemPicker, { type ItemPickerListAPI } from '@synerise/ds-item-picker';
import { useRef } from 'react';

const ref = useRef<ItemPickerListAPI | null>(null);

<ItemPicker isNewVersion ref={ref} items={loaderConfig} onChange={handleChange} placeholder="…" />

// Reload after an external mutation:
ref.current?.reloadActiveSection();
```

### Standalone list (no trigger)

```tsx
import { ItemPickerList } from '@synerise/ds-item-picker';

<ItemPickerList items={myItems} onItemSelect={(item) => console.log(item)} />
```

---

## Styling

- All styled-components; no hardcoded colours — uses `var(--ds-*)` tokens.
- The outer wrapper is `S.ItemPickerWrapper` (just `position: relative`).
- List layout driven by `useListHeight`; default height 420 px, drops to 350 px below 800 px viewport threshold.
- `containerHeight` prop accepts `'fitContent'`, `'fillSpace'` (100%), or an explicit `HeightConfig` object. `fitContent` is for lists known up front (a fixed `items` array): one height, computed for the largest view the structure can show, that stays the same across sections, folders and search so the dropdown never repositions. A loaded list (including the mixed list) uses the preset height. A mixed section's rows load on demand, so `fitContent` leaves them out: its preview, outside-search group and levels scroll inside the height computed for the rest.

---

## Key dependencies

| Package | Role |
|---------|------|
| `react-window` | Virtualised `VariableSizeList` for item rows |
| `@synerise/ds-dropdown` | Popover shell (Floating UI-based) |
| `@synerise/ds-form-field` | Label / description / error / tooltip wrapper |
| `@synerise/ds-list-item` | Row components and `itemSizes` constants |
| `@synerise/ds-scrollbar` | Custom scrollbar wrapping the list |
| `@synerise/ds-search-bar` | Search input in list header |
| `@synerise/ds-popconfirm` | Clear-confirmation dialog |
| `@synerise/ds-information-card` | Optional info tooltip on trigger |
| `lodash.debounce` | 300 ms debounce on search query |
| `react-intl` | All default text strings |

---

## Implementation notes

- **Version switch**: `ItemPicker` (default) checks `'isNewVersion' in props && props.isNewVersion` at render time. No runtime flag registry — purely prop-driven.
- **Undefined `items`**: `items` is required in the type, but `useItemsInSections` treats `undefined` as an empty fixed list, so a loosely typed consumer that passes `undefined` while its data loads gets an empty list instead of a render crash. To show a skeleton during that time, the consumer has to pass `isLoading`.
- **Async loading race prevention**: `useItemsInSections` tracks a `requestIdRef` UUID and discards stale responses.
- **AbortController**: each `loadItems` call gets a fresh `AbortController`; the previous one is aborted on re-trigger (section change, search, refresh).
- **Search action trigger**: typing `/` into the search bar activates the global actions list (`listActions = searchQuery === '/'`).
- **Infinite scroll**: active for `ItemLoaderConfig` items in `LIST_ITEMS` and for mixed levels (whole list or mixed section). Pages are tracked via `pageToLoad.current`; a first page whose `total` fits marks the list loaded (no second request, no "All items loaded"). Deduplication relies on the caller returning accurate `total`; a mixed level without `total` ends at a page shorter than `limit`.
- **Section tooltips**: a section's `tooltip` renders on its **title row** only (an `InfoFillS` icon in `ds-tooltip`), never on the folder row that opens it. Top-level section titles take it in `LIST_FOLDERS_IN_SECTIONS`; a folder's title (or title path, e.g. "Attributes - Ready to use") takes it when its items are listed under it. The icon sits in a negative-margin wrapper so the title stays as tall as its `ITEM_SIZE.title` estimate.
- **Measured row heights**: rows report real heights through `useMeasuredRowHeights` (`@synerise/ds-utils`). Each row's floor is its **estimate** (`getMeasuredRowStyle(style, getEstimatedItemSize(index))`), never react-window's `style.height`, so a row measures shorter again when its key last stood for a taller row. Row keys are `itemKey ?? key ?? id`, falling back to the position only for rows with no id at all.
- **Section/folder rendering modes** (`renderMode.ts`):
 - `LIST_ITEMS` — flat list
 - `LIST_ITEMS_IN_SECTIONS` — items grouped under section headers
 - `LIST_FOLDERS_IN_SECTIONS` — folder tiles (no items loaded yet)
 - `LIST_MIXED` — a mixed level: `items` is a `MixedLoaderConfig`, or the current section has a `mixedLoader`; level state in `useFolderLevel`, rows from `getLevelEntryRows`
- **Mixed section state** (`useItemsInSections`): `mixedSection` is the current section when it carries a `mixedLoader`; `levelLoader` is the whole-list or section loader. `mixedSectionEntry` remembers the folder the section was entered at (and an outside search's query) so back leaves the section from there. Previews of mixed sections in grouped views live in `sectionPreviews` (entries, or `hasError` for a failed load, which never fails the whole view). `isMixedMode` stays whole-list only — it gates the plain-arrow and Backspace keys.
- **Folder rows**: every section folder row (`getFolderItem`) gets the `AngleRightS` chevron, decided by role rather than by icon, so a consumer's `prefixel` keeps it and a consumer's `suffixel` replaces it. Title rows never get one. Mixed folder rows show `disabledReason` instead when disabled.
- **Rows are one stable react-window component** (`ListRow` in `ItemPickerList.tsx`). An inline renderer remounts every row on each list render and drops focus — keep it a module-level component.
- **Arrow keys stop at the list.** Inside a Dropdown its own `useListNavigation` would also move the focus, from a stale index once the focus has left the rows.
- **`ItemPickerLegacy` is marked `@deprecated`** in source with a JSDoc comment on the component itself.
- **`errorMessage` prop** on `ItemPickerNew` is marked `@deprecated`; prefer `errorText` (from `FormFieldCommonProps`).
- **`isObjectDeleted` prop** (on `ItemPickerNew`, `ItemPickerLegacy`, and the shared `Trigger`) flags a selected item that no longer exists. When `true`, `Trigger.styles` renders `ValueText` in `--ds-form-error-text-color` and skips the `--ds-form-icon-color-default` `Prefix` icon override so the deleted state reads visually. It only affects the selected-value display — it has no effect while showing the placeholder.
- **Several `ItemPickerTriggerProps` fields are `@deprecated`**: `clear`, `changeButtonLabel`, `clearConfirmTitle`, `yesText`, `noText` — move to `texts` object.
- **`Props` alias** in `Trigger.types.ts` is marked `@deprecated`; use `ItemPickerTriggerProps`.
- **Tests use Vitest** (`vitest run`), co-located `*.spec.tsx`; config only in the root `vite.config.base.ts`. The root `@testing-library/user-event` is v10, so there is no `userEvent.hover` — a `ds-tooltip` cannot be opened from these specs.
- The search-bar `searchPlaceholder` in `ItemPickerNew` must be overridden via `texts.searchPlaceholder` (not a top-level prop), unlike `ItemPickerLegacy` where it is a direct prop.
- `ItemPickerList` generates a unique per-instance CSS class via `generateUuid()` on mount; `focusWithArrowKeys` from `@synerise/ds-utils` uses this class for keyboard navigation.
