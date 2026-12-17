import React, { type ReactNode } from 'react';

import { ObjectAvatar } from '@synerise/ds-avatar';
import Icon, {
  AngleRightS,
  ArrowRightCircleM,
  FolderM,
} from '@synerise/ds-icon';
import InformationCard from '@synerise/ds-information-card';
import {
  type ItemSize,
  itemSizes,
  type ListItemProps,
} from '@synerise/ds-list-item';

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
import { FOLDER_ROW_CLASS } from '../constants';
import * as S from '../ItemPickerList.styles';
import type { TitleListItemProps } from '../ItemPickerList.types';
import { createTitleFromTitlePath } from '../utils';

export const getFolderItem = (
  item: ListItemProps & Pick<BaseSectionType, 'tooltip' | 'mixedLoader'>,
  onClick: ListItemProps['onClick'],
): ListItemProps => {
  // A section's tooltip belongs to its title row, not to the row that opens it.
  const {
    tooltip: _sectionTooltip,
    mixedLoader: _mixedLoader,
    ...folder
  } = item;
  return {
    prefixel: <Icon component={<FolderM />} />,
    suffixel: <Icon component={<AngleRightS />} />,
    ...folder,
    onClick,
  };
};

export const getFolderLevelRow = ({
  folder,
  rowSize,
  location,
  highlight,
  onOpen,
}: {
  folder: FolderNode;
  rowSize: ItemSize;
  location?: ReactNode;
  highlight?: string;
  onOpen: () => void;
}): ListItemProps => {
  const isLarge = rowSize === itemSizes.LARGE;
  const icon = <Icon component={<FolderM />} />;
  const reason =
    folder.disabled && folder.disabledReason && !isLarge ? (
      <S.FolderDisabledReason>{folder.disabledReason}</S.FolderDisabledReason>
    ) : undefined;
  const { informationCardProps } = folder;
  return {
    itemKey: `folder-${folder.id}`,
    className: FOLDER_ROW_CLASS,
    text: folder.text,
    size: rowSize,
    description: isLarge
      ? folder.disabled
        ? folder.disabledReason
        : (location ?? folder.description)
      : undefined,
    prefixel: isLarge ? (
      <ObjectAvatar size="medium" iconComponent={icon} />
    ) : (
      icon
    ),
    suffixel: folder.disabled ? reason : <Icon component={<AngleRightS />} />,
    disabled: folder.disabled,
    highlight,
    renderHoverTooltip: informationCardProps
      ? () => <InformationCard {...informationCardProps} />
      : undefined,
    onClick: folder.disabled ? undefined : onOpen,
  };
};

export const getLevelEntryRows = <ItemType extends BaseItemType>({
  entries,
  rowSize,
  searchQuery,
  isSearchParam,
  isSelected,
  onItemSelect,
  onFolderOpen,
}: {
  entries: LevelEntry<ItemType>[];
  rowSize: ItemSize;
  searchQuery?: string;
  isSearchParam: boolean;
  isSelected: (item: ItemType) => boolean;
  onItemSelect?: (item: ItemType) => void;
  onFolderOpen: (folder: FolderNode) => void;
}): ListItemProps[] =>
  entries.map((entry) => {
    const location =
      searchQuery && rowSize === itemSizes.LARGE ? entry.location : undefined;
    if (entry.type === 'folder') {
      return getFolderLevelRow({
        folder: entry.folder,
        rowSize,
        location,
        highlight: isSearchParam ? undefined : searchQuery,
        onOpen: () => onFolderOpen(entry.folder),
      });
    }
    const row = getListItem(
      entry.item,
      isSelected,
      searchQuery,
      onItemSelect,
      getInformationCardTooltip(entry.item),
      isSearchParam,
    );
    return {
      ...row,
      size: row.size ?? rowSize,
      ...(location !== undefined && { description: location }),
    };
  });

export const getShowMoreItem = (
  label: ReactNode,
  onClick: ListItemProps['onClick'],
): ListItemProps => {
  return {
    text: label,
    prefixel: <Icon component={<ArrowRightCircleM />} />,
    onClick,
  };
};

export const getTitleItem = (
  titleText: ReactNode,
  tooltip?: ReactNode,
): TitleListItemProps => {
  return {
    type: 'title',
    text: titleText,
    tooltip,
  };
};

export const getListItem = <ItemType extends ListItemProps>(
  item: ItemType,
  isSelected: (item: ItemType) => boolean,
  searchQuery?: string,
  onItemSelect?: (item: ItemType) => void,
  renderHoverTooltip?: () => JSX.Element,
  isSearchParam?: boolean,
): ListItemProps => {
  return {
    ...item,
    highlight: !isSearchParam ? searchQuery : undefined,
    selected: isSelected(item),
    renderHoverTooltip,
    onClick: onItemSelect ? () => onItemSelect(item) : undefined,
  };
};

export const matchesSearchQuery = (text: ReactNode, searchQuery: string) => {
  return String(text).toLowerCase().includes(searchQuery.toLowerCase());
};

