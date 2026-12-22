import React, { useMemo } from 'react';

import { LegacyDesignScope, withOuterDesign } from '@synerise/ds-core';

import LegacySlider from '../LegacySlider';
import type {
  AllocationConfig,
  AllocationSliderProps,
  DefaultSliderProps,
  HandlerConfig,
  RangeSliderProps,
  SliderMarks,
} from '../Slider.types';
import { isMarksObjType } from '../utils/Slider.utils';

const scopedMarks = (marks?: SliderMarks): SliderMarks | undefined =>
  marks &&
  Object.fromEntries(
    Object.entries(marks).map(([key, mark]) => [
      key,
      isMarksObjType(mark)
        ? { ...mark, label: withOuterDesign(mark.label) }
        : withOuterDesign(mark),
    ]),
  );

/**
 * inverted and reverse have no Nucleon counterpart: the legacy slider renders in a legacy scope,
 * and the caller's label, description, marks and formatted values get the outer design back.
 */
export const NucleonLegacyValueSlider = (
  props: DefaultSliderProps | RangeSliderProps,
) => {
  const { label, description, marks, tipFormatter } = props;
  const marksInScope = useMemo(() => scopedMarks(marks), [marks]);
  const formatterInScope = useMemo(
    () =>
      tipFormatter &&
      ((value?: number) => withOuterDesign(tipFormatter(value))),
    [tipFormatter],
  );

  return (
    <LegacyDesignScope>
      <LegacySlider
        {...props}
        label={withOuterDesign(label)}
        description={withOuterDesign(description)}
        marks={marksInScope}
        tipFormatter={formatterInScope}
      />
    </LegacyDesignScope>
  );
};

const scopedHandlers = (handlers?: HandlerConfig): HandlerConfig | undefined =>
  handlers &&
  Object.fromEntries(
    Object.entries(handlers).map(([key, handler]) => [
      key,
      handler.blockedTooltipProps
        ? {
            ...handler,
            blockedTooltipProps: {
              ...handler.blockedTooltipProps,
              title: withOuterDesign(handler.blockedTooltipProps.title),
              description: withOuterDesign(
                handler.blockedTooltipProps.description,
              ),
            },
          }
        : handler,
    ]),
  );

/**
 * Nucleon has no allocation bar (batch decision): the legacy allocation slider renders in a legacy
 * scope. The variants' names and tab letters go back to the outer design, and onAllocationChange
 * hands the caller's own name / tabLetter back, so form state never holds a scope wrapper.
 */
export const NucleonAllocationSlider = (props: AllocationSliderProps) => {
  const { allocationConfig, handlers, label, description } = props;

  const { variants, onAllocationChange } = allocationConfig;
  // Its own memo: a stable variants array stays stable, which the legacy slider's state follows.
  const variantsInScope = useMemo(
    () =>
      variants?.map((variant) => ({
        ...variant,
        name: withOuterDesign(variant.name),
        tabLetter: withOuterDesign(variant.tabLetter),
      })),
    [variants],
  );

  const configInScope = useMemo(
    (): AllocationConfig => ({
      ...allocationConfig,
      controlGroupLabel: withOuterDesign(allocationConfig.controlGroupLabel),
      controlGroupTooltip: withOuterDesign(
        allocationConfig.controlGroupTooltip,
      ),
      variants: variantsInScope,
      onAllocationChange:
        onAllocationChange &&
        ((changed) =>
          onAllocationChange(
            changed?.map((variant, index) => {
              const original = variants?.[index];
              return original
                ? {
                    ...variant,
                    name: original.name,
                    tabLetter: original.tabLetter,
                  }
                : variant;
            }),
          )),
    }),
    [allocationConfig, variants, variantsInScope, onAllocationChange],
  );

  const handlersInScope = useMemo(() => scopedHandlers(handlers), [handlers]);

  return (
    <LegacyDesignScope>
      <LegacySlider
        {...props}
        label={withOuterDesign(label)}
        description={withOuterDesign(description)}
        allocationConfig={configInScope}
        handlers={handlersInScope}
      />
    </LegacyDesignScope>
  );
};
