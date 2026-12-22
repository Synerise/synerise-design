import React, { Children } from 'react';

import CardSelect from '../CardSelect';
import type { CardSelectGroupProps } from '../CardSelectGroup/CardSelectGroup.types';
import * as S from './NucleonCardSelect.styles';

const DEFAULT_COLUMNS = 2;

/**
 * CardSelectGroup under `design="nucleon"`: the cards in equal columns on Nucleon's gaps. The cards
 * stay independent (each its own `value`), so this is not Nucleon's CardSelectGroup, which owns one
 * selection for all of them.
 */
const NucleonCardSelectGroup = ({
  className,
  children,
  items,
  size,
  width,
  columns = DEFAULT_COLUMNS,
}: CardSelectGroupProps) => {
  const cardsCount = items?.length || Children.toArray(children).length;
  return (
    <S.Group
      className={[S.HOOKS.group, className].filter(Boolean).join(' ')}
      $columns={columns || cardsCount || 1}
      $small={(size || width) === 'small'}
    >
      {items
        ? items.map((item) => (
            <CardSelect {...item} key={item.key} size={size || item.size} />
          ))
        : children}
    </S.Group>
  );
};

export default NucleonCardSelectGroup;
