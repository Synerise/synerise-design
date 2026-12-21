import '@synerise/nucleon/Text/styles';

import React, { forwardRef } from 'react';

import { Text } from '@synerise/nucleon/Text';

import LegacyBadgeWithLabel, {
  type BadgeWithLabelProps,
} from '../LegacyBadgeWithLabel';
import { mapBadgeLook } from './NucleonBadge.map';
import * as S from './NucleonBadge.styles';
import NucleonBadgeCore from './NucleonBadgeCore';
import { useCompatNotes } from './useCompatNotes';

/** A Nucleon dot and its label as Nucleon Text, in one row: the label is not part of the badge. */
const NucleonBadgeWithLabel = forwardRef<HTMLSpanElement, BadgeWithLabelProps>(
  ({ children, className, style, ...badgeProps }, ref) => {
    const { useLegacy, notes } = mapBadgeLook({
      customColor: badgeProps.customColor,
    });
    useCompatNotes(notes);

    if (useLegacy) {
      return (
        <LegacyBadgeWithLabel
          {...badgeProps}
          className={className}
          style={style}
        >
          {children}
        </LegacyBadgeWithLabel>
      );
    }
    return (
      <S.LabelRow ref={ref} className={className} style={style}>
        <NucleonBadgeCore {...badgeProps} />
        <Text size="sm">{children}</Text>
      </S.LabelRow>
    );
  },
);

NucleonBadgeWithLabel.displayName = 'NucleonBadgeWithLabel';

export default NucleonBadgeWithLabel;
