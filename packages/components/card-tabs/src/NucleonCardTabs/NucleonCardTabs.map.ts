import { isValidElement, type ReactElement, type ReactNode } from 'react';

import { toNucleonGlyph } from '@synerise/ds-core';
import { orderedBase } from '@synerise/ds-tokens/names';
import type {
  CardTabDot,
  CardTabItem,
  CardTabsLabels,
} from '@synerise/nucleon/CardTabs';

import {
  type CardTabProps,
  type CardTabTexts,
  prefixType,
} from '../CardTab/CardTab.types';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; message: string };

export const MAPPING: Record<string, string> = {
  root: 'Nucleon CardTabs root + ds-card-tabs, the legacy CardTabsContainer hook, data-testid card-tabs-container, className / style / attributes / ref (card-tabs-01)',
  hooks:
    'card-tab-container + CardTabContainer + data-id on each card, card-tab-name + CardTabName on its name, ds-card-tabs-contextmenu on its ⋯, card-tabs-add-button on the slot (card-tabs-02)',
  children:
    'each CardTab child → an item: id → value, name → label (card-tabs-01)',
  prefix:
    'TAG → tag, ICON → icon (a glyph), DOT → dot in the chart series of its slot, HANDLE → the handle reorder shows; colorDot / a non-glyph icon dropped with a warning (card-tabs-03)',
  color:
    'color / orderIndex: the active card takes Nucleon’s edge; orderIndex picks the dot’s series; an explicit color warns (card-tabs-04)',
  active:
    'active → the controlled value, onSelectTab ← onValueChange (card-tabs-05)',
  actions:
    'onChangeName / onDuplicateTab / onPreviewTab / onRemoveTab → onRename / onDuplicate / onPreview / onRemove in the ⋯ menu; with actionsAsDropdown no Preview, as its legacy dropdown (card-tabs-06)',
  mixedActions:
    'an action some enabled cards have and others lack → the legacy row in LegacyDesignScope, with a warning (card-tabs-07)',
  texts:
    'texts → labels (the first card that has them); a non-string text keeps the default, with a warning (card-tabs-08)',
  labels:
    'DS.CARD-TAB.* intl strings for rename / duplicate / remove (and add / actions / preview / invalid) (card-tabs-09)',
  onAddTab:
    'onAddTab / addTabLabel / maxTabsCount → onAdd / addLabel / maxCount (card-tabs-10)',
  onChangeOrder:
    'onChangeOrder (more than one card) → onReorder, called with the cards’ props in the new order (card-tabs-11)',
  disabled:
    'disabled (not on the active card, as legacy) → isDisabled; invalid / invalidName → isInvalid (card-tabs-12)',
  greyBackground:
    'greyBackground, suffixIcon, renderSuffix dropped with a warning (card-tabs-13)',
  standalone:
    'a CardTab outside CardTabs → a one-card Nucleon CardTabs (card-tabs-14)',
};

const DOTS: CardTabDot[] = [
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
];

export type CardTabChild<IdType extends string | number> = ReactElement<
  CardTabProps<IdType>
>;

export const isCardTabChild = <IdType extends string | number>(
  node: unknown,
): node is CardTabChild<IdType> =>
  isValidElement(node) &&
  typeof node.props === 'object' &&
  node.props !== null &&
  'id' in node.props &&
  'name' in node.props;

/** The dot's chart series for a card: its ordered slot, as legacy coloured it, in Nucleon's five series. */
export const toDot = (slot: number): CardTabDot =>
  DOTS[((slot % DOTS.length) + DOTS.length) % DOTS.length];

/** Values that stay unique when two cards share an id (a screen bug legacy tolerated). */
export const toValues = (ids: Array<string | number>): string[] => {
  const seen = new Set<string>();
  return ids.map((id, index) => {
    const value = seen.has(String(id)) ? `${id}#${index}` : String(id);
    seen.add(value);
    return value;
  });
};

