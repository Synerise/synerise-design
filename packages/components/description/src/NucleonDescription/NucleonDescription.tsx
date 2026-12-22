import classNames from 'classnames';
import React, {
  Children,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useMemo,
} from 'react';

import { PropertyList } from '@synerise/nucleon/PropertyList';
import '@synerise/nucleon/PropertyList/styles';

import type { DescriptionProps } from '../Description.types';
import DescriptionRow from '../Row/DescriptionRow';
import type {
  DescriptionRowProps,
  RowTexts,
} from '../Row/DescriptionRow.types';
import { toLabels, toListLayout } from './NucleonDescription.map';
import { NucleonDescriptionContext } from './NucleonDescriptionContext';
import { toPropertyListRow, useDefaultLabels } from './NucleonDescriptionRow';

type RowElement = ReactElement<DescriptionRowProps>;

const flatten = (children: ReactNode): ReactNode[] =>
  Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children)
      : [child],
  );

/** The DescriptionRow children, or null when any child is something else (an app component, text). */
const readRows = (children: ReactNode): RowElement[] | null => {
  const nodes = flatten(children);
  const isRow = (node: ReactNode): node is RowElement =>
    isValidElement(node) && node.type === DescriptionRow;
  return nodes.every(isRow) ? nodes : null;
};

const sameTexts = (a?: RowTexts, b?: RowTexts) =>
  a?.copyTooltip === b?.copyTooltip && a?.copiedTooltip === b?.copiedTooltip;

/** The texts every copyable row shares, or null when they differ (one list has one set of labels). */
const sharedTexts = (rows: RowElement[]): { texts?: RowTexts } | null => {
  const copyable = rows.filter(
    (row) => typeof row.props.copyValue === 'string',
  );
  const texts = copyable[0]?.props.texts;
  return copyable.every((row) => sameTexts(row.props.texts, texts))
    ? { texts }
    : null;
};

/** The Nucleon adapter: a Description as Nucleon's PropertyList. See MAPPING in NucleonDescription.map.ts. */
const NucleonDescription = ({
  type = 'table',
  ratio = '50-50',
  children,
}: DescriptionProps) => {
  const isSingleRow = !Array.isArray(children);
  const defaultLabels = useDefaultLabels();
  const layout = toListLayout(type, ratio, isSingleRow);
  const className = classNames('ds-description', {
    'single-row': isSingleRow,
  });
  const rows = readRows(children);
  const shared = rows && sharedTexts(rows);
  const { variant, ratio: listRatio, size, style } = layout;
  const { copy, copied } = defaultLabels;
  const context = useMemo(
    () => ({
      layout: { variant, ratio: listRatio, size, style },
      defaultLabels: { copy, copied },
    }),
    [variant, listRatio, size, style, copy, copied],
  );

  if (rows && shared) {
    return (
      <PropertyList
        className={className}
        items={rows.map((row) =>
          toPropertyListRow(row.props, row.key ?? undefined),
        )}
        variant={layout.variant}
        ratio={layout.ratio}
        size={layout.size}
        style={layout.style}
        labels={toLabels(shared.texts, defaultLabels)}
      />
    );
  }
  return (
    <div className={className}>
      <NucleonDescriptionContext.Provider value={context}>
        {children}
      </NucleonDescriptionContext.Provider>
    </div>
  );
};

export default NucleonDescription;
