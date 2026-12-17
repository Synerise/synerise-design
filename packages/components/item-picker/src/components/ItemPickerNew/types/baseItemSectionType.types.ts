import type { ReactNode } from 'react';

import type { BaseItemType, InheritedFromListItem } from './baseItemType.types';
import type { ItemPickerListTexts } from './itemPickerListTexts.types';
import type { MixedLoaderConfig } from './mixedLoader.types';

export type {
  BaseItemType,
  InheritedFromListItem,
} from './baseItemType.types';

export type BaseSectionType = InheritedFromListItem & {
  text: string;
  id: string | number;
  /** Explains the section: an info icon with this tooltip follows the section's title row. */
  tooltip?: ReactNode;
  texts?: Partial<
    Pick<
      ItemPickerListTexts,
      'noResultsInSection' | 'searchAllFoldersButtonLabel'
    >
  >;
  /**
   * Makes the section mixed: folders and items on one level, loaded by `loadLevel`, with the
   * picker handling folder navigation inside the section. A mixed section has no `folders`.
   */
  mixedLoader?: MixedLoaderConfig<BaseItemType>;
};

export type BaseSectionTypeWithFolders<SectionType extends BaseSectionType> =
  SectionType & {
    folders?: BaseSectionTypeWithFolders<SectionType>[];
  };
