import React, { type ReactNode, type SyntheticEvent } from 'react';

import { Tag } from '@synerise/nucleon/Tag';

import type { RawValueType, SelectProps } from '../Select.types';
import { labelText, truncateLabel } from './NucleonSelect.map';
import * as S from './NucleonSelect.styles';

type NucleonSelectTagsProps = Pick<
  SelectProps,
  'maxTagCount' | 'maxTagTextLength' | 'maxTagPlaceholder'
> & {
  values: RawValueType[];
  labelFor: (value: RawValueType) => ReactNode;
  isDisabled: boolean;
  isReadOnly: boolean;
  onRemove: (value: RawValueType) => void;
};

/** A press on a tag's ✕ must not reach the trigger, which would open the list. */
const keepRemoveFromTrigger = (event: SyntheticEvent) => {
  const target = event.target as Element;
  if (target.closest?.("[data-slot='tag-remove']")) {
    event.stopPropagation();
  }
};

/** The chosen values of a multiple select as Nucleon tags, with the legacy tag limit and hooks. */
export const NucleonSelectTags = ({
  values,
  labelFor,
  maxTagCount,
  maxTagTextLength,
  maxTagPlaceholder,
  isDisabled,
  isReadOnly,
  onRemove,
}: NucleonSelectTagsProps) => {
  const limit = typeof maxTagCount === 'number' ? maxTagCount : values.length;
  const shown = values.slice(0, limit);
  const omitted = values.slice(limit);
  const overflow =
    typeof maxTagPlaceholder === 'function'
      ? maxTagPlaceholder(
          omitted.map((value) => ({ value, label: labelFor(value) })),
        )
      : (maxTagPlaceholder ?? `+ ${omitted.length}`);

  return (
    <S.TagList className="ds-select-selection-list">
      {shown.map((value) => {
        const label = labelFor(value);
        const content = (
          <span className="ds-select-selection-item-label">
            {truncateLabel(label, maxTagTextLength)}
          </span>
        );
        if (isReadOnly || isDisabled) {
          return (
            <Tag
              key={String(value)}
              size="sm"
              isDisabled={isDisabled}
              className="ds-select-selection-item"
            >
              {content}
            </Tag>
          );
        }
        return (
          <Tag
            key={String(value)}
            size="sm"
            className="ds-select-selection-item"
            removeLabel={`Remove ${labelText(label, value)}`}
            onRemove={() => onRemove(value)}
            onPointerDown={keepRemoveFromTrigger}
            onMouseDown={keepRemoveFromTrigger}
            onClick={keepRemoveFromTrigger}
            onKeyDown={keepRemoveFromTrigger}
          >
            {content}
          </Tag>
        );
      })}
      {omitted.length > 0 && (
        <Tag
          size="sm"
          className="ds-select-selection-overflow"
          data-testid="select-tag-overflow"
        >
          {overflow}
        </Tag>
      )}
    </S.TagList>
  );
};
