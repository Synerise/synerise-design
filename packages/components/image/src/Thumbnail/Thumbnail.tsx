import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonThumbnail from '../NucleonImage/NucleonThumbnail';
import LegacyThumbnail from './LegacyThumbnail';
import type { ThumbnailProps } from './Thumbnail.types';

/** Renders the legacy thumbnail, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const Thumbnail = (props: ThumbnailProps): JSX.Element =>
  useDesign() === 'nucleon' ? (
    <NucleonThumbnail {...props} />
  ) : (
    <LegacyThumbnail {...props} />
  );

export default Thumbnail;
