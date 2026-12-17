import type {
  BaseItemType,
  BaseSectionType,
  BaseSectionTypeWithFolders,
} from '../../ItemPickerNew/types/baseItemSectionType.types';
import type { MixedLoaderConfig } from '../../ItemPickerNew/types/mixedLoader.types';

export const isMixedSection = <SectionType extends BaseSectionType>(
  section?: SectionType,
): section is SectionType & {
  mixedLoader: MixedLoaderConfig<BaseItemType>;
} => Boolean(section?.mixedLoader);

export const hasMixedSection = <SectionType extends BaseSectionType>(
  sections?: BaseSectionTypeWithFolders<SectionType>[],
): boolean =>
  Boolean(
    sections?.some(
      (section) => isMixedSection(section) || hasMixedSection(section.folders),
    ),
  );

/** Sections are not typed by the item type: a section's loader returns the picker's own items. */
export const getSectionMixedLoader = <ItemType extends BaseItemType>(
  section?: BaseSectionType,
) => section?.mixedLoader as MixedLoaderConfig<ItemType> | undefined;
