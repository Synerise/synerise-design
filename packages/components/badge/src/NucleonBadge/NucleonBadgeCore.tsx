import '@synerise/nucleon/Badge/styles';

import React, { forwardRef, isValidElement } from 'react';

import {
  LegacyDesignScope,
  OuterDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';
import { Badge } from '@synerise/nucleon/Badge';

import type { BadgeProps } from '../Badge.types';
import BadgeCore from '../BadgeCore';
import { mapBadgeLook } from './NucleonBadge.map';
import * as S from './NucleonBadge.styles';
import { useCompatNotes } from './useCompatNotes';

const toOffsetUnit = (value: number | string): string =>
  typeof value === 'number' ? `${value}px` : value;

/**
 * The dot / count as a Nucleon Badge inside the legacy `span.ds-badge` wrapper, which is the
 * positioned parent `isOverlay` needs. As in the legacy badge, `style` goes to the dot or count.
 */
const NucleonBadgeCore = forwardRef<HTMLSpanElement, BadgeProps>(
  (props, ref) => {
    const {
      children,
      status,
      count,
      dot,
      flag,
      pulsing,
      variant,
      outlined: _outlined,
      customColor,
      overflowCount,
      offset,
      text: _text,
      className,
      style,
      ...passthrough
    } = props;
    const look = mapBadgeLook({
      status,
      count,
      dot,
      flag,
      pulsing,
      variant,
      customColor,
      overflowCount,
    });
    useCompatNotes(look.notes);

    if (look.useLegacy) {
      // The badge itself turns legacy; what the caller put in it keeps the outer design.
      return (
        <LegacyDesignScope>
          <BadgeCore
            {...props}
            count={
              isValidElement(count) ? (
                <OuterDesignScope>{count}</OuterDesignScope>
              ) : (
                count
              )
            }
          >
            {withOuterDesign(children)}
          </BadgeCore>
        </LegacyDesignScope>
      );
    }

    const hasChildren =
      children !== undefined && children !== null && children !== false;
    const wrapperClassName = [
      'ds-badge',
      !hasChildren && 'ds-badge-not-a-wrapper',
      className,
    ]
      .filter(Boolean)
      .join(' ');
    const indicatorClassName =
      look.kind === 'count'
        ? 'ds-badge-scroll-number ds-badge-count'
        : `ds-badge-dot${status ? ` ds-badge-status-dot ds-badge-status-${status}` : ''}`;
    const indicatorStyle =
      offset && hasChildren
        ? {
            transform: `translate(${toOffsetUnit(offset[0])}, ${toOffsetUnit(offset[1])})`,
            ...style,
          }
        : style;

    return (
      <S.Wrapper
        {...passthrough}
        ref={ref}
        $standalone={!hasChildren}
        className={wrapperClassName}
      >
        {children}
        {look.kind && (
          <Badge
            kind={look.kind}
            tone={look.tone}
            count={look.count}
            max={look.max}
            isOverlay={hasChildren}
            className={indicatorClassName}
            style={indicatorStyle}
            // A count is read inline, as the legacy digits were, without becoming a live region.
            {...(look.kind === 'count' && {
              'aria-hidden': false,
              title: String(count),
            })}
          />
        )}
      </S.Wrapper>
    );
  },
);

NucleonBadgeCore.displayName = 'NucleonBadgeCore';

export default NucleonBadgeCore;
