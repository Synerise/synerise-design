import '@synerise/nucleon/GroupLabel/styles';

import React, { type ReactNode } from 'react';

import { useDesign } from '@synerise/ds-core';
import { GroupLabel } from '@synerise/nucleon/GroupLabel';

import ListItem from '../../ListItem';
import type { ListItemProps } from '../../ListItem.types';
import * as S from './GroupItem.styles';

type GroupItemProps = {
  title: ReactNode;
  children?: ReactNode;
  items?: ListItemProps[];
};
export const GroupItem = ({ title, items, children }: GroupItemProps) => {
  const isNucleon = useDesign() === 'nucleon';
  return (
    <>
      {isNucleon ? (
        <GroupLabel inset="menu">{title}</GroupLabel>
      ) : (
        <S.Title>{title}</S.Title>
      )}
      {items?.map((item, index) => (
        <ListItem key={item.itemKey ?? item.key ?? index} {...item} />
      ))}
      {children}
    </>
  );
};
