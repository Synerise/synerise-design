import '@synerise/nucleon/GroupLabel/styles';
import '@synerise/nucleon/Surface/styles';

import React, { type ReactElement } from 'react';

import Loader from '@synerise/ds-loader';
import Radio from '@synerise/ds-radio';
import GroupLabel from '@synerise/nucleon/GroupLabel';

import { ListDivider } from '../Elements';
import { isNestedArray } from '../LegacyList';
import type { ListPropsType } from '../List.types';
import { resolveRowKey } from './NucleonList.map';
import * as S from './NucleonList.styles';

type SectionProps<T> = Omit<
  ListPropsType<T>,
  'dataSource' | 'radio' | 'options' | 'dashed'
> & { items: T[] };

const Section = <T,>({
  items,
  renderItem,
  header,
  bordered,
  split: _split,
  loading,
  size: _size,
  itemLayout: _itemLayout,
  loadMore,
  rowKey,
  className,
  style,
  children,
  ...htmlAttributes
}: SectionProps<T>): ReactElement => {
  const hasItems = Boolean(renderItem) && items.length > 0;
  const rootProps = {
    ...htmlAttributes,
    className: [S.HOOKS.root, className].filter(Boolean).join(' '),
    style,
  };
  const content = (
    <>
      {header !== undefined && header !== null && (
        <GroupLabel inset="menu" className={S.HOOKS.header}>
          {header}
        </GroupLabel>
      )}

      {loading && (
        <S.Loading className={S.HOOKS.loading}>
          <Loader size="M" />
        </S.Loading>
      )}

      {!loading && hasItems && (
        <S.Items className={S.HOOKS.items}>
          {items.map((item, index) => (
            <React.Fragment key={resolveRowKey(item, index, rowKey)}>
              {renderItem?.(item, index)}
            </React.Fragment>
          ))}
        </S.Items>
      )}

      {!loading && !hasItems && children}

      {loadMore}
    </>
  );

  return bordered ? (
    <S.PanelRoot kind="panel" padding="sm" {...rootProps}>
      {content}
    </S.PanelRoot>
  ) : (
    <S.Root {...rootProps}>{content}</S.Root>
  );
};

/**
 * ds-list under `design="nucleon"`: the caller's rows (`renderItem`) in Nucleon List's plain
 * column, or in a panel with `bordered`, under a GroupLabel header. Nucleon's List takes rows as
 * data; ds-list's rows are nodes, so this composes List's parts instead of rendering it.
 */
const NucleonList = <T,>({
  dataSource,
  radio,
  options,
  dashed,
  ...rest
}: ListPropsType<T>): ReactElement => {
  const groups = isNestedArray(dataSource)
    ? (dataSource as T[][])
    : [dataSource as T[]];
  const content = (
    <>
      {groups.map((group, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a group has no identity but its place.
        <React.Fragment key={index}>
          <Section<T>
            {...rest}
            items={group}
            header={index === 0 ? rest.header : undefined}
          />
          {index !== groups.length - 1 && (
            <ListDivider dashed={Boolean(dashed)} />
          )}
        </React.Fragment>
      ))}
    </>
  );

  return radio ? <Radio.Group {...options}>{content}</Radio.Group> : content;
};

export default NucleonList;
