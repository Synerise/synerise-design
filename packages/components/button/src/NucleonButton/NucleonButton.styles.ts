import styled, { css } from 'styled-components';

import { toCssSize } from '@synerise/ds-utils';
import NucleonButtonBase from '@synerise/nucleon/Button';
import NucleonSlotButton from '@synerise/nucleon/SlotButton';
import NucleonToggle from '@synerise/nucleon/Toggle';

type AdapterStyleProps = {
  $fluidMinWidth?: string | number;
};

/** The adapter rules every Nucleon button-like root shares (Button, ButtonToggle). */
const adapterRules = css<AdapterStyleProps>`
  && {
    &.ds-button-block {
      width: 100%;
    }
    &[data-group-variant='left-rounded'] {
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
    }
    &[data-group-variant='right-rounded'] {
      border-top-left-radius: 0;
      border-bottom-left-radius: 0;
    }
    &[data-group-variant='squared'] {
      border-radius: 0;
    }
    &.read-only {
      pointer-events: none;
    }
    ${(props) =>
      props.$fluidMinWidth !== undefined &&
      css`
        min-width: ${toCssSize(props.$fluidMinWidth)};
      `}
  }

  /* The label wrapper and Nucleon's label run step aside, so icons and text stay flex items. */
  && [data-slot='button-label'] {
    display: contents;
  }

  /* Icon-side padding on the side where an icon is the edge item. The tag and the loading marker
     sit in a trailing button-trail span, so an icon just before it still counts as the end edge.
     :has() sits in :where(), as in Nucleon's own CSS: jsdom then skips it on ids it cannot parse. */
  &&:where([data-size='sm'], [data-size='md'], [data-size='lg']) {
    &:where(:has(.ds-button-label > [data-slot='icon']:first-child)) {
      padding-inline-start: var(--nucleon-space-2);
    }
    &:where(
        :has(
          .ds-button-label > [data-slot='icon']:last-child,
          .ds-button-label > [data-slot='icon'] + [data-slot='button-trail']
        )
      ) {
      padding-inline-end: var(--nucleon-space-2);
    }
  }
`;

// `&&` outranks Nucleon's one-class `.root:where(...)` rules whichever stylesheet loads last.
export const Button = styled(NucleonButtonBase)<AdapterStyleProps>`
  ${adapterRules}
`;

export const ButtonToggle = styled(NucleonToggle)<AdapterStyleProps>`
  ${adapterRules}

  /* Toggle wraps the label span in its own label run; it steps aside too, so the separator and
     icons stay flex items of the toggle. */
  && [data-slot='toggle-label'] {
    display: contents;
  }

  /* A segment grows to share a toggle group's track; on its own it keeps its width, or a flex
     column around it would stretch it to the column's height. */
  &&:where([data-variant='segment']):not([data-slot='toggle-group'] *) {
    flex: 0 0 auto;
  }
`;

/**
 * Creator's 48 px tile. `block` fills the row; a full-width row keeps its words centred unless
 * `labelAlign="left"`, which is Nucleon's start.
 */
export const Creator = styled(NucleonSlotButton)`
  && {
    &.ds-button-creator-block {
      width: 100%;
    }
    &.ds-button-creator-block[data-label-align='center'] {
      justify-content: center;
    }
  }
`;

export const Label = styled.span`
  display: contents;
`;
