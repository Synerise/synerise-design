import '@synerise/nucleon/Text/styles';

import classNames from 'classnames';
import React, { type ComponentProps, forwardRef } from 'react';

import type { Paragraph as LegacyParagraph } from '../LegacyParagraph';
import { mapTextSize } from './NucleonTypography.map';
import * as S from './NucleonTypography.styles';

type ParagraphProps = ComponentProps<typeof LegacyParagraph>;

/** ds-typography's Paragraph on Nucleon Text: a block span.ds-paragraph. */
export const NucleonParagraph = forwardRef<HTMLSpanElement, ParagraphProps>(
  ({ size, className, children, ...rest }, ref) => (
    <S.Paragraph
      {...rest}
      ref={ref}
      size={mapTextSize(size)}
      tone="inherit"
      className={classNames('ds-paragraph', className)}
    >
      {children}
    </S.Paragraph>
  ),
);

NucleonParagraph.displayName = 'NucleonParagraph';
