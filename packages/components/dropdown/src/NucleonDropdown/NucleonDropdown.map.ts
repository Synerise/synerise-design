import type { CSSProperties, Key, ReactNode } from 'react';

import { type DsTrigger, triggerSet } from '@synerise/ds-core';
import type { ItemData, ListItemProps } from '@synerise/ds-list-item';
import type { PopoverOptions } from '@synerise/ds-popover';

import type { DropdownMenuProps } from '../components/DropdownMenu/DropdownMenu.types';
import type { DropdownSharedProps, DropdownSize } from '../Dropdown.types';
import { getDropdownWidth } from '../utils/getDropdownWidth';

export type Note = { prop: string; message: string };

/** What each legacy prop becomes under `design="nucleon"`, by decision row (`dropdown-NN`). */
export const MAPPING = {
  overlay:
    'Dropdown → Nucleon Popup (kind="menu", no padding): the overlay is any content, so not a Base UI Menu (dropdown-01)',
  trigger:
    'children → PopupTrigger; asChild renders the child itself, else a span wraps it; popoverTriggerProps on that element (dropdown-02)',
  hooks:
    'data-popover-trigger, popover-<testId>-trigger on the trigger; data-popover-content, data-popover-dropdown, popover-<testId>-content on the layer (dropdown-03)',
  open: 'open / onOpenChange / onDismiss (outside press, Escape) as legacy; a press on the trigger toggles (dropdown-04)',
  placement:
    'placement and popoverProps.offsetConfig → side / align / offsets (toNucleonPosition) (dropdown-05)',
  size: 'size: small 216 / medium 282 / large 588 / a number → width; match-trigger → isAnchorWidth; min-match-trigger → min-width of the anchor (dropdown-06)',
  layer:
    'getPopupContainer and popoverProps.zIndex → the portal container (useLayerContainer) (dropdown-07)',
  list: 'DropdownContext (hideOnItemClick, activeIndex, setIsOpen) and FloatingList stay inside the layer; ↑ ↓ Home End move focus over the rows (dropdown-08)',
  hideOnItemClick:
    'hideOnItemClick: true closes on a [role="menuitem"] press, a selector on a press inside it (dropdown-09)',
  footer:
    'footer → a section under a separator: the node, or left as a note and right as the actions (dropdown-10)',
  hoverTrigger:
    'trigger hover / focus, and popoverProps that change behaviour (dismissConfig, closeOnFocusOut, listNavigationConfig, hoverConfig, focusConfig, modal, hideConfig, stickyPlacement, arrowConfig) → legacy in LegacyDesignScope (dropdown-11)',
  popoverProps:
    'popoverProps flipConfig / shiftConfig / transitionDuration / getTransitionConfig / autoUpdate dropped with a warning: Nucleon keeps the layer in view and has its own motion (dropdown-12)',
  subComponents:
    'Wrapper, MenuWrapper, SearchInput, TextTrigger, BackAction, BottomAction unchanged (dropdown-13)',
  menu: 'DropdownMenu → Nucleon DropdownMenu: items → DropdownMenuItem, divider → Separator, header → Group + GroupLabel, subMenu → Sub (dropdown-14)',
  item: "text / children → label, prefixel → leading, suffixel → trailing, description, danger → isDestructive, disabled → isDisabled, checked → a check at the end, onClick → onClick({ key, item, domEvent }); copyable copies on press, shows copiedLabel, then runs onClick and closes after legacy's delay (dropdown-15)",
  itemDrops:
    'item selected, ordered, size, noHover, indentLevel, featured, *VisibilityTrigger (shown always) dropped with a warning (dropdown-16)',
  menuFallback:
    'withSearch, virtualised, footer, renderHoverTooltip, a trigger other than click, behaviour popoverProps → legacy DropdownMenu in LegacyDesignScope (dropdown-17)',
  menuDrops:
    'maxVisibleItems dropped with a warning: the list grows to the room there is (dropdown-18)',
} as const;

/** popoverProps keys a Nucleon Popup cannot honour: the dropdown renders legacy. */
export const BEHAVIOUR_POPOVER_KEYS = [
  'dismissConfig',
  'closeOnFocusOut',
  'listNavigationConfig',
  'hoverConfig',
  'focusConfig',
  'modal',
  'hideConfig',
  'stickyPlacement',
  'arrowConfig',
] as const satisfies ReadonlyArray<keyof PopoverOptions>;

/** popoverProps keys with no Nucleon form that only change the look or the motion: warned, dropped. */
export const DROPPED_POPOVER_KEYS = [
  'flipConfig',
  'shiftConfig',
  'transitionDuration',
  'getTransitionConfig',
  'autoUpdate',
] as const satisfies ReadonlyArray<keyof PopoverOptions>;

const LEGACY_DEFAULT_TRIGGER: readonly DsTrigger[] = ['click'];

