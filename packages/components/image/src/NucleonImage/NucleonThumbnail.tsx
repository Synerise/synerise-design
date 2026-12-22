import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Icon/styles';
import '@synerise/nucleon/Image/styles';

import React, { type KeyboardEvent, type MouseEvent, useState } from 'react';

import { CloseM, ShowM } from '@synerise/ds-icon';
import { Button } from '@synerise/nucleon/Button';
import { Icon } from '@synerise/nucleon/Icon';

import { useImageGalleryContext } from '../context/ImageGalleryContext';
import { useImageTexts } from '../shared/useImageTexts';
import {
  ASPECT_RATIO_MAP,
  DEFAULT_ASPECT_RATIO,
  DEFAULT_SIZE,
  SIZE_MAP,
} from '../Thumbnail/Thumbnail.const';
import type { ThumbnailProps } from '../Thumbnail/Thumbnail.types';
import { hasFallback, RADIUS_VAR, thumbnailRadius } from './NucleonImage.map';
import * as S from './NucleonThumbnail.styles';

const ROOT_CLASS = 'ds-image-thumbnail';

/**
 * Thumbnail under `design="nucleon"`: the tile keeps its size, role and test ids, and a Nucleon
 * Image fills it. Gallery context, defaults and labels resolve as in the legacy thumbnail.
 */
const NucleonThumbnail = ({
  src,
  alt,
  aspectRatio,
  size,
  height,
  objectFit,
  loading,
  deletable = false,
  onDelete,
  openZoom = false,
  onClick,
  fallback,
  texts,
  className,
  'data-testid': dataTestId = 'image-thumbnail',
}: ThumbnailProps): JSX.Element => {
  const context = useImageGalleryContext();
  const labels = useImageTexts(texts ?? context?.texts);
  const [failedSrc, setFailedSrc] = useState<string>();

  const resolvedAspectRatio =
    aspectRatio ?? context?.aspectRatio ?? DEFAULT_ASPECT_RATIO;
  const resolvedSize = size ?? context?.size ?? DEFAULT_SIZE;
  const resolvedHeight = height ?? context?.height;
  const resolvedObjectFit = objectFit ?? context?.objectFit ?? 'contain';
  const resolvedLoading = loading ?? context?.loading ?? 'lazy';
  const resolvedFallback = fallback ?? context?.fallback;

  const interactive = Boolean(openZoom || onClick);
  const isSource = resolvedAspectRatio === 'source';
  const pixelHeight =
    resolvedSize === 'custom'
      ? (resolvedHeight ?? SIZE_MAP[DEFAULT_SIZE])
      : SIZE_MAP[resolvedSize];
  const radius = thumbnailRadius(pixelHeight);
  const radiusVar = RADIUS_VAR[radius];
  const showsFallback =
    Boolean(src) && failedSrc === src && hasFallback(resolvedFallback);

  // Only the tile's own keys: Enter on the delete button must not open the preview.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (
      event.target === event.currentTarget &&
      (event.key === 'Enter' || event.key === ' ')
    ) {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  const handleDelete = (event: MouseEvent<HTMLElement>): void => {
    event.stopPropagation();
    // Drop focus so the control doesn't linger (focus-within) after clicking.
    event.currentTarget.blur();
    onDelete?.();
  };

  return (
    <S.Tile
      className={className ? `${ROOT_CLASS} ${className}` : ROOT_CLASS}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      $height={pixelHeight}
      $aspectRatio={
        isSource
          ? undefined
          : ASPECT_RATIO_MAP[
              resolvedAspectRatio as keyof typeof ASPECT_RATIO_MAP
            ]
      }
      $interactive={interactive}
      $radius={radiusVar}
      onClick={interactive ? onClick : undefined}
      onKeyDown={interactive ? handleKeyDown : undefined}
      data-testid={dataTestId}
    >
      {showsFallback ? (
        <S.Fallback
          $radius={radiusVar}
          data-testid={`${dataTestId}-image-fallback`}
        >
          {resolvedFallback}
        </S.Fallback>
      ) : (
        <S.Picture
          src={src || undefined}
          alt={alt}
          fit={resolvedObjectFit}
          radius={radius}
          loading={resolvedLoading}
          onError={() => setFailedSrc(src)}
          $source={isSource}
          data-testid={src ? `${dataTestId}-image` : `${dataTestId}-empty`}
        />
      )}
      {interactive && src && (
        <S.HoverOverlay
          $radius={radiusVar}
          data-testid={`${dataTestId}-overlay`}
        >
          <Icon glyph={ShowM} />
        </S.HoverOverlay>
      )}
      {deletable && (
        <S.DeleteSlot>
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label={labels.delete}
            onClick={handleDelete}
            data-testid={`${dataTestId}-delete`}
          >
            <Icon glyph={CloseM} />
          </Button>
        </S.DeleteSlot>
      )}
    </S.Tile>
  );
};

export default NucleonThumbnail;
