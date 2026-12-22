import '@synerise/nucleon/CardTabs/styles';

import React, {
  type ForwardedRef,
  forwardRef,
  type HTMLAttributes,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning } from '@synerise/ds-core';
import {
  type CardTabsLabels,
  CardTabs as NucleonCardTabs,
} from '@synerise/nucleon/CardTabs';

import type { CardTabProps } from '../CardTab/CardTab.types';
import {
  type CardTabAction,
  cardAction,
  type Note,
  toCardTabItem,
  toLabels,
  toOrderIndex,
  toValues,
} from './NucleonCardTabs.map';
import { CARD_HOOK, NAME_HOOK } from './NucleonCardTabs.styles';

export type NucleonCardTabsRowProps<IdType extends string | number> = Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue' | 'children'
> & {
  cards: CardTabProps<IdType>[];
  onChangeOrder?: (newOrder: CardTabProps<IdType>[]) => void;
  onAddTab?: () => void;
  addTabLabel?: string;
  maxTabsCount?: number;
};

const setAttribute = (node: Element, name: string, value: string) => {
  if (node.getAttribute(name) !== value) {
    node.setAttribute(name, value);
  }
};

// The legacy test ids and class hooks on the Nucleon parts. Nucleon takes no props for a card's own
// elements, so they are set on the DOM, again whenever Nucleon redraws a card's insides (a rename).
const applyHooks = (root: HTMLElement, ids: Array<string | number>) => {
  root.querySelectorAll('[data-slot="card-tab"]').forEach((card, index) => {
    if (index >= ids.length) {
      return;
    }
    setAttribute(card, 'data-testid', 'card-tab-container');
    setAttribute(card, 'data-id', String(ids[index]));
    card.classList.add(CARD_HOOK);
    const label = card.querySelector('[data-slot="card-tab-label"]');
    if (label) {
      setAttribute(label, 'data-testid', 'card-tab-name');
      label.classList.add(NAME_HOOK);
    }
    const actions = card.querySelector('[data-slot="card-tab-actions"]');
    if (actions) {
      setAttribute(actions, 'data-testid', 'ds-card-tabs-contextmenu');
    }
  });
  const add = root.querySelector('[data-slot="card-tabs-add"]');
  if (add) {
    setAttribute(add, 'data-testid', 'card-tabs-add-button');
  }
};

const useDefaultLabels = (): CardTabsLabels => {
  const intl = useIntl();
  return useMemo(
    () => ({
      add: intl.formatMessage({
        id: 'DS.CARD-TAB.ADD',
        defaultMessage: 'Add tab',
      }),
      actions: (label: string) =>
        intl.formatMessage(
          { id: 'DS.CARD-TAB.ACTIONS', defaultMessage: 'Actions for {label}' },
          { label },
        ),
      rename: intl.formatMessage({
        id: 'DS.CARD-TAB.RENAME',
        defaultMessage: 'Rename',
      }),
      duplicate: intl.formatMessage({
        id: 'DS.CARD-TAB.DUPLICATE',
        defaultMessage: 'Duplicate',
      }),
      preview: intl.formatMessage({
        id: 'DS.CARD-TAB.PREVIEW',
        defaultMessage: 'Preview',
      }),
      remove: intl.formatMessage({
        id: 'DS.CARD-TAB.REMOVE',
        defaultMessage: 'Remove',
      }),
      invalid: intl.formatMessage({
        id: 'DS.CARD-TAB.INVALID',
        defaultMessage: 'has errors',
      }),
    }),
    [intl],
  );
};

const NucleonCardTabsRowInner = <IdType extends string | number>(
  {
    cards,
    onChangeOrder,
    onAddTab,
    addTabLabel,
    maxTabsCount,
    ...rootProps
  }: NucleonCardTabsRowProps<IdType>,
  ref: ForwardedRef<HTMLDivElement>,
) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const defaultLabels = useDefaultLabels();

  const ids = cards.map((card) => card.id);
  const values = toValues(ids);
  const converted = cards.map((card, index) =>
    toCardTabItem(card, values[index], index),
  );
  const items = converted.map(({ item }) => item);
  const texts = toLabels(cards.find((card) => card.texts)?.texts);
  const notes: Note[] = [
    ...converted.flatMap(({ notes: cardNotes }) => cardNotes),
    ...texts.notes,
  ];
  const noteKey = notes.map(({ prop }) => prop).join(',');

  // The notes are rebuilt every render; the props they name say when they changed.
  const notesRef = useRef(notes);
  notesRef.current = notes;
  useEffect(() => {
    if (!noteKey) {
      return;
    }
    for (const { prop, message } of notesRef.current) {
      designCompatWarning('ds-card-tabs', prop, message);
    }
  }, [noteKey]);

  const idsRef = useRef(ids);
  idsRef.current = ids;
  useLayoutEffect(() => {
    if (rootRef.current) {
      applyHooks(rootRef.current, idsRef.current);
    }
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }
    const observer = new MutationObserver(() =>
      applyHooks(root, idsRef.current),
    );
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  const cardAt = (value: string) => cards[values.indexOf(value)];
  const activeIndex = cards.findIndex((card) => card.active);
  const hasAction = (action: CardTabAction) =>
    cards.some((card) => cardAction(card, action) !== undefined);

  const handleReorder = (order: string[]) => {
    const legacyOrder = cards.map((card, index) => ({
      ...card,
      orderIndex: toOrderIndex(index),
      draggable: true,
      ...(card.keyId ? { key: card.keyId } : {}),
    }));
    onChangeOrder?.(order.map((value) => legacyOrder[values.indexOf(value)]));
  };

  return (
    <NucleonCardTabs
      {...rootProps}
      ref={setRef}
      items={items}
      value={activeIndex === -1 ? null : values[activeIndex]}
      onValueChange={(value) => {
        const card = cardAt(value);
        card?.onSelectTab?.(card.id);
      }}
      onReorder={onChangeOrder && cards.length > 1 ? handleReorder : undefined}
      onRename={
        hasAction('onChangeName')
          ? (value, label) => {
              const card = cardAt(value);
              card?.onChangeName?.(card.id, label);
            }
          : undefined
      }
      onDuplicate={
        hasAction('onDuplicateTab')
          ? (value) => {
              const card = cardAt(value);
              card?.onDuplicateTab?.(card.id);
            }
          : undefined
      }
      onPreview={
        hasAction('onPreviewTab')
          ? (value) => {
              const card = cardAt(value);
              card?.onPreviewTab?.(card.id);
            }
          : undefined
      }
      onRemove={
        hasAction('onRemoveTab')
          ? (value) => {
              const card = cardAt(value);
              card?.onRemoveTab?.(card.id);
            }
          : undefined
      }
      onAdd={onAddTab}
      addLabel={addTabLabel || undefined}
      maxCount={maxTabsCount}
      labels={{ ...defaultLabels, ...texts.labels }}
    />
  );
};

export const NucleonCardTabsRow = forwardRef(NucleonCardTabsRowInner) as <
  IdType extends string | number,
>(
  props: NucleonCardTabsRowProps<IdType> & {
    ref?: ForwardedRef<HTMLDivElement>;
  },
) => ReturnType<typeof NucleonCardTabsRowInner>;
