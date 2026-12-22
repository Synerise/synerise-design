import '@synerise/nucleon/Text/styles';

import classNames from 'classnames';
import React, { forwardRef } from 'react';

import type { TextProps as NucleonTextProps } from '@synerise/nucleon/Text';

import type { Props as TitleProps } from '../Title.types';
import {
  ellipsisRootProps,
  TruncationTooltip,
  useIsTruncated,
  useMergedRef,
} from './NucleonTruncation';
import { mapTitleLevel } from './NucleonTypography.map';
import * as S from './NucleonTypography.styles';

/** ds-typography's Title on Nucleon Text: the level's heading, medium weight, default tone. */
export const NucleonTitle = forwardRef<HTMLHeadingElement, TitleProps>(
  (
    { level, withoutMargin, children, className, ellipsis, style, ...rest },
    ref,
  ) => {
    const { size, tag: Heading } = mapTitleLevel(level);
    const isEllipsis = ellipsis !== undefined;
    const truncation = useIsTruncated(isEllipsis);
    const mergedRef = useMergedRef<HTMLElement>(ref, truncation.ref);
    const {
      className: ellipsisClassName,
      style: ellipsisStyle,
      ...ellipsisAttributes
    } = ellipsisRootProps(ellipsis);

    return (
      <TruncationTooltip
        ellipsis={ellipsis}
        isTruncated={truncation.isTruncated}
      >
        <S.Title
          // A heading's HTML attributes, on the heading Text renders.
          {...(rest as NucleonTextProps)}
          {...ellipsisAttributes}
          ref={mergedRef}
          render={<Heading />}
          size={size}
          weight="medium"
          tone="default"
          isTruncated={isEllipsis}
          $withoutMargin={Boolean(withoutMargin)}
          className={classNames('ds-title', className, ellipsisClassName)}
          style={ellipsisStyle ? { ...style, ...ellipsisStyle } : style}
        >
          {children}
        </S.Title>
      </TruncationTooltip>
    );
  },
);

NucleonTitle.displayName = 'NucleonTitle';
