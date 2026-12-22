import '@synerise/nucleon/SlotButton/styles';

import React, { forwardRef, useEffect } from 'react';

import { designCompatWarning } from '@synerise/ds-core';

import { type CreatorProps, CreatorStatus } from '../Creator/Creator.types';
import * as S from './NucleonButton.styles';

/** Creator as Nucleon's SlotButton tile. See CREATOR_MAPPING in NucleonParts.map.ts. */
const NucleonCreator = forwardRef<HTMLButtonElement, CreatorProps>(
  (
    {
      disabled,
      label,
      block,
      status,
      className,
      labelAlign = 'center',
      ...htmlAttributes
    },
    ref,
  ) => {
    const isUpload = status === CreatorStatus.Upload;
    useEffect(() => {
      if (isUpload) {
        designCompatWarning(
          'ds-button',
          'Creator status="upload"',
          'A slot button has no upload look; it renders as the default.',
        );
      }
    }, [isUpload]);

    const rootClassName = [
      className,
      'ds-button-creator',
      block && 'ds-button-creator-block',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <S.Creator
        {...htmlAttributes}
        ref={ref}
        size="lg"
        className={rootClassName}
        data-label-align={labelAlign}
        isInvalid={status === CreatorStatus.Error}
        isDisabled={disabled}
        tooltip={false}
      >
        {label ? (
          <span data-testid="ds-add-button-label">{label}</span>
        ) : undefined}
      </S.Creator>
    );
  },
);

NucleonCreator.displayName = 'NucleonCreator';

export default NucleonCreator;
