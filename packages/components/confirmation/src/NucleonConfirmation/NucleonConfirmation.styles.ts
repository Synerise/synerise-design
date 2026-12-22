import styled from 'styled-components';

import { ConfirmationModalContent } from '../Confirmation.styles';

// A styled component stringifies to its static class selector, `.<componentId>`.
/** The legacy content's static class, without its CSS: E2E selectors anchor on it. */
export const QUESTION_HOOK = String(ConfirmationModalContent).slice(1);

/**
 * Nucleon's prompt body (DialogBody align="center") inside ds-modal's DialogBody, which confirmation
 * takes edge to edge (bodyFullWidth): ds-modal draws the dialog, this only lines up the question.
 */
export const Question = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--nucleon-space-3);
  padding: var(--nucleon-space-5);
  text-align: center;
`;

/** The icon sits 24 px above the title, as in Nucleon's prompt. */
export const IconSlot = styled.span`
  display: flex;
  margin-block-end: var(--nucleon-space-3);
  --nc-icon-size: 72px;
`;

/** The panels and lists under the text take the full width and read from the start. */
export const Extras = styled.div`
  display: flex;
  flex-direction: column;
  align-self: stretch;
  gap: var(--nucleon-space-3);
  text-align: start;
`;

export const BackTitle = styled.span`
  display: flex;
  align-items: center;
  gap: var(--nucleon-space-2);
`;
