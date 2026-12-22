import styled from 'styled-components';

import {
  MainContainer,
  PageHeaderBar,
  PageHeaderContainer,
  PageHeaderDescription,
  PageHeaderMore,
  PageHeaderTabsWrapper,
} from '../PageHeader.styles';
import { WrapperPageHeaderBack } from '../PageHeaderBack/PageHeaderBack.styles';
import {
  PageHeaderTitle,
  WrapperPageHeaderClamp,
} from '../PageHeaderClamp/PageHeaderClamp.styles';
import { WrapperPageHeaderInlineEdit } from '../PageHeaderInlineEdit/PageHeaderInlineEdit.styles';
import { WrapperPageHeaderRightSide } from '../PageHeaderRightSide/PageHeaderRightSide.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
const staticClass = (component: object) => String(component).slice(1);

/**
 * The legacy parts' static styled-components classes, without their CSS, on the parts that take
 * their place: selectors on the deep-imported styles and class-based suites still reach them.
 */
export const HOOKS = {
  root: `ds-page-header ${staticClass(MainContainer)}`,
  container: staticClass(PageHeaderContainer),
  back: staticClass(WrapperPageHeaderBack),
  title: `${staticClass(WrapperPageHeaderClamp)} ${staticClass(PageHeaderTitle)}`,
  inlineEdit: staticClass(WrapperPageHeaderInlineEdit),
  description: staticClass(PageHeaderDescription),
  more: staticClass(PageHeaderMore),
  rightSide: staticClass(WrapperPageHeaderRightSide),
  tabs: staticClass(PageHeaderTabsWrapper),
  bar: staticClass(PageHeaderBar),
};

/** The header's bottom line, under the row and the caller's tabs and bar. */
export const Root = styled.div`
  border-bottom: 1px solid var(--nucleon-border);
`;

/** The back button and the avatar, side by side in the leading slot. */
export const Cluster = styled.span`
  display: flex;
  align-items: center;
  gap: var(--nucleon-space-2);
`;

/** A tabs node in the place of the Header's own tab strip: the page bar's side padding. */
export const Tabs = styled.div`
  padding-inline: var(--nucleon-space-5);
`;

/** A bar node under the row, as a toolbar band. */
export const Bar = styled.div`
  padding: var(--nucleon-space-3) var(--nucleon-space-5);
  border-top: 1px solid var(--nucleon-border);
`;
