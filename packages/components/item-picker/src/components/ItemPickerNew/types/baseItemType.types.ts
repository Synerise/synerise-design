import type { InformationCardProps } from '@synerise/ds-information-card';
import type { ListItemProps } from '@synerise/ds-list-item';

export type InheritedFromListItem = Pick<
  ListItemProps,
  | 'id'
  | 'type'
  | 'selected'
  | 'prefixel'
  | 'prefixVisibilityTrigger'
  | 'suffixel'
  | 'suffixVisibilityTrigger'
  | 'highlight'
  | 'renderHoverTooltip'
  | 'popoverProps'
  | 'timeToHideTooltip'
>;

/** What `BaseSectionType['id']` resolves to: the list item's `id` narrows it to a string. */
export type SectionId = string;

export type BaseItemType = InheritedFromListItem & {
  text: string;
  sectionId?: SectionId;
  informationCardProps?: InformationCardProps;
};
