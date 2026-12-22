import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { EditableItemsListProps } from './EditableItemsList.types';
import LegacyEditableItemsList from './LegacyEditableItemsList';
import NucleonEditableItemsList from './NucleonEditableItemsList/NucleonEditableItemsList';

const EditableItemsList = <T extends { id: string }>(
  props: EditableItemsListProps<T>,
) =>
  useDesign() === 'nucleon' ? (
    <NucleonEditableItemsList {...props} />
  ) : (
    <LegacyEditableItemsList {...props} />
  );

export default EditableItemsList;
