import type { ButtonProps } from '@synerise/ds-button';

/** What legacy set on its Add button itself; the adapter needs no warning for these. */
const LEGACY_DEFAULTS: Partial<Record<keyof ButtonProps, unknown>> = {
  type: 'ghost-primary',
};
const HANDLED_PROPS = new Set(['type', 'mode', 'style', 'disabled']);
const HANDLED_STYLE = new Set(['transition', 'visibility', 'display']);

export type AddButton = {
  /** The call site hid the button (visibility hidden or display none): no Add. */
  isHidden: boolean;
  /** The call site disabled the button. */
  isDisabled: boolean;
  /** The props Nucleon's Add button cannot take, for the warning. */
  dropped: string[];
};

/** What the adapter can honour of legacy's `addButtonProps`. */
export const readAddButtonProps = (
  props: Partial<ButtonProps> | undefined,
): AddButton => {
  const style = props?.style ?? {};
  const isUnknown = (key: string) =>
    !HANDLED_PROPS.has(key) ||
    (key === 'type' && props?.type !== LEGACY_DEFAULTS.type);
  return {
    isHidden: style.visibility === 'hidden' || style.display === 'none',
    isDisabled: Boolean(props?.disabled),
    dropped: [
      ...Object.keys(props ?? {}).filter(isUnknown),
      ...Object.keys(style)
        .filter((key) => !HANDLED_STYLE.has(key))
        .map((key) => `style.${key}`),
    ],
  };
};

/** Every legacy prop and what the adapter does with it; the decisions are on the batch-6 page. */
export const MAPPING = {
  items: 'rows',
  renderRowElement:
    'renderRow, its content in one div.ds-editable-items-list-item[data-testid=item-<id>]',
  onDelete: 'onRemove (id, index)',
  deleteTooltip:
    'labels.remove: the ✕ name and tooltip, else DS.EDITABLE-ITEMS-LIST.REMOVE-ROW',
  minRowLength: 'minRows (default 1): the ✕ is disabled at the minimum',
  maxRowLength: 'maxRows: Add is disabled once reached',
  onAdd: 'onAdd, called with the click event on Add',
  addButtonLabel: 'labels.add, else DS.EDITABLE-ITEMS-LIST.ADD',
  addButtonIcon: 'dropped with a warning: Add keeps Nucleon’s glyph',
  addButtonProps:
    'style visibility hidden / display none → no Add; disabled → Add disabled; type ghost-primary, mode and style.transition were legacy’s own; anything else warns',
  layout:
    'variant plain, isJoined off; the root carries ds-editable-items-list',
} as const;
