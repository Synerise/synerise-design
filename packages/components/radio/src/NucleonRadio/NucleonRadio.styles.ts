import styled, {
  css,
  type DefaultTheme,
  type StyledComponent,
} from 'styled-components';

import { RadioGroup } from '@synerise/nucleon/Radio';
import {
  ToggleGroup as NucleonToggleGroup,
  Toggle,
} from '@synerise/nucleon/Toggle';

/** `fullWidth`: the options in one full-width row, equal widths, Nucleon's horizontal gap. */
export const Group = styled(RadioGroup)<{ $isRow: boolean }>`
  ${(props) =>
    props.$isRow &&
    css`
      && {
        flex-direction: row;
        width: 100%;
        gap: var(--nucleon-space-4);
      }

      && > * {
        flex: 1 1 0%;
        min-width: 0;
      }
    `}
`;

/** Carries the legacy `ds-radio-box` hooks around the circle without a box of its own. */
export const RadioBox = styled.span`
  display: contents;
`;

/** Nucleon's small-icon step: a 24 px glyph would make the title's 18 px line taller. */
export const InfoTrigger = styled.span`
  display: inline-flex;
  --nc-icon-size: 16px;
`;

type FullWidth = { $fullWidth?: boolean };

/** A button-style group: Nucleon's segment track; `fullWidth` stretches it and its cells. */
// Annotated: the inferred type names Base UI's RenderProp, which the d.ts cannot reference.
export const ToggleGroup: StyledComponent<
  typeof NucleonToggleGroup,
  DefaultTheme,
  FullWidth
> = styled(NucleonToggleGroup)<FullWidth>`
  ${(props) =>
    props.$fullWidth &&
    css`
      && {
        width: 100%;
      }
    `}
`;

/** One segmented option. */
export const RadioToggle: StyledComponent<typeof Toggle, DefaultTheme> = styled(
  Toggle,
)``;
