import styled from 'styled-components';

import {
  EstimationCalculatedDate,
  EstimationInner,
  EstimationTitle,
  EstimationWrapper,
} from '../Estimation.styles';

/** The legacy styled-components class names (no CSS), which E2E locators and overrides select. */
const hook = (component: { toString: () => string }) =>
  String(component).slice(1);

export const WRAPPER_HOOK = hook(EstimationWrapper);
export const INNER_HOOK = hook(EstimationInner);
export const TITLE_HOOK = hook(EstimationTitle);
export const DATE_HOOK = hook(EstimationCalculatedDate);

/** Carries the legacy footer test id around the actions without adding a box. */
export const Actions = styled.div`
  display: contents;
`;
