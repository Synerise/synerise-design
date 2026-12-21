import React, {
  forwardRef,
  type ReactElement,
  type Ref,
  useLayoutEffect,
  useRef,
} from 'react';
import styled from 'styled-components';

import { fireEvent, screen, within } from '@testing-library/react';

import { useDesign } from '@synerise/ds-core';
import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import { Gallery, ImagePreview, Thumbnail } from '../../index';
import type { ThumbnailProps } from '../../Thumbnail/Thumbnail.types';
import { hasFallback, MAPPING, thumbnailRadius } from '../NucleonImage.map';

const SRC = 'https://example.com/photo.jpg';
const OTHER_SRC = 'https://example.com/other.jpg';
const ALT = 'Example photo';

const renderNucleon = (node: ReactElement) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const renderThumbnail = (props: Partial<ThumbnailProps> = {}) =>
  renderNucleon(<Thumbnail src={SRC} alt={ALT} {...props} />);

const tile = () => screen.getByTestId('image-thumbnail');
const picture = () => screen.getByTestId('image-thumbnail-image');
const img = () => picture().querySelector('img') as HTMLImageElement;

const DesignProbe = () => <span data-testid="probe">{useDesign()}</span>;

const setRef = (ref: Ref<Element>, element: Element | null) => {
  if (typeof ref === 'function') {
    ref(element);
  } else if (ref) {
    (ref as { current: Element | null }).current = element;
  }
};

/**
 * Thumbnail takes no ref in either design, so this points one at the root it renders, letting
 * checkDesignContract check the rest of the contract (className, data-testid, built-in test ids,
 * styled() overrides, the same root after a re-render).
 */
const ThumbnailWithRootRef = forwardRef<Element, ThumbnailProps>(
  (props, ref) => {
    const holder = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
      setRef(ref, holder.current?.firstElementChild ?? null);
    });
    return (
      <span ref={holder} style={{ display: 'contents' }}>
        <Thumbnail {...props} />
      </span>
    );
  },
);

// Thumbnail has no style prop in either design, and the legacy tile has no ds-* class (the Nucleon
// tile adds ds-image-thumbnail): only those two checks cannot apply.
const NOT_IN_THE_API = [
  'style does not reach the root',
  '[legacy] the root lacks the ds-image-thumbnail class',
];

const thumbnailContract = (
  props: ThumbnailProps,
  builtInTestIds: string[],
): string[] =>
  checkDesignContract({
    name: 'image-thumbnail',
    Component: ThumbnailWithRootRef,
    props,
    builtInTestIds,
  }).filter(
    (violation) => !NOT_IN_THE_API.some((skip) => violation.endsWith(skip)),
  );

describe('Thumbnail design contract', () => {
  it('keeps the tile, its test ids and styled() overrides in both designs', () => {
    expect(
      thumbnailContract(
        { src: SRC, alt: ALT, deletable: true, openZoom: true },
        [
          'design-contract-root-image',
          'design-contract-root-overlay',
          'design-contract-root-delete',
        ],
      ),
    ).toEqual([]);
  });

  it('keeps the empty test id in both designs', () => {
    expect(
      thumbnailContract({ alt: ALT }, ['design-contract-root-empty']),
    ).toEqual([]);
  });

  it.each(['legacy', 'nucleon'] as const)(
    'defaults the test ids to image-thumbnail (%s)',
    (design) => {
      renderWithProvider(
        <Thumbnail src={SRC} alt={ALT} deletable />,
        undefined,
        { design },
      );

      expect(screen.getByTestId('image-thumbnail')).toBeInTheDocument();
      expect(screen.getByTestId('image-thumbnail-image')).toBeInTheDocument();
      expect(screen.getByTestId('image-thumbnail-delete')).toBeInTheDocument();
    },
  );
});

describe('NucleonImage map', () => {
  it('gives tiles up to 40 px the md corner and taller ones lg', () => {
    expect(thumbnailRadius(16)).toBe('md');
    expect(thumbnailRadius(40)).toBe('md');
    expect(thumbnailRadius(41)).toBe('lg');
    expect(thumbnailRadius(180)).toBe('lg');
  });

  it('treats only a set fallback as one', () => {
    expect(hasFallback(undefined)).toBe(false);
    expect(hasFallback(null)).toBe(false);
    expect(hasFallback(false)).toBe(false);
    expect(hasFallback('broken')).toBe(true);
    expect(hasFallback(<span />)).toBe(true);
  });

  it('records every row with a was, a now and a change', () => {
    for (const row of MAPPING) {
      expect(row.was).not.toBe('');
      expect(row.now).not.toBe('');
      expect(['same', 'renamed', 'changed', 'dropped']).toContain(row.change);
    }
  });

  it('records Gallery and the ImagePreview legacy fallback', () => {
    expect(MAPPING).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ was: 'Gallery' }),
        expect.objectContaining({
          was: 'ImagePreview',
          now: 'legacy preview in LegacyDesignScope',
        }),
      ]),
    );
  });
});

