import '@synerise/nucleon/GroupLabel/styles';
import '@synerise/nucleon/Separator/styles';

import React, { forwardRef, useEffect } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { GroupLabel } from '@synerise/nucleon/GroupLabel';
import { Separator } from '@synerise/nucleon/Separator';

import type { DividerProps } from '../Divider.types';
import { hasLabel, mapDividerLook } from './NucleonDivider.map';

const NucleonDivider = forwardRef<HTMLDivElement, DividerProps>(
  (
    {
      type = 'horizontal',
      dashed,
      hiddenLine,
      labelAbove,
      labelBelow,
      withSideMargin,
      marginTop,
      marginBottom,
      color,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const look = mapDividerLook({
      type,
      dashed,
      hiddenLine,
      labelAbove,
      labelBelow,
      withSideMargin,
      color,
    });
    const droppedNotes = look.notes.filter((note) => note.change === 'dropped');
    const droppedKey = droppedNotes.map((note) => note.prop).join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of dropped props
    useEffect(() => {
      for (const note of droppedNotes) {
        designCompatWarning('ds-divider', note.prop, note.message);
      }
    }, [droppedKey]);

    if (look.kind === 'none') {
      return null;
    }

    const root = {
      ...rest,
      ref,
      className: [
        'ds-divider',
        look.kind === 'label' && !look.hasRule
          ? 'ds-divider-label'
          : [
              'ds-divider-line',
              `ds-divider-${type}`,
              `ds-divider-${dashed ? 'dashed' : 'solid'}`,
            ].join(' '),
        className,
      ]
        .filter(Boolean)
        .join(' '),
      style: { marginTop, marginBottom, ...style },
    };

    if (look.kind === 'separator') {
      return (
        <Separator
          {...root}
          orientation={type}
          inset={look.inset}
          tone="default"
        />
      );
    }

    const [firstLabel, secondLabel] = [labelAbove, labelBelow].filter(hasLabel);
    return (
      <>
        <GroupLabel
          {...root}
          inset="section"
          hasRule={look.hasRule}
          render={<h6 />}
        >
          {firstLabel}
        </GroupLabel>
        {secondLabel !== undefined && (
          <GroupLabel inset="section" hasRule={false} render={<h6 />}>
            {secondLabel}
          </GroupLabel>
        )}
      </>
    );
  },
);

NucleonDivider.displayName = 'NucleonDivider';

export default NucleonDivider;
