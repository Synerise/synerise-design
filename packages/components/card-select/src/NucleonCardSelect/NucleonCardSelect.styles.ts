import styled, { css } from 'styled-components';

import {
  Aside,
  CardWrapper,
  Description,
  IconWrapper,
  Container as LegacyContainer,
  Main,
  TickIcon,
  Title,
} from '../CardSelect.styles';
import { CardSelectGroupWrapper } from '../CardSelectGroup/CardSelectGroup.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const staticClass = (component: object) => String(component).slice(1);

/**
 * The legacy class hooks, and the legacy parts' static styled-components classes without their CSS:
 * selectors on `.ds-card-select*` and on the deep-imported styles (widths on CardWrapper, Description's
 * max-width) still reach the parts that take their place.
 */
export const HOOKS = {
  wrapper: `ds-card-select-wrapper ${staticClass(CardWrapper)}`,
  container: `ds-card-select ${staticClass(LegacyContainer)}`,
  control: `ds-card-select-tick ${staticClass(Aside)} ${staticClass(TickIcon)}`,
  icon: staticClass(IconWrapper),
  main: staticClass(Main),
  title: staticClass(Title),
  description: staticClass(Description),
  group: staticClass(CardSelectGroupWrapper),
};

const fill = css`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

/** The two legacy divs around Nucleon's card: they only pass the caller's width and height on. */
export const Wrapper = styled.div<{ $stretch?: boolean }>`
  ${fill}
  ${(props) => props.$stretch && 'height: 100%;'}
`;

export const Container = styled.div<{ $stretch?: boolean }>`
  ${fill}
  flex: 1;

  > [data-slot='card-select'] {
    flex: 1;
    ${(props) => props.$stretch && 'height: 100%;'}
  }

  /* Nucleon clears the corner for a 20 px tag: ds-tag's outer margin would push it past that. */
  [data-slot='card-select-tag'] .ds-tag {
    margin: 0;
  }
`;

/** Independent cards in equal columns, on Nucleon CardSelectGroup's gaps. */
export const Group = styled.div<{ $columns: number; $small: boolean }>`
  display: grid;
  grid-template-columns: repeat(${(props) => props.$columns}, minmax(0, 1fr));
  gap: ${(props) =>
    props.$small ? 'var(--nucleon-space-4)' : 'var(--nucleon-space-5)'};
  width: 100%;
  min-width: 0;
`;
