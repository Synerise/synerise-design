import type { ReactNode } from 'react';

import type { InformationCardProps } from '@synerise/ds-information-card';

import type { BaseItemType, SectionId } from './baseItemType.types';

export type FolderNode = {
  id: string;
  text: string;
  /** Second line of a large row. */
  description?: ReactNode;
  disabled?: boolean;
  /** Shown on the right of a disabled default row, or as the second line of a large one. */
  disabledReason?: ReactNode;
  informationCardProps?: InformationCardProps;
};

export type LevelEntry<ItemType extends BaseItemType> = (
  | { type: 'folder'; folder: FolderNode }
  | { type: 'item'; item: ItemType }
) & {
  /** Where a search result sits; the second line of a large row in search results. */
  location?: ReactNode;
};

/** `id: null` is the root. */
export type PathStep = { id: string | null; text: string };

export type LoadLevelParams = {
  /** The mixed section the level belongs to. Left out when `items` is the mixed loader. */
  sectionId?: SectionId;
  /** `null` is the root, or the top of the mixed section. */
  folderId: string | null;
  /** Empty: the level itself. Otherwise: matches from this level and every level below it. */
  searchQuery: string;
  searchKey?: string;
  page: number;
  limit: number;
  abortController?: AbortController;
};

export type LoadLevelResult<ItemType extends BaseItemType> = {
  /** One page, folders first. */
  entries: LevelEntry<ItemType>[];
  /**
   * Entries in the whole level. Without it, a page shorter than `limit` (or an empty one) is
   * the last one, so leave it out only if every page but the last is full.
   */
  total?: number;
  /**
   * From the root to `folderId`. In a mixed section: only the folders below the section's
   * top, ending with `folderId`, and `[]` at the top.
   */
  path: PathStep[];
};

export type MixedLoaderConfig<ItemType extends BaseItemType> = {
  loadLevel: (params: LoadLevelParams) => Promise<LoadLevelResult<ItemType>>;
  /** @default 30 */
  limitPerPage?: number;
  /** @default 'default' */
  rowSize?: 'default' | 'large';
};
