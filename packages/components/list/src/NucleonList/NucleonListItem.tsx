import '@synerise/nucleon/Item/styles';

import React, {
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from 'react';

import Item, {
  ItemContent,
  ItemLabel,
  ItemLeading,
  ItemTrailing,
} from '@synerise/nucleon/Item';

import type { TextProps } from '../Elements/Text/LegacyText';
import { isRowSelectKey } from './NucleonList.map';
import * as S from './NucleonList.styles';

/**
 * `List.Item` under `design="nucleon"`: a Nucleon Item rendered as the `<li>`. The content parts
 * are divs, so `.ds-list-items > li > div` still reaches them; leading and trailing stay spans.
 */
const NucleonListItem = ({
  disabled,
  icon,
  onSelect,
  danger,
  actions,
  children,
  size: _size,
  className,
  ...htmlAttributes
}: TextProps) => {
  const isDisabled = Boolean(disabled);
  const selectable = onSelect
    ? {
        ...(isDisabled ? {} : { tabIndex: 0 }),
        onClick: onSelect,
        onKeyUp: (event: KeyboardEvent) => {
          if (!isDisabled && isRowSelectKey(event)) {
            onSelect(event);
          }
        },
      }
    : {};

  return (
    <Item
      render={<li />}
      isStatic={!onSelect}
      isDisabled={isDisabled}
      className={[S.HOOKS.item, className].filter(Boolean).join(' ')}
      {...selectable}
      {...(htmlAttributes as ComponentPropsWithoutRef<'div'>)}
    >
      {icon && <ItemLeading className={S.HOOKS.icon}>{icon}</ItemLeading>}
      <ItemContent render={<div />} className={S.HOOKS.content}>
        <ItemLabel render={<div />} tone={danger ? 'destructive' : 'inherit'}>
          {children}
        </ItemLabel>
      </ItemContent>
      {actions && (
        <ItemTrailing className={S.HOOKS.actions}>{actions}</ItemTrailing>
      )}
    </Item>
  );
};

export default NucleonListItem;
