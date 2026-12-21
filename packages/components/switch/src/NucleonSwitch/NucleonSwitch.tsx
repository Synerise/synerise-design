import '@synerise/nucleon/Choice/styles';
import '@synerise/nucleon/Tooltip/styles';

import classNames from 'classnames';
import React, { forwardRef, useEffect } from 'react';

import { designCompatWarning, toNucleonIcon } from '@synerise/ds-core';
import { InfoFillS } from '@synerise/ds-icon';
import { Choice } from '@synerise/nucleon/Choice';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@synerise/nucleon/Tooltip';

import type { Props } from '../Switch.types';
import NucleonRawSwitch from './NucleonRawSwitch';
import { isShown, labelTooltip } from './NucleonSwitch.map';
import * as S from './NucleonSwitch.styles';

const OWNER = 'ds-switch';

/**
 * The switch row as a Nucleon `Choice` (control at the start, label, description and error beside
 * it) inside the legacy `div.ds-switch` root. With nothing to say beside it, the root holds the
 * bare switch. Toggle props (style and test ids included) go to the switch button, as before.
 */
const NucleonSwitch = forwardRef<HTMLDivElement, Props>(
  (
    {
      errorText,
      label,
      description,
      withFormElementMargin,
      tooltipIcon: _tooltipIcon,
      tooltip,
      className,
      tooltipConfig,
      ...rawSwitchProps
    },
    ref,
  ) => {
    const info = labelTooltip(tooltip, tooltipConfig);
    const droppedTooltipKeys = info?.dropped.join(', ') ?? '';

    useEffect(() => {
      if (droppedTooltipKeys) {
        designCompatWarning(
          OWNER,
          'tooltipConfig',
          `A Nucleon tooltip shows only its title and description; ${droppedTooltipKeys} dropped.`,
        );
      }
    }, [droppedTooltipKeys]);

    const hasError = isShown(errorText);
    const toggle = (
      <NucleonRawSwitch
        {...rawSwitchProps}
        className={hasError ? 'error' : undefined}
      />
    );
    const hasRow =
      isShown(label) || isShown(description) || hasError || Boolean(info);

    return (
      <S.Root
        ref={ref}
        className={classNames('ds-switch', className)}
        $formElementMargin={Boolean(withFormElementMargin)}
      >
        {hasRow ? (
          <Choice
            label={<span className="switch-label">{label}</span>}
            labelTrailing={
              info && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <S.TooltipTrigger data-testid="label-tooltip-trigger" />
                    }
                  >
                    {toNucleonIcon(<InfoFillS />, OWNER)}
                  </TooltipTrigger>
                  <TooltipContent>
                    {info.title}
                    {isShown(info.title) && isShown(info.description) && <br />}
                    {info.description}
                  </TooltipContent>
                </Tooltip>
              )
            }
            description={
              isShown(description) ? (
                <span className="switch-description">{description}</span>
              ) : undefined
            }
            error={hasError ? errorText : undefined}
            isDisabled={Boolean(
              rawSwitchProps.disabled || rawSwitchProps.loading,
            )}
          >
            {toggle}
          </Choice>
        ) : (
          toggle
        )}
      </S.Root>
    );
  },
);

NucleonSwitch.displayName = 'NucleonSwitch';

export default NucleonSwitch;
