import type { DialogPlacement } from '@synerise/nucleon/Dialog';

import type { ModalProps, ModalSize } from '../Modal.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy widths Nucleon's `width` prop takes, in px; fullSize and fullScreen are the full placement. */
export const SIZE_WIDTH: Partial<Record<ModalSize, number>> = {
  small: 520,
  medium: 792,
  large: 1044,
  extraLarge: 1280,
};

/** The size a modal renders at when none is passed, as legacy. */
export const DEFAULT_SIZE: ModalSize = 'small';

/** The legacy height cap when `maxViewportHeight` is `true`, in vh. */
export const DEFAULT_VIEWPORT_HEIGHT = 80;

export type Geometry = {
  placement: DialogPlacement;
  width?: number;
};

/**
 * Nucleon's geometry for a legacy size. A small modal that is blank or centered is a prompt, Nucleon's
 * centred placement; the other widths are normal layers at their legacy width; fullSize and fullScreen
 * fill the window.
 */
export const geometryFor = ({
  size = DEFAULT_SIZE,
  blank,
  centered,
}: Pick<ModalProps, 'size' | 'blank' | 'centered'>): Geometry => {
  if (size === 'fullSize' || size === 'fullScreen') {
    return { placement: 'full' };
  }
  const width = SIZE_WIDTH[size];
  if (size === 'small' && (blank || centered)) {
    return { placement: 'prompt', width };
  }
  return { placement: 'normal', width };
};

/** `maxViewportHeight` as a CSS max-height: `true` is 80vh, a number its vh. */
export const maxHeightFor = (
  maxViewportHeight: ModalProps['maxViewportHeight'],
): string | undefined => {
  if (maxViewportHeight === undefined) {
    return undefined;
  }
  return `${maxViewportHeight === true ? DEFAULT_VIEWPORT_HEIGHT : maxViewportHeight}vh`;
};

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; message: string };

/** The props Nucleon has no counterpart for, each warned once. */
export const compatNotes = (
  props: Pick<
    ModalProps,
    | 'size'
    | 'centered'
    | 'bodyBackground'
    | 'disableScrollbar'
    | 'destroyOnClose'
  >,
): Note[] => {
  const notes: Note[] = [];
  const { placement } = geometryFor(props);
  if (props.centered && placement !== 'prompt') {
    notes.push({
      prop: 'centered',
      message:
        'only a small modal has a centred Nucleon placement (prompt); this one renders as a layer from the top.',
    });
  }
  if (props.bodyBackground === 'grey') {
    notes.push({
      prop: 'bodyBackground',
      message: 'Nucleon dialogs have one body fill; "grey" is ignored.',
    });
  }
  if (props.disableScrollbar) {
    notes.push({
      prop: 'disableScrollbar',
      message: 'the Nucleon dialog body always scrolls in its ScrollArea.',
    });
  }
  if (props.destroyOnClose === false) {
    notes.push({
      prop: 'destroyOnClose',
      message:
        'a Nucleon dialog unmounts its content when closed; state kept inside it resets.',
    });
  }
  return notes;
};

/** Every legacy prop and what the adapter does with it: the review table and the spec's source. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'open',
    now: 'Dialog isOpen',
    change: 'renamed',
    note: 'Synced into the adapter state, as the legacy wrapper did; the only thing that hides it when onCancel is set.',
  },
  {
    was: 'onCancel',
    now: 'onOpenChange(false) reasons → the cancel path',
    change: 'changed',
    note: '×, Escape, the scrim and closeAllOverlays call onCancel(event), awaited; visibility stays with open. No onCancel: the modal closes itself.',
  },
  {
    was: 'afterClose',
    now: 'afterClose',
    change: 'same',
    note: 'On every open true → false.',
  },
  {
    was: 'destroyOnClose',
    now: 'always',
    change: 'changed',
    note: 'Base UI unmounts the content when closed; an explicit false warns.',
  },
  {
    was: 'size',
    now: 'DialogContent placement + width',
    change: 'changed',
    note: 'small / medium / large / extraLarge → normal at 520 / 792 / 1044 / 1280 px; fullSize, fullScreen → full.',
  },
  {
    was: 'centered / blank',
    now: 'placement prompt',
    change: 'changed',
    note: 'A small modal that is blank or centered is a prompt at 520 px; centered on a wider one warns.',
  },
  {
    was: 'title / description / headerActions / titleContainerStyle',
    now: 'DialogHeader title / description / actions / style',
    change: 'renamed',
    note: 'data-testid modal-title on the header; no header without a title or description.',
  },
  {
    was: 'closable (the ×)',
    now: 'a ghost icon ds-button',
    change: 'changed',
    note: 'At the end of the header actions, or in the corner of a blank modal; data-testid modal-close, .close-modal. Shown with closable and onCancel.',
  },
  {
    was: 'closeButtonAriaLabel',
    now: 'the ×’s aria-label',
    change: 'same',
    note: 'Else DS.MODAL.CLOSE.',
  },
  {
    was: 'headerTabProps / headerBottomBar',
    now: 'a Surface section each, under the header',
    change: 'changed',
    note: 'The tabs through ds-tabs.',
  },
  {
    was: 'footer / onOk / texts / okText / cancelText / okType / okButtonProps / cancelButtonProps / okButton / cancelButton / CustomFooterButton / prefix / infix / suffix',
    now: 'DialogFooter children',
    change: 'changed',
    note: 'The same buttons in the same order (ds-button); a footer node as given; footer={null} renders none. data-testid modal-footer.',
  },
  {
    was: 'maskClosable',
    now: 'isPointerDismissable (layer) / isScrimClickIgnored (prompt)',
    change: 'renamed',
    note: 'A scrim click runs the cancel path. Escape runs it only with closable and onCancel.',
  },
  {
    was: 'children / bodyStyle / bodyFullWidth',
    now: 'DialogBody children / style / padding 0',
    change: 'changed',
    note: 'bodyFullWidth is call-site layout.',
  },
  {
    was: 'bodyBackground',
    now: '—',
    change: 'dropped',
    note: '"grey" warns.',
  },
  {
    was: 'maxViewportHeight',
    now: 'the dialog’s max-height',
    change: 'changed',
    note: '80vh or N vh; the bottom anchoring goes.',
  },
  {
    was: 'disableScrollbar',
    now: '—',
    change: 'dropped',
    note: 'The body always scrolls in a ScrollArea; warns.',
  },
  {
    was: 'bodyScrollRef / ref (scrollToTop, scrollToBottom)',
    now: 'DialogBody viewportRef',
    change: 'renamed',
    note: 'The element that scrolls.',
  },
  {
    was: 'initialFocusRef',
    now: 'DialogContent initialFocus',
    change: 'renamed',
    note: 'Without it the dialog itself is focused, as legacy.',
  },
  {
    was: 'ariaLabel',
    now: 'aria-label on the popup',
    change: 'renamed',
    note: 'Only without a title, which names it otherwise.',
  },
  {
    was: 'zIndex / getContainer',
    now: 'DialogContent container (ds-core useLayerContainer, layer dialog)',
    change: 'changed',
    note: 'An explicit zIndex, or an enclosing modal or drawer, puts the dialog in a host with --nc-dialog-z-index; the resolved z-index is republished to the subtree.',
  },
  {
    was: 'className / style / data-* / data-testid',
    now: 'the popup',
    change: 'same',
    note: 'With ds-modal, ds-modal-dialog (ds-modal-fullscreen) and data-testid ds-modal by default.',
  },
];
