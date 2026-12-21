import styled from 'styled-components';

/** A paragraph of bars: the gap of Nucleon's `lines`. */
export const Lines = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--nucleon-space-2);
  width: 100%;
`;

/** CheckboxSkeleton: the checkbox, then its lines. */
export const CheckboxRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: var(--nucleon-space-2);
  width: 100%;

  & > ${Lines} {
    flex: 1;
    padding-top: 2px;
  }
`;
