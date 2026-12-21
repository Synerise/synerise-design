import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { Add3M } from '@synerise/ds-icon';

import Tag, { TagShape } from '../../index';
import { mapTagLook, parseColor, toneForColor } from '../NucleonTag.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const root = () => screen.getByTestId(/^tag/);

describe('parseColor', () => {
  const tokens = {
    '--ds-marker-red': '#ff0000',
    '--ds-marker-alias': 'var(--ds-marker-red)',
  };

  it.each([
    ['#00ff00', { r: 0, g: 255, b: 0 }],
    ['#0f0', { r: 0, g: 255, b: 0 }],
    ['rgb(0, 0, 255)', { r: 0, g: 0, b: 255 }],
    ['var(--ds-marker-red)', { r: 255, g: 0, b: 0 }],
    ['var(--ds-marker-alias)', { r: 255, g: 0, b: 0 }],
    ['var(--ds-unknown, #0000ff)', { r: 0, g: 0, b: 255 }],
  ])('reads %s', (value, rgb) => {
    expect(parseColor(value, tokens)).toEqual(rgb);
  });

  it('blends a translucent colour with white', () => {
    expect(parseColor('rgba(0, 0, 0, 0.5)', tokens)).toEqual({
      r: 127.5,
      g: 127.5,
      b: 127.5,
    });
  });

  it.each(['red', 'var(--ds-unknown)', '#12', 'inherit'])(
    'cannot read %s',
    (value) => {
      expect(parseColor(value, tokens)).toBeUndefined();
    },
  );
});

describe('toneForColor', () => {
  it.each([
    [{ r: 128, g: 130, b: 132 }, 'neutral'],
    [{ r: 245, g: 41, b: 34 }, 'destructive'],
    [{ r: 255, g: 128, b: 0 }, 'attribute'],
    [{ r: 250, g: 183, b: 0 }, 'warning'],
    [{ r: 54, g: 179, b: 95 }, 'success'],
    [{ r: 0, g: 170, b: 170 }, 'event'],
    [{ r: 11, g: 104, b: 255 }, 'info'],
    [{ r: 110, g: 60, b: 240 }, 'item'],
    [{ r: 230, g: 40, b: 140 }, 'segment'],
  ] as const)('maps %o to %s', (rgb, tone) => {
    expect(toneForColor(rgb)).toBe(tone);
  });
});

describe('mapTagLook', () => {
  it.each([
    [TagShape.DEFAULT_ROUND, 'md', false],
    [TagShape.DEFAULT_SQUARE, 'md', false],
    [TagShape.MEDIUM_ROUND, 'sm', false],
    [TagShape.SMALL_ROUND, 'sm', false],
    [TagShape.SMALL_SQUARE, 'sm', false],
    [TagShape.SINGLE_CHARACTER_ROUND, 'md', true],
    [TagShape.SINGLE_CHARACTER_SQUARE, 'md', true],
    [TagShape.STATUS_SUCCESS, 'sm', false],
  ] as const)('maps shape %s to size %s', (shape, size, isSquare) => {
    expect(mapTagLook({ shape }, {})).toMatchObject({ size, isSquare });
  });

  it.each([
    [TagShape.STATUS_SUCCESS, 'success'],
    [TagShape.STATUS_ERROR, 'destructive'],
    [TagShape.STATUS_WARNING, 'warning'],
    [TagShape.STATUS_NEUTRAL, 'neutral'],
  ] as const)('maps %s to an outline %s tag', (shape, tone) => {
    expect(mapTagLook({ shape }, {})).toMatchObject({
      variant: 'outline',
      tone,
    });
  });

  it('takes a status-neutral tone from its colour', () => {
    expect(
      mapTagLook({ shape: TagShape.STATUS_NEUTRAL, color: '#36b35f' }, {}),
    ).toMatchObject({ variant: 'outline', tone: 'success' });
  });

  it.each([
    [undefined, 'soft', 'neutral'],
    ['#f3f5f6', 'soft', 'neutral'],
    ['#6a7580', 'solid', 'neutral'],
    ['#0b68ff', 'solid', 'info'],
    ['#c4e0ff', 'soft', 'info'],
  ])('maps color %s to a %s %s tag', (color, variant, tone) => {
    expect(mapTagLook({ color }, {})).toMatchObject({ variant, tone });
  });

  it('makes an unreadable colour neutral and says so', () => {
    const look = mapTagLook({ color: 'tomato' }, {});

    expect(look).toMatchObject({ variant: 'soft', tone: 'neutral' });
    expect(look.notes.map((note) => note.prop)).toEqual(['color']);
  });

  it('drops textColor', () => {
    expect(mapTagLook({ textColor: '#fff' }, {}).notes).toEqual([
      expect.objectContaining({ prop: 'textColor', change: 'dropped' }),
    ]);
  });

  it.each([
    [TagShape.DEFAULT_ROUND, true],
    [TagShape.DEFAULT_SQUARE, true],
    [TagShape.SMALL_ROUND, false],
    [TagShape.SINGLE_CHARACTER_SQUARE, false],
  ])('lets %s be removed: %s', (shape, canRemove) => {
    expect(mapTagLook({ shape, removable: true }, {}).canRemove).toBe(
      canRemove,
    );
  });
});

