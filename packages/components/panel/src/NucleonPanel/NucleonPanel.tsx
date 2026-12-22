import '@synerise/nucleon/Surface/styles';

import React, { forwardRef, useEffect, useRef } from 'react';
import { useTheme } from 'styled-components';

import { designCompatWarning } from '@synerise/ds-core';
import { Box, type BoxProps } from '@synerise/ds-flex-box';
import { FormFieldLabel } from '@synerise/ds-form-field';
import { Surface } from '@synerise/nucleon/Surface';

import * as S from '../Panel.styles';
import type { PanelProps } from '../Panel.types';
import {
  COLOUR_KEYS,
  droppedNotes,
  type Note,
  PADDING_KEYS,
  toSurfacePadding,
} from './NucleonPanel.map';

const OWNER = 'ds-panel';

/** Warns once per dropped prop, again only when the set of notes changes. */
const useNotes = (notes: Note[]) => {
  const key = notes.map((note) => note.prop).join('|');
  const notesRef = useRef(notes);
  notesRef.current = notes;
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-warn only when the set of dropped props changes
  useEffect(() => {
    for (const note of notesRef.current) {
      designCompatWarning(OWNER, note.prop, note.message);
    }
  }, [key]);
};

/** Splits off the props the surface replaces; what is left lands on the surface as Box props. */
const splitBoxProps = (props: Omit<PanelProps, 'children'>) => {
  const paddingProps: Partial<Record<keyof BoxProps, unknown>> = {};
  const boxProps: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if ((PADDING_KEYS as string[]).includes(key)) {
      paddingProps[key as keyof BoxProps] = value;
    } else if (!(COLOUR_KEYS as readonly string[]).includes(key)) {
      boxProps[key] = value;
    }
  }
  return { paddingProps, boxProps: boxProps as BoxProps };
};

const NucleonPanel = forwardRef<HTMLDivElement, PanelProps>(
  (
    {
      children,
      label,
      tooltip,
      tooltipConfig,
      className,
      style,
      radius,
      greyBackground,
      ...props
    },
    ref,
  ) => {
    const theme = useTheme() as { space?: number[] } | undefined;
    const { paddingProps, boxProps } = splitBoxProps(props);
    const { padding, note } = toSurfacePadding(paddingProps, theme?.space);
    useNotes([
      ...droppedNotes({ ...props, radius, greyBackground }),
      ...(note ? [note] : []),
    ]);

    return (
      <S.PanelContainer ref={ref} className={className} style={style}>
        {label && (
          <FormFieldLabel
            label={label}
            tooltip={tooltip}
            tooltipConfig={tooltipConfig}
          />
        )}
        {/* A Box, so the caller's margins, size and layout props still apply. */}
        <Surface kind="panel" padding={padding} render={<Box {...boxProps} />}>
          {children}
        </Surface>
      </S.PanelContainer>
    );
  },
);

export default NucleonPanel;
