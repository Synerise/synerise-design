import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonImagePreview from '../NucleonImage/NucleonImagePreview';
import type { ImagePreviewProps } from './ImagePreview.types';
import LegacyImagePreview from './LegacyImagePreview';

/**
 * Renders the legacy preview, or under `DSProvider design="nucleon"` the same legacy preview in a
 * legacy scope: Nucleon has no lightbox.
 */
const ImagePreview = (props: ImagePreviewProps): JSX.Element | null =>
  useDesign() === 'nucleon' ? (
    <NucleonImagePreview {...props} />
  ) : (
    <LegacyImagePreview {...props} />
  );

export default ImagePreview;
