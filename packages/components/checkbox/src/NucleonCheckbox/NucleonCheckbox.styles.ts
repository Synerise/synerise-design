import styled from 'styled-components';

/** The bare checkbox's root: a <label> so the row, its class hooks and label.control stay. */
export const SoloRoot = styled.label<{ $disabled: boolean }>`
  display: flex;
  width: fit-content;
  margin: 0;
  cursor: ${(props) => (props.$disabled ? 'default' : 'pointer')};
`;

/** Checkbox.Group: its rows bare, as ChoiceGroup's plain variant spaces them. */
export const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--nucleon-space-3);
`;
