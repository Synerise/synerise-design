import React from 'react';

import { useDesign } from '@synerise/ds-core';
import type { ListItemProps } from '@synerise/ds-list-item';

import type { ConfirmationProps } from './Confirmation.types';
import LegacyConfirmation from './LegacyConfirmation';
import NucleonConfirmation from './NucleonConfirmation/NucleonConfirmation';

const Confirmation = <ItemType extends ListItemProps>(
  props: ConfirmationProps<ItemType>,
) =>
  useDesign() === 'nucleon' ? (
    <NucleonConfirmation {...props} />
  ) : (
    <LegacyConfirmation {...props} />
  );

export default Confirmation;
