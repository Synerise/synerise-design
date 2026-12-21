import '@synerise/nucleon/Progress/styles';
import '@synerise/nucleon/Text/styles';

import React, { forwardRef, useEffect, useId } from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning } from '@synerise/ds-core';
import { Progress } from '@synerise/nucleon/Progress';
import { Text } from '@synerise/nucleon/Text';

import type { ProgressProps } from '../ProgressBar.types';
import { mapProgressLook, stepValues } from './NucleonProgressBar.map';
import * as S from './NucleonProgressBar.styles';

const toBarValue = (percent: number) =>
  Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;

const NucleonProgressBar = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      description,
      label,
      steps = 1,
      width = '100%',
      customColor,
      percent = 50,
      className,
      thin = false,
      containerStyles,
      inline = false,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'data-testid': testId = 'progress-bar-container',
      ...rest
    },
    ref,
  ) => {
    const intl = useIntl();
    const id = useId();
    const labelId = `${id}-label`;
    const descriptionId = `${id}-description`;

    const look = mapProgressLook({ customColor, thin, containerStyles });
    const droppedKey = look.notes.map((note) => note.prop).join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of changed props
    useEffect(() => {
      for (const note of look.notes) {
        designCompatWarning('ds-progress-bar', note.prop, note.message);
      }
    }, [droppedKey]);

    const hasLabel = Boolean(label);
    const hasDescription = Boolean(description) && !inline;
    const percentText = `${percent}%`;
    const value = toBarValue(percent);

    const name = {
      'aria-labelledby': ariaLabelledBy ?? (hasLabel ? labelId : undefined),
      'aria-label':
        ariaLabel ??
        (ariaLabelledBy || hasLabel
          ? undefined
          : intl.formatMessage({
              id: 'DS.PROGRESS-BAR.LABEL',
              defaultMessage: 'Progress',
            })),
      'aria-describedby': hasDescription ? descriptionId : undefined,
    };
    const stepCount = Math.max(1, Math.floor(steps));

    return (
      <S.Root
        {...rest}
        ref={ref}
        $inline={inline}
        data-testid={testId}
        className={`ds-progress-bar progress-bar-container${className ? ` ${className}` : ''}`}
      >
        {hasLabel && !inline && (
          <S.Header className="ds-progress-bar-header">
            <Text
              id={labelId}
              data-testid="progress-bar-label"
              className="ds-progress-bar-label"
              size="sm"
              weight="medium"
              render={<div />}
            >
              {label}
            </Text>
            <Text
              data-testid="progress-bar-max-percent"
              className="ds-progress-bar-percent"
              size="sm"
              tone="muted"
              isNumeric
            >
              {percentText}
            </Text>
          </S.Header>
        )}
        {stepCount === 1 ? (
          <S.Bars className="ds-progress-bar-bars">
            <Progress
              {...name}
              value={value}
              tone={look.tone}
              size={look.size}
              style={{ width }}
            />
          </S.Bars>
        ) : (
          <S.Bars
            {...name}
            className="ds-progress-bar-bars"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={value}
          >
            {stepValues(value, stepCount).map((stepValue, index) => (
              <Progress
                // biome-ignore lint/suspicious/noArrayIndexKey: the steps are positional, never reordered
                key={index}
                aria-hidden="true"
                value={stepValue}
                tone={look.tone}
                size={look.size}
                style={{ width }}
              />
            ))}
          </S.Bars>
        )}
        {inline && (
          <Text
            id={hasLabel ? labelId : undefined}
            className="ds-progress-bar-value"
            size="sm"
            tone="muted"
            isNumeric={!hasLabel}
            render={<div />}
          >
            {hasLabel ? label : percentText}
          </Text>
        )}
        {hasDescription && (
          <Text
            id={descriptionId}
            data-testid="progress-bar-description"
            className="ds-progress-bar-description"
            size="sm"
            tone="muted"
            render={<div />}
          >
            {description}
          </Text>
        )}
      </S.Root>
    );
  },
);

NucleonProgressBar.displayName = 'NucleonProgressBar';

export default NucleonProgressBar;