/** The trigger the legacy dropdown ends up with: popoverProps.trigger wins over the prop. */
export const effectiveTrigger = ({
  trigger,
  popoverProps,
}: Pick<DropdownSharedProps, 'trigger' | 'popoverProps'>) =>
  triggerSet(popoverProps?.trigger ?? trigger, LEGACY_DEFAULT_TRIGGER);

const isSet = (value: unknown) => value !== undefined;

/** Why a `Dropdown` must render legacy under nucleon, or undefined when the Popup carries it. */
export const dropdownFallbackReason = ({
  trigger,
  popoverProps,
}: Pick<DropdownSharedProps, 'trigger' | 'popoverProps'>): Note | undefined => {
  const triggers = effectiveTrigger({ trigger, popoverProps });
  const other = [...triggers].filter((kind) => kind !== 'click');
  if (other.length > 0) {
    return {
      prop: `trigger="${other.join(', ')}"`,
      message:
        'a Nucleon Popup opens on press only; the dropdown renders legacy',
    };
  }
  const keys = BEHAVIOUR_POPOVER_KEYS.filter((key) =>
    isSet(popoverProps?.[key]),
  );
  if (keys.length > 0) {
    return {
      prop: `popoverProps.${keys.join(' / ')}`,
      message: 'has no Nucleon Popup form; the dropdown renders legacy',
    };
  }
  return undefined;
};

/** The warnings for popoverProps keys the Popup drops. */
export const droppedPopoverNotes = (
  popoverProps: Partial<PopoverOptions> | undefined,
): Note[] => {
  const keys = DROPPED_POPOVER_KEYS.filter((key) => isSet(popoverProps?.[key]));
  return keys.length > 0
    ? [
        {
          prop: `popoverProps.${keys.join(' / ')}`,
          message: 'Nucleon keeps the layer in view and has its own motion',
        },
      ]
    : [];
};

/** The layer's width for a legacy `size`: a style, or Nucleon's anchor width. */
export const toWidth = (
  size: DropdownSize | number | undefined,
): { style: CSSProperties; isAnchorWidth: boolean } => {
  if (size === 'match-trigger') {
    return { style: {}, isAnchorWidth: true };
  }
  if (size === 'min-match-trigger') {
    return { style: { minWidth: 'var(--anchor-width)' }, isAnchorWidth: false };
  }
  const width = getDropdownWidth(size);
  return {
    style: width === null || width === undefined ? {} : { width },
    isAnchorWidth: false,
  };
};

/** The legacy test ids of the trigger and the layer, from popoverProps.testId. */
export const testIds = (testId: string | undefined) => {
  const id = testId ?? 'dropdown';
  return {
    trigger: `popover-${id}-trigger`,
    content: `popover-${id}-content`,
  };
};

/** The element a `hideOnItemClick` press closes the dropdown from, or undefined. */
export const closingItemSelector = (
  hideOnItemClick: string | boolean | undefined,
): string | undefined => {
  if (typeof hideOnItemClick === 'string') {
    return hideOnItemClick;
  }
  return hideOnItemClick ? '[role="menuitem"]' : undefined;
};

export type OpenChangeReason =
  | 'trigger-press'
  | 'outside-press'
  | 'escape-key'
  | 'focus-out'
  | 'close-press'
  | 'item-press'
  | (string & {});

/** Legacy calls onDismiss for a close by an outside press or Escape only. */
export const isDismissal = (reason: OpenChangeReason) =>
  reason === 'outside-press' || reason === 'escape-key';

// DropdownMenu

/** A DropdownMenu row, ready for Nucleon. */
export type MenuEntry =
  | { kind: 'separator'; key: Key }
  | {
      kind: 'group';
      key: Key;
      label: ReactNode;
      entries: MenuEntry[];
    }
  | {
      kind: 'item';
      key: Key;
      source: ListItemProps;
      label: ReactNode;
      leading?: ReactNode;
      trailing?: ReactNode;
      description?: ReactNode;
      isDestructive: boolean;
      isDisabled: boolean;
      isChecked: boolean;
      copy?: CopyConfig;
      subMenu?: MenuEntry[];
    };

/** A copy row, as ds-list-item reads `copyable` / `copyValue`. */
export type CopyConfig = {
  value: string;
  copiedLabel?: ReactNode;
  /** How long the copied label shows, ms. */
  resetAfter: number;
  /** How long after the copy onClick runs (and the menu closes), ms; 0 for at once. */
  clickDelay: number;
};

const COPY_RESET_AFTER = 1000;
const COPY_CLICK_DELAY = 700;

/** ds-list-item's copy settings for a row, or undefined when it does not copy. */
export const toCopyConfig = ({
  copyable,
  copyValue,
  disabled,
}: Pick<ListItemProps, 'copyable' | 'copyValue' | 'disabled'>):
  | CopyConfig
  | undefined => {
  const config = typeof copyable === 'object' ? copyable : undefined;
  const value = config ? config.copyValue : copyValue;
  if (!copyable || !value || disabled) {
    return undefined;
  }
  const delay = config?.delayClickEvent;
  return {
    value,
    copiedLabel: config?.copiedLabel ?? undefined,
    resetAfter: config?.timeToReset || COPY_RESET_AFTER,
    clickDelay: delay === false ? 0 : (delay ?? COPY_CLICK_DELAY),
  };
};

