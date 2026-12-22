import styled, {
  css,
  type DefaultTheme,
  type StyledComponent,
} from 'styled-components';

import { Field } from '@synerise/nucleon/Field';

type AutoResizeBounds = { minWidth: string; maxWidth?: string };

/** The root keeps the legacy gap under the field, which call sites space their forms by. */
export const Root = styled.div<{ $resetMargin?: boolean }>`
  margin: ${(props) => (props.$resetMargin ? '0' : '0 0 16px 0')};
`;

/** Around the box, so the expanded textarea can lie over it. */
export const BoxWrapper = styled.div`
  position: relative;
`;

/**
 * With `autoResize` the box shrinks to its text: the sizer hook writes the control's content
 * width, and the box keeps between the bounds.
 */
// Annotated: the inferred type names Base UI's RenderProp, which the d.ts cannot reference.
export const Box: StyledComponent<
  typeof Field,
  DefaultTheme,
  { $autoResize?: AutoResizeBounds }
> = styled(Field)<{ $autoResize?: AutoResizeBounds }>`
  ${(props) =>
    props.$autoResize &&
    css`
      && {
        display: inline-flex;
        width: auto;
        min-width: ${props.$autoResize.minWidth};
        max-width: ${props.$autoResize.maxWidth ?? 'none'};
        vertical-align: top;
      }

      && > [data-slot='field-control'] {
        box-sizing: content-box;
        flex: 1 1 auto;
      }
    `}
`;

/** The expanded textarea, laid over the one-line box. */
export const ExpandOverlay = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: 1;
  min-width: 282px;

  & > [data-slot='field'] {
    background-color: var(--nucleon-background);
  }
`;