describe('Thumbnail under design="nucleon"', () => {
  it('renders a Nucleon Image in the tile, named by alt', () => {
    renderThumbnail();

    expect(tile()).toHaveClass('ds-image-thumbnail');
    expect(picture()).toHaveAttribute('data-slot', 'image');
    expect(screen.getByRole('img', { name: ALT })).toBe(picture());
    expect(img()).toHaveAttribute('src', SRC);
    expect(img()).toHaveAttribute('alt', '');
    expect(img()).toHaveAttribute('loading', 'lazy');
  });

  it('keeps className and data-testid on the tile', () => {
    renderThumbnail({ className: 'custom', 'data-testid': 'thumb' });

    const root = screen.getByTestId('thumb');
    expect(root).toHaveClass('ds-image-thumbnail', 'custom');
    expect(screen.getByTestId('thumb-image')).toBeInTheDocument();
  });

  it('lets a styled() override reach the tile', () => {
    const Styled = styled(Thumbnail)`
      outline-offset: 7px;
    `;
    renderNucleon(<Styled src={SRC} alt={ALT} />);

    expect(declarationsFor(tile())).toContain('outline-offset:7px');
  });

  it('keeps the same tile and picture across a re-render', () => {
    const { rerender } = renderThumbnail();
    const root = tile();
    const box = picture();

    rerender(<Thumbnail src={SRC} alt="Other name" />);

    expect(tile()).toBe(root);
    expect(picture()).toBe(box);
  });

  it('sizes the tile from size and aspectRatio, as before', () => {
    renderThumbnail({ size: 's', aspectRatio: '16:9' });

    const declarations = declarationsFor(tile());
    expect(declarations).toContain('height:120px');
    expect(declarations).toContain('aspect-ratio:16 / 9');
  });

  it('defaults to 180 px and 1:1', () => {
    renderThumbnail();

    const declarations = declarationsFor(tile());
    expect(declarations).toContain('height:180px');
    expect(declarations).toContain('aspect-ratio:1 / 1');
  });

  it('takes a custom height', () => {
    renderThumbnail({ size: 'custom', height: 56 });

    expect(declarationsFor(tile())).toContain('height:56px');
  });

  it('lets the picture set the width for aspectRatio="source"', () => {
    renderThumbnail({ aspectRatio: 'source' });

    expect(declarationsFor(tile())).not.toContain('aspect-ratio');
    expect(declarationsFor(tile())).toContain('width:auto');
    expect(declarationsFor(picture())).toContain('width:auto');
  });

  it.each([
    [16, 'md'],
    [40, 'md'],
    [56, 'lg'],
  ])('gives a %i px tile the %s radius', (height, radius) => {
    renderThumbnail({ size: 'custom', height });

    expect(picture()).toHaveAttribute('data-radius', radius);
  });

  it('keeps contain as the default fit, and maps objectFit', () => {
    const { rerender } = renderThumbnail();
    expect(img()).toHaveAttribute('data-fit', 'contain');

    rerender(<Thumbnail src={SRC} alt={ALT} objectFit="cover" />);
    expect(img()).toHaveAttribute('data-fit', 'cover');
  });

  it('passes loading to the picture', () => {
    renderThumbnail({ loading: 'eager' });

    expect(img()).toHaveAttribute('loading', 'eager');
  });

  it('shows the empty placeholder with no src', () => {
    renderThumbnail({ src: undefined });

    const empty = screen.getByTestId('image-thumbnail-empty');
    expect(empty).toHaveAttribute('data-slot', 'image');
    expect(empty).toHaveAttribute('data-status', 'error');
    expect(
      screen.queryByTestId('image-thumbnail-image'),
    ).not.toBeInTheDocument();
  });

  it("shows Nucleon's placeholder for a broken picture without a fallback", () => {
    renderThumbnail();

    fireEvent.error(img());

    expect(picture()).toHaveAttribute('data-status', 'error');
    expect(
      picture().querySelector('[data-slot="image-placeholder"]'),
    ).not.toBeNull();
  });

  it('shows the fallback in place of a broken picture, until the src changes', () => {
    const { rerender } = renderThumbnail({
      fallback: <span data-testid="custom-fallback">broken</span>,
    });

    fireEvent.error(img());

    expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
    expect(
      screen.getByTestId('image-thumbnail-image-fallback'),
    ).toContainElement(screen.getByTestId('custom-fallback'));
    expect(
      screen.queryByTestId('image-thumbnail-image'),
    ).not.toBeInTheDocument();

    rerender(
      <Thumbnail
        src={OTHER_SRC}
        alt={ALT}
        fallback={<span data-testid="custom-fallback">broken</span>}
      />,
    );

    expect(screen.queryByTestId('custom-fallback')).not.toBeInTheDocument();
    expect(img()).toHaveAttribute('src', OTHER_SRC);
  });

  it('is a plain picture without openZoom or onClick', () => {
    renderThumbnail();

    expect(tile()).not.toHaveAttribute('role');
    expect(tile()).not.toHaveAttribute('tabindex');
    expect(
      screen.queryByTestId('image-thumbnail-overlay'),
    ).not.toBeInTheDocument();
  });

  it('is a button with the hover cue when interactive', () => {
    const onClick = vi.fn();
    renderThumbnail({ openZoom: true, onClick });

    expect(tile()).toHaveAttribute('role', 'button');
    expect(tile()).toHaveAttribute('tabindex', '0');
    expect(
      screen
        .getByTestId('image-thumbnail-overlay')
        .querySelector('[data-slot="icon"]'),
    ).not.toBeNull();

    fireEvent.click(tile());
    fireEvent.keyDown(tile(), { key: 'Enter' });
    fireEvent.keyDown(tile(), { key: ' ' });

    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('shows no hover cue on an empty interactive tile', () => {
    renderThumbnail({ src: undefined, openZoom: true });

    expect(
      screen.queryByTestId('image-thumbnail-overlay'),
    ).not.toBeInTheDocument();
  });

  it('deletes through a Nucleon button without opening the preview', () => {
    const onClick = vi.fn();
    const onDelete = vi.fn();
    renderThumbnail({ openZoom: true, onClick, deletable: true, onDelete });

    const deleteButton = screen.getByTestId('image-thumbnail-delete');
    expect(deleteButton).toHaveAttribute('data-slot', 'button');
    expect(deleteButton).toHaveAccessibleName('Delete');

    fireEvent.click(deleteButton);
    fireEvent.keyDown(deleteButton, { key: 'Enter' });

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('names the delete button from texts, then from the gallery', () => {
    const { rerender } = renderThumbnail({
      deletable: true,
      texts: { delete: 'Remove photo' },
    });
    expect(
      screen.getByTestId('image-thumbnail-delete'),
    ).toHaveAccessibleName('Remove photo');

    rerender(
      <Gallery
        images={[{ src: SRC, alt: ALT }]}
        deletable
        texts={{ delete: 'Drop it' }}
      />,
    );
    expect(
      screen.getByTestId('image-thumbnail-delete'),
    ).toHaveAccessibleName('Drop it');
  });
});

describe('Gallery under design="nucleon"', () => {
  it('renders adapted thumbnails with the gallery settings', () => {
    renderNucleon(
      <Gallery
        images={[
          { src: SRC, alt: ALT },
          { src: OTHER_SRC, alt: 'Other' },
        ]}
        size="custom"
        height={56}
        objectFit="cover"
      />,
    );

    const gallery = screen.getByTestId('image-gallery');
    const pictures = within(gallery).getAllByTestId('image-thumbnail-image');
    expect(pictures).toHaveLength(2);
    for (const box of pictures) {
      expect(box).toHaveAttribute('data-slot', 'image');
      expect(box).toHaveAttribute('data-radius', 'lg');
      expect(box.querySelector('img')).toHaveAttribute('data-fit', 'cover');
    }
  });

  it('opens the legacy preview from a tile', () => {
    renderNucleon(<Gallery images={[{ src: SRC, alt: ALT }]} />);

    fireEvent.click(screen.getByTestId('image-thumbnail'));

    const preview = screen.getByTestId('image-preview');
    expect(preview).toBeVisible();
    expect(preview.querySelector('[data-slot]')).toBeNull();
  });
});

describe('ImagePreview under design="nucleon" (legacy fallback)', () => {
  const renderPreview = (
    props: Partial<React.ComponentProps<typeof ImagePreview>> = {},
  ) =>
    renderNucleon(
      <ImagePreview
        open
        images={[{ src: SRC, alt: ALT }]}
        index={0}
        onIndexChange={vi.fn()}
        onClose={vi.fn()}
        {...props}
      />,
    );

  it('renders the legacy preview, its controls legacy too', () => {
    renderPreview();

    const preview = screen.getByTestId('image-preview');
    expect(screen.getByTestId('image-preview-close')).toBeInTheDocument();
    expect(preview.querySelector('[data-slot]')).toBeNull();
  });

  it("gives the caller's fallback back the outer design", () => {
    renderPreview({ fallback: <DesignProbe /> });

    fireEvent.error(screen.getByTestId('image-preview-image'));

    expect(screen.getByTestId('probe')).toHaveTextContent('nucleon');
  });

  it("gives an image's own fallback back the outer design", () => {
    renderPreview({
      images: [{ src: SRC, alt: ALT, fallback: <DesignProbe /> }],
    });

    fireEvent.error(screen.getByTestId('image-preview-image'));

    expect(screen.getByTestId('probe')).toHaveTextContent('nucleon');
  });
});

describe('Thumbnail under design="legacy"', () => {
  it('still renders the legacy <img>', () => {
    renderWithProvider(<Thumbnail src={SRC} alt={ALT} />);

    const image = screen.getByTestId('image-thumbnail-image');
    expect(image.tagName).toBe('IMG');
    expect(image).toHaveAttribute('alt', ALT);
    expect(tile()).not.toHaveClass('ds-image-thumbnail');
  });
});
