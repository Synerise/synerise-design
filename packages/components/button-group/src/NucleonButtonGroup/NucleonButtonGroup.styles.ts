import styled, {
  css,
  type DefaultTheme,
  type StyledComponent,
} from 'styled-components';

import { Actions as NucleonActions } from '@synerise/nucleon/Actions';
import { ToggleGroup as NucleonToggleGroup } from '@synerise/nucleon/Toggle';

type FullWidth = { $fullWidth?: boolean };

/** The ds-button-group wrapper: the row with its title above and description below. */
export const Group = styled.div<FullWidth>`
  display: flex;
  flex-direction: column;
  gap: var(--nucleon-space-2);
  ${(props) =>
    props.$fullWidth &&
    css`
      width: 100%;
    `}
`;

const fillRow = css`
  width: 100%;
  & > * {
    flex: 1 1 0%;
  }
`;

// `&&` outranks Nucleon's one-class `.root:where(...)` rules whichever stylesheet loads last.
// Annotated: the inferred types name Base UI's RenderProp, which the d.ts cannot reference.
export const Actions: StyledComponent<
  typeof NucleonActions,
  DefaultTheme,
  FullWidth
> = styled(NucleonActions)<FullWidth>`
  && {
    &[data-position='center'] {
      justify-content: center;
    }
    ${(props) => props.$fullWidth && fillRow}
  }
`;

/** A toggle group keeps its own width; buttonsPosition places it in the row, as legacy did. */
export const ToggleGroup: StyledComponent<
  typeof NucleonToggleGroup,
  DefaultTheme,
  FullWidth
> = styled(NucleonToggleGroup)<FullWidth>`
  && {
    &[data-position='left'] {
      align-self: flex-start;
    }
    &[data-position='center'] {
      align-self: center;
    }
    &[data-position='right'] {
      align-self: flex-end;
    }
    ${(props) => props.$fullWidth && fillRow}
  }
`;