/** One card as a Nucleon item, with the props it could not keep. */
export const toCardTabItem = <IdType extends string | number>(
  props: CardTabProps<IdType>,
  value: string,
  index: number,
): { item: CardTabItem; notes: Note[] } => {
  const notes: Note[] = [];
  const item: CardTabItem = {
    value,
    label: props.name,
    isInvalid: Boolean(props.invalid || props.invalidName) || undefined,
    isDisabled: (Boolean(props.disabled) && !props.active) || undefined,
  };

  if (props.prefix === prefixType.TAG) {
    item.tag = props.tag;
  } else if (props.prefix === prefixType.ICON) {
    const glyph = toNucleonGlyph(props.prefixIcon);
    if (glyph) {
      item.icon = glyph;
    } else {
      notes.push({
        prop: 'prefixIcon',
        message: 'is not a ds-icon glyph, so the card shows no icon.',
      });
    }
  } else if (props.prefix === prefixType.DOT) {
    item.dot = toDot(props.orderIndex ?? index);
    if (props.colorDot !== undefined) {
      notes.push({
        prop: 'colorDot',
        message: 'is replaced by the dot of the card’s chart series.',
      });
    }
  }

  if (props.color !== undefined) {
    notes.push({
      prop: 'color',
      message: 'has no Nucleon counterpart: the active card takes its edge.',
    });
  }
  if (props.greyBackground) {
    notes.push({
      prop: 'greyBackground',
      message: 'has no Nucleon counterpart: the card keeps its own look.',
    });
  }
  if (props.suffixIcon !== undefined) {
    notes.push({
      prop: 'suffixIcon',
      message: 'is not shown: Nucleon cards end in their ⋯ menu.',
    });
  }
  if (props.renderSuffix !== undefined) {
    notes.push({
      prop: 'renderSuffix',
      message: 'is not shown: Nucleon cards end in their ⋯ menu.',
    });
  }
  return { item, notes };
};

/** The ordered slot legacy gave a card without its own `color`. */
export const toOrderIndex = (index: number) => index % orderedBase.length;

const ACTIONS = [
  'onChangeName',
  'onDuplicateTab',
  'onPreviewTab',
  'onRemoveTab',
] as const;

export type CardTabAction = (typeof ACTIONS)[number];

/** A card's handler for an action, as legacy offered it: its ⋯ dropdown has no Preview entry. */
export const cardAction = <IdType extends string | number>(
  card: CardTabProps<IdType>,
  action: CardTabAction,
) =>
  action === 'onPreviewTab' && card.actionsAsDropdown
    ? undefined
    : card[action];

/**
 * The actions that some enabled cards have and others lack. Nucleon's ⋯ menu is the same on every
 * card, so it cannot leave Remove out on one card only.
 */
export const mixedActions = <IdType extends string | number>(
  cards: CardTabProps<IdType>[],
): CardTabAction[] => {
  const enabled = cards.filter((card) => card.active || !card.disabled);
  return ACTIONS.filter((action) => {
    const count = enabled.filter(
      (card) => cardAction(card, action) !== undefined,
    ).length;
    return count > 0 && count < enabled.length;
  });
};

type LabelTexts = Pick<
  CardTabsLabels,
  'rename' | 'duplicate' | 'remove' | 'preview'
>;

const TEXT_KEYS: Record<keyof LabelTexts, Array<keyof CardTabTexts>> = {
  rename: ['changeNameMenuItem', 'changeNameTooltip'],
  duplicate: ['duplicateMenuItem', 'duplicateTooltip'],
  remove: ['removeMenuItem', 'removeTooltip'],
  preview: ['previewTooltip'],
};

const hasText = (node: ReactNode) =>
  node !== undefined && node !== null && node !== false && node !== '';

/** The menu's words from a card's `texts`: strings only, since Nucleon names menu entries with text. */
export const toLabels = (
  texts: CardTabTexts | undefined,
): { labels: Partial<LabelTexts>; notes: Note[] } => {
  const labels: Partial<LabelTexts> = {};
  const notes: Note[] = [];
  if (!texts) {
    return { labels, notes };
  }
  for (const [label, keys] of Object.entries(TEXT_KEYS) as Array<
    [keyof LabelTexts, Array<keyof CardTabTexts>]
  >) {
    const key = keys.find((name) => hasText(texts[name]));
    if (key === undefined) {
      continue;
    }
    const text = texts[key];
    if (typeof text === 'string' || typeof text === 'number') {
      labels[label] = String(text);
    } else {
      notes.push({
        prop: `texts.${key}`,
        message: 'is not text, so the menu keeps its default words.',
      });
    }
  }
  return { labels, notes };
};
