import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { CodeSnippetProps } from './CodeSnippet.types';
import LegacyCodeSnippet from './LegacyCodeSnippet';
import NucleonCodeSnippet from './NucleonCodeSnippet/NucleonCodeSnippet';

/**
 * Renders the legacy snippet, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy snippet never had one.
 */
const CodeSnippet = forwardRef<HTMLElement, CodeSnippetProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonCodeSnippet {...props} ref={ref} />
  ) : (
    <LegacyCodeSnippet {...props} />
  ),
);

CodeSnippet.displayName = 'CodeSnippet';

export default CodeSnippet;
