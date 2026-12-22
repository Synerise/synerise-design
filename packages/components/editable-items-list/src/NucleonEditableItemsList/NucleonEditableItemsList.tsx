import React, {
  type MouseEvent,
  type ReactNode,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning } from '@synerise/ds-core';
import { FieldList } from '@synerise/nucleon/FieldList';
import '@synerise/nucleon/FieldList/styles';

import type { EditableItemsListProps } from '../EditableItemsList.types';
import { readAddButtonProps } from './NucleonEditableItemsList.map';

const OWNER = 'ds-editable-items-list';
const ADD_SELECTOR = '[data-slot="field-list-add"]';

const isEmpty = (node: ReactNode) =>
  node === undefined || node === null || node === false || node === '';

/**
 * The Nucleon adapter: an EditableItemsList as Nucleon's FieldList (plain). See MAPPING in
 * NucleonEditableItemsList.map.ts.
 */
const NucleonEditableItemsList = <T extends { id: string }>({
  renderRowElement,
  items = [],
  addButtonLabel,
  addButtonIcon,
  addButtonProps,
  onAdd,
  minRowLength = 1,
  maxRowLength,
  deleteTooltip,
  onDelete,
}: EditableItemsListProps<T>) => {
  const { formatMessage } = useIntl();
  // FieldList calls onAdd with no event; legacy handed over the click.
  const addClick = useRef<MouseEvent<HTMLElement> | null>(null);
  const addButton = readAddButtonProps(addButtonProps);

  if (addButtonIcon) {
    designCompatWarning(
      OWNER,
      'addButtonIcon',
      'Add keeps Nucleon’s own glyph.',
    );
  }
  if (addButton.dropped.length > 0) {
    designCompatWarning(
      OWNER,
      `addButtonProps.${addButton.dropped.join(', addButtonProps.')}`,
      'Nucleon’s Add button takes no props; only hiding and disabling it are kept.',
    );
  }

  const addLabel = isEmpty(addButtonLabel)
    ? formatMessage({ id: 'DS.EDITABLE-ITEMS-LIST.ADD', defaultMessage: 'Add' })
    : addButtonLabel;
  const removeLabel = useCallback(
    (index: number) =>
      deleteTooltip ??
      formatMessage(
        {
          id: 'DS.EDITABLE-ITEMS-LIST.REMOVE-ROW',
          defaultMessage: 'Remove row {number}',
        },
        { number: index + 1 },
      ),
    [deleteTooltip, formatMessage],
  );
  const labels = useMemo(
    // FieldList renders `add` as the button's text, so a node (a FormattedMessage) works too.
    () => ({ add: addLabel as string, remove: removeLabel }),
    [addLabel, removeLabel],
  );

  const keepAddClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element;
    addClick.current = target.closest(ADD_SELECTOR) ? event : null;
  };
  // Add only fires from a click on it, which the capture above has just kept.
  const handleAdd = () => onAdd(addClick.current as MouseEvent<HTMLElement>);

  return (
    <FieldList
      variant="plain"
      className="ds-editable-items-list"
      rows={items}
      renderRow={(row, index) => (
        <div
          className="ds-editable-items-list-item"
          data-testid={`item-${row.id}`}
        >
          {renderRowElement(index, row)}
        </div>
      )}
      isJoined={false}
      minRows={minRowLength}
      maxRows={addButton.isDisabled ? items.length : maxRowLength}
      labels={labels}
      onClickCapture={keepAddClick}
      {...(onDelete && { onRemove: onDelete })}
      {...(!addButton.isHidden && { onAdd: handleAdd })}
    />
  );
};

export default NucleonEditableItemsList;
