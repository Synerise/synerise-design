import styled, {
  css,
  type DefaultTheme,
  type StyledComponent,
} from 'styled-components';

import { Field } from '@synerise/nucleon/Field';

type AutoResizeBounds = { minWidth: string; maxWidth?: string };

/** The legacy root's width, which call sites lay their forms out by: 200 px, or the slot with autoResize. */
export const Root = styled.div<{ $autoResize?: boolean }>`
  width: ${(props) => (props.$autoResize ? '100%' : '200px')};
`;

/**
 * With `autoResize` the box shrinks to its text: the sizer hook writes the control's content
 * width, and the box keeps between the bounds.
 */
// Annotated: the inferred type names Base UI's RenderProp, which the d.ts cannot reference.
export const Box: StyledComponent<
  typeof Field,
  DefaultTheme,
  { $autoResize?: boolean; $bounds?: AutoResizeBounds }
> = styled(Field)<{ $autoResize?: boolean; $bounds?: AutoResizeBounds }>`
  ${(props) =>
    props.$autoResize &&
    css`
      && {
        display: inline-flex;
        width: auto;
        min-width: ${props.$bounds?.minWidth ?? '0'};
        max-width: ${props.$bounds?.maxWidth ?? 'none'};
        vertical-align: top;
      }

      && > [data-slot='field-control'] {
        box-sizing: content-box;
        flex: 1 1 auto;
      }
    `}
`;