describe('Tag design contract', () => {
  it.each([
    ['a tag', { name: 'Label' }],
    ['a removable tag', { name: 'Label', removable: true }],
  ])('keeps the DOM contract for %s', (_, props) => {
    expect(
      checkDesignContract({ name: 'tag', Component: Tag, props }),
    ).toEqual([]);
  });
});

describe('Tag under design="nucleon"', () => {
  it('renders a Nucleon tag with the legacy class and test id', () => {
    renderNucleon(
      <Tag
        id={7}
        name="Loyalty"
        shape={TagShape.DEFAULT_ROUND}
        color="#0b68ff"
        className="mine"
      />,
    );
    const tag = screen.getByTestId('tag-7');

    expect(tag).toHaveAttribute('data-slot', 'tag');
    expect(tag).toHaveClass('ds-tag', 'mine');
    expect(tag).toHaveAttribute('data-size', 'md');
    expect(tag).toHaveAttribute('data-tone', 'info');
    expect(tag).toHaveAttribute('data-variant', 'solid');
    expect(tag).toHaveTextContent('Loyalty');
  });

  it('keeps the label as the first span inside .ds-tag', () => {
    const { container } = renderNucleon(<Tag name="Loyalty" />);

    expect(container.querySelector('.ds-tag span')).toHaveTextContent(
      'Loyalty',
    );
  });

  it('passes rest props to the root', () => {
    renderNucleon(<Tag name="Loyalty" {...{ value: 'loyalty' }} />);

    expect(root()).toHaveAttribute('value', 'loyalty');
  });

  it('keeps the legacy 4 px margin', () => {
    renderNucleon(<Tag name="Loyalty" />);

    expect(declarationsFor(root())).toContain('margin:4px');
  });

  it('calls onRemove with the id from a ✕ with the legacy test id', () => {
    const onRemove = vi.fn();
    renderNucleon(
      <Tag
        id="vip"
        name="VIP"
        shape={TagShape.DEFAULT_SQUARE}
        removable
        onRemove={onRemove}
      />,
    );
    const remove = screen.getByRole('button', { name: 'Delete' });

    expect(remove).toHaveAttribute('data-testid', 'remove-btn');
    fireEvent.click(remove);
    expect(onRemove).toHaveBeenCalledWith('vip');
  });

  it('keeps the ✕ test id after a re-render', () => {
    const { rerender } = renderNucleon(<Tag name="VIP" removable />);
    rerender(<Tag name="VIP renamed" removable />);

    expect(screen.getByTestId('remove-btn')).toBeInTheDocument();
  });

  it('names the ✕ with a string deleteTooltip', () => {
    renderNucleon(
      <Tag name="VIP" removable texts={{ deleteTooltip: 'Remove VIP' }} />,
    );

    expect(
      screen.getByRole('button', { name: 'Remove VIP' }),
    ).toBeInTheDocument();
  });

  it('falls back to the default name for a node deleteTooltip', () => {
    renderNucleon(
      <Tag name="VIP" removable texts={{ deleteTooltip: <b>Remove</b> }} />,
    );

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-tag',
      'texts.deleteTooltip',
      expect.any(String),
    );
  });

  it.each([
    ['a small shape', TagShape.SMALL_ROUND],
    ['a square', TagShape.SINGLE_CHARACTER_SQUARE],
  ])('shows no ✕ on %s', (_, shape) => {
    renderNucleon(<Tag name="V" shape={shape} removable />);

    expect(screen.queryByTestId('remove-btn')).not.toBeInTheDocument();
  });

  it('disables the ✕ of a disabled tag but still fires onClick', () => {
    const onClick = vi.fn();
    renderNucleon(<Tag name="VIP" removable disabled onClick={onClick} />);

    expect(root()).toHaveAttribute('data-disabled');
    expect(screen.getByTestId('remove-btn')).toBeDisabled();
    fireEvent.click(root());
    expect(onClick).toHaveBeenCalled();
  });

  it('renders a square for a single character', () => {
    renderNucleon(
      <Tag name="A" shape={TagShape.SINGLE_CHARACTER_ROUND} removable />,
    );

    expect(root()).toHaveAttribute('data-square');
  });

  it('keeps an icon prefixel and a text suffixel around the name', () => {
    renderNucleon(
      <Tag
        name="Loyalty"
        prefixel={<Icon component={<Add3M />} />}
        suffixel={3}
      />,
    );
    const label = root().querySelector('[data-slot="tag-label"]');

    expect(label?.querySelector('[data-slot="icon"] svg')).toBeInTheDocument();
    expect(label).toHaveTextContent('Loyalty3');
    expect(declarationsFor(root())).toContain('--nc-icon-size:16px');
  });

  it('keeps an image prefixel', () => {
    renderNucleon(<Tag name="Loyalty" image="avatar.png" />);

    expect(root().querySelector('img')).toHaveAttribute('src', 'avatar.png');
  });

  it('wraps the tag in a Nucleon tooltip with the title', async () => {
    renderNucleon(
      <Tag name="Loyalty" tooltipProps={{ title: 'More', placement: 'top' }} />,
    );

    fireEvent.focus(root());
    expect(await screen.findByText('More')).toBeInTheDocument();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-tag',
      'tooltipProps.placement',
      expect.any(String),
    );
  });

  it('reports a dropped textColor', () => {
    renderNucleon(<Tag name="Loyalty" color="#0b68ff" textColor="#fff" />);

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-tag',
      'textColor',
      expect.any(String),
    );
  });
});
