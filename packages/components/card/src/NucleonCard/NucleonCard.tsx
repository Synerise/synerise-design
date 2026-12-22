import '@synerise/nucleon/Card/styles';

import React, {
  cloneElement,
  isValidElement,
  type ReactNode,
  useState,
} from 'react';
import VisibilitySensor from 'react-visibility-sensor';

import Icon, { type IconProps } from '@synerise/ds-icon';
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  type CardHeaderProps,
} from '@synerise/nucleon/Card';

import type { CardProps } from '../Card/Card.types';
import CardBadge from '../CardBadge/CardBadge';
import {
  STATIC_CLASSES,
  toFlushStyle,
  toSurfaceTone,
  warnDroppedProps,
} from './NucleonCard.map';

const HEADER_CLICK_STYLE = { cursor: 'pointer' };
// Layout only: the leading box is as tall as its icon (no inline line box under it).
const LEADING_STYLE = { display: 'flex' };
// Layout only: a card fills its container's width, as callers place it.
const ROOT_STYLE = { width: '100%' };

const classNames = (...names: Array<string | false | undefined>) =>
  names.filter(Boolean).join(' ');

// The legacy rule: a CardBadge or an Icon element as it is, any other node wrapped in ds-icon,
// whose adapter renders Nucleon's Icon and honours the colour.
const renderHeaderIcon = (icon: ReactNode, iconColor?: string) => {
  if (isValidElement(icon) && icon.type === CardBadge) {
    return icon;
  }
  if (isValidElement<IconProps>(icon) && icon.type === Icon) {
    return iconColor && !icon.props.color
      ? cloneElement(icon, { color: iconColor })
      : icon;
  }
  return <Icon component={icon} color={iconColor} />;
};

export const NucleonCard = ({
  children,
  raised,
  disabled,
  className,
  lively,
  withHeader,
  defaultHeaderBackgroundColor,
  title,
  description,
  compactHeader,
  icon,
  avatar,
  renderBadge,
  iconColor,
  headerSideChildren,
  onHeaderClick,
  withoutPadding,
  headerBorderBottom,
  background = 'white-shadow',
  hideContent,
  staticContent,
  titleTag,
  showSideChildrenWhenHeaderHidden,
  style,
  ...htmlAttributes
}: CardProps) => {
  warnDroppedProps({
    raised,
    lively,
    compactHeader,
    defaultHeaderBackgroundColor,
  });
  const [headerActionsVisible, setHeaderActionsVisible] = useState(false);

  const showsFooter = Boolean(
    showSideChildrenWhenHeaderHidden &&
      headerSideChildren &&
      !headerActionsVisible,
  );
  const flushStyle = toFlushStyle({
    withoutPadding,
    withHeader,
    hasFooter: showsFooter,
  });
  const bodyClassName = classNames(
    STATIC_CLASSES.childrenContainer,
    STATIC_CLASSES.paddingWrapper,
  );

  const leading =
    (icon && (
      <span className={STATIC_CLASSES.iconContainer} style={LEADING_STYLE}>
        {renderHeaderIcon(icon, iconColor)}
      </span>
    )) ||
    avatar ||
    renderBadge?.();

  const headerProps: CardHeaderProps = {
    className: STATIC_CLASSES.header,
    ...((title || titleTag) && {
      title: (
        <span
          data-testid="card-title"
          className={classNames(
            STATIC_CLASSES.titleWrapper,
            STATIC_CLASSES.headerContent,
          )}
        >
          {title}
          {titleTag && (
            <span className={STATIC_CLASSES.titleTag}>{titleTag}</span>
          )}
        </span>
      ),
    }),
    ...(description && {
      description: (
        <span
          data-testid="card-description"
          className={STATIC_CLASSES.description}
        >
          {description}
        </span>
      ),
    }),
    ...(leading && { leading }),
    ...(headerSideChildren && {
      actions: (
        <VisibilitySensor partialVisibility onChange={setHeaderActionsVisible}>
          <div
            className={STATIC_CLASSES.headerSideChildren}
            onClick={(event) => event.stopPropagation()}
          >
            {headerSideChildren}
          </div>
        </VisibilitySensor>
      ),
    }),
    ...(headerBorderBottom && { hasBorder: true }),
    ...(onHeaderClick && { onClick: onHeaderClick, style: HEADER_CLICK_STYLE }),
  };

  return (
    <Card
      size="lg"
      tone={toSurfaceTone(background)}
      isDisabled={Boolean(disabled)}
      isCollapsible
      isOpen={!hideContent}
      className={classNames('ds-card', STATIC_CLASSES.container, className)}
      data-testid="card-wrapper"
      style={{ ...ROOT_STYLE, ...style }}
      {...htmlAttributes}
    >
      {withHeader && <CardHeader {...headerProps} />}

      {staticContent && (
        <div
          hidden={!hideContent}
          data-testid="card-static-content"
          className={classNames('static-content-card-animation', bodyClassName)}
          style={{
            ...(withHeader && { paddingBlockStart: 'var(--nc-card-gap)' }),
            ...flushStyle,
          }}
        >
          {staticContent}
        </div>
      )}

      <CardBody
        isKeptMounted
        data-testid="card-content"
        className={classNames('card-animation', bodyClassName)}
        {...(flushStyle && { style: flushStyle })}
      >
        {children}
      </CardBody>

      {showsFooter && (
        <CardFooter
          className={classNames('card-animation-footer', STATIC_CLASSES.footer)}
        >
          {headerSideChildren}
        </CardFooter>
      )}
    </Card>
  );
};
