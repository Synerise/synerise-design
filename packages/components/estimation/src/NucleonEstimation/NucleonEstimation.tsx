import '@synerise/nucleon/Estimation/styles';

import React, { forwardRef, type ReactNode, useEffect } from 'react';
import { useIntl } from 'react-intl';

import {
  designCompatWarning,
  FormattedRelativeDateTimeTo,
} from '@synerise/ds-core';
import { Estimation } from '@synerise/nucleon/Estimation';

import type { EstimationProps } from '../Estimation.types';
import { useDefaultTexts } from '../hooks/useDefaultTexts';
import { type Note, toLoading, toSegments } from './NucleonEstimation.map';
import * as S from './NucleonEstimation.styles';

const isValidDate = (date: Date) => !Number.isNaN(date.getTime());

/** The time, written by the DS's relative date in the app's locale, in the legacy date hook. */
const toCalculatedAt = (calculatedDate: EstimationProps['calculatedDate']) => {
  if (!calculatedDate) {
    return undefined;
  }
  if (!(calculatedDate instanceof Date)) {
    return <span className={S.DATE_HOOK}>{calculatedDate as ReactNode}</span>;
  }
  const relative = <FormattedRelativeDateTimeTo value={calculatedDate} />;
  return (
    <span className={S.DATE_HOOK}>
      {isValidDate(calculatedDate) ? (
        <time
          dateTime={calculatedDate.toISOString()}
          title={calculatedDate.toLocaleString()}
        >
          {relative}
        </time>
      ) : (
        relative
      )}
    </span>
  );
};

const NucleonEstimation = forwardRef<HTMLDivElement, EstimationProps>(
  (
    {
      value,
      tooltip,
      tooltipConfig,
      label,
      total,
      footerButtons,
      isLoading,
      progressBarValues,
      errorMessage,
      texts: customTexts,
      calculatedDate,
      className,
      ...rest
    },
    ref,
  ) => {
    const intl = useIntl();
    const texts = useDefaultTexts(customTexts);
    const { segments, notes } = toSegments(progressBarValues);
    const loading = toLoading(isLoading);

    const allNotes: Note[] = tooltipConfig
      ? [
          ...notes,
          {
            prop: 'tooltipConfig',
            message:
              'The info tooltip takes only its content (tooltip); the configuration is dropped.',
          },
        ]
      : notes;
    const droppedKey = allNotes.map((note) => note.prop).join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
    useEffect(() => {
      for (const note of allNotes) {
        designCompatWarning('ds-estimation', note.prop, note.message);
      }
    }, [droppedKey]);

    return (
      <Estimation
        {...rest}
        ref={ref}
        className={['ds-estimation', S.WRAPPER_HOOK, S.INNER_HOOK, className]
          .filter(Boolean)
          .join(' ')}
        label={label}
        tooltip={tooltip}
        value={<span className={S.TITLE_HOOK}>{value}</span>}
        total={total}
        progress={segments}
        isLoading={loading.isLoading}
        isTotalLoading={loading.isTotalLoading}
        error={errorMessage}
        calculatedAt={toCalculatedAt(calculatedDate)}
        calculatedLabel={texts.calculated}
        loadingLabel={texts.loading}
        infoLabel={intl.formatMessage({
          id: 'DS.ESTIMATION.MORE-INFO',
          defaultMessage: 'More information',
        })}
        progressLabel={intl.formatMessage({
          id: 'DS.ESTIMATION.SPLIT',
          defaultMessage: 'Estimation split',
        })}
        actions={
          footerButtons ? (
            <S.Actions data-testid="estimation-footer">
              {footerButtons}
            </S.Actions>
          ) : undefined
        }
      />
    );
  },
);

NucleonEstimation.displayName = 'NucleonEstimation';

export default NucleonEstimation;
