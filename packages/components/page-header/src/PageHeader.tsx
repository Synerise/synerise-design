import React from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyPageHeader from './LegacyPageHeader';
import { NucleonPageHeader } from './NucleonPageHeader/NucleonPageHeader';
import type { PageHeaderProps } from './PageHeader.types';

/** Renders the legacy page header, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const PageHeader = (props: PageHeaderProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonPageHeader {...props} />
  ) : (
    <LegacyPageHeader {...props} />
  );

export default PageHeader;
