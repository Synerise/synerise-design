import '@synerise/nucleon/Separator/styles';
import '@synerise/nucleon/Toggle/styles';

import React, { forwardRef, useEffect } from 'react';

import {
  designCompatWarning,
  toNucleonIcon,
  tooltipTitle,
} from '@synerise/ds-core';
import Tooltip from '@synerise/ds-tooltip';

import { getButtonClassHooks } from '../BaseButton.utils';
import { ButtonMode } from '../Button.types';
import type { ButtonToggleProps } from '../ButtonToggle/ButtonToggle.types';
import {
  toNucleonContent,
  withSplit,
  wrapLabelRuns,
} from './NucleonButton.content';
import { mapButtonLook } from './NucleonButton.map';
import * as S from './NucleonButton.styles';
import {
  DROPPED_TOGGLE_PROPS,
  legacyToggleType,
  toToggleVariant,
} from './NucleonParts.map';

/** ButtonToggle as Nucleon's Toggle. See BUTTON_TOGGLE_MAPPING in NucleonParts.map.ts. */
const NucleonButtonToggle = forwardRef<HTMLButtonElement, ButtonToggleProps>(
  (
    {
      activated,
      type,
      mode,
      size,
      groupVariant,
      block,
      disabled,
      readOnly,
      icon,
      tooltipProps,
      fluidMinWidth,
      htmlType = 'button',
      className,
      children,
      loading,
      tagProps,
      href,
      error,
      iconColor,
      value,
      ...rest
    },
    ref,
  ) => {
    const given = { loading, tagProps, href, error, iconColor };
    const dropped = DROPPED_TOGGLE_PROPS.filter(
      (prop) => given[prop] !== undefined && given[prop] !== false,
    );
    const { title, dropped: droppedTooltipProps } = tooltipTitle(tooltipProps);
    const droppedKey = [...dropped, ...droppedTooltipProps].join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
    useEffect(() => {
      for (const prop of dropped) {
        designCompatWarning(
          'ds-button',
          `ButtonToggle ${prop}`,
          'A Nucleon toggle has no counterpart; it is ignored.',
        );
      }
      if (droppedTooltipProps.length > 0) {
        designCompatWarning(
          'ds-button',
          'ButtonToggle tooltipProps',
          `Only the title is shown; ${droppedTooltipProps.join(', ')} are dropped.`,
        );
      }
    }, [droppedKey]);

    const iconNode = toNucleonIcon(icon, 'ds-button');
    const rootClassName = [
      ...getButtonClassHooks({
        type: legacyToggleType({ type, activated }),
        size,
        block,
        isLoading: false,
      }),
      'ds-button',
      mode,
      className,
      readOnly && 'read-only',
    ]
      .filter(Boolean)
      .join(' ');

    const toggle = (
      <S.ButtonToggle
        {...rest}
        ref={ref}
        type={htmlType}
        value={value === undefined ? undefined : String(value)}
        className={rootClassName}
        variant={toToggleVariant(type)}
        size={mapButtonLook({ mode, size }).size}
        isPressed={Boolean(activated)}
        isDisabled={disabled}
        $fluidMinWidth={fluidMinWidth}
        data-group-variant={groupVariant}
      >
        <S.Label className="ds-button-label" data-testid="ds-button-label">
          {wrapLabelRuns([
            mode !== ButtonMode.LABEL_ICON && iconNode,
            ...withSplit(toNucleonContent(children), mode),
            mode === ButtonMode.LABEL_ICON && iconNode,
          ])}
        </S.Label>
      </S.ButtonToggle>
    );

    return title ? <Tooltip title={title}>{toggle}</Tooltip> : toggle;
  },
);

NucleonButtonToggle.displayName = 'NucleonButtonToggle';

export default NucleonButtonToggle;
