import debounce from 'lodash.debounce';
import React, {
  type ComponentType,
  forwardRef,
  type Key,
  type KeyboardEvent as ReactKeyboardEvent,
  type Ref,
  type UIEvent,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ListChildComponentProps, VariableSizeList } from 'react-window';

import Dropdown from '@synerise/ds-dropdown';
import Icon, { ArrowLeftM } from '@synerise/ds-icon';
import { itemSizes, ListContextProvider } from '@synerise/ds-list-item';
import { Text } from '@synerise/ds-typography';
import {
  focusWithArrowKeys,
  generateUuid,
  useCombinedRefs,
  useKeyboardShortcuts,
  useMeasuredRowHeights,
  useScrollContain,
} from '@synerise/ds-utils';

import { useDefaultTexts } from '../../hooks/useDefaultTexts';
import type { ItemPickerListProps } from '../ItemPickerNew/ItemPickerNew.types';
import type {
  BaseItemType,
  BaseSectionType,
} from '../ItemPickerNew/types/baseItemSectionType.types';
import {
  EmptyListMessage,
  ErrorMessage,
  ItemPickerListFooter,
  ItemPickerListRow,
  type ItemPickerListRowProps,
  ItemPickerListSkeleton,
} from './components';
import { ListSearchInput } from './components/ListSearchInput';
import {
  FOLDER_ROW_CLASS,
  ITEM_SIZE,
  LIST_INNER_PADDING,
  LIST_STYLE,
  SECTION_HEADER_HEIGHT,
} from './constants';
import { useItemsInSections, useListHeight } from './hooks';
import * as S from './ItemPickerList.styles';
import type { ItemPickerListRef } from './ItemPickerList.types';
import { findSectionById, formatFolderPath, isNavKey, isTitle } from './utils';

// Must stay a stable component: an inline renderer remounts every row on each render.
// The cast restores the `data` type the styled `VariableSizeList` loses.
const ListRow = ItemPickerListRow as ComponentType<ListChildComponentProps>;

const ItemPickerListInner = <
  ItemType extends BaseItemType,
  SectionType extends BaseSectionType | undefined,
