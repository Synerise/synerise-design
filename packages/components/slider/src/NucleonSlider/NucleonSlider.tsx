import '@synerise/nucleon/Description/styles';
import '@synerise/nucleon/Slider/styles';

import React, { type CSSProperties, useEffect, useId, useState } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { Description } from '@synerise/nucleon/Description';
import {
  Slider as NucleonSliderPrimitive,
  type SliderValue,
} from '@synerise/nucleon/Slider';

import type {
  DefaultSliderProps,
  RangeSliderProps,
  SliderProps,
} from '../Slider.types';
import {
  NucleonAllocationSlider,
  NucleonLegacyValueSlider,
} from './NucleonLegacySlider';
import {
  fractionOf,
  isAllocationProps,
  isRangeProps,
  needsLegacySlider,
  placeMarks,
  seedValue,
  sliderSize,
  THUMB_SIZE,
  toArray,
  toNumber,
  toTones,
  toValueText,
  valueKey,
} from './NucleonSlider.map';
import * as S from './NucleonSlider.styles';

const at = (fraction: number) => ({ '--slider-at': fraction }) as CSSProperties;

const NucleonValueSlider = (props: DefaultSliderProps | RangeSliderProps) => {
  const {
    label,
    description,
    disabled,
    thick,
    dots,
    marks,
    tipFormatter,
    tracksColorMap,
    min = 0,
    max = 100,
    step = 1,
  } = props;
  const isRange = isRangeProps(props);

  // Legacy kept its own value, seeded from `value` and re-synced when `value` changes, so a slider
  // whose parent only listens to onAfterChange still moves while dragging. The adapter does too.
  const seeded = seedValue(props, min, max);
  const seededKey = valueKey(seeded);
  const [value, setValue] = useState<SliderValue>(seeded);
  const [syncedKey, setSyncedKey] = useState(seededKey);
  if (seededKey !== syncedKey) {
    setSyncedKey(seededKey);
    setValue(seeded);
  }

  const values = toArray(value);
  const size = sliderSize(thick);
  const { tones, unmatched } = toTones(
    tracksColorMap,
    Math.max(1, values.length - 1),
  );
  const descriptionId = useId();
  const formatValue =
    typeof tipFormatter === 'function' ? tipFormatter : undefined;
  const unmatchedColors = unmatched.join(', ');

  useEffect(() => {
    if (dots) {
      designCompatWarning(
        'Slider',
        'dots',
        'Nucleon Slider has no step dots; the thumbs still snap to the steps.',
      );
    }
  }, [dots]);

  useEffect(() => {
    if (unmatchedColors) {
      designCompatWarning(
        'Slider',
        'tracksColorMap',
        `no Nucleon tone matches ${unmatchedColors}; primary is used.`,
      );
    }
  }, [unmatchedColors]);

  const emit = (next: SliderValue, commit: boolean) => {
    if (isRangeProps(props)) {
      (commit ? props.onAfterChange : props.onChange)?.(toArray(next));
    } else {
      (commit ? props.onAfterChange : props.onChange)?.(toNumber(next));
    }
  };

  const handleValueChange = (next: SliderValue) => {
    setValue(next);
    emit(next, false);
  };

  return (
    <S.Root>
      <NucleonSliderPrimitive
        size={size}
        value={isRange ? values : values[0]}
        min={min}
        max={max}
        step={step}
        isDisabled={Boolean(disabled)}
        hasThumbValues={tipFormatter === undefined}
        onValueChange={handleValueChange}
        onValueCommitted={(next) => emit(next, true)}
        {...(label != null && { label })}
        {...(tones && { tones })}
        {...(description != null && { 'aria-describedby': descriptionId })}
        {...(formatValue && {
          getAriaValueText: (formatted: string, thumbValue: number) =>
            toValueText(formatValue(thumbValue)) ?? formatted,
        })}
      />
      {formatValue && (
        <S.ThumbValues
          $thumb={THUMB_SIZE[size]}
          aria-hidden="true"
          data-testid="ds-slider-values"
        >
          {values.map((thumbValue, index) => (
            <S.ThumbValue
              // biome-ignore lint/suspicious/noArrayIndexKey: a value is its thumb's index
              key={index}
              style={at(fractionOf(thumbValue, min, max))}
            >
              {formatValue(thumbValue)}
            </S.ThumbValue>
          ))}
        </S.ThumbValues>
      )}
      {marks && (
        <S.Marks $thumb={THUMB_SIZE[size]} data-testid="ds-slider-marks">
          {placeMarks(marks, min, max).map((mark) => (
            <S.Mark
              key={mark.key}
              data-edge={
                mark.at === 0 ? 'start' : mark.at === 1 ? 'end' : undefined
              }
              style={{ ...mark.style, ...at(mark.at) }}
            >
              {mark.label}
            </S.Mark>
          ))}
        </S.Marks>
      )}
      {description != null && (
        <Description id={descriptionId}>{description}</Description>
      )}
    </S.Root>
  );
};

/**
 * The Nucleon slider for one value or a range. Allocation, inverted and reverse sliders have no
 * Nucleon counterpart and render the legacy slider in a legacy scope.
 */
const NucleonSlider = (props: SliderProps) => {
  if (isAllocationProps(props)) {
    return <NucleonAllocationSlider {...props} />;
  }
  if (needsLegacySlider(props)) {
    return <NucleonLegacyValueSlider {...props} />;
  }
  return <NucleonValueSlider {...props} />;
};

export default NucleonSlider;
