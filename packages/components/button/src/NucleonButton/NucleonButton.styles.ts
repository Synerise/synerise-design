import styled, { css } from 'styled-components';

import { toCssSize } from '@synerise/ds-utils';
import NucleonButtonBase from '@synerise/nucleon/Button';

type AdapterStyleProps = {
  $fluidMinWidth?: string | number;
};

// `&&` outranks Nucleon's one-class `.root:where(...)` rules whichever stylesheet loads last.
export const Button = styled(NucleonButtonBase)<AdapterStyleProps>`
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

export const Label = styled.span`
  display: contents;
`;
