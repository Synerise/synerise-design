import styled from 'styled-components';

import { SelectWrapper } from '../Select.styles';

/** The row keeps the legacy flex wrapper; the Nucleon trigger takes the room the suffix leaves. */
export const Row = styled(SelectWrapper)`
  align-items: center;
  gap: var(--nucleon-space-2);

  & > :where([data-slot='select-trigger'], [data-slot='combobox-trigger']) {
    flex: 1 1 auto;
    min-width: 0;
  }
`;

/** `suffixel` / `suffixIcon`: after the trigger, as legacy put them after the selector. */
export const Suffix = styled.span`
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
`;

/** The tags of a multiple select wrap as Nucleon's own combobox tags do. */
export const TagList = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: var(--nucleon-space-1);
`;

/** `notFoundContent` in a plain Select (Nucleon's Select has no empty row): Combobox's empty look. */
export const Empty = styled.div`
  padding: var(--nucleon-space-5) var(--nucleon-space-2);
  color: var(--nucleon-muted-foreground);
  text-align: center;
`;