const ITEM_DROPS = [
  'selected',
  'ordered',
  'size',
  'noHover',
  'indentLevel',
  'featured',
  'prefixVisibilityTrigger',
  'suffixVisibilityTrigger',
  'selectableParent',
  'direction',
] as const satisfies ReadonlyArray<keyof ListItemProps>;

/** A prefixel / suffixel: a node, or a renderer of the hovered state, read at rest. */
const addon = (value: ListItemProps['prefixel']): ReactNode =>
  typeof value === 'function' ? value(false) : value;

const keyOf = (item: ListItemProps, path: string): Key =>
  item.key ?? item.itemKey ?? path;

/**
 * The dataSource as Nucleon rows: a header opens a group that holds the rows up to the next header
 * or divider. Notes name the item props Nucleon drops.
 */
export const toMenuEntries = (
  dataSource: readonly ListItemProps[],
  path = '',
): { entries: MenuEntry[]; notes: Note[] } => {
  const notes: Note[] = [];
  const entries: MenuEntry[] = [];
  let group: Extract<MenuEntry, { kind: 'group' }> | undefined;
  dataSource.forEach((item, index) => {
    const itemPath = `${path}${index}`;
    if (item.type === 'divider') {
      group = undefined;
      entries.push({ kind: 'separator', key: keyOf(item, itemPath) });
      return;
    }
    if (item.type === 'header') {
      group = {
        kind: 'group',
        key: keyOf(item, itemPath),
        label: item.text ?? item.children,
        entries: [],
      };
      entries.push(group);
      return;
    }
    for (const prop of ITEM_DROPS) {
      if (item[prop] !== undefined && item[prop] !== false) {
        notes.push({
          prop: `dataSource[].${prop}`,
          message: 'a Nucleon menu row has no such option',
        });
      }
    }
    const sub = item.subMenu?.length
      ? toMenuEntries(item.subMenu, `${itemPath}.`)
      : undefined;
    if (sub) {
      notes.push(...sub.notes);
    }
    const entry: MenuEntry = {
      kind: 'item',
      key: keyOf(item, itemPath),
      source: item,
      label: item.text ?? item.children,
      leading: addon(item.prefixel),
      trailing: addon(item.suffixel),
      description: item.description,
      isDestructive: item.type === 'danger',
      isDisabled: Boolean(item.disabled),
      isChecked: Boolean(item.checked),
      copy: toCopyConfig(item),
      subMenu: sub?.entries,
    };
    (group ? group.entries : entries).push(entry);
  });
  return { entries, notes: uniqueNotes(notes) };
};

export const uniqueNotes = (notes: Note[]): Note[] => {
  const seen = new Set<string>();
  return notes.filter((note) => {
    if (seen.has(note.prop)) {
      return false;
    }
    seen.add(note.prop);
    return true;
  });
};

const hasItem = (
  items: readonly ListItemProps[],
  test: (item: ListItemProps) => boolean,
): boolean =>
  items.some(
    (item) =>
      test(item) || (item.subMenu ? hasItem(item.subMenu, test) : false),
  );

/** Why a `DropdownMenu` must render legacy under nucleon, or undefined. */
export const menuFallbackReason = <ItemType extends ListItemProps>({
  withSearch,
  virtualised,
  footer,
  dataSource,
  trigger,
  popoverProps,
}: Pick<
  DropdownMenuProps<ItemType>,
  | 'withSearch'
  | 'virtualised'
  | 'footer'
  | 'dataSource'
  | 'trigger'
  | 'popoverProps'
>): Note | undefined => {
  if (withSearch) {
    return {
      prop: 'withSearch',
      message: 'a Nucleon menu has no search; the menu renders legacy',
    };
  }
  if (virtualised) {
    return {
      prop: 'virtualised',
      message: 'a Nucleon menu is not windowed; the menu renders legacy',
    };
  }
  if (footer) {
    return {
      prop: 'footer',
      message: 'a Nucleon menu has no footer; the menu renders legacy',
    };
  }
  if (hasItem(dataSource, (item) => Boolean(item.renderHoverTooltip))) {
    return {
      prop: 'dataSource[].renderHoverTooltip',
      message: 'a Nucleon menu row has no tooltip; the menu renders legacy',
    };
  }
  return dropdownFallbackReason({ trigger, popoverProps });
};

/** The `onClick` argument a legacy ds-list-item passes: its `key`, the item without functions. */
export const toItemData = <EventType>(
  item: ListItemProps,
  key: ListItemProps['key'],
  domEvent: EventType,
): ItemData<EventType> => ({
  key,
  item: Object.fromEntries(
    Object.entries(item).filter(([, value]) => typeof value !== 'function'),
  ),
  domEvent,
});
