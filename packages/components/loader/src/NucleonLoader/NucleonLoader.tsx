import '@synerise/nucleon/Spinner/styles';
import '@synerise/nucleon/Text/styles';

import React, { forwardRef, useEffect } from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning } from '@synerise/ds-core';
import { Spinner } from '@synerise/nucleon/Spinner';
import { Text } from '@synerise/nucleon/Text';

import type { LoaderProps } from '../Loader.types';
import { mapLoaderLook } from './NucleonLoader.map';
import * as S from './NucleonLoader.styles';

const NucleonLoader = forwardRef<HTMLDivElement, LoaderProps>(
  (
    {
      size,
      label,
      labelPosition = 'right',
      color,
      percent,
      percentFormatter,
      text,
      fontSize,
      mode,
      className,
      ...rest
    },
    ref,
  ) => {
    const intl = useIntl();
    const look = mapLoaderLook({ size, color, fontSize });
    const droppedKey = look.notes.map((note) => note.prop).join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
    useEffect(() => {
      for (const note of look.notes) {
        designCompatWarning('ds-loader', note.prop, note.message);
      }
    }, [droppedKey]);

    const hasLabel = label !== undefined && label !== null && label !== '';
    return (
      <S.Root
        {...rest}
        ref={ref}
        $mode={mode}
        className={className ? `ds-loader ${className}` : 'ds-loader'}
      >
        {text && (
          <Text
            className="ds-loader-header"
            weight="medium"
            size={look.headingSize}
            align="center"
            render={<div />}
          >
            {text}
          </Text>
        )}
        <S.Body $labelPosition={labelPosition}>
          <S.SpinnerSlot className="ds-loader-spinner-wrapper">
            <Spinner
              className="ds-loader-spinner"
              size={look.spinnerSize}
              label={intl.formatMessage({
                id: 'DS.LOADER.LOADING',
                defaultMessage: 'Loading',
              })}
            />
          </S.SpinnerSlot>
          {hasLabel && (
            <Text
              className="ds-loader-label"
              size="sm"
              tone="muted"
              aria-hidden="true"
            >
              {label}
            </Text>
          )}
          {percentFormatter && (
            <Text
              className="ds-loader-percent"
              size="sm"
              tone="muted"
              isNumeric
              aria-hidden="true"
            >
              {percentFormatter(percent)}
            </Text>
          )}
        </S.Body>
      </S.Root>
    );
  },
);

NucleonLoader.displayName = 'NucleonLoader';

export default NucleonLoader;
