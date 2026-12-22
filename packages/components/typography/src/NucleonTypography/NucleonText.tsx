import '@synerise/nucleon/Text/styles';

import classNames from 'classnames';
import React, { type ComponentProps, forwardRef } from 'react';

import { Text } from '@synerise/nucleon/Text';

import type LegacyText from '../LegacyText';
import {
  ellipsisRootProps,
  TruncationTooltip,
  useIsTruncated,
  useMergedRef,
} from './NucleonTruncation';
import { mapTextSize } from './NucleonTypography.map';

type TextProps = ComponentProps<typeof LegacyText>;

/** ds-typography's Text on Nucleon Text: one span.ds-text, truncated in place with `ellipsis`. */
export const NucleonText = forwardRef<HTMLSpanElement, TextProps>(
  ({ size, className, children, ellipsis, style, strong, ...rest }, ref) => {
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
        <Text
          {...rest}
          {...ellipsisAttributes}
          ref={mergedRef}
          size={mapTextSize(size)}
          weight={strong ? 'medium' : 'regular'}
          tone="inherit"
          isTruncated={isEllipsis}
          className={classNames('ds-text', className, ellipsisClassName)}
          style={ellipsisStyle ? { ...style, ...ellipsisStyle } : style}
        >
          {children}
        </Text>
      </TruncationTooltip>
    );
  },
);

NucleonText.displayName = 'NucleonText';
