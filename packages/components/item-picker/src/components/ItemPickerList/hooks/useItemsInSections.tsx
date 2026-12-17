import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { itemSizes } from '@synerise/ds-list-item';
import { generateUuid } from '@synerise/ds-utils';

import type {
  ItemLoaderMeta,
  ItemPickerListProps,
  OnLoadedData,
} from '../../ItemPickerNew/ItemPickerNew.types';
import {
  ACTION_TYPES,
  type SearchByAction,
  type SearchByParamConfig,
  type SearchInAction,
} from '../../ItemPickerNew/types/actions.types';
import type {
  BaseItemType,
  BaseSectionType,
  BaseSectionTypeWithFolders,
} from '../../ItemPickerNew/types/baseItemSectionType.types';
import type { ItemPickerListTexts } from '../../ItemPickerNew/types/itemPickerListTexts.types';
import type {
  FolderNode,
  LevelEntry,
} from '../../ItemPickerNew/types/mixedLoader.types';
import {
  FIRST_PAGE,
  FOLDER_ITEMS_PER_PAGE,
  GET_ITEM_KEY,
  ITEM_SIZE,
  ITEMS_PER_PAGE,
  ITEMS_PER_SECTION,
  ITEMS_PER_SECTION_IN_SEARCH,
  SECOND_PAGE,
  SECTION_HEADER_HEIGHT,
} from '../constants';
import { RENDER_MODES } from '../types/renderMode';
import {
  getSectionMixedLoader,
  hasMixedSection,
  isItemLoaderConfig,
  isItems,
  isItemsConfig,
  isMixedLoaderConfig,
  isMixedSection,
  isWithOutSections,
} from '../utils';
import {
  getActionItems,
  getSectionActionItems,
} from '../utils/actionItemsUtils';
import { getSearchByActionItems } from '../utils/getSearchByActionItems';
import { resolveSectionId } from '../utils/resolveSectionId';
import { useFlattenFolders } from './useFlattenFolders';
import { useFolderLevel } from './useFolderLevel';
import {
  getFolderItems,
  getItems,
  getLevelEntryRows,
  getMixedSectionGroup,
  getRecentItems,
  getTitleItem,
  matchesSearchQuery,
} from './useItemsInSections.utils';

const EMPTY_ITEMS: never[] = [];

/** Where the user entered a mixed section: back from that level leaves the section. */
type MixedSectionEntry = {
  folderId: string | null;
  /** The search a folder hit was opened from, brought back when the user leaves. */
  returnQuery: string;
};

type SectionPreview<ItemType extends BaseItemType> = {
  entries: LevelEntry<ItemType>[];
  hasError: boolean;
};

const SECTION_TOP_ENTRY: MixedSectionEntry = {
  folderId: null,
  returnQuery: '',
};

const isLastLevelPage = ({
  entriesCount,
  total,
  page,
  limit,
}: {
  entriesCount: number;
  total: number | undefined;
  page: number;
  limit: number;
}) =>
  total === undefined ? entriesCount < limit : total <= (page + 1) * limit;

const getSectionHeight = (itemsCount: number, withTitle: boolean) => {
  const itemsHeight = itemsCount * ITEM_SIZE[itemSizes.DEFAULT];
  const titleHeight = withTitle && itemsCount ? ITEM_SIZE.title : 0;
  return itemsHeight + titleHeight;
};

type ItemsInSectionsType<
  ItemType extends BaseItemType,
  SectionType extends BaseSectionType | undefined,
> = {
  items: ItemPickerListProps<ItemType, SectionType>['items'];
  texts: ItemPickerListTexts;
  selectedItem?: ItemType;
  sections?: SectionType extends BaseSectionType
    ? BaseSectionTypeWithFolders<SectionType>[]
    : undefined;
  recents?: ItemPickerListProps<ItemType, SectionType>['recents'];
  actions?: ItemPickerListProps<ItemType, SectionType>['actions'];
  searchQuery?: string;
  handleItemSelect?: (
    item: ItemType,
    sectionId?: BaseSectionType['id'],
  ) => void;
  onSectionChange?: SectionType extends BaseSectionType
    ? (section?: BaseSectionTypeWithFolders<SectionType>) => void
    : undefined;
  getItemKey?: (item: ItemType) => string | number;
  showItemsSectionLabel: boolean;
  changeSearchQuery: (query: string) => void;
  onLoadedData?: OnLoadedData;
};
export const useItemsInSections = <
  ItemType extends BaseItemType,
  SectionType extends BaseSectionType | undefined,
