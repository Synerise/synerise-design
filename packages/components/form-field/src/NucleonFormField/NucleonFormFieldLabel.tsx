import '@synerise/nucleon/Label/styles';
import '@synerise/nucleon/Tooltip/styles';

import React, { useEffect } from 'react';

import { designCompatWarning, toNucleonIcon } from '@synerise/ds-core';
import { InfoFillS } from '@synerise/ds-icon';
import { Label } from '@synerise/nucleon/Label';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@synerise/nucleon/Tooltip';

import type { FormFieldLabelProps } from '../FormField.types';
import { isShown, labelTooltip } from './NucleonFormField.map';
import * as S from './NucleonFormField.styles';
import { useIsTruncated } from './useIsTruncated';

const OWNER = 'ds-form-field';

type Props = Record<string, unknown>;

/** The caller's label attributes over the trigger's, with both of any event handler pair called. */
const withCallerHandlers = (triggerProps: object, callerProps: object) => {
  const merged: Props = { ...triggerProps, ...callerProps };
  for (const [key, own] of Object.entries(triggerProps as Props)) {
    const caller = (callerProps as Props)[key];
    if (
      key.startsWith('on') &&
      typeof own === 'function' &&
      typeof caller === 'function'
    ) {
      merged[key] = (...args: unknown[]) => {
        caller(...args);
        own(...args);
      };
    }
  }
  return merged;
};

/**
 * The field's name as a Nucleon `Label` (`htmlFor` = `id`), with the info tooltip in its trailing
 * slot and, while the name is cut off, a tooltip with all of it.
 */
export const NucleonFormFieldLabel = ({
  id,
  label,
  tooltip,
  tooltipConfig,
  children,
  className,
  ...htmlAttributes
}: FormFieldLabelProps) => {
  const name = label || children;
  const info = labelTooltip(tooltip, tooltipConfig);
  const [labelRef, isTruncated] = useIsTruncated(name);

  const droppedKey = info?.dropped.join('|') ?? '';
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
  useEffect(() => {
    for (const prop of info?.dropped ?? []) {
      designCompatWarning(
        OWNER,
        `tooltipConfig.${prop}`,
        'A Nucleon tooltip takes only its words; it places and times itself.',
      );
    }
  }, [droppedKey]);

  if (!name) {
    return null;
  }

  const trailing = info && (
    <Tooltip>
      <TooltipTrigger
        render={
          <S.TooltipTrigger
            data-testid="label-tooltip-trigger"
            className={S.classNames(
              'ds-form-field-tooltip',
              S.LEGACY_HOOKS.tooltip,
            )}
          />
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
  );

  return (
    <Tooltip isDisabled={!isTruncated}>
      <TooltipTrigger
        ref={labelRef}
        render={(triggerProps) => (
          <Label
            {...withCallerHandlers(triggerProps, htmlAttributes)}
            // The trigger would name the slot; the element is still the Label.
            data-slot="label"
            htmlFor={id}
            className={S.classNames(
              'ds-form-field-label',
              S.LEGACY_HOOKS.label,
              className,
            )}
            trailing={trailing || undefined}
          >
            {name}
          </Label>
        )}
      />
      <TooltipContent>{name}</TooltipContent>
    </Tooltip>
  );
};

export default NucleonFormFieldLabel;