export const getItemsSectionTitle = (
  texts: ItemPickerListTexts,
  showItemsSectionLabel: boolean,
  searchQuery?: string,
) => {
  if (searchQuery) {
    return [getTitleItem(texts.resultsSectionLabel)];
  }
  return showItemsSectionLabel ? [getTitleItem(texts.itemsSectionLabel)] : [];
};

export const getRecentItems = <ItemType extends BaseItemType>({
  recents,
  texts,
  isSelected,
  handleItemSelect,
  searchQuery,
  isSearchParam,
}: {
  recents?: ItemType[];
  texts: ItemPickerListTexts;
  isSelected: (item: ItemType) => boolean;
  handleItemSelect?: (item: ItemType) => void;
  searchQuery?: string;
  isSearchParam: boolean;
}) => {
  return recents?.length && !searchQuery
    ? [
        getTitleItem(texts.recentsSectionLabel),
        ...recents.map((item) =>
          getListItem(
            item,
            isSelected,
            searchQuery,
            handleItemSelect,
            getInformationCardTooltip(item),
            isSearchParam,
          ),
        ),
      ]
    : [];
};

export const getItems = <ItemType extends BaseItemType>({
  items,
  texts,
  titlePath,
  titleTooltip,
  searchQuery,
  isSelected,
  handleItemSelect,
  showItemsSectionLabel,
  showMoreOnClick,
  maxItems,
  isSearchParam,
}: {
  items?: ItemType[];
  titlePath?: ReactNode[];
  /** Tooltip of the folder the items belong to, shown on the `titlePath` title row. */
  titleTooltip?: ReactNode;
  texts: ItemPickerListTexts;
  isSelected: (item: ItemType) => boolean;
  handleItemSelect?: (item: ItemType) => void;
  showMoreOnClick?: () => void;
  searchQuery?: string;
  showItemsSectionLabel: boolean;
  maxItems?: number;
  isSearchParam: boolean;
}) => {
  const sectionTitle = titlePath
    ? [getTitleItem(createTitleFromTitlePath(titlePath), titleTooltip)]
    : getItemsSectionTitle(texts, showItemsSectionLabel, searchQuery);

  const results = items?.length
    ? [
        ...sectionTitle,
        ...items.map((item) =>
          getListItem(
            item,
            isSelected,
            searchQuery,
            handleItemSelect,
            getInformationCardTooltip(item),
            isSearchParam,
          ),
        ),
      ]
    : [];

  if (maxItems) {
    const maxItemsWithTitle = maxItems + (sectionTitle.length ? 1 : 0);
    const hasMore = results.splice(maxItemsWithTitle, Infinity);

    if (hasMore.length) {
      results.push(
        getShowMoreItem(texts.showMoreResultsLabel, showMoreOnClick),
      );
    }
  }
  return results;
};

/**
 * A mixed section's rows under its title, outside the section: a preview or search hits.
 * A failed load keeps "Show more", the only way into the section from here.
 */
export const getMixedSectionGroup = ({
  rows,
  titlePath,
  titleTooltip,
  maxItems,
  errorLabel,
  showMoreLabel,
  showMoreOnClick,
}: {
  rows: ListItemProps[];
  titlePath: ReactNode[];
  titleTooltip?: ReactNode;
  maxItems: number;
  errorLabel?: ReactNode;
  showMoreLabel: ReactNode;
  showMoreOnClick: () => void;
}): (ListItemProps | TitleListItemProps)[] => {
  const title = getTitleItem(createTitleFromTitlePath(titlePath), titleTooltip);
  if (errorLabel) {
    return [
      title,
      { text: errorLabel, disabled: true },
      getShowMoreItem(showMoreLabel, showMoreOnClick),
    ];
  }
  if (!rows.length) {
    return [];
  }
  return [
    title,
    ...rows.slice(0, maxItems),
    ...(rows.length > maxItems
      ? [getShowMoreItem(showMoreLabel, showMoreOnClick)]
      : []),
  ];
};

export const getFolderItems = <
  SectionType extends BaseSectionTypeWithFolders<BaseSectionType>,
>({
  handleSectionChange,
  sections,
}: {
  sections?: SectionType[];
  handleSectionChange: (section?: SectionType | BaseSectionType) => void;
}) => {
  return sections
    ? sections.reduce(
        (itemsArray, section) => {
          const folderItemsWithTitle = section.folders?.length
            ? [
                getTitleItem(section.text, section.tooltip),
                ...section.folders.map((folder) =>
                  getFolderItem(folder, () => handleSectionChange(folder)),
                ),
              ]
            : [];

          return [...itemsArray, ...folderItemsWithTitle];
        },
        [] as (ListItemProps | TitleListItemProps)[],
      )
    : [];
};

export const getInformationCardTooltip = <ItemType extends BaseItemType>(
  item: ItemType,
) => {
  const { informationCardProps, renderHoverTooltip } = item;
  if (informationCardProps) {
    return () => {
      return <InformationCard {...informationCardProps} />;
    };
  }
  return renderHoverTooltip;
};
