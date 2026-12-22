import React, {
  Children,
  Fragment,
  isValidElement,
  type ReactNode,
} from 'react';

import { isLegacyIcon, toNucleonIcon } from '@synerise/ds-core';
import { Icon } from '@synerise/nucleon/Icon';
import { Separator } from '@synerise/nucleon/Separator';

const flattenFragments = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenFragments(child.props.children)
      : [child],
  );

const isBlank = (node: ReactNode): boolean =>
  typeof node === 'string' && node.trim() === '';

// toNucleonIcon gives a Nucleon Icon, or a box that already carries data-slot="icon".
const isSlotted = (node: ReactNode): boolean =>
  isValidElement<{ 'data-slot'?: string }>(node) &&
  (node.type === Icon ||
    node.type === Separator ||
    node.props['data-slot'] === 'icon');

/**
 * Wraps each run of text and other non-icon nodes in a `button-label` span, as Nucleon's own Button
 * does. A bare text node is no element, so without it an icon next to text would match both
 * `:first-child` and `:last-child` and get the icon-side padding on both sides.
 */
export const wrapLabelRuns = (nodes: ReactNode[]): ReactNode[] => {
  const wrapped: ReactNode[] = [];
  let run: ReactNode[] = [];
  const closeRun = () => {
    if (run.length > 0) {
      wrapped.push(
        <span key={`label-${wrapped.length}`} data-slot="button-label">
          {run}
        </span>,
      );
      run = [];
    }
  };
  for (const node of nodes) {
    if (node === null || node === undefined || typeof node === 'boolean') {
      continue;
    }
    if (isSlotted(node)) {
      closeRun();
      wrapped.push(node);
    } else {
      run.push(node);
    }
  }
  closeRun();
  return wrapped;
};

/** A button's children for Nucleon: fragments flattened, blank text gone, legacy icons converted. */
export const toNucleonContent = (children: ReactNode): ReactNode[] =>
  flattenFragments(children)
    .filter((node) => !isBlank(node))
    .map((node) =>
      isLegacyIcon(node) ? toNucleonIcon(node, 'ds-button') : node,
    );

/** `mode="split"`: a vertical Separator before the last child, as the legacy split divider. */
export const withSplit = (
  content: ReactNode[],
  mode: string | undefined,
): ReactNode[] =>
  mode === 'split' && content.length > 1
    ? [
        ...content.slice(0, -1),
        <Separator key="split" orientation="vertical" />,
        ...content.slice(-1),
      ]
    : content;