>(
  {
    items,
    recents,
    sections,
    actions,
    texts,
    isLoading,
    selectedItem,
    scrollbarProps,
    searchBarProps,
    showItemsSectionLabel = true,
    onItemSelect,
    onRefresh,
    containerHeight,
    isVisible,
    onSectionChange,
    containerRef: containerRefProp,
    includeFooter = true,
    includeSearchBar = true,
    onLoadedData,
    isDropdown,
    emptyListIcon,
    noResultsIcon,
    emptyStateComponent,
    noResultsComponent,
    ...htmlAttributes
  }: ItemPickerListProps<ItemType, SectionType>,
  forwardedRef: ItemPickerListRef,
) => {
  const [searchQuery, setSearchQuery] = useState('');

  const scrollBarRef = useRef<HTMLDivElement>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const refs: Ref<HTMLDivElement>[] = [containerRef];
  if (containerRefProp) {
    refs.push(containerRefProp);
  }
  const combinedScrollRef = useCombinedRefs(...refs);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const changeLocalSearchQueryRef = useRef<((value: string) => void) | null>(
    null,
  );
  const scrollContainRef = useScrollContain<HTMLDivElement>();

  const allTexts = useDefaultTexts(texts);

  const changeSearchQuery = useCallback((query: string) => {
    changeLocalSearchQueryRef.current?.(query);
    setSearchQuery(query);
  }, []);

  const debouncedSearchQueryChange = useRef(
    debounce((query: string): void => {
      changeSearchQuery(query);
    }, 300),
  ).current;
  const classNames = useMemo(
    () => `ds-item-picker-dropdown ds-item-picker-dropdown-${generateUuid()}`,
    [],
  );

  const handleItemSelect = (
    item: ItemType,
    sectionId: BaseSectionType['id'] | undefined = item.sectionId,
  ) => {
    const section = findSectionById(sections, sectionId);

    onItemSelect?.(item, section);
  };

  const {
    currentSection,
    resetCurrentSection,
    currentPath,
    goBack,
    mergedItemsList,
    isLoadingMore,
    isLoadingMoreError,
    isLoading: isLoadingItems,
    isLoadedAll,
    isSinglePage,
    isLoadingError,
    handleScrollEndReach,
    refreshItems,
    refreshEnabled,
    contentHeight,
    searchByParamConfig,
    setSearchByParamConfig,
    searchByAction,
    listActions,
    searchInAction,
    searchInItem,
    canPerformListActions,
    reloadActiveSection,
    activeSectionId,
    isMixedMode,
    isMixedLevel,
    isInMixedSection,
    hasMixedSection,
    isInFolder,
    folderId,
    levelPath,
    mixedRowSize,
  } = useItemsInSections({
    items,
    texts: allTexts,
    selectedItem,
    sections,
    recents,
    actions,
    searchQuery,
    handleItemSelect,
    onSectionChange,
    showItemsSectionLabel,
    changeSearchQuery,
    onLoadedData,
  });

  useImperativeHandle(forwardedRef, () => {
    return {
      currentSection,
      activeSectionId,
      reloadActiveSection,
    };
  }, [activeSectionId, currentSection, reloadActiveSection]);

  const handleScroll = useCallback(
    ({ currentTarget }: UIEvent) => {
      const { scrollTop, scrollHeight, clientHeight } = currentTarget;
      if (listRef.current) {
        listRef.current.scrollTo(scrollTop);
      }

      if (isDropdown && !isVisible) {
        return;
      }

      const max = scrollHeight - clientHeight;

      if (scrollTop >= max - 20) {
        handleScrollEndReach();
      }
    },
    [handleScrollEndReach, isDropdown, isVisible],
  );

  const focusSearchInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    if (isNavKey(event)) {
      // Inside a Dropdown its own list navigation would move the focus a second time.
      event.stopPropagation();
      focusWithArrowKeys(event, classNames.split(' ')[1], () => {
        focusSearchInput();
      });
      return;
    }
    if (!isMixedMode || event.metaKey || event.ctrlKey) {
      return;
    }
    const row = document.activeElement;
    if (
      !(row instanceof HTMLElement) ||
      !row.matches(`.${classNames.split(' ')[1]}`)
    ) {
      return;
    }
    if (
      event.key === 'ArrowRight' &&
      row.classList.contains(FOLDER_ROW_CLASS)
    ) {
      event.preventDefault();
      row.click();
    }
    if (event.key === 'ArrowLeft' && isInFolder) {
      event.preventDefault();
      goBack();
    }
  };

  const getEstimatedItemSize = useCallback(
    (index: number) => {
      const item = mergedItemsList && mergedItemsList[index];
      if (isTitle(item)) {
        return ITEM_SIZE.title;
      }
      return ITEM_SIZE[item.size || itemSizes.DEFAULT];
    },
    [mergedItemsList],
  );

  /**
   * Row identity, so a measured height follows its row through filtering and folder changes.
   * Folders and items carry an `id`; only rows without any id fall back to their position.
   */
  const rowKeys = useMemo<Key[]>(
    () =>
      mergedItemsList.map((item, index) =>
        isTitle(item)
          ? `title-${index}`
          : (item.itemKey ?? item.key ?? item.id ?? `row-${index}`),
      ),
    [mergedItemsList],
  );

  // `ITEM_SIZE` is only an estimate: a `size="auto"` row is as tall as its content, so the
  // rows report their real heights and the list re-lays out around them.
  const { listRef, getItemSize, measureRow } = useMeasuredRowHeights<
    Key,
    VariableSizeList
  >({ keys: rowKeys, estimate: getEstimatedItemSize });

  const itemData: ItemPickerListRowProps['data'] = useMemo(
    () => ({
      dataSource: mergedItemsList,
      classNames,
      getItemSize,
      getEstimatedItemSize,
      measureRow,
      texts: allTexts,
      infiniteScroll: isSinglePage
        ? undefined
        : {
            isLoading: isLoadingMore,
            hasMore: !isLoadedAll,
            hasError: isLoadingMoreError,
          },
    }),
    [
      mergedItemsList,
      classNames,
      getItemSize,
      getEstimatedItemSize,
      measureRow,
      allTexts,
      isLoadingMore,
      isLoadedAll,
      isSinglePage,
      isLoadingMoreError,
    ],
  );

  const handleRefresh =
    onRefresh || refreshItems
      ? () => {
          changeSearchQuery('');
          setSearchByParamConfig(undefined);
          resetCurrentSection();
          onRefresh && onRefresh();
          if (refreshItems) {
            refreshItems();
          }
        }
      : undefined;

  const { outerWrapperHeight, listWrapperHeight, offsetSpace } =
    useListHeight({
      heightConfig: containerHeight,
      calculatedContentHeight: contentHeight,
      containerRef: combinedScrollRef,
      includeFooter: includeFooter && !!handleRefresh,
      includeSearchBar,
    }) || 0;

  const isActionSection = Boolean(
    searchByAction || searchInAction || searchInItem,
  );
  const isSection = Boolean(currentSection || isActionSection || isInFolder);

  const listHeight =
    (isSection
      ? listWrapperHeight - SECTION_HEADER_HEIGHT
      : listWrapperHeight) - LIST_INNER_PADDING;

  const clearSearchQuery = () => {
    changeSearchQuery('');
  };

  const showMessage =
    !isLoading &&
    !isLoadingItems &&
    (mergedItemsList?.length === 0 || isLoadingError);

  // biome-ignore lint/correctness/useExhaustiveDependencies: dependencies intentionally omitted
  const listContent = useMemo(() => {
    if (isLoadingError) {
      return <ErrorMessage texts={allTexts} />;
    }
    if (isLoading || isLoadingItems) {
      return (
        <ItemPickerListSkeleton
          wrapperHeight={listWrapperHeight}
          rowSize={mixedRowSize}
        />
      );
    }

    const getSectionLabel = () => {
      if (isMixedLevel) {
        const { label, fullPath } = formatFolderPath(levelPath);
        const searchByLabel =
          searchByAction?.sectionTitle || searchByAction?.text;
        return (
          <Text ellipsis={{ tooltip: fullPath }}>
            {searchByLabel ? `${label} - ${searchByLabel}` : label}
          </Text>
        );
      }
      const itemsPath = currentPath || [currentSection?.text];

      const searchByActionLabel =
        searchByAction?.sectionTitle || searchByAction?.text;

      const searchInActionLabel = searchInAction?.text;
      const searchInItemLabel =
        searchInItem &&
        `${searchInAction?.renderSearchInValueText(searchInItem)}`;

      const labelParts = [
        ...itemsPath,
        searchInActionLabel,
        searchInItemLabel,
        searchByActionLabel,
      ]
        .filter(Boolean)
        .join(' - ');

      return <Text ellipsis={{ tooltip: labelParts }}>{labelParts}</Text>;
    };

    return (
      <>
        {isSection && (
          <Dropdown.BackAction
            tooltipProps={{
              title: allTexts.backTooltip,
              shortCuts: [
                '⌘',
                <Icon
                  key="hint-arrow-left"
                  size={18}
                  component={<ArrowLeftM />}
                />,
              ],
            }}
            label={getSectionLabel()}
            onClick={goBack}
          />
        )}
        {mergedItemsList?.length === 0 ? (
          <EmptyListMessage
            buttonOnClick={() => resetCurrentSection()}
            listActions={listActions}
            hasCurrentSection={isSection && !isInFolder}
            isInFolder={isInFolder}
            isInMixedSection={isInMixedSection}
            withSearchAllFoldersButton={!hasMixedSection}
            texts={allTexts}
            isActionSection={isActionSection}
            currentSection={currentSection}
            searchQuery={searchQuery}
            emptyListIcon={emptyListIcon}
            noResultsIcon={noResultsIcon}
            emptyStateComponent={emptyStateComponent}
            noResultsComponent={noResultsComponent}
          />
        ) : (
          <S.StyledScrollbar
            withSectionHeader={isSection}
            maxHeight={listHeight}
            data-maxheight={listHeight}
            onScroll={handleScroll}
            absolute
            withDnd={false}
            ref={scrollBarRef}
            {...scrollbarProps}
          >
            <S.ScrollContent>
              <ListContextProvider>
                <S.StyledList
                  width="100%"
                  data-listheight={listHeight}
                  height={listHeight}
                  maxHeight={listHeight}
                  itemCount={mergedItemsList.length}
                  itemSize={getItemSize}
                  itemData={itemData}
                  style={LIST_STYLE}
                  ref={listRef}
                >
                  {ListRow}
                </S.StyledList>
              </ListContextProvider>
            </S.ScrollContent>
          </S.StyledScrollbar>
        )}
      </>
    );
  }, [
    allTexts,
    currentSection,
    currentPath,
    getItemSize,
    handleScroll,
    isLoading,
    isLoadingError,
    isLoadingItems,
    itemData,
    listHeight,
    goBack,
    mergedItemsList.length,
    scrollbarProps,
    searchQuery,
    listWrapperHeight,
    isSection,
    levelPath,
  ]);

  useEffect(() => {
    setTimeout(focusSearchInput, 0);
  }, [isLoading, isLoadingItems, isLoadingMore, focusSearchInput]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: dependencies intentionally omitted
  useEffect(() => {
    if (isVisible) {
      resetCurrentSection();
      clearSearchQuery();
      setSearchByParamConfig(undefined);
      setTimeout(focusSearchInput, 0);
    }
  }, [isVisible, focusSearchInput]);

  useEffect(() => {
    if (scrollBarRef.current && listRef.current) {
      scrollBarRef.current.scrollTo({ top: 0 });
      listRef.current.resetAfterIndex(0);
      setTimeout(focusSearchInput, 0);
    }
  }, [
    searchByAction,
    searchByParamConfig,
    searchInAction,
    searchInItem,
    currentSection,
    folderId,
    focusSearchInput,
  ]);

  useEffect(() => {
    listRef.current && listRef.current.resetAfterIndex(0);
  }, [mergedItemsList]);

  useKeyboardShortcuts({
    ArrowLeft: (event: KeyboardEvent) => {
      if (!combinedScrollRef.current?.offsetParent) {
        return;
      }
      const isMetaOrCtrlKey = event.metaKey || event.ctrlKey;
      if (isMetaOrCtrlKey) {
        event.preventDefault();
        event.stopPropagation();
        goBack();
        return;
      }
    },
    Escape: (event: KeyboardEvent) => {
      if (!combinedScrollRef.current?.offsetParent) {
        return;
      }
      if (searchQuery) {
        event.preventDefault();
        event.stopPropagation();
        clearSearchQuery();
        return;
      }

      if (searchByParamConfig) {
        event.preventDefault();
        event.stopPropagation();
        setSearchByParamConfig(undefined);
      }
    },
  });

  const containerHeightMode =
    !containerHeight || typeof containerHeight === 'object'
      ? 'preset'
      : containerHeight;
  return (
    <S.ListContainer
      data-testid="ds-item-picker-dropdown"
      ref={combinedScrollRef}
      onKeyDown={handleKeyDown}
      containerHeightMode={containerHeightMode}
      wrapperHeight={outerWrapperHeight}
      {...htmlAttributes}
    >
      {includeSearchBar && (
        <ListSearchInput
          clearSearchQuery={clearSearchQuery}
          searchByParamConfig={searchByParamConfig}
          setSearchByParamConfig={setSearchByParamConfig}
          searchBarProps={searchBarProps}
          debouncedChangeSearchQuery={debouncedSearchQueryChange}
          inputRef={inputRef}
          changeLocalSearchQueryRef={changeLocalSearchQueryRef}
          allTexts={allTexts}
          canPerformListActions={canPerformListActions}
          isInFolder={isInFolder}
          onEmptyBackspace={isMixedMode ? goBack : undefined}
        />
      )}
      <S.ListWrapper
        data-testid="list-wrapper"
        ref={scrollContainRef}
        wrapperHeight={listWrapperHeight}
        centered={showMessage}
        offsetSpace={offsetSpace}
      >
        {listContent}
      </S.ListWrapper>
      {includeFooter && (
        <ItemPickerListFooter
          data-testid="footer-wrapper"
          texts={allTexts}
          onRefresh={handleRefresh}
          refreshButtonProps={{ disabled: !refreshEnabled }}
        />
      )}
    </S.ListContainer>
  );
};

type ItemPickerListType = <
  ItemType extends BaseItemType,
  SectionType extends BaseSectionType,
>(
  p: ItemPickerListProps<ItemType, SectionType> & {
    ref?: ItemPickerListRef;
  },
) => ReturnType<typeof ItemPickerListInner>;

export const ItemPickerList = forwardRef(
  ItemPickerListInner,
) as ItemPickerListType;
