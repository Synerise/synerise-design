import type { ReactNode } from 'react';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

export type ThumbnailRadius = 'md' | 'lg';

/** Nucleon's corner for a tile of this height: md for a small thumbnail, lg for anything bigger. */
export const thumbnailRadius = (pixelHeight: number): ThumbnailRadius =>
  pixelHeight <= 40 ? 'md' : 'lg';

export const RADIUS_VAR: Record<ThumbnailRadius, string> = {
  md: 'var(--nucleon-radius-md)',
  lg: 'var(--nucleon-radius-lg)',
};

/** A fallback the caller actually set (`null` and `false` show nothing, as before). */
export const hasFallback = (fallback: ReactNode): boolean =>
  fallback !== undefined && fallback !== null && fallback !== false;

export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Thumbnail: Tile > Clip > <img>',
    now: 'Tile > Nucleon Image',
    change: 'changed',
    note: 'The tile stays the root (ds-image-thumbnail, className, data-testid, role=button when interactive); the Image box fills it.',
  },
  {
    was: 'size / height / aspectRatio',
    now: 'the tile height and aspect-ratio',
    change: 'same',
    note: 'Call-site layout: the same pixels as before.',
  },
  {
    was: "aspectRatio 'source'",
    now: 'Image box height 100%, width from the picture',
    change: 'same',
    note: '',
  },
  {
    was: 'objectFit',
    now: 'Image fit',
    change: 'renamed',
    note: 'The DS default stays contain.',
  },
  {
    was: "background 'none' / 'subtle-grey'",
    now: "Image's muted fill",
    change: 'changed',
    note: 'Both render the fill; none is no longer transparent.',
  },
  {
    was: 'radius 4 px',
    now: 'Image radius md (tiles up to 40 px high) / lg',
    change: 'changed',
    note: '',
  },
  {
    was: 'loading',
    now: 'Image loading, with its loading pulse',
    change: 'same',
    note: '',
  },
  {
    was: 'broken picture: ImageM box (-image-fallback)',
    now: "Nucleon's placeholder, data-status=error on the Image box",
    change: 'changed',
    note: '',
  },
  {
    was: 'fallback node',
    now: 'shown in place of the Image when the picture fails',
    change: 'same',
    note: 'In a box with the image radius and fill (test id -image-fallback).',
  },
  {
    was: 'no src: ImageM box (-empty)',
    now: 'Image with no src (placeholder), test id -empty',
    change: 'changed',
    note: '',
  },
  {
    was: 'alt on the <img>',
    now: 'alt names the Image box (role=img)',
    change: 'changed',
    note: 'The <img> inside is alt="".',
  },
  {
    was: 'test id -image on the <img>',
    now: 'test id -image on the Image box',
    change: 'changed',
    note: 'The <img> is its child: read src from it there.',
  },
  {
    was: 'hover overlay with ShowS (-overlay)',
    now: 'scrim overlay with the show glyph (-overlay)',
    change: 'changed',
    note: '',
  },
  {
    was: 'focus ring --ds-color-border-brand-default',
    now: 'focus ring --nucleon-ring',
    change: 'changed',
    note: '',
  },
  {
    was: 'delete: red-disc icon button + ds-tooltip (-delete)',
    now: 'Nucleon secondary icon Button with its own tooltip (-delete)',
    change: 'changed',
    note: 'Centred on the top-right corner, shown on hover and focus; click never opens the preview.',
  },
  {
    was: 'styled(Thumbnail)',
    now: 'className on the tile',
    change: 'same',
    note: 'A nested img rule still reaches the picture.',
  },
  {
    was: 'Gallery',
    now: 'unchanged frame; adapted Thumbnail tiles, legacy ImagePreview',
    change: 'same',
    note: 'Nucleon has no gallery.',
  },
  {
    was: 'ImagePreview',
    now: 'legacy preview in LegacyDesignScope',
    change: 'same',
    note: 'Nucleon has no lightbox; fallbacks go back to the outer design.',
  },
];
