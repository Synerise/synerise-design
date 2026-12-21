import styled, { css } from 'styled-components';

import { RadioGroup } from '@synerise/nucleon/Radio';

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
