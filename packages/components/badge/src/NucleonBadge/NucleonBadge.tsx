import React, { forwardRef } from 'react';

import type { BadgeProps } from '../Badge.types';
import NucleonBadgeCore from './NucleonBadgeCore';
import NucleonBadgeWithLabel from './NucleonBadgeWithLabel';

/** As the legacy Badge: `text` renders the dot with its label, anything else the dot / count. */
const NucleonBadge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ text, ...props }, ref) => {
    const hasText =
      text !== undefined && text !== null && text !== false && text !== '';

    if (hasText) {
      return (
        <NucleonBadgeWithLabel
          ref={ref}
          status={props.status}
          customColor={props.customColor}
          flag={props.flag}
          pulsing={props.pulsing}
          dot={props.dot}
          className={props.className}
          style={props.style}
        >
          {text}
        </NucleonBadgeWithLabel>
      );
    }
    return <NucleonBadgeCore {...props} ref={ref} />;
  },
);

NucleonBadge.displayName = 'NucleonBadge';

export default NucleonBadge;
