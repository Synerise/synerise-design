import '@synerise/nucleon/Tag/styles';

import React, {
  type ComponentPropsWithoutRef,
  forwardRef,
  type Ref,
  useEffect,
} from 'react';

import { designCompatWarning, LegacyDesignScope } from '@synerise/ds-core';
import { Tag } from '@synerise/nucleon/Tag';

import LegacyStatus from '../LegacyStatus';
import type { StatusProps } from '../Status.types';
import { mapStatusLook } from './NucleonStatus.map';

/** A status as Nucleon's small outline tag in a feedback tone. */
const NucleonStatus = forwardRef<HTMLDivElement, StatusProps>((props, ref) => {
  const { type, label, color, dashed, onClick, className, ...rest } = props;
  const look = mapStatusLook({ type, color, dashed });
  const notesKey = look.notes.map((note) => note.prop).join('|');
  // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of noted props
  useEffect(() => {
    for (const note of look.notes) {
      designCompatWarning('ds-status', note.prop, note.message);
    }
  }, [notesKey]);

  if (look.useLegacy) {
    return (
      <LegacyDesignScope>
        <LegacyStatus {...props} ref={ref} />
      </LegacyDesignScope>
    );
  }
  const tagProps = {
    // The legacy root is a ds-tag, whose test id E2E suites query; a caller's own id still wins.
    'data-testid': 'tag',
    ...(rest as ComponentPropsWithoutRef<'span'>),
    // The legacy ref type is kept for callers; the element is the tag's span (or button).
    ref: ref as unknown as Ref<HTMLSpanElement>,
    size: 'sm',
    variant: 'outline',
    tone: look.tone,
    className: className ? `ds-tag ds-status ${className}` : 'ds-tag ds-status',
  } as const;
  return onClick ? (
    <Tag {...tagProps} render={<button type="button" />} onClick={onClick}>
      {label}
    </Tag>
  ) : (
    <Tag {...tagProps}>{label}</Tag>
  );
});

NucleonStatus.displayName = 'NucleonStatus';

export default NucleonStatus;