>({
  items: itemsProp,
  texts,
  selectedItem,
  sections,
  recents,
  actions,
  searchQuery,
  handleItemSelect,
  onSectionChange,
  getItemKey = GET_ITEM_KEY,
  showItemsSectionLabel,
  changeSearchQuery,
  onLoadedData,
}: ItemsInSectionsType<ItemType, SectionType>) => {
  const items = itemsProp ?? EMPTY_ITEMS;
  const [currentSection, setCurrentSection] = useState<
    SectionType | BaseSectionType | undefined
  >();
  const [previousSection, setPreviousSection] = useState<
    SectionType | BaseSectionType | undefined
  >();

  const [searchByAction, setSearchByAction] = useState<
    SearchByAction | undefined
  >();
  const [searchByParamConfig, setSearchByParamConfig] = useState<
    SearchByParamConfig | undefined
  >();
  const [searchInAction, setSearchInAction] = useState<
    SearchInAction | undefined
  >();
  const [searchInItem, setSearchInItem] = useState<ItemType | undefined>();

  const {
    currentSectionHasFolders,
    currentFolders,
    parentFolder,
    currentPath,
  } = useFlattenFolders({
    currentSection,
    sections,
  });

  const requestIdRef = useRef<string>();
  const pageToLoad = useRef(FIRST_PAGE);
  const metaRef = useRef<Record<string, ItemLoaderMeta>>({});
  const sectionTotals = useRef<Record<string, number>>({});
  const abortControllerRef = useRef<AbortController>();
  const isFixedItemsList = isItems(items) || isItemsConfig(items);
  const itemLoader = isItemLoaderConfig(items) ? items : undefined;
  const mixedLoader = isMixedLoaderConfig(items) ? items : undefined;
  const mixedSection =
    !mixedLoader && !searchInAction && isMixedSection(currentSection)
      ? currentSection
      : undefined;
  const levelLoader =
    mixedLoader ?? getSectionMixedLoader<ItemType>(mixedSection);
  const hasMixedSectionInPicker = useMemo(
    () => !mixedLoader && hasMixedSection(sections),
    [mixedLoader, sections],
  );
  const {
    folderId,
    path: folderPath,
    setPath: setFolderPath,
    openFolder,
    goUp,
    reset: resetFolder,
    enter: enterFolderLevel,
  } = useFolderLevel();
  const [mixedSectionEntry, setMixedSectionEntry] =
    useState<MixedSectionEntry>(SECTION_TOP_ENTRY);
  const [levelEntries, setLevelEntries] = useState<LevelEntry<ItemType>[]>([]);
  const [sectionPreviews, setSectionPreviews] = useState<
    Record<string, SectionPreview<ItemType>>
  >({});
  const availableActions = useMemo(
    () =>
      mixedLoader || mixedSection
        ? actions?.filter(
            (action) => action.actionType !== ACTION_TYPES.searchIn,
          )
        : actions,
    [mixedLoader, mixedSection, actions],
  );
  const [contentHeight, setContentHeight] = useState<number | undefined>();
  const [isInitialDataLoaded, setIsInitialDataLoaded] =
    useState(isFixedItemsList);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingError, setIsLoadingError] = useState(false);
  const [isLoadingMoreError, setIsLoadingMoreError] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isLoadedAll, setIsLoadedAll] = useState(false);
  const [isSinglePage, setIsSinglePage] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState<number>();

  const [currentItems, setCurrentItems] = useState<ItemType[]>(() => {
    if (isFixedItemsList) {
      const fixedItems = isItemsConfig(items) ? items.items : items;
      if (searchQuery) {
        return fixedItems.filter(
          (item) => item.text && matchesSearchQuery(item.text, searchQuery),
        );
      }
      return fixedItems;
    }
    return [];
  });
  const isSearchInActionActive = !!searchInAction && !searchInItem;
  const canPerformListActions =
    actions !== undefined &&
    !searchByAction &&
    !searchByParamConfig &&
    !isSearchInActionActive;
  const listActions = searchQuery === '/' && canPerformListActions;

  const hasSearchQuery = !!searchQuery;

  const { activeSectionId, isListItemsRenderingMode } = resolveSectionId({
    currentSection,
    searchInAction,
    searchInItem,
  });

  const activeSectionIdWithFallback = activeSectionId || 'DEFAULT';

  const hasCurrentSection = !!activeSectionId;
  const hasSections = !isWithOutSections(sections);
  const hasSectionsAndFolders = useMemo(
    () => hasSections && sections?.some((section) => section.folders?.length),
    [hasSections, sections],
  );

  const handleItemSelectExtended = useCallback(
    (item: ItemType) => {
      if (searchInAction && !searchInItem) {
        changeSearchQuery('');
        setSearchInItem(item);
        setSearchByParamConfig(undefined);
        searchInAction.onSearchInItemClick?.(item);
        return;
      }
      handleItemSelect?.(item);
    },
    [changeSearchQuery, handleItemSelect, searchInAction, searchInItem],
  );

  const itemsLimitPerSection = useMemo(() => {
    const fallbackLimit = searchQuery
      ? ITEMS_PER_SECTION_IN_SEARCH
      : ITEMS_PER_SECTION;
    if (isFixedItemsList) {
      return isItemsConfig(items)
        ? (items.limitPerSection ?? fallbackLimit)
        : fallbackLimit;
    }
    return itemLoader?.limitPerSection ?? fallbackLimit;
  }, [isFixedItemsList, searchQuery, items, itemLoader]);

  const { listRenderingMode } = useMemo(() => {
    if (levelLoader) {
      return { listRenderingMode: RENDER_MODES.LIST_MIXED };
    }
    if (isListItemsRenderingMode) {
      return { listRenderingMode: RENDER_MODES.LIST_ITEMS };
    }
    if (hasSectionsAndFolders) {
      if (hasCurrentSection) {
        if (!currentSectionHasFolders) {
          return { listRenderingMode: RENDER_MODES.LIST_ITEMS };
        }
        return { listRenderingMode: RENDER_MODES.LIST_ITEMS_IN_SECTIONS };
      }

      return {
        listRenderingMode: hasSearchQuery
          ? RENDER_MODES.LIST_ITEMS_IN_SECTIONS
          : RENDER_MODES.LIST_FOLDERS_IN_SECTIONS,
      };
    }
    if (hasSections && !hasCurrentSection) {
      return { listRenderingMode: RENDER_MODES.LIST_ITEMS_IN_SECTIONS };
    }
    return { listRenderingMode: RENDER_MODES.LIST_ITEMS };
  }, [
    hasCurrentSection,
    hasSections,
    hasSearchQuery,
    hasSectionsAndFolders,
    currentSectionHasFolders,
    isListItemsRenderingMode,
    levelLoader,
  ]);

  const hasMixedGroupsInView =
    listRenderingMode === RENDER_MODES.LIST_ITEMS_IN_SECTIONS &&
    Boolean(currentFolders?.some((folder) => isMixedSection(folder)));

  const globalActionsLength =
    actions?.filter((action) => !action.sectionId).length || 0;
  const recentsLength = recents?.length || 0;
  const currentItemsLength = currentItems.length;

  const changeSection = useCallback(
    (section?: SectionType | BaseSectionType) => {
      setCurrentSection(section);
      setMixedSectionEntry(SECTION_TOP_ENTRY);
      enterFolderLevel(null);
    },
    [enterFolderLevel],
  );

  const resetCurrentSection = useCallback(() => {
    setSearchInAction(undefined);
    setSearchInItem(undefined);
    setPreviousSection(undefined);
    if (mixedLoader) {
      setCurrentSection(undefined);
      resetFolder();
      return;
    }
    changeSection(undefined);
  }, [mixedLoader, resetFolder, changeSection]);

  const goBack = useCallback(() => {
    if (searchByAction) {
      setSearchByAction(undefined);
      return;
    }
    if (searchInItem) {
      changeSearchQuery('');
      setSearchByParamConfig(undefined);
      setSearchInItem(undefined);
      return;
    }
    if (searchInAction) {
      changeSearchQuery('');
      setSearchInAction(undefined);
      return;
    }
    if (mixedLoader) {
      if (folderId !== null) {
        changeSearchQuery('');
        goUp();
      }
      return;
    }
    if (
      mixedSection &&
      folderId !== null &&
      folderId !== mixedSectionEntry.folderId
    ) {
      changeSearchQuery('');
      goUp();
      return;
    }
    if (mixedSection && mixedSectionEntry.returnQuery && !searchQuery) {
      changeSearchQuery(mixedSectionEntry.returnQuery);
      changeSection(previousSection);
      setPreviousSection(undefined);
      return;
    }
    if (searchQuery) {
      changeSection(previousSection);
      setPreviousSection(undefined);
      return;
    }
    if (parentFolder) {
      changeSection(parentFolder);
      return;
    }
    changeSection(undefined);
  }, [
    searchInAction,
    searchByAction,
    searchQuery,
    parentFolder,
    previousSection,
    searchInItem,
    changeSearchQuery,
    mixedLoader,
    mixedSection,
    mixedSectionEntry,
    folderId,
    goUp,
    changeSection,
  ]);

  const handleCurrentSectionChange = useCallback(
    (section?: SectionType | BaseSectionType) => {
      setPreviousSection(currentSection);
      changeSection(section);
    },
    [currentSection, changeSection],
  );

  const handleSectionChange = useCallback(
    (section?: SectionType | BaseSectionType) => {
      handleCurrentSectionChange(section);

      onSectionChange?.(section);
    },
    [onSectionChange, handleCurrentSectionChange],
  );

  const openFolderInSection = useCallback(
    (section: SectionType | BaseSectionType, folder: FolderNode) => {
      setPreviousSection(currentSection);
      setCurrentSection(section);
      setMixedSectionEntry({
        folderId: folder.id,
        returnQuery: searchQuery ?? '',
      });
      enterFolderLevel(folder);
      if (searchQuery) {
        changeSearchQuery('');
      }
      onSectionChange?.(section);
    },
    [
      currentSection,
      searchQuery,
      enterFolderLevel,
      changeSearchQuery,
      onSectionChange,
    ],
  );

  const getLargestSectionHeight = useCallback(() => {
    const itemsPerSection: Record<string, Record<string, number>> = {};

    currentItems.forEach((item) => {
      if (!item.sectionId) {
        return;
      }
      if (!itemsPerSection[item.sectionId]) {
        itemsPerSection[item.sectionId] = {
          items: 0,
          actions: 0,
        };
      }
      itemsPerSection[item.sectionId].items += ITEM_SIZE[itemSizes.DEFAULT];
    });
    if (actions) {
      actions.forEach((item) => {
        if (!item.sectionId) {
          return;
        }
        if (!itemsPerSection[item.sectionId]) {
          itemsPerSection[item.sectionId] = {
            items: 0,
            actions: 0,
          };
        }
        itemsPerSection[item.sectionId].actions += ITEM_SIZE[itemSizes.DEFAULT];
      });
    }
    const largestSectionHeight = Object.values(itemsPerSection).reduce(
      (maxHeight, sectionData) => {
        const sectionHeight =
          sectionData.actions +
          sectionData.items +
          (+Boolean(sectionData.actions) + +Boolean(sectionData.items)) *
            ITEM_SIZE.title;
        return Math.max(maxHeight, sectionHeight);
      },
      0,
    );

    return largestSectionHeight + SECTION_HEADER_HEIGHT;
  }, [currentItems, actions]);

  const calculatedContentHeight: number | undefined = useMemo(() => {
    if (isFixedItemsList && !searchQuery && !activeSectionId) {
      const globalActionsHeight = getSectionHeight(
        globalActionsLength,
        !!globalActionsLength,
      );
      const recentHeight = getSectionHeight(recentsLength, !!recentsLength);

      if (!hasSections) {
        const mainItemsHeight = getSectionHeight(
          currentItemsLength,
          showItemsSectionLabel || !!(globalActionsHeight || recentHeight),
        );
        return mainItemsHeight + globalActionsHeight + recentHeight;
      }

      const largestSectionHeight = getLargestSectionHeight();

      if (hasSectionsAndFolders) {
        const initialViewHeight =
          globalActionsHeight +
          recentHeight +
          ITEM_SIZE.title *
            (sections.length +
              sections.reduce(
                (folderCount, section) =>
                  folderCount + (section.folders?.length || 0),
                0,
              ));
        return Math.max(initialViewHeight, largestSectionHeight);
      }
      // sections but no folders
      const initialViewHeight =
        globalActionsHeight +
        recentHeight +
        ITEM_SIZE.title * sections.length +
        getSectionHeight(
          currentItemsLength,
          showItemsSectionLabel || !!(globalActionsHeight || recentHeight),
        );
      return Math.max(initialViewHeight, largestSectionHeight);
    }
    return undefined;
  }, [
    isFixedItemsList,
    searchQuery,
    activeSectionId,
    globalActionsLength,
    recentsLength,
    hasSections,
    getLargestSectionHeight,
    hasSectionsAndFolders,
    sections,
    currentItemsLength,
    showItemsSectionLabel,
  ]);

  const isSelected = useCallback(
    (item: ItemType) => {
      return !!(selectedItem && getItemKey(item) === getItemKey(selectedItem));
    },
    [getItemKey, selectedItem],
  );

  const loadItems = useCallback(async () => {
    if (listActions || searchByAction) {
      return;
    }
    if (isFixedItemsList && !levelLoader && !hasMixedGroupsInView) {
      requestIdRef.current = undefined;
      setIsLoading(false);
      return;
    }
    const loadsOnlyPreviews = isFixedItemsList && !levelLoader;
    setIsLoading(!loadsOnlyPreviews);
    setIsLoadingError(false);
    if (loadsOnlyPreviews) {
      setSectionPreviews({});
    }

    const currentRequestId = generateUuid();
    requestIdRef.current = currentRequestId;
    const abortController = abortControllerRef.current;
    const isStale = () => currentRequestId !== requestIdRef.current;

    const markFirstPageLoaded = (isOnlyPage: boolean) => {
      setIsLoading(false);
      setIsInitialDataLoaded(true);
      pageToLoad.current = FIRST_PAGE + 1;
      if (isOnlyPage) {
        setIsLoadedAll(true);
        setIsSinglePage(true);
      }
    };
    const handleFirstPageError = () => {
      if (isStale()) {
        return;
      }
      setIsLoading(false);
      setIsInitialDataLoaded(true);
      if (!abortController?.signal.aborted) {
        setIsLoadingError(true);
      }
    };

    if (levelLoader) {
      try {
        const limit = levelLoader.limitPerPage || FOLDER_ITEMS_PER_PAGE;
        const { entries, total, path } = await levelLoader.loadLevel({
          ...(mixedSection && { sectionId: mixedSection.id }),
          folderId,
          searchQuery: searchQuery ?? '',
          searchKey: searchByParamConfig?.paramKey,
          page: FIRST_PAGE,
          limit,
          abortController,
        });
        if (isStale()) {
          return;
        }
        markFirstPageLoaded(
          isLastLevelPage({
            entriesCount: entries.length,
            total,
            page: FIRST_PAGE,
            limit,
          }),
        );
        setFolderPath(path);
        onLoadedData?.({
          sectionId: mixedSection ? mixedSection.id : (folderId ?? undefined),
          meta: undefined,
          renderMode: listRenderingMode,
        });
        setLevelEntries(entries);
      } catch (_event) {
        handleFirstPageError();
      }
      return;
    }

    if (listRenderingMode === RENDER_MODES.LIST_ITEMS) {
      if (!itemLoader) {
        return;
      }
      try {
        const limit = itemLoader.limitPerPage || ITEMS_PER_PAGE;
        const {
          items: fetchedItems,
          total,
          meta,
        } = await itemLoader.loadItems({
          page: FIRST_PAGE,
          searchQuery,
          sectionId: activeSectionIdWithFallback,
          limit,
          meta: undefined,
          abortController,
          searchKey: searchByParamConfig?.paramKey,
          searchInItem,
        });
        if (isStale()) {
          return;
        }
        markFirstPageLoaded(total <= limit);
        metaRef.current[activeSectionIdWithFallback] = meta;
        onLoadedData?.({
          sectionId: activeSectionIdWithFallback,
          meta,
          renderMode: listRenderingMode,
        });
        setCurrentItems(fetchedItems);
      } catch (_event) {
        handleFirstPageError();
      }
      return;
    }

    let fetchedItems: ItemType[] = [];
    const fetchedPreviews: Record<string, SectionPreview<ItemType>> = {};

    const requests =
      listRenderingMode === RENDER_MODES.LIST_FOLDERS_IN_SECTIONS
        ? [Promise.resolve()]
        : currentFolders?.flatMap((folder) => {
            const sectionId = folder.id;
            const sectionLoader = getSectionMixedLoader<ItemType>(folder);
            if (sectionLoader) {
              return sectionLoader
                .loadLevel({
                  sectionId,
                  folderId: null,
                  searchQuery: searchQuery ?? '',
                  searchKey: searchByParamConfig?.paramKey,
                  page: FIRST_PAGE,
                  limit: itemsLimitPerSection + 1,
                  abortController: abortControllerRef.current,
                })
                .then(
                  ({ entries }) => {
                    onLoadedData?.({
                      sectionId,
                      meta: undefined,
                      renderMode: listRenderingMode,
                    });
                    fetchedPreviews[String(sectionId)] = {
                      entries,
                      hasError: false,
                    };
                  },
                  () => {
                    fetchedPreviews[String(sectionId)] = {
                      entries: [],
                      hasError: true,
                    };
                  },
                );
            }
            if (!itemLoader) {
              return [];
            }
            return itemLoader
              .loadItems({
                page: FIRST_PAGE,
                searchQuery,
                limit: (itemLoader.limitPerSection || ITEMS_PER_SECTION) + 1,
                sectionId,
                meta: undefined,
                abortController: abortControllerRef.current,
                searchKey: searchByParamConfig?.paramKey,
                searchInItem,
              })
              .then(({ items: sectionItems, total, meta }) => {
                onLoadedData?.({
                  sectionId,
                  meta,
                  renderMode: listRenderingMode,
                });
                metaRef.current[folder.id] = meta;
                sectionTotals.current[folder.id] = total;
                fetchedItems = [...fetchedItems, ...sectionItems];
              });
          });
    try {
      const results = requests ? await Promise.allSettled(requests) : [];
      if (currentRequestId !== requestIdRef.current) {
        return;
      }
      setIsLoading(false);
      setIsInitialDataLoaded(true);
      setSectionPreviews(fetchedPreviews);
      if (results.every((result) => result.status === 'fulfilled')) {
        if (itemLoader) {
          setCurrentItems(fetchedItems);
        }
        return;
      }
      setIsLoadingError(true);
    } catch (_event) {
      setIsLoading(false);
      setIsInitialDataLoaded(true);
      setIsLoadingError(true);
    }
  }, [
    searchByParamConfig,
    isFixedItemsList,
    currentFolders,
    listRenderingMode,
    listActions,
    searchQuery,
    searchByAction,
    onLoadedData,
    activeSectionIdWithFallback,
    searchInItem,
    itemLoader,
    levelLoader,
    mixedSection,
    hasMixedGroupsInView,
    itemsLimitPerSection,
    folderId,
    setFolderPath,
  ]);

  useEffect(() => {
    if (listActions) {
      return;
    }
    if (isFixedItemsList) {
      const allItems = isItemsConfig(items) ? items.items : items;
      const itemsInSection =
        currentSection && !currentSectionHasFolders
          ? allItems.filter((item) => item.sectionId === currentSection.id)
          : allItems;
      if (searchQuery) {
        const matchingItems = itemsInSection.filter((item) => {
          const matchValue = searchByParamConfig
            ? String(item[searchByParamConfig.paramKey as keyof ItemType])
            : item.text;
          return matchValue && matchesSearchQuery(matchValue, searchQuery);
        });
        setCurrentItems(matchingItems);
        return;
      }
      setCurrentItems(itemsInSection);
    }
  }, [
    isFixedItemsList,
    isLoading,
    currentSection,
    isLoadingError,
    currentSectionHasFolders,
    currentItemsLength,
    items,
    listActions,
    searchQuery,
    searchByParamConfig,
  ]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: dependencies intentionally omitted
  useEffect(() => {
    pageToLoad.current = FIRST_PAGE;
    metaRef.current = {};
    setIsLoadedAll(false);
    setIsSinglePage(false);
    setIsLoadingMore(false);
    sectionTotals.current = {};
    if (!listActions) {
      loadItems();
    }
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = new AbortController();
    };
  }, [
    activeSectionId,
    folderId,
    isFixedItemsList,
    searchQuery,
    listActions,
    refreshTrigger,
  ]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    if (!hasSearchQuery && !hasCurrentSection && calculatedContentHeight) {
      timeout = setTimeout(() => setContentHeight(calculatedContentHeight), 50);
    }
    return () => {
      timeout && clearTimeout(timeout);
    };
  }, [calculatedContentHeight, hasCurrentSection, hasSearchQuery]);

  const hasInfiniteScroll =
    !listActions &&
    (listRenderingMode === RENDER_MODES.LIST_MIXED ||
      (!isFixedItemsList && listRenderingMode === RENDER_MODES.LIST_ITEMS));

  const refreshItems = useMemo(() => {
    if (!isFixedItemsList) {
      return () => setRefreshTrigger(Date.now());
    }
    return undefined;
  }, [isFixedItemsList]);

  const handleScrollEndReach = useCallback(() => {
    if (pageToLoad.current < SECOND_PAGE) {
      return;
    }
    if (!hasInfiniteScroll || isLoadedAll || isLoadingMore) {
      return;
    }
    setIsLoadingMore(true);
    const pageRequestId = requestIdRef.current;
    const isStale = () => pageRequestId !== requestIdRef.current;
    const page = pageToLoad.current;
    const settlePage = (isLastPage: boolean) => {
      setIsLoadingMore(false);
      setIsLoadingMoreError(false);
      if (isLastPage) {
        setIsLoadedAll(true);
      }
      pageToLoad.current = page + 1;
    };
    const handlePageError = () => {
      if (isStale()) {
        return;
      }
      setIsLoadingMore(false);
      setIsLoadingMoreError(true);
    };

    if (levelLoader) {
      const limit = levelLoader.limitPerPage || FOLDER_ITEMS_PER_PAGE;
      levelLoader
        .loadLevel({
          ...(mixedSection && { sectionId: mixedSection.id }),
          folderId,
          searchQuery: searchQuery ?? '',
          searchKey: searchByParamConfig?.paramKey,
          page,
          limit,
          abortController: abortControllerRef.current,
        })
        .then(({ entries, total }) => {
          if (isStale()) {
            return;
          }
          settlePage(
            isLastLevelPage({
              entriesCount: entries.length,
              total,
              page,
              limit,
            }),
          );
          setLevelEntries((current) => [...current, ...entries]);
        })
        .catch(handlePageError);
      return;
    }

    if (!itemLoader) {
      return;
    }
    const limit = itemLoader.limitPerPage || ITEMS_PER_PAGE;
    itemLoader
      .loadItems({
        page,
        limit,
        searchQuery,
        sectionId: activeSectionIdWithFallback,
        meta: metaRef.current[activeSectionIdWithFallback],
        abortController: abortControllerRef.current,
        searchKey: searchByParamConfig?.paramKey,
        searchInItem,
      })
      .then(({ items: fetchedItems, total, meta }) => {
        if (isStale()) {
          return;
        }
        sectionTotals.current[activeSectionIdWithFallback] = total;
        metaRef.current[activeSectionIdWithFallback] = meta;
        settlePage(total <= (page + 1) * limit);
        setCurrentItems((current) => [...current, ...fetchedItems]);
      })
      .catch(handlePageError);
  }, [
    searchByParamConfig,
    isLoadingMore,
    hasInfiniteScroll,
    isLoadedAll,
    itemLoader,
    levelLoader,
    mixedSection,
    folderId,
    searchQuery,
    activeSectionIdWithFallback,
    searchInItem,
  ]);

  const mergedItemsList = useMemo(() => {
    const isSearchInItemActive = !!searchInItem;

    if (searchByAction) {
      return getSearchByActionItems({
        action: searchByAction,
        setSearchByAction,
        setSearchByParamConfig,
        searchQuery,
        changeSearchQuery,
      });
    }

    if (listActions) {
      return getActionItems({
        actions: availableActions,
        texts,
        sectionId: activeSectionId,
        setSearchByAction,
        changeSearchQuery,
        setSearchInAction,
        isSearchInItemActive,
        searchByParamConfig,
        setSearchByParamConfig,
      });
    }

    const sectionActions = getSectionActionItems({
      actions: availableActions,
      texts,
      searchQuery,
      sectionId: activeSectionId,
      setSearchByAction,
      changeSearchQuery,
      setSearchInAction,
      isSearchInItemActive,
      searchByParamConfig,
      setSearchByParamConfig,
    });

    if (levelLoader) {
      const isTopLevel = folderId === null;
      const isSearchParam = !!searchByParamConfig;
      const levelActions = isTopLevel || searchQuery ? sectionActions : [];
      const levelRecents =
        mixedLoader && isTopLevel && !isSearchParam
          ? getRecentItems({
              recents,
              texts,
              isSelected,
              searchQuery,
              handleItemSelect,
              isSearchParam,
            })
          : [];
      const entryRows = getLevelEntryRows({
        entries: levelEntries,
        rowSize: levelLoader.rowSize ?? itemSizes.DEFAULT,
        searchQuery,
        isSearchParam,
        isSelected,
        onItemSelect: mixedSection
          ? (item) => handleItemSelect?.(item, mixedSection.id)
          : handleItemSelect,
        onFolderOpen: (folder) => {
          changeSearchQuery('');
          openFolder(folder);
        },
      });
      const levelTitle = searchQuery
        ? texts.resultsSectionLabel
        : mixedLoader && isTopLevel && showItemsSectionLabel
          ? folderPath[0]?.text
          : undefined;
      return [
        ...levelActions,
        ...levelRecents,
        ...(entryRows.length && levelTitle ? [getTitleItem(levelTitle)] : []),
        ...entryRows,
      ];
    }

    const recentItems =
      activeSectionId || isSearchInItemActive || searchByParamConfig
        ? []
        : getRecentItems({
            recents,
            texts,
            isSelected,
            searchQuery,
            handleItemSelect,
            isSearchParam: !!searchByParamConfig,
          });

    const folderItems = sections
      ? getFolderItems({ sections, handleSectionChange })
      : [];
    const listItems =
      !isListItemsRenderingMode && currentFolders
        ? currentFolders.flatMap((folder) => {
            if (isMixedSection(folder)) {
              const preview = sectionPreviews[String(folder.id)];
              return getMixedSectionGroup({
                rows: getLevelEntryRows({
                  entries: preview?.entries ?? [],
                  rowSize: itemSizes.DEFAULT,
                  searchQuery,
                  isSearchParam: !!searchByParamConfig,
                  isSelected,
                  onItemSelect: (item) => handleItemSelect?.(item, folder.id),
                  onFolderOpen: (levelFolder) =>
                    openFolderInSection(folder, levelFolder),
                }),
                titlePath: folder.titles ?? [folder.text],
                titleTooltip: folder.tooltip,
                maxItems: itemsLimitPerSection,
                errorLabel: preview?.hasError
                  ? texts.infiniteScrollLoadingError
                  : undefined,
                showMoreLabel: texts.showMoreResultsLabel,
                showMoreOnClick: () => handleSectionChange(folder),
              });
            }
            const itemsInFolder = currentItems.filter(
              (item) => item.sectionId === folder.id,
            );
            return getItems({
              items: itemsInFolder,
              titlePath: folder.titles,
              titleTooltip: folder.tooltip,
              texts,
              searchQuery,
              maxItems: itemsLimitPerSection,
              showMoreOnClick: () => handleSectionChange(folder),
              showItemsSectionLabel,
              isSelected,
              handleItemSelect,
              isSearchParam: !!searchByParamConfig,
            });
          })
        : getItems({
            items: currentItems,
            texts,
            searchQuery,
            showItemsSectionLabel,
            isSelected,
            handleItemSelect: handleItemSelectExtended,
            isSearchParam: !!searchByParamConfig,
          });

    const listItemsLength = listItems.length;
    const isNoActionsRecentList =
      isSearchInActionActive || (!listItemsLength && isSearchInItemActive);
    const composedList = isNoActionsRecentList
      ? []
      : [...sectionActions, ...recentItems];

    switch (listRenderingMode) {
      case RENDER_MODES.LIST_ITEMS:
        return [...composedList, ...listItems];
      case RENDER_MODES.LIST_FOLDERS_IN_SECTIONS:
        return [...composedList, ...folderItems];

      case RENDER_MODES.LIST_ITEMS_IN_SECTIONS:
      default:
        return [...composedList, ...listItems];
    }
  }, [
    listActions,
    activeSectionId,
    texts,
    searchQuery,
    recents,
    currentItems,
    showItemsSectionLabel,
    sections,
    currentFolders,
    itemsLimitPerSection,
    listRenderingMode,
    isSelected,
    handleItemSelect,
    handleSectionChange,
    setSearchByParamConfig,
    searchByAction,
    searchByParamConfig,
    changeSearchQuery,
    handleItemSelectExtended,
    isSearchInActionActive,
    searchInItem,
    isListItemsRenderingMode,
    availableActions,
    mixedLoader,
    levelLoader,
    mixedSection,
    folderId,
    folderPath,
    levelEntries,
    sectionPreviews,
    openFolder,
    openFolderInSection,
  ]);

  const levelPath = useMemo(
    () => [
      ...(mixedSection ? (currentPath ?? [mixedSection.text]) : []),
      ...folderPath.map((step) => step.text),
    ],
    [mixedSection, currentPath, folderPath],
  );

  const reloadActiveSection = useCallback(() => {
    pageToLoad.current = FIRST_PAGE;
    metaRef.current = {};
    setIsLoadedAll(false);
    setIsSinglePage(false);
    setIsLoadingMore(false);
    sectionTotals.current = {};
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();
    if (!listActions) {
      loadItems();
    }
  }, [listActions, loadItems]);

  return {
    currentSection: !listActions ? currentSection : undefined,
    currentPath,
    goBack,
    resetCurrentSection,
    setCurrentSection: handleCurrentSectionChange,
    mergedItemsList,
    isLoading: isLoading || !isInitialDataLoaded,
    isLoadingMore,
    isLoadedAll,
    isSinglePage,
    handleScrollEndReach,
    refreshItems,
    isLoadingError,
    isLoadingMoreError,
    contentHeight,
    refreshEnabled: !listActions,
    searchByAction,
    searchByParamConfig,
    setSearchByParamConfig,
    listActions,
    searchInItem,
    searchInAction,
    canPerformListActions,
    reloadActiveSection,
    activeSectionId,
    isMixedMode: !!mixedLoader,
    isMixedLevel: !!levelLoader,
    isInMixedSection: !!mixedSection,
    hasMixedSection: hasMixedSectionInPicker,
    mixedRowSize: levelLoader?.rowSize,
    isInFolder: !!levelLoader && folderId !== null,
    folderId,
    levelPath,
  };
};
