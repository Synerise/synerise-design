import styled, {
  type DefaultTheme,
  type StyledComponent,
} from 'styled-components';

import { Surface } from '@synerise/nucleon/Surface';

/** Around the caller's content inside the drawer: a column that gives the body the room left. */
export const Body = styled.div`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
`;

/** The non-modal drawer's panel: Nucleon's modal surface, as tall as the slide-in box. */
// Annotated: the inferred type names Base UI's RenderProp, which the d.ts cannot reference.
export const PanelSurface: StyledComponent<typeof Surface, DefaultTheme> =
  styled(Surface)`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
`;

/** The title and its buttons on one line. */
export const HeaderBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--nucleon-space-2);
  min-width: 0;
`;

/** A back button before the title. */
export const HeaderBack = styled.div`
  margin-inline-end: var(--nucleon-space-2);
`;

/** The scrolling region under the header. */
export const ScrollBody = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
`;
