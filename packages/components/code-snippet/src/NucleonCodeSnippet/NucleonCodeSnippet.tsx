import '@synerise/nucleon/Code/styles';
import '@synerise/nucleon/InlineCode/styles';

import React, { forwardRef, useEffect } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { Code } from '@synerise/nucleon/Code';
import { InlineCode } from '@synerise/nucleon/InlineCode';

import { type CodeSnippetProps, CodeSnippetType } from '../CodeSnippet.types';
import { mapCodeSnippet } from './NucleonCodeSnippet.map';

/** The data-* / aria-* attributes a call site passed past the typed props. */
const pickAttributes = (props: object) =>
  Object.fromEntries(
    Object.entries(props).filter(([key]) => /^(data|aria)-/.test(key)),
  );

const rootClassName = (type: string, className?: string) =>
  ['ds-code-snippet', `ds-code-snippet-${type}`, className]
    .filter(Boolean)
    .join(' ');

/** CodeSnippet under `DSProvider design="nucleon"`: Nucleon InlineCode, or Code as a line or a block. */
const NucleonCodeSnippet = forwardRef<HTMLElement, CodeSnippetProps>(
  ({ className, style, ...props }, ref) => {
    const rest = pickAttributes(props);
    const mapped = mapCodeSnippet(props);
    const droppedKey = mapped.notes.map((note) => note.prop).join('|');
    // biome-ignore lint/correctness/useExhaustiveDependencies: warn once per set of changed props
    useEffect(() => {
      for (const note of mapped.notes) {
        designCompatWarning('ds-code-snippet', note.prop, note.message);
      }
    }, [droppedKey]);

    if (mapped.kind === 'inline') {
      return (
        <InlineCode
          {...rest}
          ref={ref}
          className={rootClassName(CodeSnippetType.INLINE, className)}
          style={style}
        >
          {mapped.code}
        </InlineCode>
      );
    }

    return (
      <Code
        {...rest}
        {...mapped.codeProps}
        ref={ref as React.Ref<HTMLDivElement>}
        className={rootClassName(
          mapped.codeProps.variant === 'line'
            ? CodeSnippetType.SINGLE_LINE
            : CodeSnippetType.MULTI_LINE,
          className,
        )}
        style={style}
      />
    );
  },
);

NucleonCodeSnippet.displayName = 'NucleonCodeSnippet';

export default NucleonCodeSnippet;
