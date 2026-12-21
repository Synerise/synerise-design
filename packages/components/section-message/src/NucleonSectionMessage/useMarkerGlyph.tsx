import React, { type ReactNode, useEffect, useRef, useState } from 'react';

import {
  designCompatWarning,
  isLegacyIcon,
  toNucleonGlyph,
} from '@synerise/ds-core';
import type { IconGlyph } from '@synerise/nucleon/Icon';

/**
 * The glyph for a Nucleon icon slot: the custom icon's glyph, else the default's. A custom icon that
 * is no glyph still shows: one stable component per message renders the latest node, so the icon is
 * never remounted. `owner` and `prop` name the adapter and the prop in the `[nucleon-compat]`
 * warnings.
 */
export const useMarkerGlyph = (
  customIcon: ReactNode,
  defaultIcon: ReactNode,
  owner: string,
  prop: string,
): IconGlyph | undefined => {
  const customIconRef = useRef(customIcon);
  customIconRef.current = customIcon;
  const [NodeGlyph] = useState<IconGlyph>(
    () =>
      function CustomIconGlyph() {
        return <>{customIconRef.current}</>;
      },
  );

  const customGlyph = customIcon ? toNucleonGlyph(customIcon) : undefined;
  const isNodeIcon = Boolean(customIcon) && customGlyph === undefined;
  const isRecoloured =
    isLegacyIcon(customIcon) &&
    (customIcon.props.color !== undefined ||
      customIcon.props.size !== undefined);

  useEffect(() => {
    if (isNodeIcon) {
      designCompatWarning(
        owner,
        prop,
        'Only an SVG glyph becomes a Nucleon icon; this node is shown as it is.',
      );
    }
  }, [isNodeIcon, owner, prop]);
  useEffect(() => {
    if (isRecoloured) {
      designCompatWarning(
        owner,
        `${prop} color / size`,
        'A Nucleon icon takes the colour of its tone and the size of its slot.',
      );
    }
  }, [isRecoloured, owner, prop]);

  if (customIcon) {
    return customGlyph ?? NodeGlyph;
  }
  return toNucleonGlyph(defaultIcon);
};
