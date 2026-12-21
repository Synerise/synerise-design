import '@synerise/nucleon/Icon/styles';
import '@synerise/nucleon/Message/styles';
import '@synerise/nucleon/Text/styles';

import React, { forwardRef, type ReactNode, useEffect } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { Icon } from '@synerise/nucleon/Icon';
import { Message } from '@synerise/nucleon/Message';
import { Text } from '@synerise/nucleon/Text';

import { ICONS } from '../InlineAlert.const';
import type { InlineAlertProps } from '../InlineAlert.types';
import { mapInlineAlertTone } from './NucleonInlineAlert.map';
import * as S from './NucleonInlineAlert.styles';
import { useMarkerGlyph } from './useMarkerGlyph';

const OWNER = 'ds-inline-alert';

const isShown = (node: ReactNode) =>
  node !== undefined && node !== null && node !== '' && node !== false;

const NucleonInlineAlert = forwardRef<HTMLSpanElement, InlineAlertProps>(
  (
    {
      className,
      type = 'warning',
      message,
      withLink,
      withEmphasis,
      hoverButton,
      disabled,
      customIcon,
      // Deprecated and never read: kept off the DOM.
      iconAlert: _iconAlert,
      role,
      ...rest
    },
    ref,
  ) => {
    const tone = mapInlineAlertTone(type);
    const glyph = useMarkerGlyph(
      customIcon,
      ICONS[type] ?? ICONS.warning,
      OWNER,
      'customIcon',
    );

    useEffect(() => {
      if (hoverButton) {
        designCompatWarning(
          OWNER,
          'hoverButton',
          'The pointer cursor stays; Message has no hover colour.',
        );
      }
    }, [hoverButton]);

    const hasMessage = isShown(message);
    return (
      <S.Root
        {...rest}
        ref={ref}
        role={hasMessage ? undefined : role}
        aria-disabled={disabled || undefined}
        $hoverButton={hoverButton}
        $disabled={disabled}
        className={
          className ? `ds-inline-alert ${className}` : 'ds-inline-alert'
        }
      >
        {hasMessage ? (
          // A new tone mounts a new Message, so its role is announced (Nucleon's tone docs).
          <Message
            key={tone}
            size="sm"
            tone={tone}
            icon={glyph}
            actions={withLink}
            {...(role === undefined ? {} : { role })}
          >
            {message}
            {isShown(withEmphasis) && !withLink && (
              <>
                {' '}
                <Text size="sm" weight="medium" tone="inherit">
                  {withEmphasis}
                </Text>
              </>
            )}
          </Message>
        ) : (
          glyph && <Icon glyph={glyph} tone={tone} />
        )}
      </S.Root>
    );
  },
);

NucleonInlineAlert.displayName = 'NucleonInlineAlert';

export default NucleonInlineAlert;
