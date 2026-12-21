import '@synerise/nucleon/Message/styles';

import React, { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning, toNucleonGlyph } from '@synerise/ds-core';
import type { IconGlyph } from '@synerise/nucleon/Icon';
import { Message } from '@synerise/nucleon/Message';

import type { BroadcastBarProps } from '../BroadcastBar.types';
import { DEFAULT_ICON, ICONS } from '../constants';
import { mapBroadcastTone } from './NucleonBroadcastBar.map';

const NucleonBroadcastBar = ({
  customIcon,
  type,
  description,
  button,
  withClose,
  onCloseClick,
}: BroadcastBarProps) => {
  const intl = useIntl();

  // A customIcon that is no glyph still shows in the marker: one stable component per bar renders
  // the latest node, so the marker is never remounted.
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
  useEffect(() => {
    if (isNodeIcon) {
      designCompatWarning(
        'ds-broadcast-bar',
        'customIcon',
        'Only an SVG glyph becomes a Nucleon icon; this node is shown as it is.',
      );
    }
  }, [isNodeIcon]);

  const glyph = customIcon
    ? (customGlyph ?? NodeGlyph)
    : toNucleonGlyph(ICONS[type] ?? DEFAULT_ICON);

  return (
    <Message
      variant="banner"
      tone={mapBroadcastTone(type)}
      icon={glyph}
      actions={button}
      onDismiss={withClose ? onCloseClick : undefined}
      dismissLabel={intl.formatMessage({
        id: 'DS.BROADCAST-BAR.DISMISS',
        defaultMessage: 'Dismiss',
      })}
      className="ds-broadcast-bar"
    >
      {description}
    </Message>
  );
};

export default NucleonBroadcastBar;
