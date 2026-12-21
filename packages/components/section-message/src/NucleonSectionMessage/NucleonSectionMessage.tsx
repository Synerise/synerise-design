import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Icon/styles';
import '@synerise/nucleon/Message/styles';
import '@synerise/nucleon/Text/styles';

import React, { forwardRef, type ReactNode, useEffect } from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning } from '@synerise/ds-core';
import { CloseM } from '@synerise/ds-icon';
import { Button } from '@synerise/nucleon/Button';
import { Icon } from '@synerise/nucleon/Icon';
import { Message } from '@synerise/nucleon/Message';
import { Text } from '@synerise/nucleon/Text';

import { DEFAULT_ICON, ICONS } from '../SectionMessage.const';
import type { SectionMessageProps } from '../SectionMessage.types';
import { isSectionType } from '../SectionMessage.utils';
import { mapSectionTone } from './NucleonSectionMessage.map';
import { useMarkerGlyph } from './useMarkerGlyph';

const OWNER = 'ds-section-message';

const isShown = (node: ReactNode) =>
  node !== undefined && node !== null && node !== '' && node !== false;

const NucleonSectionMessage = forwardRef<HTMLDivElement, SectionMessageProps>(
  (
    {
      icon,
      type,
      message,
      description,
      showMoreLabel,
      onShowMore,
      onClose,
      suffixel,
      moreButtons,
      withEmphasis,
      withLink,
      unorderedList,
      withClose,
      customColor,
      customColorIcon,
      customIcon,
      // Deprecated and never read: kept off the DOM.
      color: _color,
      className,
      ...htmlAttributes
    },
    ref,
  ) => {
    const intl = useIntl();
    const tone = mapSectionTone(type);
    const glyph = useMarkerGlyph(
      customIcon ?? icon,
      isSectionType(type) ? ICONS[type] : DEFAULT_ICON,
      OWNER,
      customIcon ? 'customIcon' : 'icon',
    );

    const isRecoloured =
      customColor !== undefined || customColorIcon !== undefined;
    useEffect(() => {
      if (isRecoloured) {
        designCompatWarning(
          OWNER,
          'customColor / customColorIcon',
          'Nucleon has no custom colour: the tone colours the message.',
        );
      }
    }, [isRecoloured]);

    const showMore = onShowMore && isShown(showMoreLabel) && (
      <Button variant="link" size="sm" onClick={onShowMore}>
        {showMoreLabel}
      </Button>
    );
    const close = withClose && (
      <Button
        variant="ghost"
        size="icon"
        aria-label={intl.formatMessage({
          id: 'DS.SECTION-MESSAGE.DISMISS',
          defaultMessage: 'Dismiss',
        })}
        onClick={() => onClose?.()}
      >
        <Icon glyph={CloseM} />
      </Button>
    );
    const hasActions = [withLink, showMore, suffixel, close].some(isShown);

    return (
      // A new tone mounts a new message, so its role is announced (Nucleon's tone docs).
      <Message
        key={tone}
        ref={ref}
        tone={tone}
        icon={glyph}
        title={isShown(message) ? message : undefined}
        actions={
          hasActions ? (
            <>
              {withLink}
              {showMore}
              {suffixel}
              {close}
            </>
          ) : undefined
        }
        data-testid={`ds-section-message-${type}`}
        {...htmlAttributes}
        className={
          className ? `ds-section-message ${className}` : 'ds-section-message'
        }
      >
        {description}
        {isShown(withEmphasis) && !withLink && (
          <>
            {' '}
            <Text size="sm" weight="medium" tone="inherit">
              {withEmphasis}
            </Text>
          </>
        )}
        {isShown(moreButtons) && (
          <div className="ds-section-message-buttons">{moreButtons}</div>
        )}
        {isShown(unorderedList) && !moreButtons && (
          <div className="ds-section-message-list">{unorderedList}</div>
        )}
      </Message>
    );
  },
);

NucleonSectionMessage.displayName = 'NucleonSectionMessage';

export default NucleonSectionMessage;
