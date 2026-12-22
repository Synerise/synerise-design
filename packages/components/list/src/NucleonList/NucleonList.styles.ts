import styled, {
  css,
  type DefaultTheme,
  type StyledComponent,
} from 'styled-components';

import Surface from '@synerise/nucleon/Surface';

import { Wrapper as DividerWrapper } from '../Elements/Divider/Divider.styles';
import { Wrapper as ItemWrapperBox } from '../Elements/ItemWrapper/ItemWrapper.styles';
import {
  ActionWraper,
  ContentWrapper,
  IconWrapper,
  Wrapper as TextWrapper,
} from '../Elements/Text/Text.styles';
import { ListHeader, ListItems, ListLoading, ListRoot } from '../List.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const staticClass = (component: object) => String(component).slice(1);

/**
 * The legacy class hooks, and the legacy parts' static styled-components classes without their CSS,
 * on the parts that take their place: selectors on `.ds-list-*`, `.ant-list-*` and on the
 * deep-imported styles still reach them.
 */
export const HOOKS = {
  root: `ant-list ds-list ${staticClass(ListRoot)}`,
  header: `ant-list-header ds-list-header ${staticClass(ListHeader)}`,
  items: `ant-list-items ds-list-items ${staticClass(ListItems)}`,
  loading: `ant-list-loading ds-list-loading ${staticClass(ListLoading)}`,
  item: staticClass(TextWrapper),
  icon: staticClass(IconWrapper),
  content: staticClass(ContentWrapper),
  actions: staticClass(ActionWraper),
  itemWrapper: staticClass(ItemWrapperBox),
  divider: staticClass(DividerWrapper),
};

/** Nucleon List's root: a column on the sans font, 14 px. */
const column = css`
  display: flex;
  flex-direction: column;
  min-width: 0;
  font-family: var(--nucleon-font-sans);
  font-size: var(--nucleon-text-sm);
  line-height: var(--nucleon-text-sm--line-height);
`;

export const Root = styled.div`
  ${column}
`;

/** `bordered`: the rows in a panel, inset 8 px as Nucleon List's panel rows. */
export const PanelRoot: StyledComponent<typeof Surface, DefaultTheme> = styled(
  Surface,
)`
  ${column}
`;

export const Items = styled.ul`
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Loading = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--nucleon-space-4);
`;

/** `List.ItemWrapper`: a row's inset (Nucleon Item's 4 / 8 px) around free content. */
export const ItemWrapper = styled.div`
  padding: var(--nucleon-space-1) var(--nucleon-space-2);
`;

/** `List.Divider`: the line between groups, inset as the rows' text. */
export const DividerInset = styled.div`
  padding-inline: var(--nucleon-space-2);
`;
