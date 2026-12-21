import React, { useMemo } from 'react';

import { LegacyDesignScope, withOuterDesign } from '@synerise/ds-core';

import type { ImagePreviewProps } from '../Preview/ImagePreview.types';
import LegacyImagePreview from '../Preview/LegacyImagePreview';

/**
 * Nucleon has no lightbox: the legacy preview renders in a legacy scope, so its toolbar, buttons,
 * tooltips and icons stay legacy together. The caller's fallbacks get the outer design back.
 */
const NucleonImagePreview = ({
  images,
  fallback,
  ...props
}: ImagePreviewProps) => {
  const scopedImages = useMemo(
    () =>
      images.map((image) =>
        image.fallback === undefined
          ? image
          : { ...image, fallback: withOuterDesign(image.fallback) },
      ),
    [images],
  );

  return (
    <LegacyDesignScope>
      <LegacyImagePreview
        {...props}
        images={scopedImages}
        fallback={withOuterDesign(fallback)}
      />
    </LegacyDesignScope>
  );
};

export default NucleonImagePreview;
