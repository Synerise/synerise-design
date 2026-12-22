import styled, {
  type DefaultTheme,
  type StyledComponent,
} from 'styled-components';

import { Text } from '@synerise/nucleon/Text';

// Annotated: the inferred type names Base UI's RenderProp, which the d.ts cannot reference.
type StyledText<Props extends object = object> = StyledComponent<
  typeof Text,
  DefaultTheme,
  Props
>;

/** Legacy's block span: the element stays a span, so any content still nests validly. */
export const Paragraph: StyledText = styled(Text)`
  display: block;
`;

/**
 * Title's bottom gap is part of its API (`withoutMargin` switches it off at the call site).
 * `&&` outranks Nucleon's `margin: 0` reset whatever order the stylesheets load in.
 */
export const Title: StyledText<{ $withoutMargin: boolean }> = styled(Text)<{
  $withoutMargin: boolean;
}>`
  && {
    margin-block-end: ${({ $withoutMargin }) => ($withoutMargin ? '0' : '0.5em')};
  }
`;
