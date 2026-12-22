import '@synerise/nucleon/Item/styles';
import '@synerise/nucleon/Button/styles';

import classnames from 'classnames';
import React, {
  type ComponentProps,
  type CSSProperties,
  forwardRef,
  type KeyboardEvent,
} from 'react';

import Icon, {
  AngleDownS,
  AngleRightS,
  AngleUpS,
  CheckS,
} from '@synerise/ds-icon';
import { Button } from '@synerise/nucleon/Button';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemLabel,
  ItemLeading,
  ItemTrailing,
} from '@synerise/nucleon/Item';

import { rendersDescription } from '../components/Text/ItemLabel.const';
import type { ItemLabel as LegacyItemLabel } from '../components/Text/LegacyItemLabel';
import {
  DESTRUCTIVE_TONE,
  STATIC_CLASSES,
  toIndentPadding,
  warnDroppedProps,
} from './NucleonListItem.map';

type NucleonItemLabelProps = ComponentProps<typeof LegacyItemLabel> & {
  // Props Text passes down in `rest` that the legacy styled row consumes.
  selected?: boolean;
  direction?: 'ltr' | 'rtl';
  level?: number;
  higher?: boolean;
  'data-ds-tone'?: (typeof DESTRUCTIVE_TONE)['data-ds-tone'];
};

// A hover-revealed addon stays in place, so the label does not move when it shows.
const HIDDEN_ADDON: CSSProperties = { opacity: 0, pointerEvents: 'none' };

/**
 * The row Text renders under `design="nucleon"`: Nucleon's Item, with the legacy test ids and
 * classes on its parts. MAPPING in NucleonListItem.map.ts lists every prop.
 */
export const NucleonItemLabel = forwardRef<
  HTMLDivElement,
  NucleonItemLabelProps
>(
  (
    {
      checked,
      noHover,
      disabled,
      ordered,
      className,
      style,
      prefixElement,
      prefixVisible,
      suffixElement,
      suffixVisible,
      hasSubMenu,
      subMenuOpen,
      onToggleSubMenu,
      content,
      parent,
      description,
      size,
      indentLevel,
      featured,
      selected,
      hasHighlight: _hasHighlight,
      inTooltip: _inTooltip,
      direction: _direction,
      level: _level,
      higher: _higher,
      'data-ds-tone': tone,
      ...rest
    },
    ref,
  ) => {
    warnDroppedProps({ ordered, featured });
    const indentPadding = toIndentPadding(indentLevel);
    const subMenuIcon = (
      <Icon component={subMenuOpen ? <AngleUpS /> : <AngleDownS />} />
    );
    const handleToggleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
      if (onToggleSubMenu && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        onToggleSubMenu(event);
      }
    };

    return (
      <Item
        role="menuitem"
        data-testid="ds-list-item"
        className={classnames(
          'ds-list-item',
          'ds-list-item-inner',
          STATIC_CLASSES.wrapper,
          STATIC_CLASSES.inner,
          className,
          { 'ds-list-item-selected': checked },
        )}
        tabIndex={disabled ? -1 : 0}
        isActive={Boolean(selected)}
        isStatic={Boolean(noHover)}
        isDisabled={Boolean(disabled)}
        style={
          indentPadding
            ? { ...style, paddingInlineStart: indentPadding }
            : style
        }
        ref={ref}
        {...rest}
      >
        {prefixElement ? (
          <ItemLeading
            data-testid="list-item-prefix"
            className={STATIC_CLASSES.prefix}
            style={prefixVisible ? undefined : HIDDEN_ADDON}
          >
            {prefixElement}
          </ItemLeading>
        ) : null}
        <ItemContent
          className={classnames('ds-list-item-content', STATIC_CLASSES.content)}
        >
          <ItemLabel
            tone={
              tone === DESTRUCTIVE_TONE['data-ds-tone']
                ? 'destructive'
                : 'inherit'
            }
          >
            {content}
          </ItemLabel>
          {description && rendersDescription(size) ? (
            <ItemDescription>{description}</ItemDescription>
          ) : null}
        </ItemContent>
        {parent ? (
          <ItemTrailing className={STATIC_CLASSES.arrow}>
            <Icon component={<AngleRightS />} />
          </ItemTrailing>
        ) : null}
        {suffixElement || checked || hasSubMenu ? (
          <ItemTrailing
            data-testid="list-item-suffix"
            className={STATIC_CLASSES.suffix}
            style={suffixVisible || hasSubMenu ? undefined : HIDDEN_ADDON}
          >
            {checked ? <Icon component={<CheckS />} /> : null}
            {hasSubMenu && onToggleSubMenu ? (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-expanded={Boolean(subMenuOpen)}
                aria-label="Toggle sub-menu"
                data-testid="list-item-submenu-toggle"
                tabIndex={disabled ? -1 : 0}
                onClick={onToggleSubMenu}
                onKeyDown={handleToggleKeyDown}
              >
                {subMenuIcon}
              </Button>
            ) : null}
            {hasSubMenu && !onToggleSubMenu ? subMenuIcon : null}
            {suffixElement}
          </ItemTrailing>
        ) : null}
      </Item>
    );
  },
);
